import { useState } from "react";
import { Bot, Send } from "lucide-react";
import { apiRequest } from "../api/client";

export default function AICompanion() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    const q = question.trim();
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setQuestion("");
    setLoading(true);
    try {
      const data = await apiRequest("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ question: q }),
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.reply, disclaimer: data.disclaimer },
      ]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "assistant", text: err.message }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold gradient-text flex items-center gap-2">
          <Bot size={24} className="text-[#A78BFA]" /> AI Health Companion
        </h1>
        <p className="text-xs text-[#9699A8] mt-1">
          Insights are grounded strictly in your logged VitaSync data and do not replace medical advice.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-4 min-h-[320px] flex flex-col justify-between">
        <div className="space-y-3 overflow-y-auto max-h-[420px]">
          {messages.length === 0 ? (
            <p className="text-sm text-[#9699A8]">
              Ask about your hydration, sleep patterns, or activity summary.
            </p>
          ) : (
            messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl text-sm ${
                  m.role === "user"
                    ? "bg-[#A78BFA]/15 border border-[#A78BFA]/30 ml-auto max-w-xl"
                    : "bg-[#151720] max-w-2xl"
                }`}
              >
                <p>{m.text}</p>
                {m.disclaimer && <p className="text-xs text-[#9699A8] mt-2">{m.disclaimer}</p>}
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSend} className="flex gap-3 pt-2 border-t border-white/5">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask VitaSync AI about your health data..."
            className="flex-1 bg-[#151720] border border-white/10 rounded-xl px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm flex items-center gap-1.5"
          >
            <Send size={16} /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
