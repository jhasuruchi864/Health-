import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Droplets,
  Utensils,
  Moon,
  Activity,
  HeartHandshake,
  Brain,
  HeartPulse,
  Pill,
  FolderLock,
  Bot,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/hydration", label: "Hydration", icon: Droplets },
  { to: "/nutrition", label: "Nutrition", icon: Utensils },
  { to: "/sleep", label: "Sleep", icon: Moon },
  { to: "/fitness", label: "Fitness", icon: Activity },
  { to: "/womens-health", label: "Women's Health", icon: HeartHandshake },
  { to: "/mental-wellness", label: "Mental Wellness", icon: Brain },
  { to: "/vitals", label: "Body & Vitals", icon: HeartPulse },
  { to: "/medications", label: "Medication", icon: Pill },
  { to: "/vault", label: "Medical Vault", icon: FolderLock },
  { to: "/ai-companion", label: "AI Companion", icon: Bot },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/settings", label: "Profile & Settings", icon: Settings },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#151720] border-r border-white/5 w-64">
      <div className="p-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight gradient-text">VitaSync</h1>
          <p className="text-xs text-[#9699A8]">Personal AI Health</p>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-[#9699A8] hover:text-white"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[#A78BFA]/15 text-[#A78BFA] border border-[#A78BFA]/30"
                  : "text-[#9699A8] hover:text-[#F5F5F7] hover:bg-white/5"
              }`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="mb-3 px-2">
          <p className="text-sm font-medium text-[#F5F5F7] truncate">
            {user?.profile?.full_name || "User"}
          </p>
          <p className="text-xs text-[#9699A8] truncate">{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-[#FB7185] hover:bg-[#FB7185]/10 transition-colors"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#101116] text-[#F5F5F7] flex">
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#151720] border-b border-white/5">
          <span className="text-lg font-bold gradient-text font-heading">VitaSync</span>
          <button onClick={() => setMobileOpen(true)} className="text-[#F5F5F7]">
            <Menu size={22} />
          </button>
        </header>

        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
