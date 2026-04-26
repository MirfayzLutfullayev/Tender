import { useEffect, useState } from "react";
import {
  Brain, Send, Sparkles, AlertTriangle, Phone, MessageCircle,
  Bell, X, ArrowRight, CheckCircle2, Clock, Loader2, ArrowLeft,
} from "lucide-react";

import { C } from "../theme/colors";
import { Card, CHead } from "../components/Card";
import { Badge, Stars } from "../components/Badge";
import { aiAPI, procurementAPI, ROLES } from "../utils/api";

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("uz-UZ", { year: "numeric", month: "short", day: "numeric" });
}

const LEVEL = {
  high:   { c: C.danger,  bg: "#FEE2E2", borderC: "#FCA5A5", icon: AlertTriangle, label: "Yuqori xavf" },
  medium: { c: C.warning, bg: "#FEF3C7", borderC: "#FCD34D", icon: Clock,         label: "O'rta xavf" },
  low:    { c: C.primary, bg: "#DBEAFE", borderC: "#93C5FD", icon: CheckCircle2,  label: "Past xavf" },
};

export const AIPage = ({ user }) => {
  const isBuyer = user?.role === ROLES.BUYER || user?.role === ROLES.ADMIN;
  const TABS = [
    isBuyer && { id: "request", l: "Smart so'rov",  d: "AI tomonidan avtomatik tanlash bilan so'rov yuborish" },
    { id: "monitor", l: "Monitoring", d: "Faol ogohlantirishlar va xavf tahlili" },
  ].filter(Boolean);
  const [tab, setTab] = useState(TABS[0].id);

  return (
    <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{
          width: 50, height: 50, borderRadius: 12,
          background: `linear-gradient(135deg, ${C.purple}, ${C.cyan})`,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "white", boxShadow: `0 4px 14px ${C.purple}40`,
        }}><Brain size={24} /></div>
        <div style={{ flex: 1 }}>
          <h1 style={{
            fontSize: 22, fontWeight: 800, color: C.textPrimary,
            fontFamily: "'Space Grotesk',sans-serif",
          }}>AI Yordamchi</h1>
          <p style={{ fontSize: 12.5, color: C.textMuted, marginTop: 3 }}>{TABS.find(t => t.id === tab)?.d}</p>
        </div>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 7,
          padding: "5px 11px", borderRadius: 100,
          background: "#EDE9FE", border: "1px solid #C4B5FD",
          fontFamily: "monospace", fontSize: 10.5, fontWeight: 800,
          letterSpacing: .5, color: "#6D28D9", textTransform: "uppercase",
        }}>
          <span className="pulse" style={{ width: 6, height: 6, borderRadius: "50%", background: "#8B5CF6" }} />
          OpenAI · faol
        </div>
      </div>

      <div style={{ display: "flex", gap: 6 }}>
        {TABS.map(t => {
          const active = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: "10px 18px", borderRadius: 8,
              background: active ? `linear-gradient(135deg, ${C.purple}, ${C.cyan})` : "white",
              color: active ? "white" : C.textPrimary,
              border: `1px solid ${active ? "transparent" : C.border}`,
              fontSize: 13, fontWeight: 700, cursor: "pointer",
              boxShadow: active ? `0 4px 14px ${C.purple}30` : "none",
              transition: "all .15s",
            }}>{t.l}</button>
          );
        })}
      </div>

      {tab === "request" && <SmartRequest />}
      {tab === "monitor" && <Monitor />}
    </div>
  );
};

