import { Phone, Clock } from "lucide-react";
import { C } from "../theme/colors";
import { MENU } from "../data/menu";

export const Sidebar = ({ route, setRoute, collapsed = false }) => {
  const active =
    route.startsWith("/nomzodlar")    ? "/nomzodlar" :
    route.startsWith("/hujjatlar")    ? "/hujjatlar" :
    route.startsWith("/integratsiya") ? "/integratsiya" : route;

  const width = collapsed ? 64 : 220;

  return (
    <div style={{
      width, minWidth: width, background: C.sidebar,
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
          justifyContent: collapsed ? "center" : "flex-start", gap: 10,
        }}>
          <img src="/logo.png"
            alt="O'zbekiston Respublikasi Davlat Bojxona Xizmati"
            style={{
              width: 44, height: 44, objectFit: "contain",
              flexShrink: 0, filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.3))",
            }} />
          {!collapsed && (
            <div>
              <div style={{ color: "white", fontWeight: 800, fontSize: 17, lineHeight: 1.1 }}>Bojxona</div>
              <div style={{ color: "#93C5FD", fontSize: 12, fontStyle: "italic" }}>auditi</div>
            </div>
          )}
        </div>
      </div>

      <nav style={{ padding: collapsed ? "10px 6px" : "10px 8px", overflowY: "auto", flex: 1 }}>
        {MENU.map(({ key, label, icon: Icon }) => {
          const on = active === key;
          return (
            <button key={key} onClick={() => setRoute(key)} title={collapsed ? label : undefined}
              style={{
                display: "flex", alignItems: "center",
                justifyContent: collapsed ? "center" : "flex-start",
                gap: 9,
                width: "100%",
                padding: collapsed ? "11px 0" : "11px 12px",
                borderRadius: 6, border: "none", cursor: "pointer",
                marginBottom: 5,
                background: on ? "white" : "transparent",
                color: on ? C.primary : "rgba(255,255,255,0.84)",
                fontSize: 13, fontWeight: on ? 700 : 400, textAlign: "left",
              }}>
              <Icon size={collapsed ? 18 : 15} style={{ flexShrink: 0 }} />
              {!collapsed && label}
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <div style={{
          margin: "14px 10px", padding: "14px 12px",
          background: "rgba(255,255,255,0.09)", borderRadius: 8,
          border: "1px solid rgba(255,255,255,0.14)", textAlign: "center",
        }}>
          <p style={{ color: "rgba(255,255,255,0.62)", fontSize: 10.5, lineHeight: 1.5, marginBottom: 7 }}>
            Ushbu dasturdan foydalanish bilan bog'liq savolar bo'yicha
          </p>
          <p style={{ color: "#FCD34D", fontWeight: 700, fontSize: 11.5, lineHeight: 1.4, marginBottom: 9 }}>
            ABDIJAMILOV ISLAM<br />SEYDULLAYEVICH
          </p>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
            color: "rgba(255,255,255,0.86)", fontSize: 11, marginBottom: 5,
          }}><Phone size={10} />55-502-76-00 (72-34)</div>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
            color: "rgba(255,255,255,0.86)", fontSize: 11,
          }}><Clock size={10} />09:00 dan 18:00 gacha</div>
        </div>
      )}
    </div>
  );
};
