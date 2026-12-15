import { useState } from "react";
import { Settings as SettingsIcon } from "lucide-react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Settings() {
  const { user, setUser, logout } = useAuth();
  const [fullName, setFullName] = useState(user?.profile?.full_name || "");
  const [heightCm, setHeightCm] = useState(user?.profile?.height_cm || "");
  const [womensEnabled, setWomensEnabled] = useState(
    user?.profile?.womens_health_enabled ?? true
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const data = await apiRequest("/profile", {
        method: "PUT",
        body: JSON.stringify({
          full_name: fullName,
          height_cm: heightCm ? Number(heightCm) : null,
          womens_health_enabled: womensEnabled,
        }),
      });
      setUser(data.user);
      setMessage("Profile settings saved.");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Permanently delete your account and all health records?")) return;
    await apiRequest("/profile/account", { method: "DELETE" });
    await logout();
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold gradient-text flex items-center gap-2">
        <SettingsIcon size={24} className="text-[#A78BFA]" /> Profile &amp; Settings
      </h1>

      {message && (
        <div className="p-3 rounded-xl bg-[#34D399]/10 text-[#34D399] text-sm">{message}</div>
      )}
      {error && <div className="p-3 rounded-xl bg-[#FB7185]/10 text-[#FB7185] text-sm">{error}</div>}

      <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-xs text-[#9699A8] mb-1">Full Name</label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[#9699A8] mb-1">Height (cm)</label>
          <input
            type="number"
            value={heightCm}
            onChange={(e) => setHeightCm(e.target.value)}
            className="w-full bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={womensEnabled}
            onChange={(e) => setWomensEnabled(e.target.checked)}
          />
          <span>Enable Women&apos;s Health Module</span>
        </label>
        <button
          type="submit"
          className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm"
        >
          Save Changes
        </button>
      </form>

      <div className="glass-card rounded-2xl p-6 border border-[#FB7185]/30">
        <h2 className="text-base font-semibold text-[#FB7185] mb-2">Danger Zone</h2>
        <p className="text-xs text-[#9699A8] mb-4">
          Permanently delete your account and all associated health records.
        </p>
        <button
          onClick={handleDeleteAccount}
          className="px-4 py-2 rounded-xl bg-[#FB7185]/15 text-[#FB7185] border border-[#FB7185]/30 text-sm font-medium"
        >
          Delete Account
        </button>
      </div>
    </div>
  );
}
