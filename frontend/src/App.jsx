import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import Hydration from "./pages/Hydration";
import Nutrition from "./pages/Nutrition";
import Sleep from "./pages/Sleep";
import Fitness from "./pages/Fitness";
import WomensHealth from "./pages/WomensHealth";
import MentalWellness from "./pages/MentalWellness";
import Vitals from "./pages/Vitals";
import Medications from "./pages/Medications";
import MedicalVault from "./pages/MedicalVault";
import AICompanion from "./pages/AICompanion";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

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
            <Route index element={<Dashboard />} />
            <Route path="hydration" element={<Hydration />} />
            <Route path="nutrition" element={<Nutrition />} />
            <Route path="sleep" element={<Sleep />} />
            <Route path="fitness" element={<Fitness />} />
            <Route path="womens-health" element={<WomensHealth />} />
            <Route path="mental-wellness" element={<MentalWellness />} />
            <Route path="vitals" element={<Vitals />} />
            <Route path="medications" element={<Medications />} />
            <Route path="vault" element={<MedicalVault />} />
            <Route path="ai-companion" element={<AICompanion />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
