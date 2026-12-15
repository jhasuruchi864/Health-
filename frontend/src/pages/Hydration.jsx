import { useEffect, useState } from "react";
import { Droplets, Trash2, Plus } from "lucide-react";
import { apiRequest } from "../api/client";

export default function Hydration() {
  const [logs, setLogs] = useState([]);
  const [amount, setAmount] = useState(250);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    apiRequest("/water")
      .then((d) => setLogs(d.logs))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const addWater = async (ml) => {
    setError("");
    try {
      await apiRequest("/water", {
        method: "POST",
        body: JSON.stringify({ amount_ml: Number(ml) }),
      });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const removeLog = async (id) => {
    await apiRequest(`/water/${id}`, { method: "DELETE" });
    load();
  };

  const totalMl = logs.reduce((acc, l) => acc + l.amount_ml, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Hydration Tracker</h1>
          <p className="text-sm text-[#9699A8]">Total logged: {totalMl} ml</p>
        </div>
        <div className="flex items-center gap-2">
          {[250, 500, 750].map((ml) => (
            <button
              key={ml}
              onClick={() => addWater(ml)}
              className="px-3 py-2 rounded-xl bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30 text-sm font-medium hover:bg-[#38BDF8]/25"
            >
              +{ml} ml
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[#FB7185]/10 text-[#FB7185] text-sm">{error}</div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          addWater(amount);
        }}
        className="glass-card rounded-2xl p-5 flex flex-wrap items-end gap-4"
      >
        <div>
          <label className="block text-xs text-[#9699A8] mb-1">Custom Amount (ml)</label>
          <input
            type="number"
            min={1}
            max={5000}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="bg-[#151720] border border-white/10 rounded-xl px-4 py-2 text-sm text-[#F5F5F7]"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm flex items-center gap-1.5"
        >
          <Plus size={16} /> Log Water
        </button>
      </form>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Droplets size={18} className="text-[#38BDF8]" /> History
        </h2>
        {loading ? (
          <p className="text-sm text-[#9699A8]">Loading...</p>
        ) : logs.length === 0 ? (
          <p className="text-sm text-[#9699A8]">No water entries yet.</p>
        ) : (
          <ul className="space-y-2">
            {logs.map((l) => (
              <li
                key={l.id}
                className="flex items-center justify-between p-3 rounded-xl bg-[#151720] text-sm"
              >
                <span className="font-medium">{l.amount_ml} ml</span>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-[#9699A8]">
                    {new Date(l.logged_at).toLocaleString()}
                  </span>
                  <button
                    onClick={() => removeLog(l.id)}
                    className="text-[#FB7185] hover:opacity-80"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
