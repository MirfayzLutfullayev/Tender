import { useState } from "react";
import { LogIn, Eye, EyeOff, AlertCircle, ShieldCheck, BarChart3, Brain } from "lucide-react";
import { C } from "./theme/colors";
import { login } from "./utils/auth";

const DEMO = [
  { u: "admin",    p: "admin123", l: "Administrator",  c: "#EF4444" },
  { u: "buyurtma", p: "demo123",  l: "Buyurtmachi",    c: "#2563EB" },
  { u: "sotuvchi", p: "demo123",  l: "Sotuvchi",       c: "#10B981" },
  { u: "nazorat",  p: "demo123",  l: "Nazorat organi", c: "#8B5CF6" },
];

export default function LoginPage({ onLogin }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      const user = await login(u.trim(), p);
      onLogin(user);
    } catch (e) {
      const msg = e?.response?.data?.detail
        || e?.response?.data?.non_field_errors?.[0]
        || (e?.response?.status === 401 ? "Login yoki parol noto'g'ri" : null)
        || (e?.code === "ERR_NETWORK" ? "Backend serverga ulana olmadik (localhost:8000)" : null)
        || e.message
        || "Noma'lum xatolik";
      setErr(msg);
    } finally { setLoading(false); }
  }

  return (
    <div style={{
      minHeight: "100vh", width: "100%",
      display: "flex", alignItems: "stretch",
      background: C.bg,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    }}>
      {/* Left brand panel */}
      <div style={{
        flex: 1.1, position: "relative",
        background: `linear-gradient(135deg, ${C.sidebar} 0%, ${C.primaryDark} 50%, ${C.primary} 100%)`,
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        padding: "48px 56px", color: "white",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", inset: 0, opacity: .15,
          backgroundImage: "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute", top: -100, right: -100,
          width: 400, height: 400, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(6,182,212,.4), transparent 70%)",
          pointerEvents: "none",
        }} />

        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <div style={{
              width: 50, height: 50, borderRadius: 12,
              background: "linear-gradient(135deg, #3B82F6, #06B6D4)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 22, fontWeight: 800,
              fontFamily: "'Space Grotesk',sans-serif",
              boxShadow: "0 4px 14px rgba(0,0,0,.3)",
            }}>T</div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Space Grotesk',sans-serif" }}>TenderTrack</div>
              <div style={{ fontSize: 11.5, color: "#93C5FD", letterSpacing: .4, fontStyle: "italic" }}>
                Davlat xaridlari ochiqligi · AI
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: "relative", zIndex: 1 }}>
          <h1 style={{
            fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800,
            lineHeight: 1.15, letterSpacing: -.5, marginBottom: 16,
            fontFamily: "'Space Grotesk',sans-serif",
          }}>
            Davlat xaridlarini<br />shaffoflash<br />uchun AI platforma
          </h1>
          <p style={{
            fontSize: 15, color: "rgba(255,255,255,.85)",
            lineHeight: 1.65, maxWidth: 480,
          }}>
            Buyurtmachi bitta umumiy so'rov yuboradi — AI mos sotuvchilarni
            avtomatik tanlab broadcast qiladi. Korrupsiya xavfi, narx anomaliyasi
            va manfaatlar to'qnashuvi real vaqtda kuzatiladi.
          </p>

          <div style={{ display: "grid", gap: 10, marginTop: 32 }}>
            {[
              { i: Brain,        t: "OpenAI auto-match",             d: "GPT-4o-mini + embeddings" },
              { i: ShieldCheck,  t: "Manfaatlar to'qnashuvi tahlili", d: "Real-time anomaliya kuzatuvi" },
              { i: BarChart3,    t: "Ijro nazorati",                  d: "6 bosqichli kuzatuv" },
            ].map((f, i) => {
              const Icon = f.i;
              return (
                <div key={i} className="fade-in" style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 14px",
                  background: "rgba(255,255,255,.08)",
                  border: "1px solid rgba(255,255,255,.14)",
                  borderRadius: 10,
                  animationDelay: `${.1 + i * .08}s`,
                }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 9,
                    background: "rgba(255,255,255,.14)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}>
                    <Icon size={18} color="#67E8F9" />
                  </div>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{f.t}</div>
                    <div style={{ fontSize: 11.5, color: "rgba(255,255,255,.7)", marginTop: 1 }}>{f.d}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{
          position: "relative", zIndex: 1,
          fontSize: 11, color: "rgba(255,255,255,.55)", letterSpacing: .4,
        }}>
          © 2026 TenderTrack · O'zbekiston Respublikasi
        </div>
      </div>

      {/* Right form panel */}
      <div style={{
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
        padding: "40px 24px", background: C.bg,
      }}>
        <div className="fade-in" style={{
          width: "100%", maxWidth: 420,
          background: "white",
          border: `1px solid ${C.border}`,
          borderRadius: 14,
          padding: "36px 32px",
          boxShadow: "0 4px 24px rgba(15,23,42,.06)",
        }}>
          <div style={{ marginBottom: 24 }}>
            <h2 style={{
              fontSize: 24, fontWeight: 800, color: C.textPrimary,
              fontFamily: "'Space Grotesk',sans-serif",
              marginBottom: 6,
            }}>Tizimga kirish</h2>
            <p style={{ fontSize: 13, color: C.textMuted }}>
              Demo akkauntdan birini tanlang yoki o'z hisobingiz bilan kiring
            </p>
          </div>

          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={LBL}>FOYDALANUVCHI</label>
              <input value={u} autoFocus onChange={e => setU(e.target.value)}
                placeholder="Login" style={INP} />
            </div>

            <div>
              <label style={LBL}>PAROL</label>
              <div style={{ position: "relative" }}>
                <input value={p} type={showPwd ? "text" : "password"}
                  onChange={e => setP(e.target.value)}
                  placeholder="••••••••" style={{ ...INP, paddingRight: 38 }} />
                <button type="button" onClick={() => setShowPwd(s => !s)} style={{
                  position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", cursor: "pointer",
                  display: "flex", padding: 6, color: C.textMuted,
                }}>
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {err && (
              <div style={{
                display: "flex", alignItems: "flex-start", gap: 9,
                padding: "10px 12px", borderRadius: 8,
                background: "#FEE2E2", border: "1px solid #FCA5A5",
                color: "#991B1B", fontSize: 12.5,
              }}>
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{err}</span>
              </div>
            )}

            <button type="submit" disabled={loading || !u || !p} style={{
              padding: "11px 16px", border: "none", borderRadius: 8,
              background: loading || !u || !p
                ? "#94A3B8"
                : `linear-gradient(135deg, ${C.primary}, ${C.cyan})`,
              color: "white", fontSize: 14, fontWeight: 700,
              cursor: loading || !u || !p ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              boxShadow: "0 4px 12px rgba(37,99,235,.3)",
              marginTop: 4,
              transition: "transform .15s",
            }}
              onMouseEnter={e => { if (!loading && u && p) e.currentTarget.style.transform = "translateY(-1px)"; }}
              onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
              {loading
                ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Tekshirilmoqda...</>
                : <><LogIn size={16} /> Kirish</>}
            </button>
          </form>

          <div style={{
            marginTop: 26, paddingTop: 22,
            borderTop: `1px dashed ${C.border}`,
          }}>
            <div style={{
              fontSize: 11, color: C.textMuted, letterSpacing: .8,
              textAlign: "center", marginBottom: 11, fontWeight: 700,
              textTransform: "uppercase",
            }}>Demo akkauntlar</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {DEMO.map(d => (
                <button key={d.u} type="button"
                  onClick={() => { setU(d.u); setP(d.p); }}
                  style={{
                    padding: "9px 12px", borderRadius: 8,
                    background: "white", border: `1px solid ${C.border}`,
                    cursor: "pointer", textAlign: "left",
                    transition: "all .15s",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = d.c;
                    e.currentTarget.style.background = `${d.c}08`;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = C.border;
                    e.currentTarget.style.background = "white";
                  }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: d.c }}>{d.l}</div>
                  <div style={{ fontSize: 10.5, fontFamily: "monospace", color: C.textMuted, marginTop: 2 }}>
                    {d.u} · {d.p}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const LBL = {
  display: "block", fontSize: 10.5, color: "#475569",
  marginBottom: 5, fontWeight: 700, letterSpacing: .6,
};

const INP = {
  width: "100%", padding: "10px 12px",
  border: "1px solid #D1D9E6",
  borderRadius: 8, fontSize: 13,
  outline: "none", background: "#F8FAFC",
  color: "#0F172A",
  transition: "border-color .15s, background .15s",
};
