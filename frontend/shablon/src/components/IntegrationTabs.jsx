import { Check } from "lucide-react";
import { C } from "../theme/colors";

export const IntegrationTabs = ({ tabs, active, onChange }) => {
  const idx = Math.max(0, tabs.findIndex(t => t.key === active));
  const progress = tabs.length > 1 ? (idx / (tabs.length - 1)) * 100 : 0;

  return (
    <div style={{
      background: "white",
      border: `1px solid ${C.border}`,
      borderRadius: 40,
      padding: 8,
      marginBottom: 14,
      position: "relative",
    }}>
      <div style={{ display: "flex", gap: 4, overflowX: "auto", paddingBottom: 10 }}>
        {tabs.map(t => {
          const on = t.key === active;
          return (
            <button key={t.key} onClick={() => onChange(t.key)}
              style={{
                flex: "1 1 0", minWidth: 130,
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 10px",
                background: on ? "#EEE5FF" : "transparent",
                color: on ? "#6D28D9" : C.textPrimary,
                border: "none", borderRadius: 24, cursor: "pointer",
                fontSize: 11.5, fontWeight: on ? 700 : 500,
                lineHeight: 1.25, textAlign: "left",
                whiteSpace: "normal",
                transition: "background .15s",
              }}>
              {on && <Check size={14} style={{ flexShrink: 0, color: "#6D28D9" }} />}
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div style={{
        position: "absolute", left: 20, right: 20, bottom: 6,
        height: 4, background: "#E5E7EB", borderRadius: 2,
      }}>
        <div style={{
          width: `${progress}%`, height: "100%",
          background: "#9CA3AF", borderRadius: 2,
          transition: "width .25s ease",
        }} />
      </div>
    </div>
  );
};
