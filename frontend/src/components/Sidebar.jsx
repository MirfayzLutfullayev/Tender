import { LogOut, Phone, Globe } from "lucide-react";
import { C } from "../theme/colors";
import { PAGES, MENU_BY_ROLE } from "../data/menu";
import { ROLE_LABELS } from "../utils/api";

export const Sidebar = ({ route, setRoute, user, onLogout, collapsed = false }) => {
  const items = (MENU_BY_ROLE[user?.role] || ["dashboard"]).map(k => ({ k, ...PAGES[k] }));
  const width = collapsed ? 64 : 230;

  return (
    <div style={{
      width, minWidth: width,
      background: C.sidebar,
      display: "flex", flexDirection: "column",
      height: "100vh", position: "sticky", top: 0, zIndex: 50,
      transition: "width .25s ease, min-width .25s ease",
      overflow: "hidden",
    }}>
      <div style={{
        padding: collapsed ? "18px 10px 14px" : "18px 16px 14px",
        borderBottom: "1px solid rgba(255,255,255,0.12)",
      }}>
        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: collapsed ? "center" : "flex-start", gap: 11,
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10, flexShrink: 0,
            background: "linear-gradient(135deg,#3B82F6,#06B6D4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "white", fontWeight: 800, fontSize: 18,
            fontFamily: "'Space Grotesk',sans-serif",
            boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
          }}>T</div>
          {!collapsed && (
            <div>
              <div style={{
                color: "white", fontWeight: 800, fontSize: 16, lineHeight: 1.1,
                fontFamily: "'Space Grotesk',sans-serif",
              }}>TenderTrack</div>
              <div style={{
                color: "#93C5FD", fontSize: 10.5,
                fontStyle: "italic", letterSpacing: 0.3,
              }}>Davlat xaridlari · AI</div>
            </div>
          )}
        </div>
      </div>

      <nav style={{
        padding: collapsed ? "12px 6px" : "12px 10px",
        overflowY: "auto", flex: 1,
      }}>
        {items.map(({ k, key, label, icon: Icon }) => {
          const active = route === key;
          return (
            <button key={k} onClick={() => setRoute(key)}
              title={collapsed ? label : undefined}
              style={{
                display: "flex", alignItems: "center",
                justifyContent: collapsed ? "center" : "flex-start",
                gap: 10, width: "100%",
                padding: collapsed ? "11px 0" : "11px 12px",
                borderRadius: 7, border: "none", cursor: "pointer",
                marginBottom: 4,
                background: active ? "white" : "transparent",
                color: active ? C.primary : "rgba(255,255,255,0.84)",
                fontSize: 13, fontWeight: active ? 700 : 500, textAlign: "left",
                transition: "background .15s, color .15s",
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}>
              <Icon size={collapsed ? 18 : 16} style={{ flexShrink: 0 }} strokeWidth={active ? 2.4 : 2} />
              {!collapsed && label}
            </button>
          );
        })}
      </nav>

      {!collapsed && user && (
        <div style={{
          margin: "12px 12px 8px",
          padding: "12px",
          background: "rgba(255,255,255,0.07)",
          borderRadius: 9,
          border: "1px solid rgba(255,255,255,0.12)",
        }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 9, marginBottom: 8,
          }}>
            <div style={{
              width: 34, height: 34, borderRadius: 9,
              background: "linear-gradient(135deg,#06B6D4,#3B82F6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "white", fontWeight: 800, fontSize: 13,
            }}>
              {(user.full_name || user.username || "U")[0].toUpperCase()}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{
                color: "white", fontWeight: 700, fontSize: 12, lineHeight: 1.2,
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>{user.full_name || user.username}</div>
              <div style={{
                color: "#93C5FD", fontSize: 10, marginTop: 2,
                letterSpacing: 0.3, textTransform: "uppercase", fontWeight: 600,
              }}>{ROLE_LABELS[user.role] || user.role}</div>
            </div>
          </div>
          <button onClick={onLogout} style={{
            width: "100%", padding: "7px 10px",
            background: "rgba(239,68,68,0.18)",
            border: "1px solid rgba(239,68,68,0.4)",
            borderRadius: 7, color: "#FCA5A5",
            cursor: "pointer", fontSize: 12, fontWeight: 600,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            transition: "background .15s",
          }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.28)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(239,68,68,0.18)"}>
            <LogOut size={13} />Chiqish
          </button>
        </div>
      )}

      {collapsed && user && (
        <div style={{ padding: "10px 6px" }}>
          <button onClick={onLogout} title="Chiqish" style={{
            width: "100%", padding: "10px 0",
            background: "rgba(239,68,68,0.18)",
            border: "1px solid rgba(239,68,68,0.4)",
            borderRadius: 7, color: "#FCA5A5", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <LogOut size={16} />
          </button>
        </div>
      )}
    </div>
  );
};
