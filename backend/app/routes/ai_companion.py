from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from sqlalchemy import func

from app.extensions import db
from app.models import WaterLog, SleepLog, ActivityLog, AIInsight

ai_bp = Blueprint("ai", __name__)

MEDICAL_DISCLAIMER = (
    "VitaSync AI provides general wellness insights based only on your logged data. "
    "It does not diagnose diseases, prescribe treatments, or replace professional medical advice."
)


@ai_bp.route("/chat", methods=["POST"])
@login_required
def chat():
    data = request.get_json(silent=True) or {}
    question = (data.get("question") or "").strip()
    if not question:
        return jsonify({"error": "question is required."}), 400

    water_total = (
        db.session.query(func.coalesce(func.sum(WaterLog.amount_ml), 0))
        .filter(WaterLog.user_id == current_user.id)
        .scalar()
    )
    sleep_count = SleepLog.query.filter_by(user_id=current_user.id).count()
    steps_total = (
        db.session.query(func.coalesce(func.sum(ActivityLog.steps), 0))
        .filter(ActivityLog.user_id == current_user.id)
        .scalar()
    )

    reply = (
        f"Based on your recorded VitaSync data: you have logged {int(water_total)} ml of water, "
        f"{sleep_count} sleep sessions, and {int(steps_total)} total steps. "
        f"For your question ('{question}'), continue logging daily metrics so trends remain accurate."
    )

    insight = AIInsight(
        user_id=current_user.id,
        category="chat",
        prompt_context=question,
        insight_text=reply,
    )
    db.session.add(insight)
    db.session.commit()

    return jsonify({"reply": reply, "disclaimer": MEDICAL_DISCLAIMER}), 200
