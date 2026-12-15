import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, Mail, User, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(fullName, email, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101116] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-card rounded-2xl p-8"
      >
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold gradient-text">Create Account</h1>
          <p className="text-sm text-[#9699A8] mt-2">
            Start tracking your personal health with VitaSync
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#FB7185]/10 border border-[#FB7185]/30 text-[#FB7185] text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#9699A8] mb-1.5">Full Name</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-3.5 text-[#9699A8]" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Morgan"
                className="w-full bg-[#151720] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#F5F5F7] focus:outline-none focus:border-[#A78BFA]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9699A8] mb-1.5">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-3.5 text-[#9699A8]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#151720] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#F5F5F7] focus:outline-none focus:border-[#A78BFA]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9699A8] mb-1.5">
              Password <span className="text-[#A78BFA]">(minimum 8 characters)</span>
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-3.5 text-[#9699A8]" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#151720] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#F5F5F7] focus:outline-none focus:border-[#A78BFA]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#101116] font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <span>{submitting ? "Creating account..." : "Create Account"}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#9699A8]">
          Already have an account?{" "}
          <Link to="/login" className="text-[#A78BFA] hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
