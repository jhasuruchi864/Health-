import { useEffect, useState } from "react";
import { Pill, Trash2, Check } from "lucide-react";
import { apiRequest } from "../api/client";

export default function Medications() {
  const [meds, setMeds] = useState([]);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("Once daily");
  const [error, setError] = useState("");

  const load = () => {
    apiRequest("/medications")
      .then((d) => setMeds(d.medications))
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/medications", {
        method: "POST",
        body: JSON.stringify({ name, dosage, frequency }),
      });
      setName("");
      setDosage("");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const markTaken = async (id) => {
    await apiRequest(`/medications/${id}/log`, {
      method: "POST",
      body: JSON.stringify({ status: "taken" }),
    });
    load();
  };

  const remove = async (id) => {
    await apiRequest(`/medications/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold gradient-text">Medication &amp; Reminders</h1>
      {error && <div className="p-3 rounded-xl bg-[#FB7185]/10 text-[#FB7185] text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <input
          required
          placeholder="Medicine name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Dosage (e.g. 500mg)"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          required
          placeholder="Frequency"
          value={frequency}
          onChange={(e) => setFrequency(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm py-2"
        >
          Add Medicine
        </button>
      </form>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Pill size={18} className="text-[#34D399]" /> Active Medications
        </h2>
        {meds.length === 0 ? (
          <p className="text-sm text-[#9699A8]">No medications added yet.</p>
        ) : (
          <ul className="space-y-2">
            {meds.map((m) => (
              <li key={m.id} className="flex items-center justify-between p-3 rounded-xl bg-[#151720] text-sm">
                <div>
                  <span className="font-medium">{m.name}</span>
                  <span className="text-xs text-[#9699A8] ml-3">
                    {m.dosage} · {m.frequency}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => markTaken(m.id)}
                    className="px-2.5 py-1 rounded-lg bg-[#34D399]/15 text-[#34D399] text-xs flex items-center gap-1"
                  >
                    <Check size={14} /> Taken
                  </button>
                  <button onClick={() => remove(m.id)} className="text-[#FB7185]">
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
