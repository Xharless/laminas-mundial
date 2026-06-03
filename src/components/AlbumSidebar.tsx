import { LayoutGrid, BarChart3, Repeat, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { ViewTab } from "@/types";

interface AlbumSidebarProps {
  activeTab: ViewTab;
  onTabChange: (tab: ViewTab) => void;
}

export default function AlbumSidebar({ activeTab, onTabChange }: AlbumSidebarProps) {
  const { user, logout, isAuthenticated } = useAuth();

  const navItems: { id: ViewTab; label: string; icon: React.ReactNode }[] = [
    { id: "collection", label: "Mi Colección", icon: <LayoutGrid size={18} /> },
    { id: "stats", label: "Estadísticas", icon: <BarChart3 size={18} /> },
    { id: "trades", label: "Intercambios", icon: <Repeat size={18} /> },
  ];

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 flex flex-col border-r border-[var(--border-subtle)] bg-[var(--surface-primary)] z-20">
      {/* Brand */}
      <div className="h-14 flex items-center px-4 gap-2.5 border-b border-[var(--border-subtle)]">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-[var(--accent-green)]">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" fill="none" />
          <path d="M12 2C6.48 2 2 6.48 2 12" stroke="var(--accent-gold)" strokeWidth="1.5" fill="none" />
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1" fill="none" />
          <path d="M12 9V2M12 22v-7M9 12H2m20 0h-7" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
        </svg>
        <span className="text-[15px] font-semibold text-[var(--text-primary)] tracking-tight">
          Album Mundial
        </span>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`nav-item w-full text-left ${activeTab === item.id ? "active" : ""}`}
          >
            <span className={activeTab === item.id ? "text-[var(--accent-green-light)]" : ""}>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* User section */}
      <div className="px-3 pb-4 space-y-2">
        {isAuthenticated && user && (
          <div className="p-2.5 rounded-lg bg-[var(--surface-tertiary)] border border-[var(--border-subtle)]">
            <div className="flex items-center gap-2.5">
              {user.avatar ? (
                <img src={user.avatar} alt="" className="w-8 h-8 rounded-full" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[var(--accent-green)]/20 flex items-center justify-center text-xs font-semibold text-[var(--accent-green-light)]">
                  {(user.name || "U").charAt(0).toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[var(--text-primary)] truncate">
                  {user.name || "Usuario"}
                </p>
                <p className="text-[10px] text-[var(--text-muted)] truncate">
                  {user.email || ""}
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={logout}
          className="nav-item w-full text-left text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
        >
          <LogOut size={18} />
          <span>Salir</span>
        </button>
      </div>
    </aside>
  );
}
