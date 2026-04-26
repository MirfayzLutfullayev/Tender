import { useState } from "react";
import {
  LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  TrendingUp, CheckCircle, AlertCircle, Info,
  Target, Hourglass, RefreshCw, CheckCheck,
} from "lucide-react";

import { C } from "../theme/colors";
import { tblWrap, TH, THl, TD, TDl } from "../styles/table";
import { LINE_DATA, PIE_DATA, REGS } from "../data/charts";

import { Card } from "../components/Card";
import { KPI } from "../components/KPI";
import { UzMap } from "../components/UzMap";
import { PeriodBtns } from "../components/PeriodBtns";

export const DashboardPage = () => {
  const [hov, setHov] = useState(null);
  const [mapPeriod, setMapPeriod] = useState("Barchasi");

  return (
    <div style={{
      padding: 20, display: "flex", flexDirection: "column", gap: 16,
      minHeight: "100%", boxSizing: "border-box",
    }}>
      {/* KPI row */}
      <div style={{ display: "flex", gap: 14 }}>
        <KPI label="Jami aniqlangan summa" value="160,2 mlrd sum" icon={TrendingUp}  color={C.primary} />
        <KPI label="Undirilgan"             value="80,3 mlrd sum"  sub="52% undirilgan" icon={CheckCircle} color={C.success} pct={52} />
        <KPI label="Nazoratda"              value="44,2 mlrd sum"  sub="28%"            icon={AlertCircle} color={C.warning} pct={28} />
        <KPI label="Bartaraf etilgan"       value="35,7 mlrd sum"  sub="20%"            icon={Info}        color={C.danger}  pct={20} />
      </div>

      {/* Line + Pie */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
        <Card>
          <div style={{
            padding: "12px 16px 0",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>O'tkazilgan bojxona auditlari soni</span>
            <div style={{ display: "flex", gap: 14, fontSize: 11, color: C.textMuted }}>
              <span>Jami - 1 650</span>
              <span style={{ color: C.primary }}>● Ijobiy - 750</span>
              <span style={{ color: C.danger }}>● Salbiy - 850</span>
            </div>
          </div>
          <div style={{ padding: "0 8px 8px" }}>
            <ResponsiveContainer width="100%" height={210}>
              <LineChart data={LINE_DATA} margin={{ top: 10, right: 10, bottom: 0, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.borderLight} />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} tickLine={false} />
                <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: `1px solid ${C.border}` }} />
                <Line type="monotone" dataKey="ijobiy" stroke={C.primary} strokeWidth={2} dot={{ r: 3, fill: C.primary }} name="Ijobiy" />
                <Line type="monotone" dataKey="salbiy" stroke={C.danger}  strokeWidth={2} dot={{ r: 3, fill: C.danger  }} name="Salbiy" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Pie — 3D style with green/orange/pink/teal */}
        <Card style={{
          display: "flex", flexDirection: "column",
          boxShadow: "0 1px 3px rgba(15,23,42,0.04), 0 1px 2px rgba(15,23,42,0.03)",
          border: `1px solid ${C.borderLight}`, borderRadius: 14,
        }}>
          <div style={{ padding: "14px 16px 4px" }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.primary, letterSpacing: 0.1 }}>
              Audit shakli bo'yicha
            </div>
          </div>
          <div style={{ flex: 1, minHeight: 260, padding: "0 0 6px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={{ top: 30, right: 40, bottom: 16, left: 40 }}>
                <defs>
                  {PIE_DATA.map((e, i) => (
                    <radialGradient key={i} id={`pie-g-${i}`} cx="35%" cy="25%" r="95%">
                      <stop offset="0%"   stopColor={e.colorLight} stopOpacity={0.95} />
                      <stop offset="55%"  stopColor={e.color} />
                      <stop offset="100%" stopColor={e.colorDark} />
                    </radialGradient>
                  ))}
                  <filter id="pie-shadow" x="-25%" y="-15%" width="150%" height="140%">
                    <feGaussianBlur in="SourceAlpha" stdDeviation="5" />
                    <feOffset dx="0" dy="6" result="off" />
                    <feComponentTransfer><feFuncA type="linear" slope=".28" /></feComponentTransfer>
                    <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
                  </filter>
                </defs>
                <Pie
                  data={PIE_DATA} cx="50%" cy="52%"
                  outerRadius="72%" innerRadius={0}
                  dataKey="value"
                  paddingAngle={2.5}
                  startAngle={90} endAngle={-270}
                  labelLine={{ stroke: "#CBD5E1", strokeWidth: 1, strokeDasharray: "2 3" }}
                  label={({ cx, cy, midAngle, outerRadius, value, index }) => {
                    const RADIAN = Math.PI / 180;
                    const r = outerRadius + 22;
                    const x = cx + r * Math.cos(-midAngle * RADIAN);
                    const y = cy + r * Math.sin(-midAngle * RADIAN);
                    return (
                      <text x={x} y={y} textAnchor="middle" dominantBaseline="central"
                        fontSize={12.5} fontWeight={800} fill={PIE_DATA[index].color}>
                        {value}%
                      </text>
                    );
                  }}
                  filter="url(#pie-shadow)">
                  {PIE_DATA.map((_, i) => (
                    <Cell key={i} fill={`url(#pie-g-${i})`} stroke="white" strokeWidth={3} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{
                  fontSize: 12, borderRadius: 8, border: "none",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ borderTop: `1px solid ${C.borderLight}`, padding: "10px 16px 12px" }}>
            <div style={{
              display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
              gap: "6px 4px", fontSize: 12, alignItems: "center",
            }}>
              <span style={{ color: C.textMuted, fontWeight: 600, fontSize: 11 }}>Shakli</span>
              <span style={{ color: C.textMuted, fontWeight: 600, fontSize: 11 }}>Ijobiy</span>
              <span style={{ color: C.textMuted, fontWeight: 600, fontSize: 11 }}>Salbiy</span>

              <span style={{ color: C.textPrimary, fontWeight: 600, paddingTop: 6, borderTop: `1px solid ${C.borderLight}` }}>Kameral</span>
              <span style={{ paddingTop: 6, borderTop: `1px solid ${C.borderLight}`, display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#14B8A6", display: "inline-block", flexShrink: 0 }} />
                <b style={{ color: C.textPrimary, fontWeight: 700 }}>24</b>
              </span>
              <span style={{ paddingTop: 6, borderTop: `1px solid ${C.borderLight}`, display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#F97316", display: "inline-block", flexShrink: 0 }} />
                <b style={{ color: C.textPrimary, fontWeight: 700 }}>24</b>
              </span>

              <span style={{ color: C.textPrimary, fontWeight: 600, paddingTop: 2 }}>Sayyor</span>
              <span style={{ paddingTop: 2, display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22C55E", display: "inline-block", flexShrink: 0 }} />
                <b style={{ color: C.textPrimary, fontWeight: 700 }}>10</b>
              </span>
              <span style={{ paddingTop: 2, display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#E11D48", display: "inline-block", flexShrink: 0 }} />
                <b style={{ color: C.textPrimary, fontWeight: 700 }}>10</b>
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Map + Regions table + Status card */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 280px", gap: 14 }}>
        <Card>
          <div style={{
            padding: "8px 12px", borderBottom: `1px solid ${C.border}`,
            display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap",
          }}>
            <PeriodBtns active={mapPeriod} onChange={setMapPeriod} />
            <span style={{ marginLeft: "auto", fontSize: 10, color: C.textMuted }}>
              01.01.2025 — 22.11.2025
            </span>
          </div>
          <div style={{ padding: "6px 8px" }}>
            <UzMap hov={hov} onHov={setHov} />
            {hov && (
              <div style={{ textAlign: "center", fontSize: 12, color: C.primary, fontWeight: 600, marginTop: 2 }}>
                {hov}
              </div>
            )}
          </div>
        </Card>

        <Card style={{ overflow: "auto" }}>
          <table style={tblWrap}>
            <thead>
              <tr>
                <th style={TH()}>Hududlar</th>
                <th style={TH({ textAlign: "right" })}>Soni</th>
                <th style={TH({ textAlign: "right" })}>Ijobiy</th>
                <th style={TH({ textAlign: "right" })}>Salbiy</th>
                <th style={THl}>Summasi</th>
              </tr>
            </thead>
            <tbody>
              {REGS.map(r => (
                <tr key={r.name} style={{ background: hov === r.name ? "#EFF6FF" : "white" }}>
                  <td style={TD({ fontSize: 11 })}>{r.name}</td>
                  <td style={TD({ textAlign: "right" })}>{r.s}</td>
                  <td style={TD({ textAlign: "right", color: C.success })}>{r.i}</td>
                  <td style={TD({ textAlign: "right", color: C.danger })}>{r.sa}</td>
                  <td style={TDl({ textAlign: "right", fontWeight: 600 })}>{r.sum}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card style={{
          boxShadow: "0 1px 3px rgba(15,23,42,0.04), 0 1px 2px rgba(15,23,42,0.03)",
          border: `1px solid ${C.borderLight}`, borderRadius: 14,
        }}>
          <div style={{ padding: "14px 16px" }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.primary, marginBottom: 6, letterSpacing: 0.1 }}>
              Audit maqomlari bo'yicha
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 34, fontWeight: 800, color: C.textPrimary, lineHeight: 1, letterSpacing: -0.5 }}>105</span>
              <span style={{ fontSize: 12, color: C.textMuted, fontWeight: 500 }}>Jami auditlar</span>
            </div>
            <div style={{
              display: "flex", height: 10, borderRadius: 6, overflow: "hidden",
              marginBottom: 6, background: "#F1F5F9",
              boxShadow: "inset 0 1px 2px rgba(15,23,42,.05)",
            }}>
              {[
                { v: 8,  c: "#2563EB", cL: "#60A5FA" },
                { v: 50, c: "#06B6D4", cL: "#67E8F9" },
                { v: 38, c: "#10B981", cL: "#6EE7B7" },
                { v: 4,  c: "#F97316", cL: "#FDBA74" },
              ].map((s, i, a) => (
                <div key={i} style={{
                  width: `${s.v}%`,
                  background: `linear-gradient(180deg, ${s.cL}, ${s.c})`,
                  borderRight: i < a.length - 1 ? "1.5px solid white" : "none",
                  boxShadow: `inset 0 -1px 0 ${s.c}`,
                }} />
              ))}
            </div>
            <div style={{
              display: "flex", justifyContent: "space-between",
              fontSize: 10.5, color: C.textMuted, fontWeight: 600, marginBottom: 14,
            }}>
              <span>8%</span><span>50%</span><span>38%</span><span>4%</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
              {[
                { l: "Yangi",          v: 24, c: "#2563EB", cL: "#60A5FA", icon: Target     },
                { l: "Tayyorgarlikda", v: 36, c: "#06B6D4", cL: "#22D3EE", icon: Hourglass  },
                { l: "Jarayonda",      v: 28, c: "#10B981", cL: "#34D399", icon: RefreshCw  },
                { l: "Yakunlangan",    v: 17, c: "#F97316", cL: "#FB923C", icon: CheckCheck },
              ].map(s => {
                const Icon = s.icon;
                return (
                  <div key={s.l} style={{
                    textAlign: "center", padding: "11px 2px 9px",
                    borderRadius: 11, background: "white",
                    border: `1px solid ${C.borderLight}`,
                    boxShadow: "0 1px 2px rgba(15,23,42,.04)",
                    display: "flex", flexDirection: "column", alignItems: "center",
                    gap: 5, minWidth: 0,
                  }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: "50%",
                      background: `linear-gradient(135deg, ${s.cL}, ${s.c})`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      boxShadow: `0 3px 6px ${s.c}55, inset 0 1px 0 rgba(255,255,255,0.3)`,
                    }}>
                      <Icon size={16} color="white" strokeWidth={2.6} />
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: C.textPrimary, lineHeight: 1 }}>{s.v}</div>
                    <div style={{
                      fontSize: 9.5, color: C.textMuted, fontWeight: 600,
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      maxWidth: "100%",
                    }}>{s.l}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
