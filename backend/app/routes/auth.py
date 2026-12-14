from flask import Blueprint, request, jsonify
from flask_login import login_user, logout_user, login_required, current_user
from flask_wtf.csrf import generate_csrf
from email_validator import validate_email, EmailNotValidError

from app.extensions import db, csrf
from app.models import User, UserProfile

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/csrf-token", methods=["GET"])
def get_csrf_token():
    return jsonify({"csrf_token": generate_csrf()}), 200


@auth_bp.route("/register", methods=["POST"])
@csrf.exempt  # Initial registration from SPA before CSRF cookie if needed, or client sends CSRF
def register():
    data = request.get_json(silent=True) or {}
    email_raw = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    full_name = (data.get("full_name") or "").strip()

    if not email_raw or not password or not full_name:
        return jsonify({"error": "Full name, email, and password are required."}), 400

    try:
        valid = validate_email(email_raw, check_deliverability=False)
        email = valid.normalized
    except EmailNotValidError as exc:
        return jsonify({"error": f"Invalid email address: {str(exc)}"}), 400

    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters long."}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "An account with this email already exists."}), 409

    user = User(email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.flush()

    profile = UserProfile(user_id=user.id, full_name=full_name)
    db.session.add(profile)
    db.session.commit()

    login_user(user, remember=True)
    return jsonify({"message": "Account created successfully.", "user": user.to_dict()}), 201


@auth_bp.route("/login", methods=["POST"])
@csrf.exempt
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid email or password."}), 401

    if not user.is_active:
        return jsonify({"error": "This account is deactivated."}), 403

    login_user(user, remember=True)
    return jsonify({"message": "Logged in successfully.", "user": user.to_dict()}), 200


@auth_bp.route("/logout", methods=["POST"])
@login_required
def logout():
    logout_user()
    return jsonify({"message": "Logged out successfully."}), 200


@auth_bp.route("/me", methods=["GET"])
@login_required
def me():
    return jsonify({"user": current_user.to_dict()}), 200


@auth_bp.route("/change-password", methods=["POST"])
@login_required
def change_password():
    data = request.get_json(silent=True) or {}
    current_password = data.get("current_password") or ""
    new_password = data.get("new_password") or ""

    if not current_password or not new_password:
        return jsonify({"error": "Current and new passwords are required."}), 400

    if not current_user.check_password(current_password):
        return jsonify({"error": "Current password is incorrect."}), 400

    if len(new_password) < 8:
        return jsonify({"error": "New password must be at least 8 characters long."}), 400

    current_user.set_password(new_password)
    db.session.commit()
    return jsonify({"message": "Password updated successfully."}), 200


@auth_bp.route("/forgot-password", methods=["POST"])
@csrf.exempt
def forgot_password():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    if not email:
        return jsonify({"error": "Email is required."}), 400

    # Non-enumerating response
    return jsonify(
        {
            "message": "If an account exists for that email, password reset instructions have been prepared."
        }
    ), 200
