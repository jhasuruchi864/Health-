from datetime import date, datetime, timezone
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user

from app.extensions import db
from app.models import Medication, MedicationLog

medications_bp = Blueprint("medications", __name__)


def _serialize_med(m: Medication) -> dict:
    return {
        "id": m.id,
        "name": m.name,
        "dosage": m.dosage,
        "frequency": m.frequency,
        "start_date": m.start_date.isoformat(),
        "end_date": m.end_date.isoformat() if m.end_date else None,
        "is_active": m.is_active,
        "notes": m.notes,
    }


@medications_bp.route("", methods=["GET"])
@login_required
def list_medications():
    meds = Medication.query.filter_by(user_id=current_user.id).order_by(Medication.created_at.desc()).all()
    logs = (
        MedicationLog.query.filter_by(user_id=current_user.id)
        .order_by(MedicationLog.logged_at.desc())
        .limit(50)
        .all()
    )
    return jsonify(
        {
            "medications": [_serialize_med(m) for m in meds],
            "logs": [
                {
                    "id": l.id,
                    "medication_id": l.medication_id,
                    "status": l.status,
                    "scheduled_for": l.scheduled_for.isoformat(),
                    "logged_at": l.logged_at.isoformat(),
                }
                for l in logs
            ],
        }
    ), 200


@medications_bp.route("", methods=["POST"])
@login_required
def add_medication():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    dosage = (data.get("dosage") or "").strip()
    frequency = (data.get("frequency") or "").strip()
    if not name or not dosage or not frequency:
        return jsonify({"error": "name, dosage, and frequency are required."}), 400

    start_d = date.today()
    if data.get("start_date"):
        try:
            start_d = date.fromisoformat(data["start_date"])
        except ValueError:
            return jsonify({"error": "Invalid start_date."}), 400

    end_d = None
    if data.get("end_date"):
        try:
            end_d = date.fromisoformat(data["end_date"])
        except ValueError:
            return jsonify({"error": "Invalid end_date."}), 400

    med = Medication(
        user_id=current_user.id,
        name=name,
        dosage=dosage,
        frequency=frequency,
        start_date=start_d,
        end_date=end_d,
        notes=(data.get("notes") or "").strip() or None,
    )
    db.session.add(med)
    db.session.commit()
    return jsonify({"medication": _serialize_med(med)}), 201


@medications_bp.route("/<int:med_id>/log", methods=["POST"])
@login_required
def log_medication(med_id: int):
    med = Medication.query.filter_by(id=med_id, user_id=current_user.id).first()
    if not med:
        return jsonify({"error": "Medication not found."}), 404

    data = request.get_json(silent=True) or {}
    status = (data.get("status") or "").strip().lower()
    if status not in {"taken", "missed", "skipped"}:
        return jsonify({"error": "status must be taken, missed, or skipped."}), 400

    log = MedicationLog(
        user_id=current_user.id,
        medication_id=med.id,
        status=status,
        scheduled_for=datetime.now(timezone.utc),
    )
    db.session.add(log)
    db.session.commit()
    return jsonify({"message": f"Medication marked as {status}."}), 201


@medications_bp.route("/<int:med_id>", methods=["DELETE"])
@login_required
def delete_medication(med_id: int):
    med = Medication.query.filter_by(id=med_id, user_id=current_user.id).first()
    if not med:
        return jsonify({"error": "Medication not found."}), 404

    db.session.delete(med)
    db.session.commit()
    return jsonify({"message": "Medication deleted."}), 200
