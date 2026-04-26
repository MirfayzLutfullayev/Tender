import { C } from "../theme/colors";

const STYLES = {
  // Shartnoma / loyiha holatlari
  "Yangi":            { bg: "#DBEAFE", c: "#1D4ED8" },
  "Jarayonda":        { bg: "#EDE9FE", c: "#6D28D9" },
  "Faol":             { bg: "#DBEAFE", c: "#1D4ED8" },
  "Bajarilgan":       { bg: "#D1FAE5", c: "#065F46" },
  "Yakunlangan":      { bg: "#D1FAE5", c: "#065F46" },
  "Yopilgan":         { bg: "#D1FAE5", c: "#065F46" },
  "Tayyorgarlikda":   { bg: "#FEF3C7", c: "#92400E" },
  "Rejalashtirish":   { bg: "#FEF3C7", c: "#92400E" },
  "Qabul jarayoni":   { bg: "#FEF3C7", c: "#92400E" },
  "Kechikmoqda":      { bg: "#FEE2E2", c: "#991B1B" },
  "Bekor qilingan":   { bg: "#FEE2E2", c: "#991B1B" },

  // So'rov holatlari
  "Yuborilgan":       { bg: "#DBEAFE", c: "#1D4ED8" },
  "Qabul qildim":     { bg: "#D1FAE5", c: "#065F46" },
  "Qabul qildi":      { bg: "#D1FAE5", c: "#065F46" },
  "Rad etdim":        { bg: "#FEE2E2", c: "#991B1B" },
  "Rad etdi":         { bg: "#FEE2E2", c: "#991B1B" },
  "Kutilmoqda":       { bg: "#EDE9FE", c: "#6D28D9" },

  // Xavf darajalari
  "Yuqori":           { bg: "#FEE2E2", c: "#991B1B" },
  "O'rta":            { bg: "#FEF3C7", c: "#92400E" },
  "Past":             { bg: "#DBEAFE", c: "#1D4ED8" },
};

export const Badge = ({ s, children }) => {
  const m = STYLES[s] || { bg: "#F1F5F9", c: "#475569" };
  return (
    <span style={{
      background: m.bg, color: m.c,
      padding: "3px 10px", borderRadius: 20,
      fontSize: 11, fontWeight: 700,
      whiteSpace: "nowrap",
      display: "inline-flex", alignItems: "center", gap: 5,
    }}>{children || s}</span>
  );
};

export const RBar = ({ v, delayed = false }) => {
  const c = delayed ? C.danger : v >= 80 ? C.success : v >= 40 ? C.primary : C.warning;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div style={{
        flex: 1, height: 7, background: "#E2E8F0",
        borderRadius: 4, overflow: "hidden",
      }}>
        <div style={{
          width: `${Math.max(0, Math.min(100, v))}%`,
          height: "100%",
          background: `linear-gradient(90deg, ${c}AA, ${c})`,
          borderRadius: 4,
        }} />
      </div>
      <span style={{
        fontSize: 12, color: c, fontWeight: 700, minWidth: 38, textAlign: "right",
      }}>{Math.round(v)}%</span>
    </div>
  );
};

export const Stars = ({ n, size = 12 }) => {
  const r = Math.round(Number(n) || 0);
  return (
    <span style={{
      display: "inline-flex", gap: 1,
      fontSize: size, color: "#F59E0B", lineHeight: 1,
    }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ opacity: i <= r ? 1 : 0.25 }}>★</span>
      ))}
    </span>
  );
};
