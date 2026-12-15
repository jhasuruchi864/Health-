from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user

from app.extensions import db
from app.models import VitalRecord

vitals_bp = Blueprint("vitals", __name__)


def _check_out_of_range(vital_type: str, primary: float, secondary: float | None) -> bool:
    if vital_type == "bp" and secondary is not None:
        return primary >= 140 or primary < 90 or secondary >= 90 or secondary < 60
    if vital_type == "heart_rate":
        return primary < 50 or primary > 110
    if vital_type == "spo2":
        return primary < 95
    if vital_type == "temperature":
        return primary < 35.5 or primary > 37.8
    if vital_type == "glucose":
        return primary < 70 or primary > 140
    return False


def _serialize(rec: VitalRecord) -> dict:
    return {
        "id": rec.id,
        "vital_type": rec.vital_type,
        "value_primary": rec.value_primary,
        "value_secondary": rec.value_secondary,
        "unit": rec.unit,
        "is_out_of_range": rec.is_out_of_range,
        "notes": rec.notes,
        "recorded_at": rec.recorded_at.isoformat(),
    }


@vitals_bp.route("", methods=["GET"])
@login_required
def list_vitals():
    records = (
        VitalRecord.query.filter_by(user_id=current_user.id)
        .order_by(VitalRecord.recorded_at.desc())
        .limit(100)
        .all()
    )
    return jsonify({"records": [_serialize(r) for r in records]}), 200


@vitals_bp.route("", methods=["POST"])
@login_required
def add_vital():
    data = request.get_json(silent=True) or {}
    vital_type = (data.get("vital_type") or "").strip().lower()
    unit = (data.get("unit") or "").strip()
    primary = data.get("value_primary")
    secondary = data.get("value_secondary")

    if not vital_type or not unit or primary is None:
        return jsonify({"error": "vital_type, value_primary, and unit are required."}), 400

    primary_f = float(primary)
    secondary_f = float(secondary) if secondary is not None else None
    out_of_range = _check_out_of_range(vital_type, primary_f, secondary_f)

    rec = VitalRecord(
        user_id=current_user.id,
        vital_type=vital_type,
        value_primary=primary_f,
        value_secondary=secondary_f,
        unit=unit,
        is_out_of_range=out_of_range,
        notes=(data.get("notes") or "").strip() or None,
        recorded_at=datetime.now(timezone.utc),
    )
    db.session.add(rec)
    db.session.commit()
    return jsonify({"record": _serialize(rec)}), 201


@vitals_bp.route("/<int:rec_id>", methods=["DELETE"])
@login_required
def delete_vital(rec_id: int):
    rec = VitalRecord.query.filter_by(id=rec_id, user_id=current_user.id).first()
    if not rec:
        return jsonify({"error": "Vital record not found."}), 404

    db.session.delete(rec)
    db.session.commit()
    return jsonify({"message": "Vital record deleted."}), 200
