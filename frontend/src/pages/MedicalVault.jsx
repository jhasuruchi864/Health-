import { useEffect, useState } from "react";
import { FolderLock, Download, Trash2 } from "lucide-react";
import { apiRequest } from "../api/client";

export default function MedicalVault() {
  const [docs, setDocs] = useState([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("lab_report");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    apiRequest("/vault")
      .then((d) => setDocs(d.documents))
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setError("");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title || file.name);
    formData.append("category", category);

    try {
      await apiRequest("/vault", { method: "POST", body: formData });
      setTitle("");
      setFile(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    await apiRequest(`/vault/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold gradient-text">Private Medical Vault</h1>
      {error && <div className="p-3 rounded-xl bg-[#FB7185]/10 text-[#FB7185] text-sm">{error}</div>}

      <form onSubmit={handleUpload} className="glass-card rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <input
          placeholder="Document title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-[#151720] border border-white/10 rounded-xl px-3 py-2 text-sm"
        >
          <option value="lab_report">Lab Report</option>
          <option value="prescription">Prescription</option>
          <option value="imaging">Imaging</option>
          <option value="other">Other</option>
        </select>
        <input
          type="file"
          required
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="text-sm text-[#9699A8]"
        />
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm py-2"
        >
          Upload Record
        </button>
      </form>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <FolderLock size={18} className="text-[#A78BFA]" /> Stored Documents
        </h2>
        {docs.length === 0 ? (
          <p className="text-sm text-[#9699A8]">No medical documents uploaded yet.</p>
        ) : (
          <ul className="space-y-2">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center justify-between p-3 rounded-xl bg-[#151720] text-sm">
                <div>
                  <span className="font-medium">{d.title}</span>
                  <span className="text-xs text-[#9699A8] ml-3">[{d.category}]</span>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={`/api/vault/${d.id}/download`}
                    className="text-[#38BDF8] hover:opacity-80"
                    title="Download"
                  >
                    <Download size={16} />
                  </a>
                  <button onClick={() => remove(d.id)} className="text-[#FB7185]">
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
