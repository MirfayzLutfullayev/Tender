import { C } from "../theme/colors";

export const Card = ({ children, style = {} }) => (
  <div style={{
    background: C.card,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    overflow: "hidden",
    ...style,
  }}>
    {children}
  </div>
);

export const CHead = ({ children, right }) => (
  <div style={{
    padding: "12px 16px",
    borderBottom: `1px solid ${C.border}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    background: C.card,
  }}>
    <span style={{
      fontSize: 13, fontWeight: 700,
      color: C.textPrimary, letterSpacing: 0.1,
    }}>{children}</span>
    {right}
  </div>
);

export const CBody = ({ children, style = {} }) => (
  <div style={{ padding: "14px 16px", ...style }}>
    {children}
  </div>
);
