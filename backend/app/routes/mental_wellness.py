from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user

from app.extensions import db
from app.models import MoodLog

mental_wellness_bp = Blueprint("mental_wellness", __name__)


def _serialize(log: MoodLog) -> dict:
    return {
        "id": log.id,
        "mood": log.mood,
        "stress_level": log.stress_level,
        "energy_level": log.energy_level,
        "journal_entry": log.journal_entry,
        "breathing_minutes": log.breathing_minutes,
        "meditation_minutes": log.meditation_minutes,
        "logged_at": log.logged_at.isoformat(),
    }


@mental_wellness_bp.route("", methods=["GET"])
@login_required
def list_moods():
    logs = (
        MoodLog.query.filter_by(user_id=current_user.id)
        .order_by(MoodLog.logged_at.desc())
        .limit(60)
        .all()
    )
    return jsonify({"logs": [_serialize(l) for l in logs]}), 200


@mental_wellness_bp.route("", methods=["POST"])
@login_required
def add_mood():
    data = request.get_json(silent=True) or {}
    mood = (data.get("mood") or "").strip()
    stress = data.get("stress_level")
    energy = data.get("energy_level")

    if not mood:
        return jsonify({"error": "mood is required."}), 400
    if not isinstance(stress, int) or not (1 <= stress <= 10):
        return jsonify({"error": "stress_level must be an integer between 1 and 10."}), 400
    if not isinstance(energy, int) or not (1 <= energy <= 10):
        return jsonify({"error": "energy_level must be an integer between 1 and 10."}), 400

    log = MoodLog(
        user_id=current_user.id,
        mood=mood,
        stress_level=stress,
        energy_level=energy,
        journal_entry=(data.get("journal_entry") or "").strip() or None,
        breathing_minutes=int(data.get("breathing_minutes") or 0),
        meditation_minutes=int(data.get("meditation_minutes") or 0),
        logged_at=datetime.now(timezone.utc),
    )
    db.session.add(log)
    db.session.commit()
    return jsonify({"log": _serialize(log)}), 201


@mental_wellness_bp.route("/<int:log_id>", methods=["DELETE"])
@login_required
def delete_mood(log_id: int):
    log = MoodLog.query.filter_by(id=log_id, user_id=current_user.id).first()
    if not log:
        return jsonify({"error": "Mood log not found."}), 404

    db.session.delete(log)
    db.session.commit()
    return jsonify({"message": "Mood log deleted."}), 200
