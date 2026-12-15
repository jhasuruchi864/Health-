import os
from flask import Flask, jsonify
from config import Config
from app.extensions import db, migrate, login_manager, cors, csrf


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Ensure private upload directory exists
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    login_manager.init_app(app)
    cors.init_app(
        app,
        origins=app.config["CORS_ORIGINS"],
        supports_credentials=True,
    )
    csrf.init_app(app)

    @login_manager.unauthorized_handler
    def unauthorized():
        return jsonify({"error": "Authentication required"}), 401

    # Import models so Flask-Migrate discovers them
    from app import models  # noqa: F401

    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.dashboard import dashboard_bp
    from app.routes.water import water_bp
    from app.routes.nutrition import nutrition_bp
    from app.routes.sleep import sleep_bp
    from app.routes.fitness import fitness_bp
    from app.routes.womens_health import womens_health_bp
    from app.routes.mental_wellness import mental_wellness_bp
    from app.routes.vitals import vitals_bp
    from app.routes.medications import medications_bp
    from app.routes.planning import planning_bp
    from app.routes.profile import profile_bp
    from app.routes.vault import vault_bp
    from app.routes.reports import reports_bp
    from app.routes.ai_companion import ai_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")
    app.register_blueprint(water_bp, url_prefix="/api/water")
    app.register_blueprint(nutrition_bp, url_prefix="/api/nutrition")
    app.register_blueprint(sleep_bp, url_prefix="/api/sleep")
    app.register_blueprint(fitness_bp, url_prefix="/api/fitness")
    app.register_blueprint(womens_health_bp, url_prefix="/api/womens-health")
    app.register_blueprint(mental_wellness_bp, url_prefix="/api/mental-wellness")
    app.register_blueprint(vitals_bp, url_prefix="/api/vitals")
    app.register_blueprint(medications_bp, url_prefix="/api/medications")
    app.register_blueprint(planning_bp, url_prefix="/api/planning")
    app.register_blueprint(profile_bp, url_prefix="/api/profile")
    app.register_blueprint(vault_bp, url_prefix="/api/vault")
    app.register_blueprint(reports_bp, url_prefix="/api/reports")
    app.register_blueprint(ai_bp, url_prefix="/api/ai")

    @app.after_request
    def add_security_headers(response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        return response

    @app.route("/api/health", methods=["GET"])
    def health_check():
        return jsonify({"status": "ok", "service": "VitaSync API"}), 200

    @app.errorhandler(404)
    def not_found(_err):
        return jsonify({"error": "Resource not found."}), 404

    @app.errorhandler(413)
    def payload_too_large(_err):
        return jsonify({"error": "Uploaded file exceeds maximum allowed size."}), 413

    @app.errorhandler(500)
    def internal_error(_err):
        return jsonify({"error": "Internal server error."}), 500

    return app
