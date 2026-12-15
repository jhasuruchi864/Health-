from datetime import datetime, date, timezone
from flask import Blueprint, jsonify
from flask_login import login_required, current_user
from sqlalchemy import func

from app.extensions import db
from app.models import (
    WaterLog,
    FoodLog,
    SleepLog,
    ActivityLog,
    MoodLog,
    HealthGoal,
    Reminder,
    AIInsight,
)

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("", methods=["GET"])
@login_required
def get_dashboard():
    today = date.today()
    start_of_day = datetime(today.year, today.month, today.day, tzinfo=timezone.utc)

    water_ml = (
        db.session.query(func.coalesce(func.sum(WaterLog.amount_ml), 0))
        .filter(WaterLog.user_id == current_user.id, WaterLog.logged_at >= start_of_day)
        .scalar()
    )

    nutrition_totals = (
        db.session.query(
            func.coalesce(func.sum(FoodLog.calories), 0.0),
            func.coalesce(func.sum(FoodLog.protein_g), 0.0),
            func.coalesce(func.sum(FoodLog.carbs_g), 0.0),
            func.coalesce(func.sum(FoodLog.fats_g), 0.0),
        )
        .filter(FoodLog.user_id == current_user.id, FoodLog.logged_at >= start_of_day)
        .first()
    )

    latest_sleep = (
        SleepLog.query.filter_by(user_id=current_user.id)
        .order_by(SleepLog.log_date.desc())
        .first()
    )

    activity_totals = (
        db.session.query(
            func.coalesce(func.sum(ActivityLog.steps), 0),
            func.coalesce(func.sum(ActivityLog.calories_burned), 0.0),
            func.coalesce(func.sum(ActivityLog.duration_minutes), 0),
        )
        .filter(ActivityLog.user_id == current_user.id, ActivityLog.logged_at >= start_of_day)
        .first()
    )

    latest_mood = (
        MoodLog.query.filter_by(user_id=current_user.id)
        .order_by(MoodLog.logged_at.desc())
        .first()
    )

    goals = HealthGoal.query.filter_by(user_id=current_user.id, is_active=True).all()
    reminders = (
        Reminder.query.filter_by(user_id=current_user.id, is_completed=False)
        .order_by(Reminder.remind_at.asc())
        .limit(5)
        .all()
    )
    insights = (
        AIInsight.query.filter_by(user_id=current_user.id)
        .order_by(AIInsight.created_at.desc())
        .limit(3)
        .all()
    )

    return jsonify(
        {
            "date": today.isoformat(),
            "water_ml": int(water_ml),
            "nutrition": {
                "calories": round(float(nutrition_totals[0]), 1),
                "protein_g": round(float(nutrition_totals[1]), 1),
                "carbs_g": round(float(nutrition_totals[2]), 1),
                "fats_g": round(float(nutrition_totals[3]), 1),
            },
            "sleep": {
                "duration_minutes": latest_sleep.duration_minutes if latest_sleep else 0,
                "quality_rating": latest_sleep.quality_rating if latest_sleep else None,
                "log_date": latest_sleep.log_date.isoformat() if latest_sleep else None,
            },
            "activity": {
                "steps": int(activity_totals[0]),
                "calories_burned": round(float(activity_totals[1]), 1),
                "duration_minutes": int(activity_totals[2]),
            },
            "mood": {
                "mood": latest_mood.mood if latest_mood else None,
                "energy_level": latest_mood.energy_level if latest_mood else None,
                "stress_level": latest_mood.stress_level if latest_mood else None,
            },
            "goals": [
                {
                    "id": g.id,
                    "category": g.category,
                    "target_value": g.target_value,
                    "unit": g.unit,
                    "period": g.period,
                }
                for g in goals
            ],
            "upcoming_reminders": [
                {
                    "id": r.id,
                    "title": r.title,
                    "reminder_type": r.reminder_type,
                    "remind_at": r.remind_at.isoformat(),
                }
                for r in reminders
            ],
            "ai_insights": [
                {
                    "id": i.id,
                    "category": i.category,
                    "insight_text": i.insight_text,
                    "created_at": i.created_at.isoformat(),
                }
                for i in insights
            ],
        }
    ), 200