/* ────────── 1. SMART REQUEST ────────── */
function SmartRequest() {
  const [step, setStep]       = useState(1);
  const [form, setForm]       = useState({
    product_name: "", description: "", qty: 1, unit: "dona",
    budget_min: "", budget_max: "", deadline: "",
    delivery_address: "", contact_name: "", contact_phone: "",
  });
  const [analyzing, setAnalyzing] = useState(false);
  const [matches, setMatches]     = useState([]);
  const [excluded, setExcluded]   = useState(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [savedReq, setSavedReq]   = useState(null);
  const [err, setErr]             = useState("");

  const upd = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const runAnalysis = async (e) => {
    e.preventDefault();
    setAnalyzing(true); setErr(""); setStep(2);
    try {
      const data = await aiAPI.matchVendors({
        product_name: form.product_name,
        description:  form.description,
        top_n: 8,
      });
      setMatches(data.matches || []);
    } catch (e) { setErr(e?.response?.data?.detail || e.message); }
    finally     { setAnalyzing(false); }
  };

  const sendBroadcast = async () => {
    setSubmitting(true); setErr("");
    try {
      const data = await procurementAPI.createRequest({ ...form, qty: Number(form.qty), auto_broadcast: true });
      setSavedReq(data);
      setStep(3);
    } catch (e) {
      const data = e?.response?.data;
      setErr(typeof data === "object" ? JSON.stringify(data) : (e.message || "Xato"));
    } finally { setSubmitting(false); }
  };

  if (step === 1) {
    return (
      <Card>
        <CHead>So'rov tafsilotlari</CHead>
        <form onSubmit={runAnalysis} style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "12px 14px", borderRadius: 9,
            background: `linear-gradient(135deg, ${C.purple}08, ${C.cyan}05)`,
            border: `1px solid ${C.purple}25`,
          }}>
            <Sparkles size={18} color={C.purple} />
            <div style={{ fontSize: 12.5, color: C.textPrimary, lineHeight: 1.5 }}>
              <b>OpenAI</b> sizning tavsifingizni embedding orqali tahlil qiladi va eng mos sotuvchilarni avtomatik tanlaydi.
              So'rov bir vaqtda hammasiga jo'natiladi.
            </div>
          </div>

          <Field l="Tovar/xizmat nomi *">
            <input style={inp} required placeholder="Masalan: MRT apparati 1.5 Tesla"
              value={form.product_name} onChange={upd("product_name")} />
          </Field>

          <Field l="Batafsil tavsif *" hint="Aniq nom, model, hajm va sifat talablarini yozing">
            <textarea style={{ ...inp, minHeight: 100, resize: "vertical" }} required
              placeholder="Toshkent 7-poliklinika uchun MRT apparati 1.5 Tesla, ISO sertifikatlangan, o'rnatish va xodimlarni o'qitish bilan birga..."
              value={form.description} onChange={upd("description")} />
          </Field>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10 }}>
            <Field l="Miqdori *">
              <input style={inp} required type="number" min="1" value={form.qty} onChange={upd("qty")} />
            </Field>
            <Field l="O'lchov birligi">
              <select style={inp} value={form.unit} onChange={upd("unit")}>
                {["dona","kg","tonna","m","m2","komplekt","paket","xizmat"].map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </Field>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <Field l="Byudjet (so'mdan) *">
              <input style={inp} required type="number" placeholder="100000000" value={form.budget_min} onChange={upd("budget_min")} />
            </Field>
            <Field l="Byudjet (so'mgacha) *">
              <input style={inp} required type="number" placeholder="500000000" value={form.budget_max} onChange={upd("budget_max")} />
            </Field>
            <Field l="Yetkazish muddati *">
              <input style={inp} required type="date" value={form.deadline} onChange={upd("deadline")} />
            </Field>
          </div>

          <Field l="Yetkazish manzili *">
            <input style={inp} required value={form.delivery_address} onChange={upd("delivery_address")} placeholder="Toshkent sh., Mirobod tumani, A. Navoiy 12" />
          </Field>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Field l="Mas'ul shaxs *">
              <input style={inp} required value={form.contact_name} onChange={upd("contact_name")} placeholder="A. Karimov" />
            </Field>
            <Field l="Telefon *">
              <input style={inp} required type="tel" value={form.contact_phone} onChange={upd("contact_phone")} placeholder="+998 90 123 45 67" />
            </Field>
          </div>

          <button type="submit" style={btnPrimaryLg}>
            <Brain size={16} /> OpenAI tahlilni boshlash
          </button>
        </form>
      </Card>
    );
  }

  if (step === 2) {
    if (analyzing) return (
      <Card>
        <div style={{ padding: "60px 30px", textAlign: "center" }}>
          <Loader2 size={48} className="spin" color={C.purple} style={{ marginBottom: 18 }} />
          <h3 style={{ fontSize: 16, fontWeight: 800, color: C.textPrimary, marginBottom: 5 }}>OpenAI tahlil qilmoqda...</h3>
          <p style={{ fontSize: 12.5, color: C.textMuted }}>Embedding · cosine similarity · GPT izohlari</p>
        </div>
      </Card>
    );

    const selected = matches.length - excluded.size;
    const toggle = (id) => setExcluded(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

    return (
      <>
        {err && <ErrBox text={err} />}
        <div style={{
          display: "flex", alignItems: "center", gap: 11,
          padding: "14px 16px", borderRadius: 9,
          background: `linear-gradient(135deg, ${C.purple}08, ${C.cyan}05)`,
          border: `1px solid ${C.purple}25`,
        }}>
          <Sparkles size={20} color={C.purple} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: C.textPrimary }}>OpenAI {matches.length} ta mos tashkilotni topdi</div>
            <p style={{ fontSize: 11.5, color: C.textMuted, marginTop: 3 }}>Tasdiqlasangiz, so'rov tanlanganlarning hammasiga bir vaqtda jo'natiladi</p>
          </div>
        </div>

        <Card>
          <CHead right={<span style={{ fontSize: 12, color: C.textMuted }}><b>{selected}</b> / {matches.length}</span>}>
            Mos sotuvchilar
          </CHead>
          <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 9 }}>
            {matches.length === 0 ? (
              <div style={{ padding: 30, textAlign: "center", color: C.textMuted }}>Mos sotuvchilar topilmadi</div>
            ) : matches.map(m => {
              const off = excluded.has(m.vendor.id);
              return (
                <div key={m.vendor.id} style={{
                  padding: "12px 14px", borderRadius: 9,
                  background: off ? C.bg : "white",
                  border: `1.5px solid ${off ? C.border : `${C.primary}40`}`,
                  opacity: off ? .6 : 1,
                  display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 12, alignItems: "center",
                  transition: "all .15s",
                }}>
                  <input type="checkbox" checked={!off} onChange={() => toggle(m.vendor.id)}
                    style={{ width: 18, height: 18, cursor: "pointer", accentColor: C.purple }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 13.5, fontWeight: 700, color: C.textPrimary }}>{m.vendor.name}</span>
                      <span style={{ fontSize: 11, color: C.textMuted }}>{m.vendor.sector_label} · {m.vendor.region}</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: C.textMuted }}>
                      <Stars n={m.vendor.rating} size={10} /> <b style={{ color: C.textPrimary }}>{m.vendor.rating.toFixed(1)}</b> · {m.vendor.contracts_done} shartnoma · ijro {m.vendor.completion_rate}%
                    </div>
                    {m.reasons?.length > 0 && (
                      <div style={{ fontSize: 11, color: C.textMuted, marginTop: 5, lineHeight: 1.5 }}>
                        {m.reasons.map((r, j) => <div key={j}>· {r}</div>)}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: "right", paddingLeft: 12 }}>
                    <div style={{ fontSize: 9.5, fontWeight: 700, color: C.textMuted, letterSpacing: .4, textTransform: "uppercase" }}>Moslik</div>
                    <div style={{
                      fontFamily: "'Space Grotesk',sans-serif", fontSize: 22, fontWeight: 800,
                      color: m.score >= 70 ? C.success : m.score >= 50 ? C.primary : C.warning,
                    }}>{m.score}</div>
                    {m.similarity !== undefined && (
                      <div style={{ fontSize: 9.5, color: C.textMuted }}>{(m.similarity * 100).toFixed(0)}%</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{
            padding: "12px 16px", borderTop: `1px solid ${C.border}`,
            display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap",
          }}>
            <button onClick={() => setStep(1)} style={btnGhost}><ArrowLeft size={14} />Orqaga</button>
            <span style={{ flex: 1 }} />
            <span style={{ fontSize: 12, color: C.textMuted }}>
              <b style={{ color: C.textPrimary }}>{selected}</b> ta tashkilotga yuboriladi
            </span>
            <button onClick={sendBroadcast} disabled={selected === 0 || submitting} style={{ ...btnPrimary, opacity: selected === 0 || submitting ? .55 : 1 }}>
              <Send size={14} /> {submitting ? "Yuborilyapti..." : `Jo'natish (${selected})`}
            </button>
          </div>
        </Card>
      </>
    );
  }

  return <Step3Tracking initial={savedReq} onNew={() => {
    setStep(1); setSavedReq(null); setMatches([]); setExcluded(new Set());
    setForm({ product_name: "", description: "", qty: 1, unit: "dona", budget_min: "", budget_max: "", deadline: "", delivery_address: "", contact_name: "", contact_phone: "" });
  }} />;
}

