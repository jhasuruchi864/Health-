import { useEffect, useState } from "react";
import { BarChart3, Download } from "lucide-react";
import { apiRequest } from "../api/client";

export default function Reports() {
  const [counts, setCounts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/reports/summary")
      .then((d) => setCounts(d.counts))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold gradient-text flex items-center gap-2">
          <BarChart3 size={24} className="text-[#38BDF8]" /> Reports &amp; Analytics
        </h1>
        <a
          href="/api/reports/export/csv"
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm flex items-center gap-2"
        >
          <Download size={16} /> Export CSV
        </a>
      </div>

      {error && <div className="p-3 rounded-xl bg-[#FB7185]/10 text-[#FB7185] text-sm">{error}</div>}

      {counts && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Object.entries(counts).map(([key, val]) => (
            <div key={key} className="glass-card rounded-2xl p-5">
              <p className="text-xs text-[#9699A8] uppercase">{key.replace("_", " ")}</p>
              <p className="text-2xl font-bold mt-1 font-heading">{val}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
