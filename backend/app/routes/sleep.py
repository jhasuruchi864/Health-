from datetime import datetime, date
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user

from app.extensions import db
from app.models import SleepLog

sleep_bp = Blueprint("sleep", __name__)


def _serialize(log: SleepLog) -> dict:
    return {
        "id": log.id,
        "bedtime": log.bedtime.isoformat(),
        "wake_time": log.wake_time.isoformat(),
        "duration_minutes": log.duration_minutes,
        "quality_rating": log.quality_rating,
        "notes": log.notes,
        "log_date": log.log_date.isoformat(),
    }


@sleep_bp.route("", methods=["GET"])
@login_required
def list_sleep():
    logs = (
        SleepLog.query.filter_by(user_id=current_user.id)
        .order_by(SleepLog.log_date.desc())
        .limit(60)
        .all()
    )
    return jsonify({"logs": [_serialize(l) for l in logs]}), 200


@sleep_bp.route("", methods=["POST"])
@login_required
def add_sleep():
    data = request.get_json(silent=True) or {}
    try:
        bedtime = datetime.fromisoformat(data["bedtime"])
        wake_time = datetime.fromisoformat(data["wake_time"])
    except (KeyError, ValueError, TypeError):
        return jsonify({"error": "Valid ISO bedtime and wake_time are required."}), 400

    quality = data.get("quality_rating")
    if not isinstance(quality, int) or quality < 1 or quality > 5:
        return jsonify({"error": "quality_rating must be an integer between 1 and 5."}), 400

    duration_minutes = int((wake_time - bedtime).total_seconds() // 60)
    if duration_minutes <= 0:
        return jsonify({"error": "wake_time must be after bedtime."}), 400

    log_date_val = date.today()
    if data.get("log_date"):
        try:
            log_date_val = date.fromisoformat(data["log_date"])
        except ValueError:
            return jsonify({"error": "Invalid log_date."}), 400

    log = SleepLog(
        user_id=current_user.id,
        bedtime=bedtime,
        wake_time=wake_time,
        duration_minutes=duration_minutes,
        quality_rating=quality,
        notes=(data.get("notes") or "").strip() or None,
        log_date=log_date_val,
    )
    db.session.add(log)
    db.session.commit()
    return jsonify({"log": _serialize(log)}), 201


@sleep_bp.route("/<int:log_id>", methods=["DELETE"])
@login_required
def delete_sleep(log_id: int):
    log = SleepLog.query.filter_by(id=log_id, user_id=current_user.id).first()
    if not log:
        return jsonify({"error": "Sleep log not found."}), 404

    db.session.delete(log)
    db.session.commit()
    return jsonify({"message": "Sleep log deleted."}), 200
