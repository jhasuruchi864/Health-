import { useEffect, useState } from "react";
import { Brain, Trash2 } from "lucide-react";
import { apiRequest } from "../api/client";

export default function MentalWellness() {
  const [logs, setLogs] = useState([]);
  const [mood, setMood] = useState("Calm");
  const [stress, setStress] = useState(3);
  const [energy, setEnergy] = useState(7);
  const [journal, setJournal] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    apiRequest("/mental-wellness")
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
      await apiRequest("/mental-wellness", {
        method: "POST",
        body: JSON.stringify({
          mood,
          stress_level: Number(stress),
          energy_level: Number(energy),
          journal_entry: journal,
        }),
      });
      setJournal("");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    await apiRequest(`/mental-wellness/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold gradient-text">Mental Wellness</h1>
      {error && <div className="p-3 rounded-xl bg-[#FB7185]/10 text-[#FB7185] text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <select
          value={mood}
          onChange={(e) => setMood(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        >
          <option value="Calm">Calm</option>
          <option value="Happy">Happy</option>
          <option value="Focused">Focused</option>
          <option value="Anxious">Anxious</option>
          <option value="Tired">Tired</option>
        </select>
        <input
          type="number"
          min={1}
          max={10}
          placeholder="Stress (1-10)"
          value={stress}
          onChange={(e) => setStress(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          min={1}
          max={10}
          placeholder="Energy (1-10)"
          value={energy}
          onChange={(e) => setEnergy(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm py-2"
        >
          Log Mood
        </button>
        <textarea
          placeholder="Personal journal entry..."
          value={journal}
          onChange={(e) => setJournal(e.target.value)}
          className="md:col-span-4 bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
          rows={2}
        />
      </form>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Brain size={18} className="text-[#A78BFA]" /> Mood History
        </h2>
        {logs.length === 0 ? (
          <p className="text-sm text-[#9699A8]">No mood entries yet.</p>
        ) : (
          <ul className="space-y-2">
            {logs.map((l) => (
              <li key={l.id} className="flex items-center justify-between p-3 rounded-xl bg-[#151720] text-sm">
                <div>
                  <span className="font-medium">{l.mood}</span>
                  <span className="text-xs text-[#9699A8] ml-3">
                    Stress: {l.stress_level}/10 · Energy: {l.energy_level}/10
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
