import { useEffect, useState } from "react";
import { Utensils, Trash2 } from "lucide-react";
import { apiRequest } from "../api/client";

export default function Nutrition() {
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({
    meal_type: "breakfast",
    food_name: "",
    portion: "",
    calories: "",
    protein_g: "",
    carbs_g: "",
    fats_g: "",
  });
  const [error, setError] = useState("");

  const load = () => {
    apiRequest("/nutrition")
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
      await apiRequest("/nutrition", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          calories: Number(form.calories || 0),
          protein_g: Number(form.protein_g || 0),
          carbs_g: Number(form.carbs_g || 0),
          fats_g: Number(form.fats_g || 0),
        }),
      });
      setForm({
        meal_type: "breakfast",
        food_name: "",
        portion: "",
        calories: "",
        protein_g: "",
        carbs_g: "",
        fats_g: "",
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    await apiRequest(`/nutrition/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold gradient-text">Food &amp; Nutrition</h1>
      {error && <div className="p-3 rounded-xl bg-[#FB7185]/10 text-[#FB7185] text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <select
          value={form.meal_type}
          onChange={(e) => setForm({ ...form, meal_type: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        >
          <option value="breakfast">Breakfast</option>
          <option value="lunch">Lunch</option>
          <option value="dinner">Dinner</option>
          <option value="snack">Snack</option>
        </select>
        <input
          required
          placeholder="Food name"
          value={form.food_name}
          onChange={(e) => setForm({ ...form, food_name: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          placeholder="Portion (e.g. 1 bowl)"
          value={form.portion}
          onChange={(e) => setForm({ ...form, portion: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Calories (kcal)"
          value={form.calories}
          onChange={(e) => setForm({ ...form, calories: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Protein (g)"
          value={form.protein_g}
          onChange={(e) => setForm({ ...form, protein_g: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Carbs (g)"
          value={form.carbs_g}
          onChange={(e) => setForm({ ...form, carbs_g: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Fats (g)"
          value={form.fats_g}
          onChange={(e) => setForm({ ...form, fats_g: e.target.value })}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm py-2"
        >
          Add Meal
        </button>
      </form>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Utensils size={18} className="text-[#FBBF24]" /> Meal History
        </h2>
        {logs.length === 0 ? (
          <p className="text-sm text-[#9699A8]">No meals logged yet.</p>
        ) : (
          <ul className="space-y-2">
            {logs.map((l) => (
              <li key={l.id} className="flex items-center justify-between p-3 rounded-xl bg-[#151720] text-sm">
                <div>
                  <span className="capitalize text-xs text-[#A78BFA] mr-2">[{l.meal_type}]</span>
                  <span className="font-medium">{l.food_name}</span>
                  <span className="text-xs text-[#9699A8] ml-2">
                    {l.calories} kcal · P {l.protein_g}g · C {l.carbs_g}g · F {l.fats_g}g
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
