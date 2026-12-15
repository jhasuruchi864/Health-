from datetime import date
from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user, logout_user

from app.extensions import db
from app.models import WaterLog, SleepLog, VitalRecord

profile_bp = Blueprint("profile", __name__)


@profile_bp.route("", methods=["GET"])
@login_required
def get_profile():
    return jsonify({"user": current_user.to_dict()}), 200


@profile_bp.route("", methods=["PUT"])
@login_required
def update_profile():
    data = request.get_json(silent=True) or {}
    profile = current_user.profile
    if not profile:
        return jsonify({"error": "Profile not found."}), 404

    if "full_name" in data and data["full_name"].strip():
        profile.full_name = data["full_name"].strip()
    if "gender" in data:
        profile.gender = data["gender"]
    if "height_cm" in data:
        profile.height_cm = float(data["height_cm"]) if data["height_cm"] else None
    if "theme" in data and data["theme"] in {"dark", "light"}:
        profile.theme = data["theme"]
    if "womens_health_enabled" in data:
        profile.womens_health_enabled = bool(data["womens_health_enabled"])
    if "privacy_lock_womens_health" in data:
        profile.privacy_lock_womens_health = bool(data["privacy_lock_womens_health"])
    if "date_of_birth" in data and data["date_of_birth"]:
        try:
            profile.date_of_birth = date.fromisoformat(data["date_of_birth"])
        except ValueError:
            return jsonify({"error": "Invalid date_of_birth."}), 400

    db.session.commit()
    return jsonify({"user": current_user.to_dict()}), 200


@profile_bp.route("/export", methods=["GET"])
@login_required
def export_account_data():
    water = [
        {"amount_ml": w.amount_ml, "logged_at": w.logged_at.isoformat()}
        for w in WaterLog.query.filter_by(user_id=current_user.id).all()
    ]
    sleep = [
        {"log_date": s.log_date.isoformat(), "duration_minutes": s.duration_minutes}
        for s in SleepLog.query.filter_by(user_id=current_user.id).all()
    ]
    vitals = [
        {"vital_type": v.vital_type, "value_primary": v.value_primary, "unit": v.unit}
        for v in VitalRecord.query.filter_by(user_id=current_user.id).all()
    ]
    return jsonify(
        {
            "user": current_user.to_dict(),
            "water_logs": water,
            "sleep_logs": sleep,
            "vital_records": vitals,
        }
    ), 200


@profile_bp.route("/account", methods=["DELETE"])
@login_required
def delete_account():
    user = current_user._get_current_object()
    logout_user()
    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "Account and all associated data permanently deleted."}), 200
