import { useEffect, useMemo, useState } from "react";
import { Search, Download, Plus, X, Phone, MapPin, Star, FileText } from "lucide-react";

import { C } from "../theme/colors";
import { Card, CHead } from "../components/Card";
import { Badge, Stars, RBar } from "../components/Badge";
import { tblWrap, TH, THl, TD, TDl } from "../styles/table";
import { vendorsAPI, ROLES } from "../utils/api";

const SECTORS = [
  { id: "all",    name: "Barchasi",   icon: "🗂️" },
  { id: "build",  name: "Qurilish",   icon: "🏗️" },
  { id: "it",     name: "IT",         icon: "💻" },
  { id: "med",    name: "Tibbiyot",   icon: "⚕️" },
  { id: "edu",    name: "Ta'lim",     icon: "🎓" },
  { id: "food",   name: "Oziq-ovqat", icon: "🍞" },
  { id: "trans",  name: "Transport",  icon: "🚚" },
  { id: "office", name: "Ofis",       icon: "🪑" },
];

function fmtSum(n) {
  const v = Number(n) || 0;
  if (v >= 1e9) return (v/1e9).toFixed(1) + " mlrd";
  if (v >= 1e6) return (v/1e6).toFixed(0) + " mln";
  return v.toLocaleString("uz-UZ");
}
function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("uz-UZ", { year: "numeric", month: "short", day: "numeric" });
}

