import unittest
from app import create_app
from app.extensions import db
from config import Config


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    WTF_CSRF_ENABLED = False


class VitaSyncAPITestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app(TestConfig)
        self.client = self.app.test_client()
        with self.app.app_context():
            db.create_all()

    def tearDown(self):
        with self.app.app_context():
            db.session.remove()
            db.drop_all()

    def _register_and_login(self, email="user1@example.com", name="User One"):
        res = self.client.post(
            "/api/auth/register",
            json={"full_name": name, "email": email, "password": "Password123!"},
        )
        self.assertEqual(res.status_code, 201)
        return res

    def test_health_check(self):
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.get_json()["status"], "ok")

    def test_auth_required_on_private_routes(self):
        res = self.client.get("/api/dashboard")
        self.assertEqual(res.status_code, 401)

    def test_full_user_flow_and_ownership_isolation(self):
        self._register_and_login("alice@example.com", "Alice")

        # Water CRUD
        w_res = self.client.post("/api/water", json={"amount_ml": 500})
        self.assertEqual(w_res.status_code, 201)
        water_id = w_res.get_json()["log"]["id"]

        # Nutrition
        n_res = self.client.post(
            "/api/nutrition",
            json={"meal_type": "breakfast", "food_name": "Oats", "calories": 320},
        )
        self.assertEqual(n_res.status_code, 201)

        # Dashboard aggregation reflects real logged data
        dash = self.client.get("/api/dashboard")
        self.assertEqual(dash.status_code, 200)
        self.assertEqual(dash.get_json()["water_ml"], 500)
        self.assertEqual(dash.get_json()["nutrition"]["calories"], 320.0)

        # CSV export
        csv_res = self.client.get("/api/reports/export/csv")
        self.assertEqual(csv_res.status_code, 200)
        self.assertIn(b"Water", csv_res.data)

        # AI Companion
        ai_res = self.client.post("/api/ai/chat", json={"question": "How is my hydration?"})
        self.assertEqual(ai_res.status_code, 200)
        self.assertIn("500 ml", ai_res.get_json()["reply"])

        # Logout and login as Bob to verify ownership isolation
        self.client.post("/api/auth/logout")
        self._register_and_login("bob@example.com", "Bob")
        del_res = self.client.delete(f"/api/water/{water_id}")
        self.assertEqual(del_res.status_code, 404)

    def test_vitals_out_of_range_and_medications(self):
        self._register_and_login("carol@example.com", "Carol")

        # Out-of-range blood pressure
        v_res = self.client.post(
            "/api/vitals",
            json={"vital_type": "bp", "value_primary": 150, "value_secondary": 95, "unit": "mmHg"},
        )
        self.assertEqual(v_res.status_code, 201)
        self.assertTrue(v_res.get_json()["record"]["is_out_of_range"])

        # Medication create + log taken
        m_res = self.client.post(
            "/api/medications",
            json={"name": "Vitamin D", "dosage": "1000 IU", "frequency": "Daily"},
        )
        self.assertEqual(m_res.status_code, 201)
        med_id = m_res.get_json()["medication"]["id"]

        log_res = self.client.post(f"/api/medications/{med_id}/log", json={"status": "taken"})
        self.assertEqual(log_res.status_code, 201)


if __name__ == "__main__":
    unittest.main()
