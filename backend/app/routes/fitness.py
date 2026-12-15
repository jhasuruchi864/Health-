from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user

from app.extensions import db
from app.models import ActivityLog

fitness_bp = Blueprint("fitness", __name__)


def _serialize(log: ActivityLog) -> dict:
    return {
        "id": log.id,
        "activity_type": log.activity_type,
        "steps": log.steps,
        "distance_km": log.distance_km,
        "duration_minutes": log.duration_minutes,
        "calories_burned": log.calories_burned,
        "source": log.source,
        "logged_at": log.logged_at.isoformat(),
    }


@fitness_bp.route("", methods=["GET"])
@login_required
def list_activity():
    logs = (
        ActivityLog.query.filter_by(user_id=current_user.id)
        .order_by(ActivityLog.logged_at.desc())
        .limit(100)
        .all()
    )
    return jsonify({"logs": [_serialize(l) for l in logs]}), 200


@fitness_bp.route("", methods=["POST"])
@login_required
def add_activity():
    data = request.get_json(silent=True) or {}
    activity_type = (data.get("activity_type") or "").strip()
    if not activity_type:
        return jsonify({"error": "activity_type is required."}), 400

    source = (data.get("source") or "manual").strip().lower()
    if source not in {"manual", "wearable"}:
        return jsonify({"error": "source must be manual or wearable."}), 400

    log = ActivityLog(
        user_id=current_user.id,
        activity_type=activity_type,
        steps=int(data.get("steps") or 0),
        distance_km=float(data.get("distance_km") or 0),
        duration_minutes=int(data.get("duration_minutes") or 0),
        calories_burned=float(data.get("calories_burned") or 0),
        source=source,
        logged_at=datetime.now(timezone.utc),
    )
    db.session.add(log)
    db.session.commit()
    return jsonify({"log": _serialize(log)}), 201


@fitness_bp.route("/<int:log_id>", methods=["DELETE"])
@login_required
def delete_activity(log_id: int):
    log = ActivityLog.query.filter_by(id=log_id, user_id=current_user.id).first()
    if not log:
        return jsonify({"error": "Activity log not found."}), 404

    db.session.delete(log)
    db.session.commit()
    return jsonify({"message": "Activity log deleted."}), 200
