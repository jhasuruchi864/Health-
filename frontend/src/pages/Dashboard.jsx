import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Droplets, Flame, Moon, Footprints, Sparkles, Bell } from "lucide-react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/dashboard")
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-[#9699A8]">Loading your health overview...</div>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-[#FB7185]/10 border border-[#FB7185]/30 text-[#FB7185] text-sm">
        {error}
      </div>
    );
  }

  const cards = [
    {
      label: "Water Today",
      value: `${data?.water_ml || 0} ml`,
      icon: Droplets,
      color: "text-[#38BDF8]",
      to: "/hydration",
    },
    {
      label: "Calories",
      value: `${data?.nutrition?.calories || 0} kcal`,
      icon: Flame,
      color: "text-[#FBBF24]",
      to: "/nutrition",
    },
    {
      label: "Last Sleep",
      value: data?.sleep?.duration_minutes
        ? `${Math.floor(data.sleep.duration_minutes / 60)}h ${data.sleep.duration_minutes % 60}m`
        : "No log",
      icon: Moon,
      color: "text-[#A78BFA]",
      to: "/sleep",
    },
    {
      label: "Steps Today",
      value: `${data?.activity?.steps || 0}`,
      icon: Footprints,
      color: "text-[#34D399]",
      to: "/fitness",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">
          Welcome back, <span className="gradient-text">{user?.profile?.full_name || "User"}</span>
        </h1>
        <p className="text-sm text-[#9699A8] mt-1">
          Daily overview for {data?.date || new Date().toISOString().slice(0, 10)}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon, color, to }) => (
          <Link
            key={label}
            to={to}
            className="glass-card glass-card-hover rounded-2xl p-5 flex items-center justify-between"
          >
            <div>
              <p className="text-xs text-[#9699A8]">{label}</p>
              <p className="text-2xl font-bold mt-1 font-heading">{value}</p>
            </div>
            <div className={`p-3 rounded-xl bg-white/5 ${color}`}>
              <Icon size={22} />
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Bell size={18} className="text-[#38BDF8]" />
            <h2 className="text-lg font-semibold">Upcoming Reminders</h2>
          </div>
          {data?.upcoming_reminders?.length ? (
            <ul className="space-y-2">
              {data.upcoming_reminders.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#151720] text-sm"
                >
                  <span>{r.title}</span>
                  <span className="text-xs text-[#9699A8]">
                    {new Date(r.remind_at).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#9699A8]">No upcoming reminders.</p>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={18} className="text-[#A78BFA]" />
            <h2 className="text-lg font-semibold">Recent AI Insights</h2>
          </div>
          {data?.ai_insights?.length ? (
            <ul className="space-y-3">
              {data.ai_insights.map((i) => (
                <li key={i.id} className="p-3 rounded-xl bg-[#151720] text-sm text-[#F5F5F7]">
                  {i.insight_text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#9699A8]">
              Ask the{" "}
              <Link to="/ai-companion" className="text-[#A78BFA] hover:underline">
                AI Companion
              </Link>{" "}
              a question to generate personalized insights.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
