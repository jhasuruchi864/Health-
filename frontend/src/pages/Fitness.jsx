import { useEffect, useState } from "react";
import { Activity, Trash2 } from "lucide-react";
import { apiRequest } from "../api/client";

export default function Fitness() {
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({
    activity_type: "Walking",
    steps: "",
    distance_km: "",
    duration_minutes: "",
    calories_burned: "",
    source: "manual",
  });
  const [error, setError] = useState("");

  const load = () => {
    apiRequest("/fitness")
      .then((d) => setLogs(d.logs))
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/fitness", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          steps: Number(form.steps || 0),
          distance_km: Number(form.distance_km || 0),
          duration_minutes: Number(form.duration_minutes || 0),
          calories_burned: Number(form.calories_burned || 0),
        }),
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    await apiRequest(`/fitness/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold gradient-text">Fitness &amp; Activity</h1>
      {error && <div className="p-3 rounded-xl bg-[#FB7185]/10 text-[#FB7185] text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <input
          required
          placeholder="Workout / Activity type"
          value={form.activity_type}
          onChange={(e) => setForm({ ...form, activity_type: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Steps"
          value={form.steps}
          onChange={(e) => setForm({ ...form, steps: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          step="0.1"
          placeholder="Distance (km)"
          value={form.distance_km}
          onChange={(e) => setForm({ ...form, distance_km: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Duration (min)"
          value={form.duration_minutes}
          onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Calories burned"
          value={form.calories_burned}
          onChange={(e) => setForm({ ...form, calories_burned: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <select
          value={form.source}
          onChange={(e) => setForm({ ...form, source: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        >
          <option value="manual">Manual Entry</option>
          <option value="wearable">Wearable Import</option>
        </select>
        <button
          type="submit"
          className="md:col-span-3 py-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm"
        >
          Log Activity
        </button>
      </form>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Activity size={18} className="text-[#34D399]" /> Activity History
        </h2>
        {logs.length === 0 ? (
          <p className="text-sm text-[#9699A8]">No activities logged yet.</p>
        ) : (
          <ul className="space-y-2">
            {logs.map((l) => (
              <li key={l.id} className="flex items-center justify-between p-3 rounded-xl bg-[#151720] text-sm">
                <div>
                  <span className="font-medium">{l.activity_type}</span>
                  <span className="text-xs text-[#38BDF8] ml-2">({l.source})</span>
                  <span className="text-xs text-[#9699A8] ml-3">
                    {l.steps} steps · {l.distance_km} km · {l.duration_minutes} min · {l.calories_burned} kcal
                  </span>
                </div>
                <button onClick={() => remove(l.id)} className="text-[#FB7185]">
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
