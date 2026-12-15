import { useEffect, useState } from "react";
import { Moon, Trash2 } from "lucide-react";
import { apiRequest } from "../api/client";

export default function Sleep() {
  const [logs, setLogs] = useState([]);
  const [bedtime, setBedtime] = useState("");
  const [wakeTime, setWakeTime] = useState("");
  const [quality, setQuality] = useState(4);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    apiRequest("/sleep")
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
      await apiRequest("/sleep", {
        method: "POST",
        body: JSON.stringify({
          bedtime,
          wake_time: wakeTime,
          quality_rating: Number(quality),
          notes,
        }),
      });
      setNotes("");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    await apiRequest(`/sleep/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold gradient-text">Sleep Tracker</h1>
      {error && <div className="p-3 rounded-xl bg-[#FB7185]/10 text-[#FB7185] text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs text-[#9699A8] mb-1">Bedtime</label>
          <input
            type="datetime-local"
            required
            value={bedtime}
            onChange={(e) => setBedtime(e.target.value)}
            className="w-full bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[#9699A8] mb-1">Wake-up Time</label>
          <input
            type="datetime-local"
            required
            value={wakeTime}
            onChange={(e) => setWakeTime(e.target.value)}
            className="w-full bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[#9699A8] mb-1">Quality (1–5)</label>
          <input
            type="number"
            min={1}
            max={5}
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
            className="w-full bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm"
          >
            Log Sleep
          </button>
        </div>
      </form>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Moon size={18} className="text-[#A78BFA]" /> Sleep History
        </h2>
        {logs.length === 0 ? (
          <p className="text-sm text-[#9699A8]">No sleep logs yet.</p>
        ) : (
          <ul className="space-y-2">
            {logs.map((l) => (
              <li key={l.id} className="flex items-center justify-between p-3 rounded-xl bg-[#151720] text-sm">
                <div>
                  <span className="font-medium">
                    {Math.floor(l.duration_minutes / 60)}h {l.duration_minutes % 60}m
                  </span>
                  <span className="text-xs text-[#9699A8] ml-3">
                    Quality: {l.quality_rating}/5 · {l.log_date}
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