function Step3Tracking({ initial, onNew }) {
  const [req, setReq] = useState(initial);

  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const fresh = await procurementAPI.requestDetail(initial.id);
        if (active) setReq(fresh);
      } catch {/*ignore*/}
    };
    const id = setInterval(poll, 3000);
    return () => { active = false; clearInterval(id); };
  }, [initial.id]);

  const accepted = req.responses.filter(r => r.status === "accepted");
  const declined = req.responses.filter(r => r.status === "declined");
  const pending  = req.responses.filter(r => r.status === "pending");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{
        padding: "14px 18px", borderRadius: 10,
        background: "#D1FAE5", border: "1px solid #6EE7B7",
        display: "flex", gap: 12, alignItems: "center",
      }}>
        <CheckCircle2 size={26} color={C.success} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: "#065F46" }}>So'rov {req.responses.length} ta tashkilotga yuborildi</div>
          <div style={{ fontSize: 11.5, color: C.textMuted, marginTop: 2 }}>
            № <b style={{ fontFamily: "monospace", color: C.textPrimary }}>{req.no}</b> · {fmtDate(req.created_at)} · sotuvchilar javobi kutilyapti
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
        <StatusCard label="Qabul qildi" n={accepted.length} total={req.responses.length} c={C.success} />
        <StatusCard label="Rad etdi"      n={declined.length} total={req.responses.length} c={C.danger} />
        <StatusCard label="Kutilmoqda"    n={pending.length}  total={req.responses.length} c={C.purple} pulse />
      </div>

      <Card>
        <CHead>Sotuvchilar javoblari</CHead>
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 9 }}>
          {req.responses.map(r => {
            const v = r.vendor;
            const isAccepted = r.status === "accepted";
            const isDeclined = r.status === "declined";
            const bg = isAccepted ? "#D1FAE5" : isDeclined ? "#FEE2E2" : C.bg;
            const bd = isAccepted ? "#6EE7B7" : isDeclined ? "#FCA5A5" : C.border;
            return (
              <div key={r.id} style={{ padding: "12px 14px", borderRadius: 9, background: bg, border: `1px solid ${bd}` }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 8,
                    background: `linear-gradient(135deg, ${C.primary}, ${C.cyan})`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "white", fontWeight: 800, fontSize: 13, flexShrink: 0,
                  }}>{v.organization?.name?.[0] || "?"}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 13.5, fontWeight: 800, color: C.textPrimary }}>{v.organization?.name}</span>
                      <span style={{ fontSize: 11, color: C.textMuted }}>★ {Number(v.rating).toFixed(1)}</span>
                      {isAccepted && <Badge s="Qabul qildi" />}
                      {isDeclined && <Badge s="Rad etdi" />}
                      {!isAccepted && !isDeclined && <Badge s="Kutilmoqda" />}
                    </div>
                    {r.message && (
                      <p style={{ fontSize: 12, color: C.textPrimary, marginTop: 4, lineHeight: 1.5, fontStyle: isDeclined ? "italic" : "normal" }}>
                        💬 {r.message}
                      </p>
                    )}
                    {r.proposed_price && (
                      <p style={{ fontSize: 12, color: C.success, marginTop: 4, fontWeight: 600 }}>💰 Taklif: {Number(r.proposed_price).toLocaleString("uz-UZ")} so'm</p>
                    )}
                  </div>
                </div>
                {isAccepted && (
                  <div style={{ display: "flex", gap: 7, marginTop: 9, paddingTop: 9, borderTop: "1px dashed #6EE7B7", flexWrap: "wrap" }}>
                    <a href={`tel:${(v.organization?.phone || "").replace(/\s/g, "")}`} style={{ ...btnPrimary, padding: "6px 12px", textDecoration: "none", fontSize: 11.5 }}>
                      <Phone size={12} /> Qo'ng'iroq
                    </a>
                    <a href={`https://wa.me/${(v.organization?.phone || "").replace(/[^\d]/g, "")}?text=${encodeURIComponent(`Assalomu alaykum, ${req.no} so'rov bo'yicha bog'lanyapman.`)}`} target="_blank" rel="noreferrer"
                       style={{ ...btnGhost, padding: "6px 12px", textDecoration: "none", fontSize: 11.5, background: "#25D366", color: "white", border: "none" }}>
                      <MessageCircle size={12} /> WhatsApp
                    </a>
                    <span style={{ marginLeft: "auto", fontSize: 11, color: C.textMuted, fontFamily: "monospace", alignSelf: "center" }}>{v.organization?.phone}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ padding: "12px 16px", borderTop: `1px solid ${C.border}`, display: "flex" }}>
          <button onClick={onNew} style={btnGhost}><ArrowLeft size={14} /> Yangi so'rov</button>
        </div>
      </Card>
    </div>
  );
}

