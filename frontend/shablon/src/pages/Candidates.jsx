import { useState } from "react";
import { Search, Download, Settings } from "lucide-react";

import { C } from "../theme/colors";
import { tblWrap, TH, THl, TD, TDl } from "../styles/table";
import { CANDIDATES } from "../data/mockData";

import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import { Pager } from "../components/Pager";
import { PeriodBtns } from "../components/PeriodBtns";

const KPI_CARDS = [
  { l: "JAMI AUDITLAR",   v: "550" },
  { l: "YANGI AUDITLAR",  v: "38" },
  { l: "TAYYORGARLIKDA",  v: "471", s: "Kameral 311 | Sayyor 160" },
  { l: "JARAYONDA",       v: "471", s: "Kameral 311 | Sayyor 160" },
  { l: "YAKUNLANGAN",     v: "471", s: "Kameral 156 • Sayyor 156" },
];

const COLUMNS = [
  "T/r", "STIR", "Nomi", "Manzili", "Faoliyat hududi", "Asosiy faoliyat turi",
  "Maqomi", "Audit shakli", "Taqsimlangan xodim", "Taqsimlangan vaqt", "Qolgan muddat",
];

export const CandidatesPage = ({ setRoute }) => {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [period, setPeriod] = useState("Barchasi");
  const pp = 10;

  const filtered = CANDIDATES.filter(c =>
    c.name.toLowerCase().includes(q.toLowerCase()) || c.stir.includes(q)
  );
  const paged = filtered.slice((page - 1) * pp, page * pp);

  return (
    <div style={{
      padding: 20, display: "flex", flexDirection: "column",
      gap: 14, minHeight: "100%", boxSizing: "border-box",
    }}>
      <div style={{ display: "flex", gap: 12 }}>
        {KPI_CARDS.map(c => (
          <div key={c.l} style={{
            background: "white", border: `1px solid ${C.border}`,
            borderRadius: 8, padding: "14px 16px", flex: 1,
          }}>
            <div style={{
              fontSize: 10.5, color: C.textMuted,
              fontWeight: 700, letterSpacing: 0.5, marginBottom: 4,
            }}>{c.l}</div>
            <div style={{ fontSize: 28, fontWeight: 800, lineHeight: 1 }}>{c.v}</div>
            {c.s && <div style={{ fontSize: 11, color: C.textMuted, marginTop: 3 }}>{c.s}</div>}
          </div>
        ))}
      </div>

      <div style={{
        background: "white", border: `1px solid ${C.border}`,
        borderRadius: 8, padding: "10px 14px",
        display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap",
      }}>
        <PeriodBtns active={period} onChange={setPeriod} />
        <span style={{ fontSize: 11, color: C.textMuted }}>01.01.2025 — 22.11.2025</span>
        <div style={{ flex: 1 }} />
        <div style={{
          display: "flex", alignItems: "center",
          border: `1px solid ${C.border}`, borderRadius: 6,
          padding: "5px 10px", gap: 6, background: C.bg,
        }}>
          <Search size={13} color={C.textMuted} />
          <input value={q} onChange={e => { setQ(e.target.value); setPage(1); }}
            placeholder="Qidiruv..."
            style={{ border: "none", outline: "none", fontSize: 12, width: 160, background: "transparent" }} />
        </div>
        <button style={{
          display: "flex", alignItems: "center", gap: 5,
          padding: "5px 12px", border: `1px solid ${C.border}`,
          borderRadius: 6, background: "white", cursor: "pointer", fontSize: 12,
        }}><Download size={13} />Export</button>
        <button style={{
          padding: "5px 8px", border: `1px solid ${C.border}`,
          borderRadius: 6, background: "white", cursor: "pointer",
        }}><Settings size={14} /></button>
      </div>

      <Card style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={tblWrap}>
            <thead>
              <tr>
                {COLUMNS.map((h, i, a) => (
                  <th key={h} style={i === a.length - 1 ? THl : TH()}>{h}</th>
                ))}
              </tr>
              <tr style={{ background: "#FAFBFD" }}>
                {Array(11).fill(0).map((_, i) => (
                  <td key={i} style={{
                    padding: "4px 6px",
                    borderBottom: `1px solid ${C.border}`,
                    borderRight: `1px solid ${C.borderLight}`,
                  }}>
                    {i > 0 && i < 6 && (
                      <input placeholder="Mezon" style={{
                        width: "100%", border: `1px solid ${C.border}`,
                        borderRadius: 4, padding: "2px 5px",
                        fontSize: 10.5, outline: "none", color: C.textMuted,
                      }} />
                    )}
                  </td>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.map((c, i) => (
                <tr key={c.id} onClick={() => setRoute(`/nomzodlar/${c.stir}`)}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#F5F8FF")}
                  onMouseLeave={e => (e.currentTarget.style.background = "white")}>
                  <td style={TD({ color: C.textMuted })}>{(page - 1) * pp + i + 1}</td>
                  <td style={TD({ color: C.primary, fontWeight: 700 })}>{c.stir}</td>
                  <td style={TD({ maxWidth: 170, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" })}>{c.name}</td>
                  <td style={TD({ maxWidth: 150, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" })}>{c.address}</td>
                  <td style={TD()}>{c.region}</td>
                  <td style={TD({ maxWidth: 200, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" })}>{c.activity}</td>
                  <td style={TD()}><Badge s={c.status} /></td>
                  <td style={TD()}>{c.shape}</td>
                  <td style={TD({ whiteSpace: "nowrap" })}>{c.employee}</td>
                  <td style={TD({ whiteSpace: "nowrap", fontSize: 11, color: C.textMuted })}>{c.assignedDate}</td>
                  <td style={TDl({ fontSize: 12, color: c.daysLeft ? C.danger : C.textLight })}>
                    {c.daysLeft || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{
          padding: "12px 16px", borderTop: `1px solid ${C.border}`,
          display: "flex", justifyContent: "center", marginTop: "auto", flexShrink: 0,
        }}>
          <Pager total={filtered.length} page={page} pp={pp} onChange={setPage} />
        </div>
      </Card>
    </div>
  );
};
