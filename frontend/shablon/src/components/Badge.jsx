import { C } from "../theme/colors";

const STATUS_STYLES = {
  "Yangi":                { bg: "#DBEAFE", c: "#1D4ED8" },
  "Jarayonda":            { bg: "#EDE9FE", c: "#6D28D9" },
  "Ijobiy yakunlangan":   { bg: "#D1FAE5", c: "#065F46" },
  "Salbiy yakunlangan":   { bg: "#FEE2E2", c: "#991B1B" },
  "Tayyorgarlikda":       { bg: "#FEF3C7", c: "#92400E" },
};

export const Badge = ({ s }) => {
  const m = STATUS_STYLES[s] || { bg: "#F1F5F9", c: "#475569" };
  return (
    <span style={{
      background: m.bg, color: m.c,
      padding: "3px 10px", borderRadius: 20,
      fontSize: 11, fontWeight: 700, whiteSpace: "nowrap",
    }}>{s}</span>
  );
};

export const RBar = ({ v }) => {
  const c = v >= 80 ? C.danger : v >= 50 ? C.warning : C.success;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div style={{ flex: 1, height: 7, background: "#E2E8F0", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ width: `${v}%`, height: "100%", background: c, borderRadius: 4 }} />
      </div>
      <span style={{ fontSize: 12, color: c, fontWeight: 700, minWidth: 34 }}>{v}%</span>
    </div>
  );
};
