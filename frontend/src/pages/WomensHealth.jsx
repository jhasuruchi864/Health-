import { useEffect, useState } from "react";
import { HeartHandshake, Trash2 } from "lucide-react";
import { apiRequest } from "../api/client";

export default function WomensHealth() {
  const [data, setData] = useState({ enabled: true, logs: [], estimated_next_period: null, disclaimer: "" });
  const [startDate, setStartDate] = useState("");
  const [flowLevel, setFlowLevel] = useState("medium");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    apiRequest("/womens-health")
      .then(setData)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  if (!data.enabled) {
    return (
      <div className="glass-card rounded-2xl p-6">
        <h1 className="text-2xl font-bold gradient-text mb-2">Women&apos;s Health</h1>
        <p className="text-sm text-[#9699A8]">
          This module is currently disabled in Profile &amp; Settings.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/womens-health", {
        method: "POST",
        body: JSON.stringify({ start_date: startDate, flow_level: flowLevel, notes }),
      });
      setStartDate("");
      setNotes("");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    await apiRequest(`/womens-health/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold gradient-text">Women&apos;s Health</h1>
        {data.estimated_next_period && (
          <p className="text-sm text-[#A78BFA] mt-1">
            Estimated next period: {data.estimated_next_period} (Estimate only)
          </p>
        )}
        {data.disclaimer && <p className="text-xs text-[#9699A8] mt-1">{data.disclaimer}</p>}
      </div>

      {error && <div className="p-3 rounded-xl bg-[#FB7185]/10 text-[#FB7185] text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <input
          type="date"
          required
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <select
          value={flowLevel}
          onChange={(e) => setFlowLevel(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        >
          <option value="spotting">Spotting</option>
          <option value="light">Light</option>
          <option value="medium">Medium</option>
          <option value="heavy">Heavy</option>
        </select>
        <input
          placeholder="Notes / PMS journal"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm py-2"
        >
          Log Cycle
        </button>
      </form>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <HeartHandshake size={18} className="text-[#FB7185]" /> Cycle History
        </h2>
        {data.logs.length === 0 ? (
          <p className="text-sm text-[#9699A8]">No cycle entries yet.</p>
        ) : (
          <ul className="space-y-2">
            {data.logs.map((l) => (
              <li key={l.id} className="flex items-center justify-between p-3 rounded-xl bg-[#151720] text-sm">
                <div>
                  <span className="font-medium">{l.start_date}</span>
                  <span className="text-xs text-[#9699A8] ml-3">Flow: {l.flow_level || "N/A"}</span>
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
