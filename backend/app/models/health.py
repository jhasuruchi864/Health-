from app.extensions import db
from app.models.user import utc_now


class DailyHealth(db.Model):
    __tablename__ = "daily_health"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    log_date = db.Column(db.Date, nullable=False, index=True)
    wellness_score = db.Column(db.Integer, nullable=True)
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )

    __table_args__ = (
        db.UniqueConstraint("user_id", "log_date", name="uq_daily_health_user_date"),
    )


class WaterLog(db.Model):
    __tablename__ = "water_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    amount_ml = db.Column(db.Integer, nullable=False)
    logged_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False, index=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False)


class FoodLog(db.Model):
    __tablename__ = "food_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    meal_type = db.Column(db.String(30), nullable=False)  # breakfast, lunch, dinner, snack
    food_name = db.Column(db.String(200), nullable=False)
    portion = db.Column(db.String(100), nullable=True)
    calories = db.Column(db.Float, nullable=False, default=0.0)
    protein_g = db.Column(db.Float, nullable=False, default=0.0)
    carbs_g = db.Column(db.Float, nullable=False, default=0.0)
    fats_g = db.Column(db.Float, nullable=False, default=0.0)
    logged_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False, index=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False)


class SleepLog(db.Model):
    __tablename__ = "sleep_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    bedtime = db.Column(db.DateTime(timezone=True), nullable=False)
    wake_time = db.Column(db.DateTime(timezone=True), nullable=False)
    duration_minutes = db.Column(db.Integer, nullable=False)
    quality_rating = db.Column(db.Integer, nullable=False)  # 1 to 5
    notes = db.Column(db.Text, nullable=True)
    log_date = db.Column(db.Date, nullable=False, index=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False)


class ActivityLog(db.Model):
    __tablename__ = "activity_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    activity_type = db.Column(db.String(80), nullable=False)
    steps = db.Column(db.Integer, nullable=False, default=0)
    distance_km = db.Column(db.Float, nullable=False, default=0.0)
    duration_minutes = db.Column(db.Integer, nullable=False, default=0)
    calories_burned = db.Column(db.Float, nullable=False, default=0.0)
    source = db.Column(db.String(30), nullable=False, default="manual")  # manual | wearable
    logged_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False, index=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utc_now, nullable=False)