function StatusCard({ label, n, total, c, pulse }) {
  return (
    <div style={{
      padding: "16px 18px", borderRadius: 10,
      background: "white", border: `1.5px solid ${c}40`,
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", right: -16, top: -16,
        width: 60, height: 60, borderRadius: "50%",
        background: `${c}10`, opacity: .8,
      }} />
      <div style={{
        fontSize: 10.5, fontWeight: 700, color: C.textMuted,
        letterSpacing: .4, textTransform: "uppercase",
      }}>{label}</div>
      <div className={pulse && n > 0 ? "pulse" : ""} style={{
        fontFamily: "'Space Grotesk',sans-serif",
        fontSize: 30, fontWeight: 800, color: c,
        marginTop: 6, lineHeight: 1,
      }}>
        {n} <span style={{ fontSize: 14, color: C.textMuted }}>/ {total}</span>
      </div>
    </div>
  );
}

/* ────────── 2. MONITOR ────────── */
function Monitor() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    procurementAPI.alerts().then(d => setAlerts(d.results || d)).finally(() => setLoading(false));
  }, []);

  const high = alerts.filter(a => a.level === "high").length;
  const med  = alerts.filter(a => a.level === "medium").length;
  const low  = alerts.filter(a => a.level === "low").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
        <AlertSummary l="Yuqori xavfli" v={high} c={C.danger}  bg="#FEE2E2" />
        <AlertSummary l="O'rta xavfli"   v={med}  c={C.warning} bg="#FEF3C7" />
        <AlertSummary l="Past xavfli"     v={low}  c={C.primary} bg="#DBEAFE" />
      </div>

      <Card>
        <CHead right={<Badge s="Past"><Bell size={10} />{alerts.length}</Badge>}>
          Faol ogohlantirishlar
        </CHead>
        {loading ? (
          <div style={{ padding: 40, textAlign: "center" }}><div className="spinner" /></div>
        ) : (
          <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 9 }}>
            {alerts.map(a => {
              const lv = LEVEL[a.level] || LEVEL.low;
              const Icon = lv.icon;
              return (
                <div key={a.id} style={{
                  display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 12, alignItems: "center",
                  padding: "12px 14px", borderRadius: 9,
                  background: lv.bg + "70",
                  border: `1px solid ${lv.borderC}`,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 9, background: lv.bg,
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}><Icon size={17} color={lv.c} /></div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: lv.c, textTransform: "uppercase", letterSpacing: .4 }}>{a.type_label}</span>
                      {a.contract_no && <span style={{ fontFamily: "monospace", fontSize: 10.5, color: C.textMuted }}>· {a.contract_no}</span>}
                      <span style={{ fontSize: 10, color: C.textMuted }}>· {a.confidence}% ishonch</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: C.textPrimary, fontWeight: 500 }}>{a.text}</div>
                  </div>
                  <div style={{ fontSize: 10.5, color: C.textMuted, whiteSpace: "nowrap" }}>{fmtDate(a.detected_at)}</div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

function AlertSummary({ l, v, c, bg }) {
  return (
    <div style={{ padding: "14px 16px", borderRadius: 10, background: "white", border: `1px solid ${C.borderLight}`, display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ width: 42, height: 42, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <AlertTriangle size={20} color={c} />
      </div>
      <div>
        <div style={{ fontSize: 10.5, fontWeight: 700, color: C.textMuted, letterSpacing: .4, textTransform: "uppercase" }}>{l}</div>
        <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 24, fontWeight: 800, color: c, lineHeight: 1, marginTop: 4 }}>{v}</div>
      </div>
    </div>
  );
}

function ErrBox({ text }) {
  return <div style={{ padding: "12px 14px", borderRadius: 8, background: "#FEE2E2", border: "1px solid #FCA5A5", color: "#991B1B", fontSize: 12.5 }}>⚠ {text}</div>;
}

function Field({ l, hint, children }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <span style={{ fontSize: 11.5, fontWeight: 700, color: C.textMuted, letterSpacing: .3 }}>{l}</span>
      {children}
      {hint && <span style={{ fontSize: 10.5, color: C.textLight }}>{hint}</span>}
    </label>
  );
}

const inp = {
  width: "100%", padding: "9px 12px",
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
  boxShadow: `0 2px 8px ${C.primary}30`,
};
const btnPrimaryLg = {
  ...btnPrimary,
  padding: "11px 18px", fontSize: 13.5, justifyContent: "center",
  width: "100%", marginTop: 4,
};
const btnGhost = {
  display: "inline-flex", alignItems: "center", gap: 6,
  padding: "8px 14px",
  background: "white", color: C.textPrimary,
  border: `1px solid ${C.border}`, borderRadius: 7,
  fontSize: 12.5, fontWeight: 600, cursor: "pointer",
};
