from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user

from app.extensions import db
from app.models import WaterLog

water_bp = Blueprint("water", __name__)


def _serialize(log: WaterLog) -> dict:
    return {
        "id": log.id,
        "amount_ml": log.amount_ml,
        "logged_at": log.logged_at.isoformat(),
    }


@water_bp.route("", methods=["GET"])
@login_required
def list_water():
    logs = (
        WaterLog.query.filter_by(user_id=current_user.id)
        .order_by(WaterLog.logged_at.desc())
        .limit(100)
        .all()
    )
    return jsonify({"logs": [_serialize(l) for l in logs]}), 200


@water_bp.route("", methods=["POST"])
@login_required
def add_water():
    data = request.get_json(silent=True) or {}
    amount_ml = data.get("amount_ml")
    if not isinstance(amount_ml, int) or amount_ml <= 0 or amount_ml > 5000:
        return jsonify({"error": "amount_ml must be an integer between 1 and 5000."}), 400

    logged_at = datetime.now(timezone.utc)
    if data.get("logged_at"):
        try:
            logged_at = datetime.fromisoformat(data["logged_at"])
        except ValueError:
            return jsonify({"error": "Invalid logged_at ISO timestamp."}), 400

    log = WaterLog(user_id=current_user.id, amount_ml=amount_ml, logged_at=logged_at)
    db.session.add(log)
    db.session.commit()
    return jsonify({"log": _serialize(log)}), 201


@water_bp.route("/<int:log_id>", methods=["PUT"])
@login_required
def update_water(log_id: int):
    log = WaterLog.query.filter_by(id=log_id, user_id=current_user.id).first()
    if not log:
        return jsonify({"error": "Water log not found."}), 404

    data = request.get_json(silent=True) or {}
    if "amount_ml" in data:
        amount_ml = data["amount_ml"]
        if not isinstance(amount_ml, int) or amount_ml <= 0 or amount_ml > 5000:
            return jsonify({"error": "amount_ml must be an integer between 1 and 5000."}), 400
        log.amount_ml = amount_ml

    db.session.commit()
    return jsonify({"log": _serialize(log)}), 200


@water_bp.route("/<int:log_id>", methods=["DELETE"])
@login_required
def delete_water(log_id: int):
    log = WaterLog.query.filter_by(id=log_id, user_id=current_user.id).first()
    if not log:
        return jsonify({"error": "Water log not found."}), 404

    db.session.delete(log)
    db.session.commit()
    return jsonify({"message": "Water log deleted."}), 200
