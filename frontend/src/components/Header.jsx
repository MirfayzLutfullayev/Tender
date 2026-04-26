import { Menu, Bell, ChevronRight, Search } from "lucide-react";
import { C } from "../theme/colors";
import { PAGES } from "../data/menu";
import { ROLE_LABELS } from "../utils/api";

const labelByRoute = (route) => {
  const found = Object.values(PAGES).find(p => p.key === route);
  return found?.label || "Bosh sahifa";
};

export const Header = ({ route, onToggle, user, alertsCount = 0 }) => {
  const pageLabel = labelByRoute(route);

  return (
    <div style={{
      background: "white",
      borderBottom: `1px solid ${C.border}`,
      padding: "0 22px", height: 56,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      position: "sticky", top: 0, zIndex: 40,
      boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button onClick={onToggle} style={{
          background: "none", border: "none", cursor: "pointer", padding: 6,
          borderRadius: 6,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
          onMouseEnter={e => e.currentTarget.style.background = C.headerBg}
          onMouseLeave={e => e.currentTarget.style.background = "none"}>
          <Menu size={20} color={C.textMuted} />
        </button>
        <div style={{
          display: "flex", alignItems: "center", gap: 5, fontSize: 13,
        }}>
          <span style={{ color: C.textMuted }}>TenderTrack</span>
          <ChevronRight size={12} color={C.textLight} />
          <span style={{ color: C.textPrimary, fontWeight: 600 }}>{pageLabel}</span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 7,
          padding: "6px 12px",
          background: C.bg,
          border: `1px solid ${C.border}`,
          borderRadius: 8, minWidth: 240,
        }}>
          <Search size={14} color={C.textMuted} />
          <input placeholder="Qidirish..." style={{
            flex: 1, border: "none", outline: "none",
            fontSize: 12.5, background: "transparent",
            color: C.textPrimary,
          }} />
        </div>
        <div style={{ position: "relative", cursor: "pointer", padding: 4 }}>
          <Bell size={20} color={C.textMuted} />
          {alertsCount > 0 && (
            <span style={{
              position: "absolute", top: 0, right: 0,
              background: C.danger, color: "white",
              borderRadius: "50%",
              minWidth: 16, height: 16, padding: "0 4px",
              fontSize: 9, fontWeight: 800,
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 0 0 2px white",
            }}>{alertsCount}</span>
          )}
        </div>
        {user && (
          <div style={{
            display: "flex", alignItems: "center", gap: 9,
            padding: "5px 11px 5px 5px",
            background: C.bg,
            border: `1px solid ${C.border}`,
            borderRadius: 22,
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%",
              background: "linear-gradient(135deg, #2563EB, #06B6D4)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "white", fontWeight: 800, fontSize: 12,
            }}>
              {(user.full_name || user.username || "U")[0].toUpperCase()}
            </div>
            <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.textPrimary }}>
                {user.full_name || user.username}
              </span>
              <span style={{ fontSize: 9.5, color: C.textMuted, letterSpacing: 0.3, textTransform: "uppercase", fontWeight: 600 }}>
                {ROLE_LABELS[user.role] || user.role}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
