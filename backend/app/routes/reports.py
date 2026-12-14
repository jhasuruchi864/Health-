import csv
import io
from flask import Blueprint, jsonify, Response
from flask_login import login_required, current_user

from app.models import WaterLog, FoodLog, SleepLog, ActivityLog, VitalRecord

reports_bp = Blueprint("reports", __name__)


@reports_bp.route("/summary", methods=["GET"])
@login_required
def summary_report():
    water_count = WaterLog.query.filter_by(user_id=current_user.id).count()
    food_count = FoodLog.query.filter_by(user_id=current_user.id).count()
    sleep_count = SleepLog.query.filter_by(user_id=current_user.id).count()
    activity_count = ActivityLog.query.filter_by(user_id=current_user.id).count()
    vitals_count = VitalRecord.query.filter_by(user_id=current_user.id).count()

    return jsonify(
        {
            "counts": {
                "water_logs": water_count,
                "food_logs": food_count,
                "sleep_logs": sleep_count,
                "activity_logs": activity_count,
                "vital_records": vitals_count,
            }
        }
    ), 200


@reports_bp.route("/export/csv", methods=["GET"])
@login_required
def export_csv():
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Module", "Timestamp", "Metric", "Value", "Unit"])

    for w in WaterLog.query.filter_by(user_id=current_user.id).all():
        writer.writerow(["Water", w.logged_at.isoformat(), "Intake", w.amount_ml, "ml"])
    for s in SleepLog.query.filter_by(user_id=current_user.id).all():
        writer.writerow(["Sleep", s.log_date.isoformat(), "Duration", s.duration_minutes, "min"])
    for a in ActivityLog.query.filter_by(user_id=current_user.id).all():
        writer.writerow(["Fitness", a.logged_at.isoformat(), a.activity_type, a.steps, "steps"])

    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=vitasync_report.csv"},
    )
