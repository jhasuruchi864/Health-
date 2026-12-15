from datetime import date, timedelta
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user

from app.extensions import db
from app.models import MenstrualLog

womens_health_bp = Blueprint("womens_health", __name__)


def _serialize(log: MenstrualLog) -> dict:
    return {
        "id": log.id,
        "start_date": log.start_date.isoformat(),
        "end_date": log.end_date.isoformat() if log.end_date else None,
        "cycle_length_days": log.cycle_length_days,
        "flow_level": log.flow_level,
        "symptoms": log.symptoms or [],
        "mood": log.mood,
        "pms_journal": log.pms_journal,
        "notes": log.notes,
    }


@womens_health_bp.route("", methods=["GET"])
@login_required
def list_cycles():
    if current_user.profile and not current_user.profile.womens_health_enabled:
        return jsonify({"enabled": False, "logs": [], "estimated_next_period": None}), 200

    logs = (
        MenstrualLog.query.filter_by(user_id=current_user.id)
        .order_by(MenstrualLog.start_date.desc())
        .limit(24)
        .all()
    )

    estimated_next = None
    if logs:
        lengths = [l.cycle_length_days for l in logs if l.cycle_length_days]
        avg_cycle = round(sum(lengths) / len(lengths)) if lengths else 28
        estimated_next = (logs[0].start_date + timedelta(days=avg_cycle)).isoformat()

    return jsonify(
        {
            "enabled": True,
            "logs": [_serialize(l) for l in logs],
            "estimated_next_period": estimated_next,
            "disclaimer": "Cycle predictions are estimates based on logged history and are not medical certainty or contraception guidance.",
        }
    ), 200


@womens_health_bp.route("", methods=["POST"])
@login_required
def add_cycle():
    data = request.get_json(silent=True) or {}
    try:
        start_date = date.fromisoformat(data["start_date"])
    except (KeyError, ValueError, TypeError):
        return jsonify({"error": "Valid ISO start_date is required."}), 400

    end_date = None
    if data.get("end_date"):
        try:
            end_date = date.fromisoformat(data["end_date"])
        except ValueError:
            return jsonify({"error": "Invalid end_date."}), 400

    log = MenstrualLog(
        user_id=current_user.id,
        start_date=start_date,
        end_date=end_date,
        cycle_length_days=data.get("cycle_length_days"),
        flow_level=data.get("flow_level"),
        symptoms=data.get("symptoms") or [],
        mood=data.get("mood"),
        pms_journal=data.get("pms_journal"),
        notes=data.get("notes"),
    )
    db.session.add(log)
    db.session.commit()
    return jsonify({"log": _serialize(log)}), 201


@womens_health_bp.route("/<int:log_id>", methods=["DELETE"])
@login_required
def delete_cycle(log_id: int):
    log = MenstrualLog.query.filter_by(id=log_id, user_id=current_user.id).first()
    if not log:
        return jsonify({"error": "Cycle log not found."}), 404

    db.session.delete(log)
    db.session.commit()
    return jsonify({"message": "Cycle log deleted."}), 200
