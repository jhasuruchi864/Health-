import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";

function ModulePlaceholder({ title }) {
  return (
    <div className="glass-card rounded-2xl p-8">
      <h2 className="text-2xl font-bold gradient-text mb-2">{title}</h2>
      <p className="text-sm text-[#9699A8]">
        Module shell ready. Full interactive UI &amp; API integration coming in Phase 4.
      </p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ModulePlaceholder title="Dashboard" />} />
            <Route path="hydration" element={<ModulePlaceholder title="Hydration Tracker" />} />
            <Route path="nutrition" element={<ModulePlaceholder title="Nutrition Tracker" />} />
            <Route path="sleep" element={<ModulePlaceholder title="Sleep Tracker" />} />
            <Route path="fitness" element={<ModulePlaceholder title="Fitness & Activity" />} />
            <Route path="womens-health" element={<ModulePlaceholder title="Women's Health" />} />
            <Route path="mental-wellness" element={<ModulePlaceholder title="Mental Wellness" />} />
            <Route path="vitals" element={<ModulePlaceholder title="Body & Vitals" />} />
            <Route path="medications" element={<ModulePlaceholder title="Medication & Reminders" />} />
            <Route path="vault" element={<ModulePlaceholder title="Private Medical Vault" />} />
            <Route path="ai-companion" element={<ModulePlaceholder title="AI Health Companion" />} />
            <Route path="reports" element={<ModulePlaceholder title="Reports & Analytics" />} />
            <Route path="settings" element={<ModulePlaceholder title="Profile & Settings" />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