export const VendorsPage = ({ user }) => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr]         = useState("");
  const [sector, setSector]   = useState("all");
  const [q, setQ]             = useState("");
  const [sort, setSort]       = useState("-rating");
  const [open, setOpen]       = useState(null);
  const [showReg, setShowReg] = useState(false);

  const canRegister = user?.role === ROLES.ADMIN || user?.role === ROLES.SELLER;

  useEffect(() => { load(); }, [sector, q, sort]);

  async function load() {
    setLoading(true); setErr("");
    try {
      const params = { ordering: sort, page_size: 100 };
      if (sector !== "all") params.sector = sector;
      if (q.trim())          params.search = q.trim();
      const data = await vendorsAPI.list(params);
      setVendors(data.results || data);
    } catch (e) { setErr(e?.message || "Yuklashda xato"); }
    finally     { setLoading(false); }
  }

  const sectorCounts = useMemo(() => {
    const map = {};
    vendors.forEach(v => { map[v.sector] = (map[v.sector] || 0) + 1; });
    return map;
  }, [vendors]);

  return (
    <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{
            fontSize: 22, fontWeight: 800, color: C.textPrimary,
            fontFamily: "'Space Grotesk',sans-serif", marginBottom: 4,
          }}>Sotuvchi tashkilotlar reestri</h1>
          <p style={{ fontSize: 12.5, color: C.textMuted }}>
            Davlat xaridlarida ishtirok etuvchi {vendors.length} ta tasdiqlangan tashkilot
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={btnGhost}><Download size={14} /> Eksport</button>
          {canRegister && (
            <button style={btnPrimary} onClick={() => setShowReg(true)}>
              <Plus size={14} /> Ro'yxatdan o'tkazish
            </button>
          )}
        </div>
      </div>

      {/* Sector pills */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {SECTORS.map(s => {
          const n = s.id === "all" ? vendors.length : (sectorCounts[s.id] || 0);
          const active = s.id === sector;
          return (
            <button key={s.id} onClick={() => setSector(s.id)} style={{
              padding: "8px 14px", borderRadius: 8,
              background: active ? C.primary : "white",
              color: active ? "white" : C.textPrimary,
              border: `1px solid ${active ? C.primary : C.border}`,
              fontSize: 12, fontWeight: 600, cursor: "pointer",
              display: "inline-flex", alignItems: "center", gap: 6,
              transition: "all .15s",
            }}>
              <span>{s.icon}</span>{s.name}
              <span style={{
                padding: "1px 7px", borderRadius: 8, fontSize: 10.5, fontWeight: 800,
                background: active ? "rgba(255,255,255,.22)" : C.bg,
                color: active ? "white" : C.textMuted,
              }}>{n}</span>
            </button>
          );
        })}
      </div>

      {/* Filters bar */}
      <Card>
        <div style={{
          padding: "10px 14px",
          display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap",
        }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 7,
            padding: "6px 11px", flex: 1, minWidth: 240,
            border: `1px solid ${C.border}`, borderRadius: 7,
            background: C.bg,
          }}>
            <Search size={14} color={C.textMuted} />
            <input value={q} onChange={e => setQ(e.target.value)}
              placeholder="Nom, STIR yoki hudud bo'yicha qidirish..."
              style={{ flex: 1, border: "none", outline: "none", fontSize: 12.5, background: "transparent" }} />
          </div>
          <select value={sort} onChange={e => setSort(e.target.value)} style={{
            padding: "7px 11px", border: `1px solid ${C.border}`,
            borderRadius: 7, fontSize: 12.5, background: "white",
            color: C.textPrimary, cursor: "pointer", outline: "none",
          }}>
            <option value="-rating">Reyting (yuqoridan)</option>
            <option value="-contracts_done">Shartnomalar soni</option>
            <option value="organization__name">Alifbo bo'yicha</option>
          </select>
        </div>
      </Card>

      {err && (
        <div style={{
          padding: "12px 14px", borderRadius: 8,
          background: "#FEE2E2", border: "1px solid #FCA5A5",
          color: "#991B1B", fontSize: 12.5,
        }}>⚠ {err}</div>
      )}

      <Card>
        <div style={{ overflowX: "auto" }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: "center" }}><div className="spinner" /></div>
          ) : vendors.length === 0 ? (
            <div style={{ padding: 50, textAlign: "center", color: C.textMuted }}>
              Hech qanday tashkilot topilmadi
            </div>
          ) : (
            <table style={tblWrap}>
              <thead>
                <tr>
                  <th style={TH({ width: 40 })}>#</th>
                  <th style={TH()}>STIR</th>
                  <th style={TH()}>Tashkilot nomi</th>
                  <th style={TH()}>Soha</th>
                  <th style={TH()}>Hudud</th>
                  <th style={TH({ textAlign: "center" })}>Reyting</th>
                  <th style={TH({ textAlign: "center" })}>Shartnomalar</th>
                  <th style={TH({ textAlign: "center" })}>O'z vaqtida</th>
                  <th style={THl({ textAlign: "center" })}>Sifat</th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((v, i) => {
                  const sectorInfo = SECTORS.find(s => s.id === v.sector);
                  const r = Number(v.rating);
                  return (
                    <tr key={v.id}
                        onClick={() => setOpen(v)}
                        style={{ cursor: "pointer", transition: "background .12s" }}
                        onMouseEnter={e => (e.currentTarget.style.background = C.hoverBg)}
                        onMouseLeave={e => (e.currentTarget.style.background = "white")}>
                      <td style={TD({ color: C.textMuted, fontWeight: 700 })}>{i + 1}</td>
                      <td style={TD({ color: C.primary, fontWeight: 700, fontFamily: "monospace" })}>{v.organization.stir}</td>
                      <td style={TD({ fontWeight: 600 })}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{
                            width: 28, height: 28, borderRadius: 7,
                            background: `linear-gradient(135deg, ${C.primary}22, ${C.cyan}11)`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 14, flexShrink: 0,
                          }}>{sectorInfo?.icon}</div>
                          <span>{v.organization.name}</span>
                        </div>
                      </td>
                      <td style={TD({ fontSize: 11.5, color: C.textMuted })}>{sectorInfo?.name}</td>
                      <td style={TD({ fontSize: 11.5, color: C.textMuted })}>{v.organization.region}</td>
                      <td style={TD({ textAlign: "center" })}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                          <Stars n={r} size={11} />
                          <b style={{
                            color: r >= 4.5 ? C.success : r >= 4 ? C.primary : C.warning,
                            fontSize: 12.5,
                          }}>{r.toFixed(1)}</b>
                        </div>
                      </td>
                      <td style={TD({ textAlign: "center", fontWeight: 700 })}>{v.contracts_done}</td>
                      <td style={TD({ textAlign: "center" })}>
                        <span style={{
                          padding: "3px 8px", borderRadius: 5, fontSize: 11, fontWeight: 700,
                          background: v.completion_rate >= 90 ? "#D1FAE5" : v.completion_rate >= 75 ? "#FEF3C7" : "#FEE2E2",
                          color: v.completion_rate >= 90 ? "#065F46" : v.completion_rate >= 75 ? "#92400E" : "#991B1B",
                        }}>{v.completion_rate}%</span>
                      </td>
                      <td style={TDl({ textAlign: "center", fontWeight: 700 })}>
                        {Number(v.quality_score).toFixed(1)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {open && <VendorModal vendorId={open.id} onClose={() => setOpen(null)} />}
      {showReg && <RegisterModal onClose={() => { setShowReg(false); load(); }} />}
    </div>
  );
};

/* ───── Vendor Detail Modal ───── */
function VendorModal({ vendorId, onClose }) {
  const [v, setV] = useState(null);
  const [tab, setTab] = useState("info");

  useEffect(() => {
    vendorsAPI.detail(vendorId).then(setV).catch(e => alert(e.message));
  }, [vendorId]);

  if (!v) return (
    <Modal onClose={onClose} maxWidth={900}>
      <div style={{ padding: 60, textAlign: "center" }}><div className="spinner" /></div>
    </Modal>
  );

  const sectorInfo = SECTORS.find(s => s.id === v.sector);
  const r = Number(v.rating);
  const TABS = [
    { id: "info",    l: "Ma'lumot" },
    { id: "goods",   l: `Tovar/Xizmatlar (${v.products?.length || 0})` },
    { id: "history", l: `Tarix (${v.history?.length || 0})` },
    { id: "reviews", l: `Sharhlar (${v.reviews?.length || 0})` },
  ];

  return (
    <Modal onClose={onClose} maxWidth={920}>
      <div style={{
        padding: "18px 22px",
        borderBottom: `1px solid ${C.border}`,
        display: "flex", alignItems: "center", gap: 14,
      }}>
        <div style={{
          width: 50, height: 50, borderRadius: 12,
          background: `linear-gradient(135deg, ${C.primary}22, ${C.cyan}11)`,
          border: `1px solid ${C.borderLight}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 26, flexShrink: 0,
        }}>{sectorInfo?.icon}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: C.textPrimary }}>{v.organization.name}</h2>
          <div style={{ fontSize: 12, color: C.textMuted, marginTop: 2 }}>
            STIR: <b style={{ color: C.primary, fontFamily: "monospace" }}>{v.organization.stir}</b> · {sectorInfo?.name}
          </div>
        </div>
        <button onClick={onClose} style={closeBtn}><X size={16} /></button>
      </div>

      <div style={{
        display: "flex", padding: "0 18px",
        borderBottom: `1px solid ${C.border}`,
      }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "10px 14px", border: "none", background: "transparent",
            cursor: "pointer", fontSize: 12.5,
            fontWeight: tab === t.id ? 700 : 500,
            color: tab === t.id ? C.primary : C.textMuted,
            borderBottom: tab === t.id ? `2px solid ${C.primary}` : "2px solid transparent",
            marginBottom: -1,
          }}>{t.l}</button>
        ))}
      </div>

      <div style={{ padding: 22, maxHeight: "65vh", overflowY: "auto" }}>
        {tab === "info" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
            <div>
              <SectionTitle>Rekvizitlar</SectionTitle>
              <KV k="Tashkilot"     v={v.organization.name} />
              <KV k="STIR"           v={v.organization.stir} />
              <KV k="Manzil"         v={v.organization.address} />
              <KV k="Hudud"          v={v.organization.region} />
              <KV k="Rahbar"         v={v.organization.director} />
              <KV k="Telefon"        v={v.organization.phone || "—"} />
            </div>
            <div>
              <SectionTitle>AI Reyting va ko'rsatkichlar</SectionTitle>
              <div style={{
                padding: 16, borderRadius: 10, marginBottom: 14,
                background: `linear-gradient(135deg, ${C.primary}10, ${C.cyan}06)`,
                border: `1px solid ${C.primary}25`,
              }}>
                <div style={{ fontSize: 11, color: C.textMuted, fontWeight: 700, letterSpacing: .4, textTransform: "uppercase" }}>Umumiy reyting</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 4 }}>
                  <span style={{ fontSize: 32, fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, color: C.textPrimary }}>{r.toFixed(1)}</span>
                  <Stars n={r} size={16} />
                  <span style={{ fontSize: 10.5, color: C.textMuted, marginLeft: "auto" }}>AI · 5 ballik</span>
                </div>
              </div>
              <Bar l="O'z vaqtida bajarish" v={v.completion_rate} />
              <Bar l="Sifat ko'rsatkichi"    v={Number(v.quality_score) * 20} />
              <Bar l="Muloqot bahosi"        v={Number(v.communication_score) * 20} />
              <KV k="Bajarilgan shartnomalar" v={v.contracts_done} />
            </div>
          </div>
        )}

        {tab === "goods" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {(v.products || []).map(p => (
              <div key={p.id} style={{
                padding: "12px 14px", borderRadius: 8,
                background: C.bg, border: `1px solid ${C.borderLight}`,
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary }}>{p.name}</div>
                <div style={{ fontSize: 11.5, color: C.textMuted, marginTop: 4 }}>
                  Narx: <b style={{ color: C.primary }}>{p.price_range || "—"}</b>
                </div>
              </div>
            ))}
            {(v.products || []).length === 0 && <Empty text="Tovar yo'q" />}
          </div>
        )}

        {tab === "history" && (
          <table style={tblWrap}>
            <thead>
              <tr>
                <th style={TH()}>№</th>
                <th style={TH()}>Sana</th>
                <th style={TH()}>Buyurtmachi</th>
                <th style={TH({ textAlign: "right" })}>Summa</th>
                <th style={TH()}>Holat</th>
                <th style={THl({ textAlign: "right" })}>Reyting</th>
              </tr>
            </thead>
            <tbody>
              {(v.history || []).map(h => (
                <tr key={h.id}>
                  <td style={TD({ fontFamily: "monospace", color: C.primary, fontWeight: 700 })}>{h.contract_no}</td>
                  <td style={TD()}>{fmtDate(h.date)}</td>
                  <td style={TD()}>{h.customer_name}</td>
                  <td style={TD({ textAlign: "right", fontWeight: 700 })}>{fmtSum(h.sum)}</td>
                  <td style={TD()}><Badge s={h.status === "done" ? "Bajarilgan" : "Jarayonda"} /></td>
                  <td style={TDl({ textAlign: "right" })}>
                    {h.rating ? <span style={{ color: "#F59E0B", fontWeight: 700 }}>★ {Number(h.rating).toFixed(1)}</span> : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === "reviews" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {(v.reviews || []).length === 0 ? <Empty text="Hozircha sharhlar yo'q" /> :
              (v.reviews || []).map(rev => (
                <div key={rev.id} style={{
                  padding: "12px 16px", borderRadius: 8,
                  background: C.bg, border: `1px solid ${C.borderLight}`,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary }}>{rev.author}</div>
                    <Stars n={rev.stars} />
                  </div>
                  <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 6 }}>{fmtDate(rev.date)}</div>
                  <p style={{ fontSize: 13, color: C.textPrimary, lineHeight: 1.5 }}>{rev.text}</p>
                </div>
              ))}
          </div>
        )}
      </div>
    </Modal>
  );
}

/* ───── Vendor Register Modal ───── */
function RegisterModal({ onClose }) {
  const [form, setForm] = useState({
    name: "", stir: "", address: "", region: "Toshkent sh.",
    director: "", sector: "build", products: "", phone: "", email: "",
  });
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const upd = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      await vendorsAPI.register({
        ...form,
        products: form.products.split(",").map(s => s.trim()).filter(Boolean),
      });
      setDone(true);
      setTimeout(onClose, 2000);
    } catch (e) {
      const data = e?.response?.data;
      setErr(typeof data === "object" ? JSON.stringify(data) : (e.message || "Xato"));
    } finally { setBusy(false); }
  };

  return (
    <Modal onClose={onClose} maxWidth={560}>
      <div style={{
        padding: "16px 20px", borderBottom: `1px solid ${C.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div>
          <h2 style={{ fontSize: 17, fontWeight: 800, color: C.textPrimary }}>
            Yangi tashkilotni ro'yxatdan o'tkazish
          </h2>
          <div style={{ fontSize: 12, color: C.textMuted, marginTop: 2 }}>
            Tasdiqlangach reestrga qo'shiladi
          </div>
        </div>
        <button onClick={onClose} style={closeBtn}><X size={16} /></button>
      </div>
      <div style={{ padding: 22, maxHeight: "70vh", overflowY: "auto" }}>
        {done ? (
          <div style={{ padding: "32px 20px", textAlign: "center" }}>
            <div style={{
              width: 60, height: 60, borderRadius: "50%",
              background: "#D1FAE5",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              marginBottom: 14,
            }}>✅</div>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: C.success, marginBottom: 8 }}>Tayyor!</h3>
            <p style={{ color: C.textMuted, fontSize: 13 }}>Tashkilot reestrga qo'shildi.</p>
          </div>
        ) : (
          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", gap: 5, marginBottom: 6 }}>
              {[1, 2, 3].map(s => (
                <div key={s} style={{
                  flex: 1, height: 4, borderRadius: 2,
                  background: s <= step ? `linear-gradient(90deg, ${C.primary}, ${C.cyan})` : C.borderLight,
                }} />
              ))}
            </div>
            {step === 1 && <>
              <Field l="Tashkilot nomi *"><input style={inp} required value={form.name} onChange={upd("name")} /></Field>
              <Field l="STIR (9 raqam) *"><input style={inp} required pattern="\d{9}" value={form.stir} onChange={upd("stir")} /></Field>
              <Field l="Yuridik manzil *"><input style={inp} required value={form.address} onChange={upd("address")} /></Field>
              <Field l="Hudud"><input style={inp} value={form.region} onChange={upd("region")} /></Field>
            </>}
            {step === 2 && <>
              <Field l="Rahbar (F.I.O) *"><input style={inp} required value={form.director} onChange={upd("director")} /></Field>
              <Field l="Telefon"><input style={inp} value={form.phone} onChange={upd("phone")} /></Field>
              <Field l="Email"><input style={inp} type="email" value={form.email} onChange={upd("email")} /></Field>
              <Field l="Faoliyat sohasi *">
                <select style={inp} value={form.sector} onChange={upd("sector")}>
                  {SECTORS.filter(s => s.id !== "all").map(s => (
                    <option key={s.id} value={s.id}>{s.icon} {s.name}</option>
                  ))}
                </select>
              </Field>
              <Field l="Tovar/xizmatlar *" hint="Vergul bilan ajratib yozing">
                <textarea style={{ ...inp, minHeight: 90, resize: "vertical" }} required rows={4}
                  value={form.products} onChange={upd("products")}
                  placeholder="MRT apparatlari, Ultrasonografiya..." />
              </Field>
            </>}
            {step === 3 && <>
              <div style={{ padding: 14, borderRadius: 8, background: C.bg, border: `1px solid ${C.border}` }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: .4, marginBottom: 8 }}>
                  Ko'rib chiqish
                </div>
                <div style={{ fontSize: 13, color: C.textPrimary, lineHeight: 1.7 }}>
                  <b>{form.name}</b> · STIR: {form.stir}<br />
                  Soha: {SECTORS.find(s => s.id === form.sector)?.name}<br />
                  Rahbar: {form.director}<br />
                  Tovarlar: {form.products}
                </div>
              </div>
              {err && <div style={{
                padding: "10px 14px", borderRadius: 8,
                background: "#FEE2E2", border: "1px solid #FCA5A5",
                color: "#991B1B", fontSize: 12.5,
              }}>⚠ {err}</div>}
            </>}
            <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
              {step > 1 && <button type="button" onClick={() => setStep(s => s - 1)} style={{ ...btnGhost, flex: 1 }}>← Orqaga</button>}
              {step < 3 && <button type="button" onClick={() => setStep(s => s + 1)} style={{ ...btnPrimary, flex: 1 }}>Keyingisi →</button>}
              {step === 3 && <button type="submit" disabled={busy} style={{ ...btnPrimary, flex: 1, opacity: busy ? .6 : 1 }}>
                {busy ? "Yuborilyapti..." : "Yuborish ✓"}
              </button>}
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}

/* ───── Helpers ───── */
function Modal({ children, onClose, maxWidth = 720 }) {
  return (
    <div onClick={e => e.target === e.currentTarget && onClose()} style={{
      position: "fixed", inset: 0, zIndex: 9000,
      background: "rgba(15,23,42,.55)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 22, animation: "fadeIn .2s ease both",
    }}>
      <div style={{
        background: "white", borderRadius: 12, width: "100%", maxWidth,
        maxHeight: "92vh", display: "flex", flexDirection: "column",
        boxShadow: "0 20px 50px rgba(0,0,0,.2)",
        overflow: "hidden",
        animation: "fadeIn .25s cubic-bezier(.22,.68,0,1.2) both",
      }}>{children}</div>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <h3 style={{
      fontSize: 11, fontWeight: 700, color: C.textMuted,
      letterSpacing: .5, textTransform: "uppercase", marginBottom: 12,
    }}>{children}</h3>
  );
}
function KV({ k, v }) {
  return (
    <div style={{
      display: "flex", gap: 12, padding: "7px 0",
      fontSize: 12.5, borderBottom: `1px dashed ${C.borderLight}`,
    }}>
      <div style={{ flex: "0 0 130px", color: C.textMuted, fontWeight: 600 }}>{k}</div>
      <div style={{ flex: 1, color: C.textPrimary, fontWeight: 500 }}>{v}</div>
    </div>
  );
}
function Bar({ l, v }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 4 }}>
        <span style={{ color: C.textMuted, fontWeight: 600 }}>{l}</span>
        <span style={{ color: C.textPrimary, fontWeight: 700 }}>{Number(v).toFixed(0)}%</span>
      </div>
      <RBar v={v} />
    </div>
  );
}
function Field({ l, hint, children }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 11.5, fontWeight: 700, color: C.textMuted, letterSpacing: .3 }}>{l}</span>
      {children}
      {hint && <span style={{ fontSize: 10.5, color: C.textLight }}>{hint}</span>}
    </label>
  );
}
function Empty({ text }) {
  return <div style={{ padding: 30, textAlign: "center", color: C.textMuted, fontSize: 12 }}>{text}</div>;
}

const inp = {
  width: "100%", padding: "8px 11px",
  border: `1px solid ${C.border}`, borderRadius: 7,
  fontSize: 13, outline: "none", background: "white",
  color: C.textPrimary,
};
const btnPrimary = {
  display: "inline-flex", alignItems: "center", gap: 6,
  padding: "8px 14px",
  background: `linear-gradient(135deg, ${C.primary}, ${C.cyan})`,
  color: "white", border: "none", borderRadius: 7,
  fontSize: 12.5, fontWeight: 700, cursor: "pointer",
  boxShadow: "0 2px 6px rgba(37,99,235,.2)",
};
const btnGhost = {
  display: "inline-flex", alignItems: "center", gap: 6,
  padding: "8px 14px",
  background: "white", color: C.textPrimary,
  border: `1px solid ${C.border}`, borderRadius: 7,
  fontSize: 12.5, fontWeight: 600, cursor: "pointer",
};
const closeBtn = {
  width: 30, height: 30, borderRadius: 7,
  background: C.bg, border: `1px solid ${C.border}`,
  cursor: "pointer", color: C.textMuted,
  display: "flex", alignItems: "center", justifyContent: "center",
};
