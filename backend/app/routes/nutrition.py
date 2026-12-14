from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user

from app.extensions import db
from app.models import FoodLog

nutrition_bp = Blueprint("nutrition", __name__)
VALID_MEALS = {"breakfast", "lunch", "dinner", "snack"}


def _serialize(log: FoodLog) -> dict:
    return {
        "id": log.id,
        "meal_type": log.meal_type,
        "food_name": log.food_name,
        "portion": log.portion,
        "calories": log.calories,
        "protein_g": log.protein_g,
        "carbs_g": log.carbs_g,
        "fats_g": log.fats_g,
        "logged_at": log.logged_at.isoformat(),
    }


@nutrition_bp.route("", methods=["GET"])
@login_required
def list_food():
    logs = (
        FoodLog.query.filter_by(user_id=current_user.id)
        .order_by(FoodLog.logged_at.desc())
        .limit(100)
        .all()
    )
    return jsonify({"logs": [_serialize(l) for l in logs]}), 200


@nutrition_bp.route("", methods=["POST"])
@login_required
def add_food():
    data = request.get_json(silent=True) or {}
    meal_type = (data.get("meal_type") or "").strip().lower()
    food_name = (data.get("food_name") or "").strip()

    if meal_type not in VALID_MEALS:
        return jsonify({"error": "meal_type must be breakfast, lunch, dinner, or snack."}), 400
    if not food_name:
        return jsonify({"error": "food_name is required."}), 400

    log = FoodLog(
        user_id=current_user.id,
        meal_type=meal_type,
        food_name=food_name,
        portion=(data.get("portion") or "").strip() or None,
        calories=float(data.get("calories") or 0),
        protein_g=float(data.get("protein_g") or 0),
        carbs_g=float(data.get("carbs_g") or 0),
        fats_g=float(data.get("fats_g") or 0),
        logged_at=datetime.now(timezone.utc),
    )
    db.session.add(log)
    db.session.commit()
    return jsonify({"log": _serialize(log)}), 201


@nutrition_bp.route("/<int:log_id>", methods=["DELETE"])
@login_required
def delete_food(log_id: int):
    log = FoodLog.query.filter_by(id=log_id, user_id=current_user.id).first()
    if not log:
        return jsonify({"error": "Food log not found."}), 404

    db.session.delete(log)
    db.session.commit()
    return jsonify({"message": "Food log deleted."}), 200
