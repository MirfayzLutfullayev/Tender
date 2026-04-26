import { C } from "../theme/colors";

export const KPI = ({ label, value, sub, icon: Icon, color = C.primary, pct }) => {
  const gid = `kpi-g-${color.replace("#", "")}`;
  return (
    <div style={{
      background: "white",
      border: `1px solid ${C.borderLight}`,
      borderRadius: 14,
      padding: "16px 18px",
      display: "flex", alignItems: "center", gap: 14, flex: 1, minWidth: 0,
      boxShadow: "0 1px 3px rgba(15,23,42,0.04), 0 1px 2px rgba(15,23,42,0.03)",
      transition: "all .15s",
    }}>
      <div style={{
        width: 46, height: 46, borderRadius: 12,
        background: `linear-gradient(135deg, ${color}22, ${color}0D)`,
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        boxShadow: `inset 0 0 0 1px ${color}18`,
      }}>
        {Icon && <Icon size={22} color={color} strokeWidth={2.2} />}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 11, color, fontWeight: 700,
          marginBottom: 4, letterSpacing: 0.2,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{label}</div>
        <div style={{
          fontSize: 20, fontWeight: 800, color: C.textPrimary,
          lineHeight: 1.05,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>{value}</div>
        {sub && (
          <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4 }}>{sub}</div>
        )}
      </div>
      {pct != null && (
        <div style={{ position: "relative", width: 52, height: 52, flexShrink: 0 }}>
          <svg viewBox="0 0 52 52" style={{ transform: "rotate(-90deg)" }}>
            <defs>
              <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%"   stopColor={color} stopOpacity=".75" />
                <stop offset="100%" stopColor={color} />
              </linearGradient>
            </defs>
            <circle cx="26" cy="26" r="21" fill="none" stroke="#EEF1F6" strokeWidth="5" />
            <circle cx="26" cy="26" r="21" fill="none" stroke={`url(#${gid})`} strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 21 * pct / 100} ${2 * Math.PI * 21}`} />
          </svg>
          <div style={{
            position: "absolute", inset: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 11, fontWeight: 800, color,
          }}>{pct}%</div>
        </div>
      )}
    </div>
  );
};
