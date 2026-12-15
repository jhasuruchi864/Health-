from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user

from app.extensions import db
from app.models import HealthGoal, Reminder, Notification

planning_bp = Blueprint("planning", __name__)


@planning_bp.route("/goals", methods=["GET"])
@login_required
def list_goals():
    goals = HealthGoal.query.filter_by(user_id=current_user.id).all()
    return jsonify(
        {
            "goals": [
                {
                    "id": g.id,
                    "category": g.category,
                    "target_value": g.target_value,
                    "unit": g.unit,
                    "period": g.period,
                    "is_active": g.is_active,
                }
                for g in goals
            ]
        }
    ), 200


@planning_bp.route("/goals", methods=["POST"])
@login_required
def upsert_goal():
    data = request.get_json(silent=True) or {}
    category = (data.get("category") or "").strip().lower()
    target_value = data.get("target_value")
    unit = (data.get("unit") or "").strip()
    if not category or target_value is None or not unit:
        return jsonify({"error": "category, target_value, and unit are required."}), 400

    goal = HealthGoal(
        user_id=current_user.id,
        category=category,
        target_value=float(target_value),
        unit=unit,
        period=(data.get("period") or "daily").strip().lower(),
    )
    db.session.add(goal)
    db.session.commit()
    return jsonify({"id": goal.id, "category": goal.category, "target_value": goal.target_value}), 201


@planning_bp.route("/reminders", methods=["GET"])
@login_required
def list_reminders():
    reminders = (
        Reminder.query.filter_by(user_id=current_user.id)
        .order_by(Reminder.remind_at.asc())
        .all()
    )
    return jsonify(
        {
            "reminders": [
                {
                    "id": r.id,
                    "title": r.title,
                    "reminder_type": r.reminder_type,
                    "remind_at": r.remind_at.isoformat(),
                    "is_recurring": r.is_recurring,
                    "is_completed": r.is_completed,
                }
                for r in reminders
            ]
        }
    ), 200


@planning_bp.route("/reminders", methods=["POST"])
@login_required
def add_reminder():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    reminder_type = (data.get("reminder_type") or "routine").strip().lower()
    if not title or not data.get("remind_at"):
        return jsonify({"error": "title and remind_at are required."}), 400
    try:
        remind_at = datetime.fromisoformat(data["remind_at"])
    except ValueError:
        return jsonify({"error": "Invalid remind_at ISO timestamp."}), 400

    rem = Reminder(
        user_id=current_user.id,
        title=title,
        reminder_type=reminder_type,
        remind_at=remind_at,
        is_recurring=bool(data.get("is_recurring", False)),
    )
    db.session.add(rem)
    db.session.commit()
    return jsonify({"id": rem.id, "title": rem.title}), 201


@planning_bp.route("/notifications", methods=["GET"])
@login_required
def list_notifications():
    items = (
        Notification.query.filter_by(user_id=current_user.id)
        .order_by(Notification.created_at.desc())
        .limit(50)
        .all()
    )
    return jsonify(
        {
            "notifications": [
                {
                    "id": n.id,
                    "title": n.title,
                    "message": n.message,
                    "category": n.category,
                    "is_read": n.is_read,
                    "created_at": n.created_at.isoformat(),
                }
                for n in items
            ]
        }
    ), 200
