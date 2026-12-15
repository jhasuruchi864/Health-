import { useEffect, useState } from "react";
import { HeartPulse, Trash2 } from "lucide-react";
import { apiRequest } from "../api/client";

export default function Vitals() {
  const [records, setRecords] = useState([]);
  const [vitalType, setVitalType] = useState("weight");
  const [primary, setPrimary] = useState("");
  const [secondary, setSecondary] = useState("");
  const [unit, setUnit] = useState("kg");
  const [error, setError] = useState("");

  const load = () => {
    apiRequest("/vitals")
      .then((d) => setRecords(d.records))
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/vitals", {
        method: "POST",
        body: JSON.stringify({
          vital_type: vitalType,
          value_primary: Number(primary),
          value_secondary: secondary ? Number(secondary) : null,
          unit,
        }),
      });
      setPrimary("");
      setSecondary("");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    await apiRequest(`/vitals/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold gradient-text">Body &amp; Vitals</h1>
      {error && <div className="p-3 rounded-xl bg-[#FB7185]/10 text-[#FB7185] text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 grid grid-cols-1 md:grid-cols-5 gap-4">
        <select
          value={vitalType}
          onChange={(e) => setVitalType(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        >
          <option value="weight">Weight</option>
          <option value="bp">Blood Pressure</option>
          <option value="heart_rate">Heart Rate</option>
          <option value="spo2">Blood Oxygen (SpO2)</option>
          <option value="temperature">Temperature</option>
          <option value="glucose">Blood Glucose</option>
        </select>
        <input
          type="number"
          step="0.1"
          required
          placeholder="Primary value"
          value={primary}
          onChange={(e) => setPrimary(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          step="0.1"
          placeholder="Secondary (e.g. diastolic)"
          value={secondary}
          onChange={(e) => setSecondary(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Unit (kg, mmHg, bpm...)"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm py-2"
        >
          Add Record
        </button>
      </form>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <HeartPulse size={18} className="text-[#FB7185]" /> Vitals History
        </h2>
        {records.length === 0 ? (
          <p className="text-sm text-[#9699A8]">No vital records yet.</p>
        ) : (
          <ul className="space-y-2">
            {records.map((r) => (
              <li key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-[#151720] text-sm">
                <div>
                  <span className="uppercase text-xs text-[#38BDF8] mr-2">{r.vital_type}</span>
                  <span className="font-medium">
                    {r.value_primary}
                    {r.value_secondary ? `/${r.value_secondary}` : ""} {r.unit}
                  </span>
                  {r.is_out_of_range && (
                    <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-[#FBBF24]/15 text-[#FBBF24]">
                      Out of range (informational)
                    </span>
                  )}
                </div>
                <button onClick={() => remove(r.id)} className="text-[#FB7185]">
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
