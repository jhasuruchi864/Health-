from app.extensions import db
from app.models.user import utc_now


class MenstrualLog(db.Model):
    __tablename__ = "menstrual_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    start_date = db.Column(db.Date, nullable=False, index=True)
    end_date = db.Column(db.Date, nullable=True)
    cycle_length_days = db.Column(db.Integer, nullable=True)
    flow_level = db.Column(db.String(30), nullable=True)  # light, medium, heavy, spotting
    symptoms = db.Column(db.JSON, nullable=True)
    mood = db.Column(db.String(50), nullable=True)
    pms_journal = db.Column(db.Text, nullable=True)
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )


class MoodLog(db.Model):
    __tablename__ = "mood_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    mood = db.Column(db.String(50), nullable=False)
    stress_level = db.Column(db.Integer, nullable=False)  # 1 to 10
    energy_level = db.Column(db.Integer, nullable=False)  # 1 to 10
    journal_entry = db.Column(db.Text, nullable=True)
    breathing_minutes = db.Column(db.Integer, nullable=False, default=0)
    meditation_minutes = db.Column(db.Integer, nullable=False, default=0)
    logged_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False, index=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False)


class VitalRecord(db.Model):
    __tablename__ = "vital_records"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    vital_type = db.Column(
        db.String(50), nullable=False, index=True
    )  # weight, bp, heart_rate, spo2, temperature, glucose
    value_primary = db.Column(db.Float, nullable=False)
    value_secondary = db.Column(db.Float, nullable=True)  # e.g., diastolic BP
    unit = db.Column(db.String(20), nullable=False)
    is_out_of_range = db.Column(db.Boolean, default=False, nullable=False)
    notes = db.Column(db.Text, nullable=True)
    recorded_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False, index=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False)
