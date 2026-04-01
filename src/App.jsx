import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "./supabase.js";
import { ANKI_CARDS } from "./anki-cards.js";

// ─── GOOGLE FONTS ────────────────────────────────────────────────────────────
const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=JetBrains+Mono:wght@300;400;600;700&display=swap');`;

// ─── CSS VARIABLES & GLOBAL STYLES ───────────────────────────────────────────
const GLOBAL_CSS = `
:root {
  --bg: #0a0e1a;
  --bg2: #0d1220;
  --bg3: #111827;
  --panel: #0f1628;
  --border: #1a2a4a;
  --cyan: #00d4ff;
  --cyan-dim: #0099bb;
  --amber: #ffb347;
  --green: #00ff88;
  --red: #ff4466;
  --purple: #a855f7;
  --text: #c8d8f0;
  --text-dim: #5a7090;
  --font-mono: 'JetBrains Mono', monospace;
  --font-hud: 'Orbitron', sans-serif;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--bg); color: var(--text); font-family: var(--font-mono); }
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: var(--bg2); }
::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: var(--cyan-dim); }

@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
@keyframes pulse { 0%,100%{opacity:0.4;transform:scale(1)} 50%{opacity:1;transform:scale(1.15)} }
@keyframes dash { to{stroke-dashoffset:-20} }
@keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
@keyframes flipCard { 0%{transform:rotateY(0deg)} 100%{transform:rotateY(180deg)} }
@keyframes greenFlash { 0%,100%{background:transparent} 30%{background:rgba(0,255,136,0.15)} }
@keyframes redFlash { 0%,100%{background:transparent} 30%{background:rgba(255,68,102,0.15)} }
@keyframes packetMove { 0%{offset-distance:0%} 100%{offset-distance:100%} }
@keyframes scanline {
  0%{transform:translateY(-100%)}
  100%{transform:translateY(100vh)}
}
@keyframes glowPulse {
  0%,100%{box-shadow:0 0 5px rgba(0,212,255,0.3)}
  50%{box-shadow:0 0 20px rgba(0,212,255,0.7)}
}
@keyframes nodeActive {
  0%,100%{filter:drop-shadow(0 0 4px rgba(0,255,136,0.4))}
  50%{filter:drop-shadow(0 0 12px rgba(0,255,136,1))}
}

.scanline-overlay {
  position:absolute; inset:0; pointer-events:none; overflow:hidden; z-index:10;
}
.scanline-overlay::after {
  content:''; position:absolute; top:0; left:0; right:0; height:2px;
  background:rgba(0,212,255,0.08);
  animation:scanline 4s linear infinite;
}
.crt-overlay {
  position:absolute; inset:0; pointer-events:none;
  background:repeating-linear-gradient(
    0deg, transparent, transparent 2px,
    rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px
  );
}
.card-scene { perspective: 1000px; }
.card-inner { transition: transform 0.6s; transform-style: preserve-3d; position:relative; }
.card-inner.flipped { transform: rotateY(180deg); }
.card-front, .card-back {
  backface-visibility: hidden; -webkit-backface-visibility: hidden;
  position:absolute; inset:0;
}
.card-back { transform: rotateY(180deg); }

.tab-active {
  background: rgba(0,212,255,0.12);
  border-bottom: 2px solid var(--cyan);
  color: var(--cyan);
}
.tab-inactive {
  background: transparent;
  border-bottom: 2px solid transparent;
  color: var(--text-dim);
}
.tab-inactive:hover {
  color: var(--text);
  background: rgba(255,255,255,0.04);
}
.terminal-line { animation: fadeIn 0.15s ease forwards; }
.correct-flash { animation: greenFlash 0.5s ease; }
.wrong-flash { animation: redFlash 0.5s ease; }

input:focus { outline: none; }
button { cursor: pointer; font-family: var(--font-mono); }

.difficulty-tech { background: rgba(0,255,136,0.15); color: var(--green); border: 1px solid rgba(0,255,136,0.4); }
.difficulty-assoc { background: rgba(0,212,255,0.15); color: var(--cyan); border: 1px solid rgba(0,212,255,0.4); }
.difficulty-pro { background: rgba(255,68,102,0.15); color: var(--red); border: 1px solid rgba(255,68,102,0.4); }

/* ─── MOBILE RESPONSIVE (≤768px) ─────────────────────────────── */
.lab-scenario-dropdown { display: none; }
.tab-label-short { display: none; }

@media (max-width: 768px) {
  /* Header */
  .header-title { font-size: 14px !important; letter-spacing: 2px !important; }
  .header-subtitle { display: none !important; }
  .header-right { gap: 8px !important; }
  .system-status { display: none !important; }
  .header-signin { padding: 4px 8px !important; font-size: 9px !important; letter-spacing: 0.3px !important; }
  .header-tab { padding: 8px 10px !important; font-size: 10px !important; letter-spacing: 0.3px !important; }
  .tab-label-full { display: none !important; }
  .tab-label-short { display: inline !important; }
  .main-content { padding: 12px !important; }

  /* SubnettingArena */
  .arena-layout { flex-direction: column !important; height: auto !important; min-height: unset !important; }
  .arena-sidebar {
    width: 100% !important; flex-direction: row !important; flex-wrap: wrap !important;
  }
  .arena-sidebar > div { flex: 1 1 calc(50% - 6px); min-width: 140px; }
  .arena-sidebar > div:first-child { flex: 1 1 100%; }
  .arena-input-grid { grid-template-columns: 1fr !important; }

  /* TopologyLab */
  .lab-layout { flex-direction: column !important; height: auto !important; min-height: unset !important; }
  .lab-sidebar { width: 100% !important; }
  .lab-scenario-list { display: none !important; }
  .lab-scenario-dropdown { display: block !important; }
  .lab-topology-svg { display: none !important; }

  /* FlashcardDrills */
  .drills-layout { flex-direction: column !important; height: auto !important; min-height: unset !important; }
  .drills-sidebar { width: 100% !important; }
  .drills-card-scene { height: 240px !important; }
  .drills-card-face { padding: 16px 20px !important; }
  .rating-buttons {
    display: grid !important; grid-template-columns: 1fr 1fr !important;
    width: 100% !important; gap: 8px !important;
  }
}
`;

// ─── AUTH MODAL ───────────────────────────────────────────────────────────────
const AuthModal = ({ onClose }) => {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setMessage(""); setLoading(true);
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else onClose();
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else setMessage("Check your email to confirm your account.");
    }
    setLoading(false);
  };

  const inputStyle = {
    width: "100%", padding: "10px 14px", background: "rgba(0,212,255,0.05)",
    border: "1px solid var(--border)", borderRadius: 6, color: "var(--text)",
    fontFamily: "var(--font-mono)", fontSize: 14,
  };

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
    >
      <div style={{ width: "100%", maxWidth: 420, padding: "0 24px" }}>
        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 10, padding: 32, position: "relative" }}>
          <button
            onClick={onClose}
            style={{ position: "absolute", top: 12, right: 14, background: "none", border: "none", color: "var(--text-dim)", fontSize: 18, cursor: "pointer", lineHeight: 1 }}
          >×</button>

          <div style={{ fontFamily: "var(--font-hud)", fontSize: 12, color: "var(--cyan)", letterSpacing: 3, marginBottom: 24, textAlign: "center" }}>
            {mode === "login" ? "AUTHENTICATE" : "CREATE ACCOUNT"}
          </div>
          <div style={{ fontSize: 11, color: "var(--text-dim)", fontFamily: "var(--font-mono)", textAlign: "center", marginBottom: 20 }}>
            Sign in to save your progress across sessions
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, color: "var(--text-dim)", fontFamily: "var(--font-hud)", letterSpacing: 1, marginBottom: 6 }}>EMAIL</div>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                style={inputStyle} placeholder="user@example.com" required />
            </div>
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 10, color: "var(--text-dim)", fontFamily: "var(--font-hud)", letterSpacing: 1, marginBottom: 6 }}>PASSWORD</div>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                style={inputStyle} placeholder="••••••••" required />
            </div>

            {error && (
              <div style={{ marginBottom: 16, padding: "8px 12px", background: "rgba(255,68,102,0.1)", border: "1px solid var(--red)", borderRadius: 4, fontSize: 12, color: "var(--red)", fontFamily: "var(--font-mono)" }}>
                {error}
              </div>
            )}
            {message && (
              <div style={{ marginBottom: 16, padding: "8px 12px", background: "rgba(0,255,136,0.1)", border: "1px solid var(--green)", borderRadius: 4, fontSize: 12, color: "var(--green)", fontFamily: "var(--font-mono)" }}>
                {message}
              </div>
            )}

            <button type="submit" disabled={loading}
              style={{ width: "100%", padding: "11px", background: "rgba(0,212,255,0.15)", border: "1px solid var(--cyan)", color: "var(--cyan)", borderRadius: 6, fontFamily: "var(--font-hud)", fontSize: 13, letterSpacing: 2, opacity: loading ? 0.6 : 1, cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "..." : mode === "login" ? "LOG IN" : "SIGN UP"}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: "center", fontSize: 12, color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
            {mode === "login" ? "No account? " : "Have an account? "}
            <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setMessage(""); }}
              style={{ background: "none", border: "none", color: "var(--cyan)", fontFamily: "var(--font-mono)", fontSize: 12, cursor: "pointer", padding: 0, textDecoration: "underline" }}>
              {mode === "login" ? "Sign up" : "Log in"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── TOPOLOGY SCENARIOS ───────────────────────────────────────────────────────
const TOPOLOGIES = [
  {
    id: "p2p",
    title: "Point-to-Point Serial Link",
    difficulty: "TECHNICIAN",
    description: "Configure a point-to-point WAN connection between two routers.",
    mission: [
      "Configure R1 hostname as 'R1'",
      "Enter R1's Serial0/0/0 interface",
      "Assign IP 10.0.0.1/30 to R1 Se0/0/0",
      "Set clock rate 64000 on R1 (DCE side)",
      "Bring up the interface with no shutdown",
      "Configure R2 with IP 10.0.0.2/30 on Se0/0/0",
    ],
    steps: [
      { cmd: "enable", ctx: "user", out: "" },
      { cmd: "configure terminal", ctx: "enable", out: "Enter configuration commands, one per line.  End with CNTL/Z." },
      { cmd: "hostname R1", ctx: "config", out: "" },
      { cmd: "interface serial0/0/0", ctx: "config", out: "" },
      { cmd: "ip address 10.0.0.1 255.255.255.252", ctx: "interface", out: "" },
      { cmd: "clock rate 64000", ctx: "interface", out: "" },
      { cmd: "no shutdown", ctx: "interface", out: "%LINK-5-CHANGED: Interface Serial0/0/0, changed state to up\n%LINEPROTO-5-UPDOWN: Line protocol on Interface Serial0/0/0, changed state to up" },
    ],
    renderTopology: (completed) => <TopologyP2P completed={completed} />,
  },
  {
    id: "star",
    title: "Star LAN Topology",
    difficulty: "TECHNICIAN",
    description: "Configure a basic star topology with a central switch.",
    mission: [
      "Enter SW1's VLAN 1 interface",
      "Assign IP 192.168.1.1/24 to Vlan1",
      "Enable the VLAN interface",
      "Set default gateway to 192.168.1.254",
    ],
    steps: [
      { cmd: "enable", ctx: "user", out: "" },
      { cmd: "configure terminal", ctx: "enable", out: "Enter configuration commands, one per line.  End with CNTL/Z." },
      { cmd: "interface vlan 1", ctx: "config", out: "" },
      { cmd: "ip address 192.168.1.1 255.255.255.0", ctx: "interface", out: "" },
      { cmd: "no shutdown", ctx: "interface", out: "%LINK-5-CHANGED: Interface Vlan1, changed state to up" },
      { cmd: "exit", ctx: "interface", out: "" },
      { cmd: "ip default-gateway 192.168.1.254", ctx: "config", out: "" },
    ],
    renderTopology: (completed) => <TopologyStar completed={completed} />,
  },
  {
    id: "roas",
    title: "Router-on-a-Stick",
    difficulty: "ASSOCIATE",
    description: "Configure inter-VLAN routing using subinterfaces.",
    mission: [
      "Enable interface Gi0/0",
      "Create subinterface Gi0/0.10",
      "Set encapsulation dot1Q for VLAN 10",
      "Assign IP 192.168.10.1/24 to Gi0/0.10",
      "Create subinterface Gi0/0.20 for VLAN 20",
      "Assign IP 192.168.20.1/24 to Gi0/0.20",
    ],
    steps: [
      { cmd: "enable", ctx: "user", out: "" },
      { cmd: "configure terminal", ctx: "enable", out: "Enter configuration commands, one per line.  End with CNTL/Z." },
      { cmd: "interface gigabitethernet0/0", ctx: "config", out: "" },
      { cmd: "no shutdown", ctx: "interface", out: "%LINK-5-CHANGED: Interface GigabitEthernet0/0, changed state to up" },
      { cmd: "interface gigabitethernet0/0.10", ctx: "config", out: "" },
      { cmd: "encapsulation dot1q 10", ctx: "subif", out: "" },
      { cmd: "ip address 192.168.10.1 255.255.255.0", ctx: "subif", out: "" },
      { cmd: "interface gigabitethernet0/0.20", ctx: "config", out: "" },
      { cmd: "encapsulation dot1q 20", ctx: "subif", out: "" },
      { cmd: "ip address 192.168.20.1 255.255.255.0", ctx: "subif", out: "" },
    ],
    renderTopology: (completed) => <TopologyROAS completed={completed} />,
  },
  {
    id: "ospf",
    title: "OSPF Multi-Router",
    difficulty: "ASSOCIATE",
    description: "Configure OSPF routing across three routers.",
    mission: [
      "Enable OSPF process 1 on R1",
      "Advertise 10.0.0.0/30 network into area 0",
      "Advertise 192.168.1.0/24 network into area 0",
      "Set R1 router-id to 1.1.1.1",
    ],
    steps: [
      { cmd: "enable", ctx: "user", out: "" },
      { cmd: "configure terminal", ctx: "enable", out: "Enter configuration commands, one per line.  End with CNTL/Z." },
      { cmd: "router ospf 1", ctx: "config", out: "" },
      { cmd: "router-id 1.1.1.1", ctx: "router", out: "" },
      { cmd: "network 10.0.0.0 0.0.0.3 area 0", ctx: "router", out: "" },
      { cmd: "network 192.168.1.0 0.0.0.255 area 0", ctx: "router", out: "" },
    ],
    renderTopology: (completed) => <TopologyOSPF completed={completed} />,
  },
  {
    id: "acl",
    title: "Standard ACL",
    difficulty: "PROFESSIONAL",
    description: "Restrict traffic using a standard numbered ACL.",
    mission: [
      "Create ACL 10 to deny 192.168.1.0/24",
      "Permit all other traffic in ACL 10",
      "Apply ACL 10 outbound on Gi0/1",
    ],
    steps: [
      { cmd: "enable", ctx: "user", out: "" },
      { cmd: "configure terminal", ctx: "enable", out: "Enter configuration commands, one per line.  End with CNTL/Z." },
      { cmd: "access-list 10 deny 192.168.1.0 0.0.0.255", ctx: "config", out: "" },
      { cmd: "access-list 10 permit any", ctx: "config", out: "" },
      { cmd: "interface gigabitethernet0/1", ctx: "config", out: "" },
      { cmd: "ip access-group 10 out", ctx: "interface", out: "" },
    ],
    renderTopology: (completed) => <TopologyACL completed={completed} />,
  },
];

// ─── SVG TOPOLOGY COMPONENTS ──────────────────────────────────────────────────
const RouterIcon = ({ x, y, label, ip, active }) => (
  <g>
    <circle cx={x} cy={y} r={22} fill={active ? "rgba(0,255,136,0.15)" : "rgba(0,212,255,0.08)"} stroke={active ? "#00ff88" : "#00d4ff"} strokeWidth={1.5} style={active ? { filter: "drop-shadow(0 0 8px #00ff88)" } : {}} />
    <circle cx={x} cy={y} r={14} fill="none" stroke={active ? "#00ff88" : "#00d4ff"} strokeWidth={1} />
    <path d={`M${x-8},${y} Q${x},${y-10} ${x+8},${y}`} fill="none" stroke={active ? "#00ff88" : "#00d4ff"} strokeWidth={1.5} />
    <path d={`M${x-8},${y} Q${x},${y+10} ${x+8},${y}`} fill="none" stroke={active ? "#00ff88" : "#00d4ff"} strokeWidth={1.5} />
    <line x1={x-8} y1={y} x2={x+8} y2={y} stroke={active ? "#00ff88" : "#00d4ff"} strokeWidth={1.5} />
    <text x={x} y={y + 38} textAnchor="middle" fill={active ? "#00ff88" : "#00d4ff"} fontSize={11} fontFamily="JetBrains Mono">{label}</text>
    {ip && <text x={x} y={y + 52} textAnchor="middle" fill={active ? "#00ff88" : "#5a7090"} fontSize={9} fontFamily="JetBrains Mono">{ip}</text>}
  </g>
);

const SwitchIcon = ({ x, y, label, active }) => (
  <g>
    <rect x={x - 28} y={y - 14} width={56} height={28} rx={4} fill={active ? "rgba(0,255,136,0.1)" : "rgba(0,212,255,0.06)"} stroke={active ? "#00ff88" : "#00d4ff"} strokeWidth={1.5} style={active ? { filter: "drop-shadow(0 0 6px #00ff88)" } : {}} />
    <rect x={x - 22} y={y - 8} width={44} height={16} rx={2} fill="none" stroke={active ? "rgba(0,255,136,0.4)" : "rgba(0,212,255,0.3)"} strokeWidth={1} />
    {[-12, -4, 4, 12].map((ox, i) => (
      <rect key={i} x={x + ox - 3} y={y - 4} width={6} height={8} rx={1} fill={active ? "rgba(0,255,136,0.5)" : "rgba(0,212,255,0.2)"} />
    ))}
    <text x={x} y={y + 30} textAnchor="middle" fill={active ? "#00ff88" : "#00d4ff"} fontSize={11} fontFamily="JetBrains Mono">{label}</text>
  </g>
);

const PCIcon = ({ x, y, label, active }) => (
  <g>
    <rect x={x - 16} y={y - 14} width={32} height={24} rx={2} fill="rgba(0,0,0,0.4)" stroke={active ? "#00ff88" : "#5a7090"} strokeWidth={1.5} />
    <rect x={x - 10} y={y - 10} width={20} height={14} rx={1} fill={active ? "rgba(0,255,136,0.1)" : "rgba(0,212,255,0.05)"} />
    <rect x={x - 6} y={y + 10} width={12} height={4} rx={1} fill={active ? "#00ff88" : "#5a7090"} />
    <rect x={x - 10} y={y + 14} width={20} height={3} rx={1} fill={active ? "#00ff88" : "#5a7090"} />
    <text x={x} y={y + 30} textAnchor="middle" fill={active ? "#00ff88" : "#5a7090"} fontSize={9} fontFamily="JetBrains Mono">{label}</text>
  </g>
);

const ServerIcon = ({ x, y, label, active }) => (
  <g>
    {[0, 8, 16].map((dy, i) => (
      <rect key={i} x={x - 18} y={y - 14 + dy} width={36} height={7} rx={1} fill="rgba(0,0,0,0.4)" stroke={active ? "#00ff88" : "#5a7090"} strokeWidth={1} />
    ))}
    <circle cx={x + 10} cy={y - 11} r={2} fill={active ? "#00ff88" : "#5a7090"} />
    <circle cx={x + 10} cy={y - 3} r={2} fill={active ? "#ffb347" : "#5a7090"} />
    <text x={x} y={y + 22} textAnchor="middle" fill={active ? "#00ff88" : "#5a7090"} fontSize={9} fontFamily="JetBrains Mono">{label}</text>
  </g>
);

const AnimatedLink = ({ x1, y1, x2, y2, active, label }) => {
  const dx = x2 - x1; const dy = y2 - y1;
  const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
  const len = Math.sqrt(dx * dx + dy * dy);
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={active ? "#00ff88" : "#1a2a4a"} strokeWidth={2}
        strokeDasharray={active ? "6,3" : "4,4"}
        style={active ? { animation: "dash 0.8s linear infinite" } : {}} />
      {label && <text x={mx + 6} y={my - 6} fill="#ffb347" fontSize={9} fontFamily="JetBrains Mono">{label}</text>}
    </g>
  );
};

const TopologyP2P = ({ completed }) => (
  <svg viewBox="0 0 400 160" width="100%" height="160">
    <AnimatedLink x1={120} y1={80} x2={280} y2={80} active={completed > 3} label="Se0/0/0 ←→ Se0/0/0" />
    <RouterIcon x={100} y={80} label="R1" ip={completed > 2 ? "10.0.0.1/30" : "---"} active={completed >= 5} />
    <RouterIcon x={300} y={80} label="R2" ip={completed > 5 ? "10.0.0.2/30" : "---"} active={completed >= 6} />
    <text x={200} y={20} textAnchor="middle" fill="#5a7090" fontSize={10} fontFamily="JetBrains Mono">WAN: 10.0.0.0/30</text>
  </svg>
);

const TopologyStar = ({ completed }) => (
  <svg viewBox="0 0 400 200" width="100%" height="200">
    <AnimatedLink x1={200} y1={100} x2={80} y2={40} active={completed > 2} />
    <AnimatedLink x1={200} y1={100} x2={320} y2={40} active={completed > 2} />
    <AnimatedLink x1={200} y1={100} x2={80} y2={160} active={completed > 2} />
    <AnimatedLink x1={200} y1={100} x2={320} y2={160} active={completed > 2} />
    <SwitchIcon x={200} y={100} label="SW1" active={completed >= 4} />
    {[{x:80,y:40,l:"PC1"},{x:320,y:40,l:"PC2"},{x:80,y:160,l:"PC3"},{x:320,y:160,l:"PC4"}].map(p => (
      <PCIcon key={p.l} x={p.x} y={p.y} label={p.l} active={completed >= 4} />
    ))}
    <text x={200} y={180} textAnchor="middle" fill={completed > 1 ? "#00d4ff" : "#5a7090"} fontSize={9} fontFamily="JetBrains Mono">{completed > 1 ? "Vlan1: 192.168.1.1/24" : "Vlan1: ---"}</text>
  </svg>
);

const TopologyROAS = ({ completed }) => (
  <svg viewBox="0 0 420 200" width="100%" height="200">
    <AnimatedLink x1={130} y1={80} x2={220} y2={80} active={completed > 1} label="Gi0/0 trunk" />
    <AnimatedLink x1={270} y1={80} x2={310} y2={40} active={completed > 3} />
    <AnimatedLink x1={270} y1={80} x2={310} y2={120} active={completed > 3} />
    <AnimatedLink x1={270} y1={80} x2={360} y2={80} active={completed > 3} />
    <RouterIcon x={110} y={80} label="R1" active={completed >= 6} />
    <SwitchIcon x={245} y={80} label="SW1" active={completed > 1} />
    {[{x:330,y:40,l:"VLAN10\nPC"},{x:330,y:120,l:"VLAN20\nPC"},{x:375,y:80,l:"VLAN30\nPC"}].map((p,i)=>(
      <PCIcon key={i} x={p.x} y={p.y} label={p.l} active={completed > 3} />
    ))}
    <text x={165} y={60} fill="#ffb347" fontSize={8} fontFamily="JetBrains Mono">.10 .20</text>
    {completed > 4 && <text x={60} y={100} fill="#00ff88" fontSize={8} fontFamily="JetBrains Mono">192.168.10.1</text>}
    {completed > 7 && <text x={60} y={115} fill="#00ff88" fontSize={8} fontFamily="JetBrains Mono">192.168.20.1</text>}
  </svg>
);

const TopologyOSPF = ({ completed }) => (
  <svg viewBox="0 0 420 200" width="100%" height="200">
    <AnimatedLink x1={130} y1={100} x2={210} y2={60} active={completed > 2} label="10.0.0.0/30" />
    <AnimatedLink x1={210} y1={60} x2={290} y2={100} active={completed > 2} label="10.0.1.0/30" />
    <AnimatedLink x1={130} y1={100} x2={210} y2={140} active={completed > 2} label="10.0.2.0/30" />
    <AnimatedLink x1={210} y1={140} x2={290} y2={100} active={completed > 2} />
    <RouterIcon x={110} y={100} label="R1" ip="1.1.1.1" active={completed >= 4} />
    <RouterIcon x={210} y={60} label="R2" ip="2.2.2.2" active={completed > 2} />
    <RouterIcon x={210} y={140} label="R3" ip="3.3.3.3" active={completed > 2} />
    <RouterIcon x={310} y={100} label="R4" ip="4.4.4.4" active={completed > 2} />
    <text x={210} y={190} textAnchor="middle" fill="#00d4ff" fontSize={9} fontFamily="JetBrains Mono">Area 0</text>
    {completed >= 3 && <text x={20} y={100} fill="#00ff88" fontSize={8} fontFamily="JetBrains Mono">OSPF PID 1</text>}
  </svg>
);

const TopologyACL = ({ completed }) => (
  <svg viewBox="0 0 420 180" width="100%" height="180">
    <AnimatedLink x1={90} y1={90} x2={200} y2={90} active={completed > 1} />
    <AnimatedLink x1={200} y1={90} x2={320} y2={90} active={completed > 3} label="ACL 10 OUT" />
    <RouterIcon x={200} y={90} label="R1" active={completed >= 4} />
    <PCIcon x={70} y={90} label="192.168.1.x" active={true} />
    <ServerIcon x={340} y={90} label="Server\n10.0.0.100" active={completed > 3} />
    {completed >= 3 && (
      <g>
        <rect x={200} y={110} width={60} height={16} rx={3} fill="rgba(255,68,102,0.2)" stroke="#ff4466" strokeWidth={1} />
        <text x={230} y={121} textAnchor="middle" fill="#ff4466" fontSize={8} fontFamily="JetBrains Mono">DENY 192.168.1.0</text>
      </g>
    )}
  </svg>
);

// ─── IOS COMMAND VALIDATOR ────────────────────────────────────────────────────
const IOS_ERRORS = [
  "% Invalid input detected at '^' marker.",
  "% Incomplete command.",
  "% Ambiguous command.",
];

function validateCommand(input, steps, stepIndex) {
  const clean = input.trim().toLowerCase();
  if (stepIndex >= steps.length) return { result: "done" };
  const expected = steps[stepIndex].cmd.toLowerCase();
  if (clean === expected) return { result: "correct", step: steps[stepIndex] };

  // Check if it's a show command
  if (clean.startsWith("show")) {
    const showOutputs = {
      "show ip interface brief": `Interface              IP-Address      OK? Method Status   Protocol\nGigabitEthernet0/0    192.168.10.1    YES manual up        up\nSerial0/0/0           10.0.0.1        YES manual up        up`,
      "show ip route": `Codes: C - connected, S - static, R - RIP, O - OSPF\n      D - EIGRP\n\n     10.0.0.0/30 is subnetted, 1 subnets\nC       10.0.0.0 is directly connected, Serial0/0/0\nO    192.168.2.0/24 [110/65] via 10.0.0.2`,
      "show vlan brief": `VLAN Name                             Status    Ports\n---- -------------------------------- --------- ------\n1    default                          active    Fa0/1, Fa0/2\n10   SALES                            active    Fa0/3\n20   MGMT                             active    Fa0/4`,
      "show running-config": `Building configuration...\nCurrent configuration : 1024 bytes\n!\nhostname R1\n!\ninterface Serial0/0/0\n ip address 10.0.0.1 255.255.255.252\n clock rate 64000\n no shutdown\n!`,
    };
    for (const [k, v] of Object.entries(showOutputs)) {
      if (clean.startsWith(k.substring(0, 8))) return { result: "show", output: v };
    }
    return { result: "show", output: "% Show command output would appear here." };
  }

  // Close but wrong
  const simWords = expected.split(" ");
  const inputWords = clean.split(" ");
  if (simWords[0] === inputWords[0]) {
    return { result: "wrong", hint: `Hint: Correct verb, check arguments. Expected: ${steps[stepIndex].cmd}` };
  }
  return { result: "error" };
}

// ─── TOPOLOGY LAB COMPONENT ───────────────────────────────────────────────────
const TopologyLab = ({ user }) => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [history, setHistory] = useState([{ type: "system", text: "CCNA COMMAND CENTER v2.1 — IOS TERMINAL EMULATOR\nType 'enable' to begin. Use 'show ip interface brief' anytime." }]);
  const [input, setInput] = useState("");
  const [cmdHistory, setCmdHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [flashClass, setFlashClass] = useState("");
  const [completed, setCompleted] = useState(false);
  const termRef = useRef(null);
  const inputRef = useRef(null);
  const scenario = TOPOLOGIES[scenarioIdx];

  useEffect(() => {
    if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight;
  }, [history]);

  useEffect(() => {
    setHistory([{ type: "system", text: `\nLoaded scenario: ${scenario.title}\n${scenario.description}\n\nType 'enable' to begin.` }]);
    setStepIndex(0); setCompleted(false); setCmdHistory([]); setHistIdx(-1);
  }, [scenarioIdx]);

  const currentCtx = () => {
    if (stepIndex === 0) return "Router>";
    const s = scenario.steps[stepIndex - 1];
    if (s.ctx === "enable") return "Router#";
    if (s.ctx === "config") return "Router(config)#";
    if (s.ctx === "interface") return "Router(config-if)#";
    if (s.ctx === "subif") return "Router(config-subif)#";
    if (s.ctx === "router") return "Router(config-router)#";
    return "Router>";
  };

  const handleSubmit = () => {
    if (!input.trim()) return;
    const prompt = currentCtx();
    const newLines = [{ type: "input", text: `${prompt} ${input}` }];

    const validation = validateCommand(input, scenario.steps, stepIndex);
    if (validation.result === "correct") {
      if (validation.step.out) newLines.push({ type: "output", text: validation.step.out });
      setStepIndex(s => s + 1);
      setFlashClass("correct-flash");
      if (stepIndex + 1 >= scenario.steps.length) {
        newLines.push({ type: "success", text: "\n✓ MISSION COMPLETE — All commands verified. Network is UP!" });
        setCompleted(true);
        if (user) {
          supabase.from("lab_progress").insert({
            user_id: user.id,
            scenario_id: scenario.id,
            commands_correct: scenario.steps.length,
          });
        }
      }
    } else if (validation.result === "show") {
      newLines.push({ type: "output", text: validation.output });
    } else if (validation.result === "wrong") {
      newLines.push({ type: "hint", text: validation.hint });
      setFlashClass("wrong-flash");
    } else {
      newLines.push({ type: "error", text: `% Invalid input detected at '^' marker.\n          ${input}\n          ${"^".padStart(input.length, " ")}` });
      setFlashClass("wrong-flash");
    }

    setCmdHistory(h => [input, ...h]);
    setHistIdx(-1);
    setHistory(h => [...h, ...newLines]);
    setInput("");
    setTimeout(() => setFlashClass(""), 600);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSubmit();
    if (e.key === "ArrowUp") {
      const ni = Math.min(histIdx + 1, cmdHistory.length - 1);
      setHistIdx(ni);
      setInput(cmdHistory[ni] || "");
      e.preventDefault();
    }
    if (e.key === "ArrowDown") {
      const ni = Math.max(histIdx - 1, -1);
      setHistIdx(ni);
      setInput(ni === -1 ? "" : cmdHistory[ni]);
      e.preventDefault();
    }
    if (e.key === "Tab") {
      e.preventDefault();
      if (stepIndex < scenario.steps.length) {
        const exp = scenario.steps[stepIndex].cmd;
        if (exp.startsWith(input)) setInput(exp);
      }
    }
  };

  const typeColor = (t) => {
    if (t === "success") return "#00ff88";
    if (t === "error") return "#ff4466";
    if (t === "hint") return "#ffb347";
    if (t === "system") return "#00d4ff";
    if (t === "input") return "#c8d8f0";
    return "#8899aa";
  };

  const diffClass = scenario.difficulty === "TECHNICIAN" ? "difficulty-tech" : scenario.difficulty === "ASSOCIATE" ? "difficulty-assoc" : "difficulty-pro";

  return (
    <div className="lab-layout" style={{ display: "flex", gap: 16, height: "calc(100vh - 120px)", minHeight: 600 }}>
      {/* Left panel */}
      <div className="lab-sidebar" style={{ width: 280, flexShrink: 0, display: "flex", flexDirection: "column", gap: 12 }}>
        {/* Scenario selector */}
        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 10, color: "var(--cyan)", marginBottom: 8, letterSpacing: 2 }}>SELECT SCENARIO</div>
          <select className="lab-scenario-dropdown" value={scenarioIdx} onChange={e => setScenarioIdx(Number(e.target.value))}
            style={{ width: "100%", padding: "6px 10px", background: "var(--bg3)", border: "1px solid var(--border)", color: "var(--text)", fontFamily: "var(--font-mono)", fontSize: 11, borderRadius: 4, marginBottom: 4 }}>
            {TOPOLOGIES.map((t, i) => <option key={t.id} value={i}>{t.title}</option>)}
          </select>
          <div className="lab-scenario-list">
            {TOPOLOGIES.map((t, i) => (
              <button key={t.id} onClick={() => setScenarioIdx(i)}
                style={{ display: "block", width: "100%", textAlign: "left", padding: "6px 10px", marginBottom: 4, borderRadius: 4, background: i === scenarioIdx ? "rgba(0,212,255,0.1)" : "transparent", border: `1px solid ${i === scenarioIdx ? "var(--cyan)" : "transparent"}`, color: i === scenarioIdx ? "var(--cyan)" : "var(--text-dim)", fontSize: 11 }}>
                {t.title}
              </button>
            ))}
          </div>
        </div>

        {/* Mission brief */}
        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 12, flex: 1, overflowY: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontFamily: "var(--font-hud)", fontSize: 10, color: "var(--cyan)", letterSpacing: 2 }}>MISSION BRIEF</div>
            <span className={diffClass} style={{ fontSize: 9, padding: "2px 6px", borderRadius: 3, fontFamily: "var(--font-hud)" }}>{scenario.difficulty}</span>
          </div>
          <div style={{ fontSize: 11, color: "var(--text-dim)", marginBottom: 10, lineHeight: 1.6 }}>{scenario.description}</div>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 9, color: "var(--amber)", marginBottom: 6, letterSpacing: 1 }}>OBJECTIVES</div>
          {scenario.mission.map((m, i) => {
            const done = i < stepIndex;
            return (
              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6, alignItems: "flex-start" }}>
                <span style={{ color: done ? "var(--green)" : "var(--text-dim)", fontSize: 11, flexShrink: 0 }}>{done ? "✓" : "○"}</span>
                <span style={{ fontSize: 10, color: done ? "var(--green)" : "var(--text-dim)", textDecoration: done ? "line-through" : "none", lineHeight: 1.4 }}>{m}</span>
              </div>
            );
          })}
          {completed && <div style={{ marginTop: 12, padding: 8, background: "rgba(0,255,136,0.1)", border: "1px solid var(--green)", borderRadius: 4, color: "var(--green)", fontSize: 11, fontFamily: "var(--font-hud)", textAlign: "center" }}>NETWORK ACTIVE</div>}
        </div>
      </div>

      {/* Center: Topology + Terminal */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
        {/* Topology SVG */}
        <div className="lab-topology-svg" style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 16 }}>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 10, color: "var(--cyan)", letterSpacing: 2, marginBottom: 8 }}>NETWORK TOPOLOGY</div>
          {scenario.renderTopology(stepIndex)}
        </div>

        {/* Terminal */}
        <div style={{ flex: 1, background: "#060a12", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden", position: "relative", display: "flex", flexDirection: "column" }}>
          <div className="crt-overlay" />
          <div className="scanline-overlay" />
          <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--border)", background: "rgba(0,212,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", zIndex: 20 }}>
            <div style={{ display: "flex", gap: 6 }}>
              {["#ff4466", "#ffb347", "#00ff88"].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
            </div>
            <span style={{ fontFamily: "var(--font-hud)", fontSize: 9, color: "var(--cyan)", letterSpacing: 2 }}>IOS TERMINAL</span>
            <span style={{ fontSize: 9, color: "var(--text-dim)" }}>Tab: autocomplete | ↑↓: history</span>
          </div>
          <div className={flashClass} ref={termRef} onClick={() => inputRef.current?.focus()}
            style={{ flex: 1, overflowY: "auto", padding: "12px 16px", fontFamily: "var(--font-mono)", fontSize: 12, lineHeight: 1.7, cursor: "text", position: "relative", zIndex: 20 }}>
            {history.map((line, i) => (
              <div key={i} className="terminal-line" style={{ color: typeColor(line.type), whiteSpace: "pre-wrap", wordBreak: "break-all" }}>{line.text}</div>
            ))}
            <div style={{ display: "flex", alignItems: "center", marginTop: 4 }}>
              <span style={{ color: stepIndex >= scenario.steps.length ? "var(--green)" : "var(--cyan)", marginRight: 8 }}>{currentCtx()}</span>
              <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
                style={{ background: "transparent", border: "none", color: "var(--text)", fontFamily: "var(--font-mono)", fontSize: 12, flex: 1, caretColor: "var(--cyan)" }}
                placeholder="" autoFocus spellCheck={false} />
              <span style={{ animation: "blink 1s infinite", color: "var(--cyan)" }}>█</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── SUBNETTING DATA ──────────────────────────────────────────────────────────
function ipToNum(ip) {
  return ip.split(".").reduce((acc, o) => (acc << 8) | parseInt(o), 0) >>> 0;
}
function numToIp(n) {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}
function cidrToMask(cidr) {
  return cidr === 0 ? 0 : ((0xffffffff << (32 - cidr)) >>> 0);
}
function maskToCidr(mask) {
  let m = mask >>> 0; let c = 0;
  while (m & 0x80000000) { c++; m = (m << 1) >>> 0; }
  return c;
}
function calcSubnet(ip, cidr) {
  const maskNum = cidrToMask(cidr);
  const ipNum = ipToNum(ip);
  const netNum = (ipNum & maskNum) >>> 0;
  const broadNum = (netNum | (~maskNum >>> 0)) >>> 0;
  return {
    network: numToIp(netNum),
    broadcast: numToIp(broadNum),
    firstHost: numToIp(netNum + 1),
    lastHost: numToIp(broadNum - 1),
    mask: numToIp(maskNum),
    wildcard: numToIp(~maskNum >>> 0),
    hosts: Math.max(0, Math.pow(2, 32 - cidr) - 2),
    cidr,
  };
}
function ipToBinary(ip) {
  return ip.split(".").map(o => parseInt(o).toString(2).padStart(8, "0")).join(".");
}
function binaryToIp(bin) {
  return bin.split(".").map(b => parseInt(b, 2)).join(".");
}

const SUBNET_CHALLENGES = [
  // Type A: given IP + CIDR, find details
  { type: "A", ip: "192.168.1.100", cidr: 24 },
  { type: "A", ip: "10.50.20.150", cidr: 16 },
  { type: "A", ip: "172.16.5.200", cidr: 20 },
  { type: "A", ip: "192.168.10.50", cidr: 28 },
  { type: "A", ip: "10.10.10.10", cidr: 8 },
  { type: "A", ip: "172.31.100.50", cidr: 22 },
  { type: "A", ip: "192.168.100.200", cidr: 26 },
  { type: "A", ip: "10.1.1.1", cidr: 30 },
  { type: "A", ip: "172.20.15.100", cidr: 18 },
  { type: "A", ip: "192.168.50.75", cidr: 25 },
  // Type B: given host requirement, find CIDR
  { type: "B", hosts: 50, base: "192.168.10.0", answer: 26 },
  { type: "B", hosts: 100, base: "10.0.0.0", answer: 25 },
  { type: "B", hosts: 14, base: "172.16.0.0", answer: 28 },
  { type: "B", hosts: 500, base: "192.168.0.0", answer: 23 },
  { type: "B", hosts: 2, base: "10.0.0.0", answer: 30 },
  { type: "B", hosts: 1000, base: "10.0.0.0", answer: 22 },
  { type: "B", hosts: 6, base: "192.168.1.0", answer: 29 },
  { type: "B", hosts: 200, base: "172.16.0.0", answer: 24 },
  // Type D: wildcard mask converter
  { type: "D", mask: "255.255.255.0", wildcard: "0.0.0.255" },
  { type: "D", mask: "255.255.0.0", wildcard: "0.0.255.255" },
  { type: "D", mask: "255.255.255.252", wildcard: "0.0.0.3" },
  { type: "D", mask: "255.255.255.240", wildcard: "0.0.0.15" },
  { type: "D", mask: "255.255.255.128", wildcard: "0.0.0.127" },
  { type: "D", mask: "255.255.254.0", wildcard: "0.0.1.255" },
  // Type E: binary conversion
  { type: "E", direction: "toBinary", ip: "192.168.1.1" },
  { type: "E", direction: "toBinary", ip: "10.0.0.1" },
  { type: "E", direction: "toBinary", ip: "255.255.255.0" },
  { type: "E", direction: "fromBinary", binary: "11000000.10101000.00000001.00000001" },
  { type: "E", direction: "fromBinary", binary: "00001010.00000000.00000000.00000001" },
  { type: "E", direction: "fromBinary", binary: "11111111.11111111.11111111.00000000" },
];

// ─── WORKBOOK PROBLEMS DATA ───────────────────────────────────────────────────
// Extracted from Robb Jones IP Addressing & Subnetting Workbook v2.0

// Type W1: Custom Subnet Mask — given constraints, find mask + subnet counts
const WORKBOOK_W1 = [
  { net: "192.10.10.0", needSubnets: 14, needHosts: 14, cls: "C", defMask: "255.255.255.0", custMask: "255.255.255.240", totalSubnets: 16, totalHosts: 16, usableHosts: 14, bitsBorrowed: 4 },
  { net: "165.100.0.0", needSubnets: 1000, needHosts: 60, cls: "B", defMask: "255.255.0.0", custMask: "255.255.255.192", totalSubnets: 1024, totalHosts: 64, usableHosts: 62, bitsBorrowed: 10 },
  { net: "195.85.8.0", needSubnets: 6, needHosts: 30, cls: "C", defMask: "255.255.255.0", custMask: "255.255.255.224", totalSubnets: 8, totalHosts: 32, usableHosts: 30, bitsBorrowed: 3 },
  { net: "210.100.56.0", needSubnets: 6, needHosts: 30, cls: "C", defMask: "255.255.255.0", custMask: "255.255.255.224", totalSubnets: 8, totalHosts: 32, usableHosts: 30, bitsBorrowed: 3 },
  { net: "118.0.0.0", needSubnets: 126, needHosts: 131070, cls: "A", defMask: "255.0.0.0", custMask: "255.254.0.0", totalSubnets: 128, totalHosts: 131072, usableHosts: 131070, bitsBorrowed: 7 },
  { net: "178.100.0.0", needSubnets: 2000, needHosts: 15, cls: "B", defMask: "255.255.0.0", custMask: "255.255.255.224", totalSubnets: 2048, totalHosts: 32, usableHosts: 30, bitsBorrowed: 11 },
  { net: "200.175.14.0", needSubnets: 3, needHosts: 45, cls: "C", defMask: "255.255.255.0", custMask: "255.255.255.192", totalSubnets: 4, totalHosts: 64, usableHosts: 62, bitsBorrowed: 2 },
  { net: "128.77.0.0", needSubnets: 60, needHosts: 1000, cls: "B", defMask: "255.255.0.0", custMask: "255.255.252.0", totalSubnets: 64, totalHosts: 1024, usableHosts: 1022, bitsBorrowed: 6 },
  { net: "172.59.0.0", needSubnets: 10, needHosts: null, cls: "B", defMask: "255.255.0.0", custMask: "255.255.240.0", totalSubnets: 16, totalHosts: 4096, usableHosts: 4094, bitsBorrowed: 4 },
  { net: "172.59.0.0", needSubnets: null, needHosts: 50, cls: "B", defMask: "255.255.0.0", custMask: "255.255.255.192", totalSubnets: 1024, totalHosts: 64, usableHosts: 62, bitsBorrowed: 10 },
  { net: "101.0.0.0", needSubnets: 250, needHosts: null, cls: "A", defMask: "255.0.0.0", custMask: "255.255.0.0", totalSubnets: 256, totalHosts: 65536, usableHosts: 65534, bitsBorrowed: 8 },
  { net: "218.35.50.0", needSubnets: 5, needHosts: null, cls: "C", defMask: "255.255.255.0", custMask: "255.255.255.224", totalSubnets: 8, totalHosts: 32, usableHosts: 30, bitsBorrowed: 3 },
  { net: "23.0.0.0", needSubnets: null, needHosts: 29, cls: "A", defMask: "255.0.0.0", custMask: "255.255.255.224", totalSubnets: 524288, totalHosts: 32, usableHosts: 30, bitsBorrowed: 19 },
];

// Type W2: Subnetting drill — given net+mask, answer 4 specific questions about ranges
const WORKBOOK_W2 = [
  {
    net: "192.10.10.0", cidr: 28, range: 16,
    q: [
      { q: "What is the 4th subnet range?", a: "192.10.10.48 - 192.10.10.63" },
      { q: "Subnet number for the 8th subnet?", a: "192.10.10.112" },
      { q: "Broadcast address for the 13th subnet?", a: "192.10.10.207" },
      { q: "Assignable addresses for the 9th subnet?", a: "192.10.10.129 - 192.10.10.142" },
    ],
  },
  {
    net: "165.100.0.0", cidr: 26, range: 64,
    q: [
      { q: "What is the 15th subnet range?", a: "165.100.3.128 - 165.100.3.191" },
      { q: "Subnet number for the 6th subnet?", a: "165.100.1.64" },
      { q: "Broadcast address for the 6th subnet?", a: "165.100.1.127" },
      { q: "Assignable addresses for the 9th subnet?", a: "165.100.2.1 - 165.100.2.62" },
    ],
  },
  {
    net: "195.223.50.0", cidr: 25, range: 128,
    q: [
      { q: "What is the 2nd subnet range?", a: "195.223.50.128 - 195.223.50.255" },
      { q: "Subnet number for the 2nd subnet?", a: "195.223.50.128" },
      { q: "Broadcast address for the 1st subnet?", a: "195.223.50.127" },
      { q: "Assignable addresses for the 1st subnet?", a: "195.223.50.1 - 195.223.50.126" },
    ],
  },
  {
    net: "190.35.0.0", cidr: 26, range: 64,
    q: [
      { q: "What is the 15th subnet range?", a: "190.35.3.128 - 190.35.3.191" },
      { q: "Subnet number for the 13th subnet?", a: "190.35.3.0" },
      { q: "Broadcast address for the 10th subnet?", a: "190.35.2.127" },
      { q: "Assignable addresses for the 6th subnet?", a: "190.35.1.65 - 190.35.1.126" },
    ],
  },
  {
    net: "192.70.10.0", cidr: 28, range: 16,
    q: [
      { q: "What is the 9th subnet range?", a: "192.70.10.128 - 192.70.10.143" },
      { q: "Subnet number for the 4th subnet?", a: "192.70.10.48" },
      { q: "Broadcast address for the 12th subnet?", a: "192.70.10.191" },
      { q: "Assignable addresses for the 10th subnet?", a: "192.70.10.145 - 192.70.10.158" },
    ],
  },
  {
    net: "10.0.0.0", cidr: 16, range: 65536,
    q: [
      { q: "What is the 11th subnet range?", a: "10.10.0.0 - 10.10.255.255" },
      { q: "Subnet number for the 6th subnet?", a: "10.5.0.0" },
      { q: "Broadcast address for the 2nd subnet?", a: "10.1.255.255" },
      { q: "Assignable addresses for the 9th subnet?", a: "10.8.0.1 - 10.8.255.254" },
    ],
  },
  {
    net: "172.50.0.0", cidr: 27, range: 32,
    q: [
      { q: "What is the 2nd subnet range?", a: "172.50.0.32 - 172.50.0.63" },
      { q: "Subnet number for the 10th subnet?", a: "172.50.1.32" },
      { q: "Broadcast address for the 4th subnet?", a: "172.50.0.127" },
      { q: "Assignable addresses for the 6th subnet?", a: "172.50.0.161 - 172.50.0.190" },
    ],
  },
  {
    net: "220.100.100.0", cidr: 30, range: 4,
    q: [
      { q: "What is the 5th subnet range?", a: "220.100.100.16 - 220.100.100.19" },
      { q: "Subnet number for the 4th subnet?", a: "220.100.100.12" },
      { q: "Broadcast address for the 13th subnet?", a: "220.100.100.51" },
      { q: "Assignable addresses for the 12th subnet?", a: "220.100.100.45 - 220.100.100.46" },
    ],
  },
  {
    net: "135.70.0.0", cidr: 27, range: 32,
    q: [
      { q: "What is the 6th subnet range?", a: "135.70.160.0 - 135.70.191.255" },
      { q: "Subnet number for the 7th subnet?", a: "135.70.192.0" },
      { q: "Broadcast address for the 3rd subnet?", a: "135.70.95.255" },
      { q: "Assignable addresses for the 5th subnet?", a: "135.70.128.1 - 135.70.159.254" },
    ],
  },
  {
    net: "165.200.0.0", cidr: 26, range: 64,
    q: [
      { q: "What is the 10th subnet range?", a: "165.200.2.64 - 165.200.2.127" },
      { q: "Subnet number for the 11th subnet?", a: "165.200.2.128" },
      { q: "Broadcast address for the 1023rd subnet?", a: "165.200.255.191" },
      { q: "Assignable addresses for the 1022nd subnet?", a: "165.200.255.65 - 165.200.255.126" },
    ],
  },
];

// Type W3: Practical subnetting — scenario-based design with growth
const WORKBOOK_W3 = [
  {
    title: "School Network Design",
    ip: "172.16.0.0", growth: 100,
    segments: [{ name: "Research", hosts: 60 }, { name: "Marketing", hosts: 24 }, { name: "Management", hosts: 15 }, { name: "Router A-B Serial", hosts: 2 }],
    cls: "B", custMask: "255.255.224.0",
    minSubnets: 4, extraSubnets: 4, totalSubnets: 8,
    largestHosts: 60, growthHosts: 60, totalNeeded: 120,
    ranges: ["172.16.0.0 - 172.16.31.255", "172.16.32.0 - 172.16.63.255", "172.16.64.0 - 172.16.95.255", "172.16.96.0 - 172.16.127.255"],
  },
  {
    title: "Campus Topology (3 Labs)",
    ip: "135.126.0.0", growth: 30,
    segments: [{ name: "Tech Ed Lab", hosts: 20 }, { name: "English", hosts: 15 }, { name: "Science Lab", hosts: 10 }, { name: "Router A-B Serial", hosts: 2 }, { name: "Router A-C Serial", hosts: 2 }],
    cls: "B", custMask: "255.255.255.224",
    minSubnets: 5, extraSubnets: 2, totalSubnets: 7,
    largestHosts: 20, growthHosts: 6, totalNeeded: 26,
    ranges: ["135.126.0.0 - 135.126.0.31", "135.126.0.32 - 135.126.0.63", "135.126.0.64 - 135.126.0.95", "135.126.0.96 - 135.126.0.127", "135.126.0.128 - 135.126.0.159"],
  },
  {
    title: "Corporate WAN (Min Hosts)",
    ip: "172.16.0.0", growth: 25,
    segments: [{ name: "Sales", hosts: 185 }, { name: "Marketing", hosts: 50 }, { name: "Administrative", hosts: 30 }, { name: "Router A-B Serial", hosts: 2 }],
    cls: "B", custMask: "255.255.255.0",
    minSubnets: 4, extraSubnets: 1, totalSubnets: 5,
    largestHosts: 185, growthHosts: 47, totalNeeded: 232,
    ranges: ["172.16.0.0 - 172.16.0.255", "172.16.1.0 - 172.16.1.255", "172.16.2.0 - 172.16.2.255", "172.16.3.0 - 172.16.3.255"],
  },
  {
    title: "Multi-City WAN",
    ip: "135.126.0.0", growth: 70,
    segments: [{ name: "New York", hosts: 325 }, { name: "Washington D.C.", hosts: 220 }, { name: "Dallas", hosts: 150 }, { name: "Router A-B Serial", hosts: 2 }, { name: "Router A-C Serial", hosts: 2 }],
    cls: "B", custMask: "255.255.240.0",
    minSubnets: 5, extraSubnets: 4, totalSubnets: 9,
    largestHosts: 325, growthHosts: 228, totalNeeded: 553,
    ranges: ["135.126.0.0 - 135.126.15.255", "135.126.16.0 - 135.126.31.255", "135.126.32.0 - 135.126.47.255", "135.126.48.0 - 135.126.63.255", "135.126.64.0 - 135.126.79.255"],
  },
  {
    title: "Classroom Router (Min Hosts)",
    ip: "210.15.10.0", growth: 100,
    segments: [{ name: "F0/0 (Tech Ed + Science)", hosts: 28 }, { name: "F0/1 (English + Art)", hosts: 27 }],
    cls: "C", custMask: "255.255.255.192",
    minSubnets: 2, extraSubnets: 2, totalSubnets: 4,
    largestHosts: 30, growthHosts: 30, totalNeeded: 60,
    ranges: ["210.15.10.0 - 210.15.10.63", "210.15.10.64 - 210.15.10.127"],
  },
];

// ─── WORKBOOK ARENA COMPONENT ─────────────────────────────────────────────────
const WorkbookArena = ({ user }) => {
  const [mode, setMode] = useState("W1"); // W1 | W2 | W3
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [streak, setStreak] = useState(0);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiProblem, setAiProblem] = useState(null);
  const [aiError, setAiError] = useState("");
  const [useAi, setUseAi] = useState(false);

  const bankByMode = { W1: WORKBOOK_W1, W2: WORKBOOK_W2, W3: WORKBOOK_W3 };
  const currentBank = bankByMode[mode];
  const problem = useAi ? aiProblem : currentBank[idx % currentBank.length];

  useEffect(() => { setAnswers({}); setChecked(false); setAiProblem(null); setUseAi(false); setAiError(""); }, [mode, idx]);

  const generateAiProblem = async () => {
    setAiLoading(true); setAiError(""); setUseAi(false); setAnswers({}); setChecked(false);
    const prompts = {
      W1: `Generate a random IP subnetting problem as JSON. Pick a random network address (Class A, B, or C), random needed subnets (2-500) and needed hosts (2-1000). Return ONLY valid JSON with these exact keys: net, needSubnets, needHosts, cls, defMask, custMask, totalSubnets, totalHosts, usableHosts, bitsBorrowed. No markdown, no explanation.`,
      W2: `Generate a random subnet drill problem as JSON. Pick a random network and CIDR (/24-/30 for Class C, /16-/24 for Class B). Compute the range (2^(32-cidr)), then create 4 drill questions about specific subnet numbers, ranges, broadcast addresses, and assignable host ranges. Return ONLY valid JSON: { net, cidr, range, q: [{q, a}, ...] }. No markdown.`,
      W3: `Generate a random practical subnetting scenario as JSON. Create a fictional company with 2-5 network segments (each with a name and host count 5-500). Include a growth percentage (10-150%). Return ONLY valid JSON: { title, ip, growth, segments:[{name,hosts}], cls, custMask, minSubnets, extraSubnets, totalSubnets, largestHosts, growthHosts, totalNeeded, ranges:[] }. No markdown.`,
    };
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-inaccessible": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompts[mode] }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("").replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(text);
      setAiProblem(parsed);
      setUseAi(true);
    } catch (e) {
      setAiError("AI generation failed. Using workbook problem.");
    }
    setAiLoading(false);
  };

  const checkW1 = () => {
    const p = problem;
    const fields = { custMask: p.custMask, totalSubnets: String(p.totalSubnets), usableHosts: String(p.usableHosts), bitsBorrowed: String(p.bitsBorrowed) };
    let correct = true;
    for (const [k, v] of Object.entries(fields)) {
      if ((answers[k] || "").trim() !== v) { correct = false; break; }
    }
    return { correct, fields };
  };

  const checkW2 = () => {
    const p = problem;
    let correct = true;
    const fields = {};
    p.q.forEach((q, i) => {
      fields[`q${i}`] = q.a;
      if ((answers[`q${i}`] || "").trim() !== q.a) correct = false;
    });
    return { correct, fields };
  };

  const checkW3 = () => {
    const p = problem;
    const fields = {
      custMask: p.custMask, totalSubnets: String(p.totalSubnets),
      totalNeeded: String(p.totalNeeded), firstRange: p.ranges[0],
    };
    let correct = true;
    for (const [k, v] of Object.entries(fields)) {
      if ((answers[k] || "").trim() !== v) { correct = false; break; }
    }
    return { correct, fields };
  };

  const handleCheck = () => {
    const checkers = { W1: checkW1, W2: checkW2, W3: checkW3 };
    const { correct } = checkers[mode]();
    setChecked(true);
    setTotal(t => t + 1);
    if (correct) { setScore(s => s + 1); setStreak(s => s + 1); }
    else setStreak(0);
  };

  const next = () => { setIdx(i => i + 1); };

  const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

  const inputStyle = (key, correctVal) => ({
    background: checked ? ((answers[key] || "").trim() === correctVal ? "rgba(0,255,136,0.1)" : "rgba(255,68,102,0.1)") : "rgba(255,255,255,0.04)",
    border: `1px solid ${checked ? ((answers[key] || "").trim() === correctVal ? "var(--green)" : "var(--red)") : "var(--border)"}`,
    color: "var(--text)", fontFamily: "var(--font-mono)", fontSize: 12, padding: "7px 10px", borderRadius: 4, width: "100%",
  });

  const renderW1 = () => {
    if (!problem) return null;
    const p = problem;
    const constraint = p.needSubnets ? `Need ${p.needSubnets} subnets` : `Need ${p.needHosts} usable hosts per subnet`;
    return (
      <div>
        <div style={{ background: "rgba(0,212,255,0.06)", border: "1px solid var(--cyan-dim)", borderRadius: 8, padding: 16, marginBottom: 20 }}>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 9, color: "var(--amber)", letterSpacing: 2, marginBottom: 6 }}>CUSTOM SUBNET MASK PROBLEM</div>
          <div style={{ fontSize: 18, color: "var(--cyan)", fontFamily: "var(--font-mono)" }}>{p.net} — {constraint}</div>
          <div style={{ marginTop: 8, fontSize: 11, color: "var(--text-dim)" }}>
            Address Class: <span style={{ color: "var(--amber)" }}>{p.cls}</span>
            &nbsp;·&nbsp;Default Mask: <span style={{ color: "var(--text)" }}>{p.defMask}</span>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          {[
            ["Custom Subnet Mask", "custMask", p.custMask],
            ["Bits Borrowed", "bitsBorrowed", String(p.bitsBorrowed)],
            ["Total Subnets", "totalSubnets", String(p.totalSubnets)],
            ["Usable Hosts / Subnet", "usableHosts", String(p.usableHosts)],
          ].map(([label, key, correct]) => (
            <div key={key}>
              <div style={{ fontSize: 10, color: "var(--text-dim)", marginBottom: 4, fontFamily: "var(--font-hud)", letterSpacing: 1 }}>{label}</div>
              <input value={answers[key] || ""} onChange={e => setAnswers(a => ({ ...a, [key]: e.target.value }))}
                style={inputStyle(key, correct)} disabled={checked} placeholder="your answer" />
              {checked && (answers[key] || "").trim() !== correct && (
                <div style={{ fontSize: 10, color: "var(--green)", marginTop: 3 }}>✓ {correct}</div>
              )}
            </div>
          ))}
        </div>
        {checked && (
          <div style={{ background: "rgba(0,0,0,0.4)", border: "1px solid var(--border)", borderRadius: 6, padding: 12, marginBottom: 16, fontSize: 11, lineHeight: 1.9 }}>
            <div style={{ color: "var(--cyan)", fontFamily: "var(--font-hud)", fontSize: 9, letterSpacing: 2, marginBottom: 8 }}>SOLUTION BREAKDOWN</div>
            <div style={{ color: "var(--text-dim)" }}>1. Address class: <span style={{ color: "var(--amber)" }}>{p.cls}</span> → Default mask: <span style={{ color: "var(--cyan)" }}>{p.defMask}</span></div>
            {p.needSubnets && <div style={{ color: "var(--text-dim)" }}>2. Need {p.needSubnets} subnets → borrow <span style={{ color: "var(--amber)" }}>{p.bitsBorrowed}</span> bits (2^{p.bitsBorrowed} = {p.totalSubnets} subnets)</div>}
            {p.needHosts && <div style={{ color: "var(--text-dim)" }}>2. Need {p.needHosts} hosts → leave <span style={{ color: "var(--amber)" }}>{32 - (p.cls === "C" ? 24 : p.cls === "B" ? 16 : 8) - p.bitsBorrowed}</span> host bits (2^n - 2 = {p.usableHosts})</div>}
            <div style={{ color: "var(--text-dim)" }}>3. Custom mask: <span style={{ color: "var(--green)" }}>{p.custMask}</span></div>
            <div style={{ color: "var(--text-dim)" }}>4. Usable hosts per subnet: 2^host_bits - 2 = <span style={{ color: "var(--green)" }}>{p.usableHosts}</span></div>
          </div>
        )}
      </div>
    );
  };

  const renderW2 = () => {
    if (!problem) return null;
    const p = problem;
    return (
      <div>
        <div style={{ background: "rgba(0,212,255,0.06)", border: "1px solid var(--cyan-dim)", borderRadius: 8, padding: 16, marginBottom: 20 }}>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 9, color: "var(--amber)", letterSpacing: 2, marginBottom: 6 }}>SUBNET RANGE DRILL</div>
          <div style={{ fontSize: 18, color: "var(--cyan)", fontFamily: "var(--font-mono)" }}>{p.net} /{p.cidr}</div>
          <div style={{ marginTop: 8, fontSize: 11, color: "var(--text-dim)" }}>
            Range increment: <span style={{ color: "var(--amber)" }}>{p.range}</span> addresses per subnet
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 16 }}>
          {p.q.map((item, i) => (
            <div key={i}>
              <div style={{ fontSize: 11, color: "var(--cyan)", marginBottom: 5, fontFamily: "var(--font-hud)", letterSpacing: 0.5 }}>Q{i + 1}: {item.q}</div>
              <input value={answers[`q${i}`] || ""} onChange={e => setAnswers(a => ({ ...a, [`q${i}`]: e.target.value }))}
                style={inputStyle(`q${i}`, item.a)} disabled={checked} placeholder="e.g. 192.168.1.64 - 192.168.1.127" />
              {checked && (answers[`q${i}`] || "").trim() !== item.a && (
                <div style={{ fontSize: 10, color: "var(--green)", marginTop: 3 }}>✓ {item.a}</div>
              )}
            </div>
          ))}
        </div>
        {checked && (
          <div style={{ background: "rgba(0,0,0,0.4)", border: "1px solid var(--border)", borderRadius: 6, padding: 12, marginBottom: 16, fontSize: 11, lineHeight: 1.9 }}>
            <div style={{ color: "var(--cyan)", fontFamily: "var(--font-hud)", fontSize: 9, letterSpacing: 2, marginBottom: 8 }}>METHOD</div>
            <div style={{ color: "var(--text-dim)" }}>Range = 2^(32-{p.cidr}) = <span style={{ color: "var(--amber)" }}>{p.range}</span> addresses per subnet</div>
            <div style={{ color: "var(--text-dim)" }}>Subnet N starts at: base + (N-1) × {p.range}</div>
            <div style={{ color: "var(--text-dim)" }}>First host = subnet + 1 · Last host = broadcast - 1 · Broadcast = next subnet - 1</div>
          </div>
        )}
      </div>
    );
  };

  const renderW3 = () => {
    if (!problem) return null;
    const p = problem;
    return (
      <div>
        <div style={{ background: "rgba(0,212,255,0.06)", border: "1px solid var(--cyan-dim)", borderRadius: 8, padding: 16, marginBottom: 20 }}>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 9, color: "var(--amber)", letterSpacing: 2, marginBottom: 6 }}>PRACTICAL SUBNETTING — {p.growth}% GROWTH</div>
          <div style={{ fontSize: 16, color: "var(--cyan)", fontFamily: "var(--font-mono)" }}>{p.title}</div>
          <div style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 6 }}>Base: <span style={{ color: "var(--text)" }}>{p.ip}</span></div>
          <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 8 }}>
            {p.segments.map((s, i) => (
              <div key={i} style={{ padding: "4px 10px", background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.4)", borderRadius: 4, fontSize: 10, color: "var(--purple)" }}>
                {s.name}: {s.hosts} hosts
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          {[
            ["Custom Subnet Mask", "custMask", p.custMask],
            ["Total Subnets Needed", "totalSubnets", String(p.totalSubnets)],
            ["Total Addresses Needed (largest)", "totalNeeded", String(p.totalNeeded)],
            ["First Subnet Range", "firstRange", p.ranges[0]],
          ].map(([label, key, correct]) => (
            <div key={key}>
              <div style={{ fontSize: 10, color: "var(--text-dim)", marginBottom: 4, fontFamily: "var(--font-hud)", letterSpacing: 1 }}>{label}</div>
              <input value={answers[key] || ""} onChange={e => setAnswers(a => ({ ...a, [key]: e.target.value }))}
                style={inputStyle(key, correct)} disabled={checked} placeholder="your answer" />
              {checked && (answers[key] || "").trim() !== correct && (
                <div style={{ fontSize: 10, color: "var(--green)", marginTop: 3 }}>✓ {correct}</div>
              )}
            </div>
          ))}
        </div>
        {checked && (
          <div style={{ background: "rgba(0,0,0,0.4)", border: "1px solid var(--border)", borderRadius: 6, padding: 12, marginBottom: 16, fontSize: 11, lineHeight: 1.9 }}>
            <div style={{ color: "var(--cyan)", fontFamily: "var(--font-hud)", fontSize: 9, letterSpacing: 2, marginBottom: 8 }}>ALL SUBNET RANGES</div>
            {p.ranges.map((r, i) => (
              <div key={i} style={{ color: "var(--text-dim)" }}>
                Subnet {i + 1} ({p.segments[i]?.name || "serial link"}): <span style={{ color: "var(--green)" }}>{r}</span>
              </div>
            ))}
            <div style={{ marginTop: 8, color: "var(--text-dim)" }}>
              Growth calc: {p.largestHosts} hosts × {p.growth}% = +{p.growthHosts} → total {p.totalNeeded} addresses needed
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderers = { W1: renderW1, W2: renderW2, W3: renderW3 };
  const modeLabels = { W1: "MASK CALC", W2: "RANGE DRILL", W3: "PRACTICAL" };
  const modeColors = { W1: "var(--cyan)", W2: "var(--green)", W3: "var(--purple)" };
  const bankLen = currentBank.length;
  const currentProblemNum = (idx % bankLen) + 1;

  return (
    <div style={{ display: "flex", gap: 16, flexDirection: "column" }}>
      {/* Mode selector bar */}
      <div style={{ display: "flex", gap: 0, background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden", alignSelf: "flex-start" }}>
        {Object.entries(modeLabels).map(([k, label]) => (
          <button key={k} onClick={() => { setMode(k); setIdx(0); }}
            style={{
              padding: "8px 20px", background: mode === k ? `rgba(${k === "W1" ? "0,212,255" : k === "W2" ? "0,255,136" : "168,85,247"},0.15)` : "transparent",
              border: "none", borderRight: "1px solid var(--border)", color: mode === k ? modeColors[k] : "var(--text-dim)",
              fontFamily: "var(--font-hud)", fontSize: 10, letterSpacing: 1.5, cursor: "pointer",
            }}>
            {label}
          </button>
        ))}
        <button onClick={generateAiProblem} disabled={aiLoading}
          style={{ padding: "8px 16px", background: aiLoading ? "rgba(255,179,71,0.05)" : "rgba(255,179,71,0.1)", border: "none", color: aiLoading ? "var(--text-dim)" : "var(--amber)", fontFamily: "var(--font-hud)", fontSize: 10, letterSpacing: 1.5, cursor: aiLoading ? "not-allowed" : "pointer" }}>
          {aiLoading ? "⟳ GENERATING..." : "⚡ AI GENERATE"}
        </button>
      </div>

      <div style={{ display: "flex", gap: 16 }}>
        {/* Stats sidebar */}
        <div style={{ width: 180, flexShrink: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 14 }}>
            <div style={{ fontFamily: "var(--font-hud)", fontSize: 9, color: "var(--cyan)", letterSpacing: 2, marginBottom: 10 }}>WORKBOOK STATS</div>
            {[["Score", score, "var(--green)"], ["Streak", streak, "var(--amber)"], ["Accuracy", accuracy + "%", "var(--cyan)"], ["Total", total, "var(--text-dim)"]].map(([l, v, c]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 10, color: "var(--text-dim)" }}>{l}</span>
                <span style={{ fontSize: 12, color: c, fontFamily: "var(--font-hud)" }}>{v}</span>
              </div>
            ))}
          </div>

          <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 14 }}>
            <div style={{ fontFamily: "var(--font-hud)", fontSize: 9, color: "var(--amber)", letterSpacing: 2, marginBottom: 8 }}>PROBLEM BANK</div>
            <div style={{ fontSize: 10, color: "var(--text-dim)", lineHeight: 1.8 }}>
              <div style={{ color: "var(--cyan)" }}>W1 Mask Calc: {WORKBOOK_W1.length}</div>
              <div style={{ color: "var(--green)" }}>W2 Range Drill: {WORKBOOK_W2.length}</div>
              <div style={{ color: "var(--purple)" }}>W3 Practical: {WORKBOOK_W3.length}</div>
              <div style={{ marginTop: 6, borderTop: "1px solid var(--border)", paddingTop: 6, color: "var(--text-dim)" }}>
                Problem {useAi ? "AI" : `${currentProblemNum}/${bankLen}`}
              </div>
            </div>
          </div>

          <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 14 }}>
            <div style={{ fontFamily: "var(--font-hud)", fontSize: 9, color: "var(--cyan)", letterSpacing: 2, marginBottom: 8 }}>MODE GUIDE</div>
            <div style={{ fontSize: 9, color: "var(--text-dim)", lineHeight: 1.9 }}>
              <div><span style={{ color: "var(--cyan)" }}>W1</span> — Find custom mask, bits borrowed, subnet counts</div>
              <div style={{ marginTop: 4 }}><span style={{ color: "var(--green)" }}>W2</span> — Identify specific subnet ranges, broadcasts, hosts</div>
              <div style={{ marginTop: 4 }}><span style={{ color: "var(--purple)" }}>W3</span> — Full design with growth projections</div>
            </div>
          </div>
        </div>

        {/* Problem area */}
        <div style={{ flex: 1, background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 20, overflowY: "auto" }}>
          {aiError && <div style={{ marginBottom: 12, padding: "8px 12px", background: "rgba(255,68,102,0.1)", border: "1px solid var(--red)", borderRadius: 4, fontSize: 11, color: "var(--red)" }}>{aiError}</div>}
          {useAi && <div style={{ marginBottom: 12, fontSize: 10, color: "var(--amber)", fontFamily: "var(--font-hud)", letterSpacing: 1 }}>⚡ AI-GENERATED PROBLEM</div>}

          {renderers[mode]()}

          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            {!checked ? (
              <button onClick={handleCheck}
                style={{ padding: "10px 24px", background: "rgba(0,212,255,0.15)", border: "1px solid var(--cyan)", color: "var(--cyan)", borderRadius: 6, fontSize: 12, fontFamily: "var(--font-hud)", letterSpacing: 1 }}>
                CHECK ANSWERS
              </button>
            ) : (
              <button onClick={next}
                style={{ padding: "10px 24px", background: "rgba(0,255,136,0.15)", border: "1px solid var(--green)", color: "var(--green)", borderRadius: 6, fontSize: 12, fontFamily: "var(--font-hud)", letterSpacing: 1 }}>
                NEXT PROBLEM →
              </button>
            )}
            <button onClick={generateAiProblem} disabled={aiLoading}
              style={{ padding: "10px 18px", background: "rgba(255,179,71,0.08)", border: "1px solid rgba(255,179,71,0.4)", color: aiLoading ? "var(--text-dim)" : "var(--amber)", borderRadius: 6, fontSize: 11, fontFamily: "var(--font-hud)", cursor: aiLoading ? "not-allowed" : "pointer" }}>
              {aiLoading ? "..." : "⚡ NEW AI VARIANT"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── SUBNETTING ARENA ─────────────────────────────────────────────────────────
const SubnettingArena = ({ user }) => {
  const [arenaMode, setArenaMode] = useState("classic"); // classic | workbook
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [total, setTotal] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [timerActive, setTimerActive] = useState(false);
  const [showWork, setShowWork] = useState(false);
  const timerRef = useRef(null);

  const challenge = SUBNET_CHALLENGES[idx % SUBNET_CHALLENGES.length];

  useEffect(() => {
    setAnswers({}); setChecked(false); setShowWork(false);
  }, [idx]);

  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { clearInterval(timerRef.current); setTimerActive(false); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [timerActive]);

  const startTimer = () => { setTimeLeft(60); setTimerActive(true); };

  const getCorrectAnswers = () => {
    const c = challenge;
    if (c.type === "A") {
      const s = calcSubnet(c.ip, c.cidr);
      return { network: s.network, broadcast: s.broadcast, firstHost: s.firstHost, lastHost: s.lastHost, mask: s.mask, hosts: String(s.hosts) };
    }
    if (c.type === "B") {
      let cidr = 32;
      while (Math.pow(2, 32 - cidr) - 2 < c.hosts && cidr > 0) cidr--;
      return { cidr: String(cidr) };
    }
    if (c.type === "D") return { wildcard: c.wildcard };
    if (c.type === "E") {
      if (c.direction === "toBinary") return { binary: ipToBinary(c.ip) };
      return { ip: binaryToIp(c.binary) };
    }
    return {};
  };

  const checkAnswers = () => {
    const correct = getCorrectAnswers();
    let allRight = true;
    for (const [k, v] of Object.entries(correct)) {
      if ((answers[k] || "").trim() !== v) { allRight = false; break; }
    }
    setChecked(true);
    const newTotal = total + 1;
    const newScore = allRight ? score + 1 : score;
    const newStreak = allRight ? streak + 1 : 0;
    const newBestStreak = Math.max(bestStreak, newStreak);
    setTotal(newTotal);
    if (allRight) { setScore(newScore); setStreak(newStreak); }
    else setStreak(0);
    setBestStreak(newBestStreak);
    if (user) {
      supabase.from("subnet_scores").insert({
        user_id: user.id,
        score: newScore,
        accuracy: Math.round((newScore / newTotal) * 100),
        streak: newStreak,
        best_streak: newBestStreak,
      });
    }
  };

  const nextChallenge = () => { setIdx(i => i + 1); };

  const correct = checked ? getCorrectAnswers() : {};

  const fieldStyle = (key) => ({
    background: checked ? (answers[key]?.trim() === correct[key] ? "rgba(0,255,136,0.1)" : "rgba(255,68,102,0.1)") : "rgba(255,255,255,0.04)",
    border: `1px solid ${checked ? (answers[key]?.trim() === correct[key] ? "var(--green)" : "var(--red)") : "var(--border)"}`,
    color: "var(--text)", fontFamily: "var(--font-mono)", fontSize: 13, padding: "8px 12px", borderRadius: 4, width: "100%",
  });

  const renderChallenge = () => {
    const c = challenge;
    const fields = [];
    let prompt = "";

    if (c.type === "A") {
      prompt = `Given: ${c.ip}/${c.cidr}`;
      fields.push(
        { label: "Network Address", key: "network" },
        { label: "Subnet Mask", key: "mask" },
        { label: "Broadcast Address", key: "broadcast" },
        { label: "First Usable Host", key: "firstHost" },
        { label: "Last Usable Host", key: "lastHost" },
        { label: "# Usable Hosts", key: "hosts" },
      );
    } else if (c.type === "B") {
      prompt = `Need at least ${c.hosts} hosts in a subnet from ${c.base}. What is the minimum CIDR prefix?`;
      fields.push({ label: "CIDR Prefix (e.g. 26)", key: "cidr" });
    } else if (c.type === "D") {
      prompt = `Convert subnet mask to wildcard mask: ${c.mask}`;
      fields.push({ label: "Wildcard Mask", key: "wildcard" });
    } else if (c.type === "E") {
      if (c.direction === "toBinary") {
        prompt = `Convert to dotted binary: ${c.ip}`;
        fields.push({ label: "Binary (format: xxxxxxxx.xxxxxxxx.xxxxxxxx.xxxxxxxx)", key: "binary" });
      } else {
        prompt = `Convert binary to decimal IP: ${c.binary}`;
        fields.push({ label: "Dotted Decimal IP", key: "ip" });
      }
    }

    const s = (c.type === "A") ? calcSubnet(c.ip, c.cidr) : null;

    return (
      <div>
        <div style={{ background: "rgba(0,212,255,0.06)", border: "1px solid var(--cyan-dim)", borderRadius: 8, padding: 16, marginBottom: 20 }}>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 10, color: "var(--amber)", letterSpacing: 2, marginBottom: 8 }}>CHALLENGE {(idx % SUBNET_CHALLENGES.length) + 1} / {SUBNET_CHALLENGES.length} — TYPE {c.type}</div>
          <div style={{ fontSize: 20, color: "var(--cyan)", fontFamily: "var(--font-mono)", letterSpacing: 2 }}>{prompt}</div>
          {s && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 10, color: "var(--text-dim)", marginBottom: 4 }}>Binary visualization:</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}>
                {ipToBinary(c.ip).split(".").map((byte, bi) => (
                  <span key={bi}>
                    {byte.split("").map((bit, i) => {
                      const bitPos = bi * 8 + i;
                      const isNet = bitPos < c.cidr;
                      return <span key={i} style={{ color: isNet ? "var(--cyan)" : "var(--amber)", background: isNet ? "rgba(0,212,255,0.1)" : "rgba(255,179,71,0.1)", padding: "0 1px" }}>{bit}</span>;
                    })}
                    {bi < 3 && <span style={{ color: "var(--text-dim)" }}>.</span>}
                  </span>
                ))}
                <span style={{ marginLeft: 8, fontSize: 10, color: "var(--text-dim)" }}>
                  [<span style={{ color: "var(--cyan)" }}>network</span> | <span style={{ color: "var(--amber)" }}>host</span>]
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="arena-input-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          {fields.map(f => (
            <div key={f.key}>
              <div style={{ fontSize: 10, color: "var(--text-dim)", marginBottom: 4, fontFamily: "var(--font-hud)", letterSpacing: 1 }}>{f.label}</div>
              <input value={answers[f.key] || ""} onChange={e => setAnswers(a => ({ ...a, [f.key]: e.target.value }))}
                style={fieldStyle(f.key)} disabled={checked} placeholder="your answer" />
              {checked && answers[f.key]?.trim() !== correct[f.key] && (
                <div style={{ fontSize: 10, color: "var(--green)", marginTop: 3 }}>✓ {correct[f.key]}</div>
              )}
            </div>
          ))}
        </div>

        {showWork && s && (
          <div style={{ background: "rgba(0,0,0,0.4)", border: "1px solid var(--border)", borderRadius: 6, padding: 12, marginBottom: 16, fontSize: 11, lineHeight: 1.8 }}>
            <div style={{ color: "var(--cyan)", fontFamily: "var(--font-hud)", fontSize: 10, marginBottom: 8, letterSpacing: 2 }}>STEP-BY-STEP SOLUTION</div>
            <div style={{ color: "var(--text-dim)" }}>1. IP in binary: <span style={{ color: "var(--cyan)" }}>{ipToBinary(c.ip)}</span></div>
            <div style={{ color: "var(--text-dim)" }}>2. Mask /{c.cidr}: <span style={{ color: "var(--cyan)" }}>{s.mask}</span> ({ipToBinary(s.mask)})</div>
            <div style={{ color: "var(--text-dim)" }}>3. Network = IP AND Mask: <span style={{ color: "var(--green)" }}>{s.network}</span></div>
            <div style={{ color: "var(--text-dim)" }}>4. Broadcast = Network OR ~Mask: <span style={{ color: "var(--green)" }}>{s.broadcast}</span></div>
            <div style={{ color: "var(--text-dim)" }}>5. First host = Network + 1: <span style={{ color: "var(--green)" }}>{s.firstHost}</span></div>
            <div style={{ color: "var(--text-dim)" }}>6. Last host = Broadcast - 1: <span style={{ color: "var(--green)" }}>{s.lastHost}</span></div>
            <div style={{ color: "var(--text-dim)" }}>7. Usable hosts = 2^{32 - c.cidr} - 2 = <span style={{ color: "var(--amber)" }}>{s.hosts}</span></div>
          </div>
        )}

        <div style={{ display: "flex", gap: 10 }}>
          {!checked ? (
            <button onClick={checkAnswers} style={{ padding: "10px 24px", background: "rgba(0,212,255,0.15)", border: "1px solid var(--cyan)", color: "var(--cyan)", borderRadius: 6, fontSize: 13, fontFamily: "var(--font-hud)", letterSpacing: 1 }}>
              CHECK ANSWERS
            </button>
          ) : (
            <button onClick={nextChallenge} style={{ padding: "10px 24px", background: "rgba(0,255,136,0.15)", border: "1px solid var(--green)", color: "var(--green)", borderRadius: 6, fontSize: 13, fontFamily: "var(--font-hud)", letterSpacing: 1 }}>
              NEXT CHALLENGE →
            </button>
          )}
          {c.type === "A" && (
            <button onClick={() => setShowWork(s => !s)} style={{ padding: "10px 20px", background: "transparent", border: "1px solid var(--border)", color: "var(--text-dim)", borderRadius: 6, fontSize: 12 }}>
              {showWork ? "Hide Work" : "Show Work"}
            </button>
          )}
        </div>
      </div>
    );
  };

  const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
  const pct = (idx % SUBNET_CHALLENGES.length) / SUBNET_CHALLENGES.length;
  const r = 28; const circ = 2 * Math.PI * r;

  if (arenaMode === "workbook") {
    return (
      <div>
        <div style={{ display: "flex", gap: 0, marginBottom: 16, background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden", width: "fit-content" }}>
          <button onClick={() => setArenaMode("classic")}
            style={{ padding: "9px 22px", background: "transparent", border: "none", borderRight: "1px solid var(--border)", color: "var(--text-dim)", fontFamily: "var(--font-hud)", fontSize: 10, letterSpacing: 1.5, cursor: "pointer" }}>
            ◈ CLASSIC MODE
          </button>
          <button onClick={() => setArenaMode("workbook")}
            style={{ padding: "9px 22px", background: "rgba(255,179,71,0.12)", border: "none", color: "var(--amber)", fontFamily: "var(--font-hud)", fontSize: 10, letterSpacing: 1.5, cursor: "pointer" }}>
            📖 WORKBOOK ARENA
          </button>
        </div>
        <WorkbookArena user={user} />
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", gap: 0, marginBottom: 16, background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden", width: "fit-content" }}>
        <button onClick={() => setArenaMode("classic")}
          style={{ padding: "9px 22px", background: "rgba(0,212,255,0.12)", border: "none", borderRight: "1px solid var(--border)", color: "var(--cyan)", fontFamily: "var(--font-hud)", fontSize: 10, letterSpacing: 1.5, cursor: "pointer" }}>
          ◈ CLASSIC MODE
        </button>
        <button onClick={() => setArenaMode("workbook")}
          style={{ padding: "9px 22px", background: "transparent", border: "none", color: "var(--text-dim)", fontFamily: "var(--font-hud)", fontSize: 10, letterSpacing: 1.5, cursor: "pointer" }}>
          📖 WORKBOOK ARENA
        </button>
      </div>
    <div className="arena-layout" style={{ display: "flex", gap: 16, height: "calc(100vh - 170px)", minHeight: 560 }}>
      {/* Stats sidebar */}
      <div className="arena-sidebar" style={{ width: 220, flexShrink: 0, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 16 }}>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 10, color: "var(--cyan)", letterSpacing: 2, marginBottom: 12 }}>PERFORMANCE</div>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
            <svg viewBox="0 0 70 70" width={70} height={70}>
              <circle cx={35} cy={35} r={r} fill="none" stroke="var(--border)" strokeWidth={4} />
              <circle cx={35} cy={35} r={r} fill="none" stroke="var(--cyan)" strokeWidth={4}
                strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)} transform="rotate(-90 35 35)" />
              <text x={35} y={40} textAnchor="middle" fill="var(--cyan)" fontSize={14} fontFamily="var(--font-hud)">{Math.round(pct * 100)}%</text>
            </svg>
          </div>
          {[["Score", score, "var(--green)"], ["Streak", streak, "var(--amber)"], ["Accuracy", accuracy + "%", "var(--cyan)"], ["Total", total, "var(--text-dim)"]].map(([l, v, c]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 11, color: "var(--text-dim)" }}>{l}</span>
              <span style={{ fontSize: 13, color: c, fontFamily: "var(--font-hud)" }}>{v}</span>
            </div>
          ))}
        </div>

        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 10, color: "var(--amber)", letterSpacing: 2, marginBottom: 8 }}>TIMER</div>
          <div style={{ fontSize: 36, color: timeLeft < 15 ? "var(--red)" : "var(--green)", fontFamily: "var(--font-hud)", textAlign: "center", marginBottom: 8 }}>
            {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:{String(timeLeft % 60).padStart(2, "0")}
          </div>
          <button onClick={startTimer} style={{ width: "100%", padding: "6px", background: "rgba(255,179,71,0.1)", border: "1px solid var(--amber)", color: "var(--amber)", borderRadius: 4, fontSize: 11, fontFamily: "var(--font-hud)" }}>
            {timerActive ? "RESET" : "START TIMER"}
          </button>
        </div>

        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 10, color: "var(--cyan)", letterSpacing: 2, marginBottom: 8 }}>CHALLENGE TYPES</div>
          {[["A", "IP/CIDR Details", "var(--cyan)"], ["B", "Host Requirements", "var(--green)"], ["D", "Wildcard Masks", "var(--amber)"], ["E", "Binary Conversion", "var(--purple)"]].map(([t, l, c]) => (
            <div key={t} style={{ display: "flex", gap: 6, marginBottom: 6, alignItems: "center" }}>
              <span style={{ fontSize: 10, color: c, fontFamily: "var(--font-hud)", width: 16 }}>{t}</span>
              <span style={{ fontSize: 10, color: "var(--text-dim)" }}>{l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main challenge area */}
      <div style={{ flex: 1, background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 20, overflowY: "auto" }}>
        {renderChallenge()}
      </div>
    </div>
    </div>
  );
};

// ─── FLASHCARD DATA ───────────────────────────────────────────────────────────
const FLASHCARDS = [
  // IOS Commands
  { id: 1, cat: "IOS Commands", front: "show ip interface brief", back: "Displays a summary of all interfaces: IP address, status (up/down), and protocol state. Best command to quickly verify interface status." },
  { id: 2, cat: "IOS Commands", front: "show running-config", back: "Displays the current active configuration stored in RAM. Use 'show startup-config' for NVRAM version." },
  { id: 3, cat: "IOS Commands", front: "copy running-config startup-config", back: "Saves the running config to NVRAM (startup config). Also: write memory or wr. Survives reboots." },
  { id: 4, cat: "IOS Commands", front: "show ip route", back: "Displays the routing table. Shows directly connected (C), static (S), OSPF (O), EIGRP (D), RIP (R) routes and their metrics." },
  { id: 5, cat: "IOS Commands", front: "debug ip ospf events", back: "Real-time OSPF event debugging. Shows neighbor state changes, DR/BDR elections, LSA activity. Use 'undebug all' to stop." },
  { id: 6, cat: "IOS Commands", front: "show cdp neighbors detail", back: "Displays detailed Cisco Discovery Protocol info about directly connected Cisco devices: hostname, IP, model, IOS version." },
  { id: 7, cat: "IOS Commands", front: "spanning-tree portfast", back: "Interface config command. Bypasses STP listening/learning states for access ports. Ports go directly to forwarding. Only for end-device ports." },
  { id: 8, cat: "IOS Commands", front: "show vlan brief", back: "Shows all VLANs, their names, status, and assigned ports on a switch." },
  { id: 9, cat: "IOS Commands", front: "switchport trunk allowed vlan add [id]", back: "Adds a VLAN to the allowed list on a trunk port without replacing the existing list. Omitting 'add' replaces the entire list." },
  { id: 10, cat: "IOS Commands", front: "ip helper-address [ip]", back: "Interface command that enables DHCP relay. Forwards broadcast DHCP requests to a unicast DHCP server at the specified address." },
  // Port Numbers
  { id: 11, cat: "Port Numbers", front: "TCP 80", back: "HTTP — HyperText Transfer Protocol. Unencrypted web traffic." },
  { id: 12, cat: "Port Numbers", front: "TCP 443", back: "HTTPS — HTTP Secure. Uses TLS/SSL encryption." },
  { id: 13, cat: "Port Numbers", front: "TCP 22", back: "SSH — Secure Shell. Encrypted remote management (replaces Telnet)." },
  { id: 14, cat: "Port Numbers", front: "TCP 23", back: "Telnet — Unencrypted remote management. Sends data in plaintext. Not recommended for production." },
  { id: 15, cat: "Port Numbers", front: "UDP 53", back: "DNS — Domain Name System. Resolves hostnames to IP addresses. Uses TCP for zone transfers (large responses)." },
  { id: 16, cat: "Port Numbers", front: "UDP 67/68", back: "DHCP — Server listens on 67, client sends from 68. DORA process: Discover, Offer, Request, Acknowledge." },
  { id: 17, cat: "Port Numbers", front: "TCP 25", back: "SMTP — Simple Mail Transfer Protocol. Sends email between mail servers." },
  { id: 18, cat: "Port Numbers", front: "TCP 110", back: "POP3 — Post Office Protocol v3. Downloads email from server to client (does not sync)." },
  { id: 19, cat: "Port Numbers", front: "TCP 143", back: "IMAP — Internet Message Access Protocol. Syncs email on server." },
  { id: 20, cat: "Port Numbers", front: "UDP 161/162", back: "SNMP — Simple Network Management Protocol. 161 for queries, 162 for traps (unsolicited alerts)." },
  // OSI Model
  { id: 21, cat: "OSI Model", front: "Layer 7 — Application", back: "User-facing protocols: HTTP, FTP, SMTP, DNS, DHCP. Provides network services to applications. Data unit: Data." },
  { id: 22, cat: "OSI Model", front: "Layer 6 — Presentation", back: "Data formatting, encryption, compression. Translates between application and network formats. Examples: SSL/TLS, JPEG, ASCII." },
  { id: 23, cat: "OSI Model", front: "Layer 5 — Session", back: "Manages sessions between applications. Establishes, maintains, terminates connections. Examples: NetBIOS, RPC, SQL sessions." },
  { id: 24, cat: "OSI Model", front: "Layer 4 — Transport", back: "End-to-end delivery. TCP (reliable, connection-oriented) and UDP (unreliable, connectionless). Data unit: Segment." },
  { id: 25, cat: "OSI Model", front: "Layer 3 — Network", back: "Logical addressing and routing. IP, ICMP, OSPF, EIGRP. Devices: Routers, Layer 3 switches. Data unit: Packet." },
  { id: 26, cat: "OSI Model", front: "Layer 2 — Data Link", back: "Physical addressing (MAC), framing, error detection. Ethernet, 802.11 (Wi-Fi). Devices: Switches, bridges. Data unit: Frame." },
  { id: 27, cat: "OSI Model", front: "Layer 1 — Physical", back: "Bits on the wire. Cables, hubs, repeaters, NICs. Defines electrical/optical/radio signals. Data unit: Bit." },
  // Boot Sequence
  { id: 28, cat: "Boot Sequence", front: "Cisco Router Boot Sequence — Step 1", back: "POST (Power-On Self Test) — Tests hardware components: CPU, RAM, interfaces. Verifies basic functionality." },
  { id: 29, cat: "Boot Sequence", front: "Cisco Router Boot Sequence — Step 2", back: "Bootstrap loads from ROM — The bootstrap program locates and loads the IOS image." },
  { id: 30, cat: "Boot Sequence", front: "Cisco Router Boot Sequence — Step 3", back: "IOS image located — Checks boot system commands in config, then flash, then TFTP server, then ROM (ROMMON)." },
  { id: 31, cat: "Boot Sequence", front: "Cisco Router Boot Sequence — Step 4", back: "IOS loaded into RAM — IOS image decompressed and loaded. 'Self decompressing the image...' message appears." },
  { id: 32, cat: "Boot Sequence", front: "Cisco Router Boot Sequence — Step 5", back: "Configuration loaded — Router looks for startup-config in NVRAM. If none found, launches Setup mode or CLI with blank config." },
  // STP
  { id: 33, cat: "STP", front: "STP Root Bridge Election", back: "The switch with the LOWEST Bridge ID becomes root. Bridge ID = Priority (default 32768) + MAC address. Lower priority wins; tie-break by lowest MAC." },
  { id: 34, cat: "STP", front: "STP Port States (802.1D)", back: "Blocking → Listening (15s) → Learning (15s) → Forwarding. Total convergence = 30-50 seconds. Disabled state also exists." },
  { id: 35, cat: "STP", front: "STP Root Port", back: "The port on a non-root switch with the best (lowest) path cost to the root bridge. One per non-root switch." },
  { id: 36, cat: "STP", front: "STP Designated Port", back: "The port on each network segment that forwards traffic toward the root bridge. One per segment. Root bridge ports are all designated." },
  { id: 37, cat: "STP", front: "RSTP (802.1w) vs STP", back: "Rapid STP converges in ~1-2 seconds vs 30-50s for 802.1D. Port states: Discarding, Learning, Forwarding. Backward compatible." },
  { id: 38, cat: "STP", front: "BPDU Guard", back: "Disables a PortFast-enabled port if a BPDU is received (switches connected to access port). Port goes to err-disabled state. Prevents loops." },
  // OSPF
  { id: 39, cat: "OSPF", front: "OSPF Neighbor States", back: "Down → Init → 2-Way → Exstart → Exchange → Loading → Full. 'Full' means adjacency established and LSDBs synchronized." },
  { id: 40, cat: "OSPF", front: "OSPF DR/BDR Election", back: "On multi-access networks (Ethernet). Highest OSPF priority wins DR (default 1). Tie: highest Router-ID. BDR is second best. Priority 0 = never DR." },
  { id: 41, cat: "OSPF", front: "OSPF Router-ID selection", back: "1st: Manually configured (router-id command). 2nd: Highest loopback IP. 3rd: Highest active interface IP at OSPF startup." },
  { id: 42, cat: "OSPF", front: "OSPF Hello/Dead Intervals", back: "Ethernet default: Hello=10s, Dead=40s. Serial (NBMA) default: Hello=30s, Dead=120s. Must match on both ends to form adjacency." },
  { id: 43, cat: "OSPF", front: "OSPF Metric (Cost)", back: "Cost = Reference Bandwidth / Interface Bandwidth. Default ref BW = 100 Mbps. FastEthernet = 1, T1 = 64. Change with 'auto-cost reference-bandwidth'." },
  // EIGRP
  { id: 44, cat: "EIGRP", front: "EIGRP Composite Metric", back: "Default: Bandwidth + Delay. Full formula uses K values: K1=BW, K2=Load, K3=Delay, K4=Reliability, K5=MTU. K2,K4,K5 default to 0." },
  { id: 45, cat: "EIGRP", front: "EIGRP Successor vs Feasible Successor", back: "Successor = best path to destination (in routing table). Feasible Successor = backup path meeting Feasibility Condition (RD < FD of successor)." },
  { id: 46, cat: "EIGRP", front: "EIGRP DUAL Algorithm", back: "Diffusing Update Algorithm. Calculates loop-free paths. Uses Feasible Distance (FD) and Reported Distance (RD). Enables rapid failover." },
  { id: 47, cat: "EIGRP", front: "EIGRP Hello/Hold Timers", back: "LAN (T1+): Hello=5s, Hold=15s. Low-speed WAN (<T1): Hello=60s, Hold=180s. Must match on both sides for adjacency." },
  // ACLs
  { id: 48, cat: "ACLs", front: "Standard ACL — Characteristics", back: "Filters by source IP only. Range 1-99 and 1300-1999. Place CLOSE to destination to avoid blocking valid traffic to other networks." },
  { id: 49, cat: "ACLs", front: "Extended ACL — Characteristics", back: "Filters by source IP, destination IP, protocol, port numbers. Range 100-199 and 2000-2699. Place CLOSE to source to stop traffic early." },
  { id: 50, cat: "ACLs", front: "ACL Implicit Deny", back: "Every ACL ends with an invisible 'deny any' statement. If no rule matches, traffic is denied. Always end ACLs with 'permit any' if needed." },
  { id: 51, cat: "ACLs", front: "ACL Processing Order", back: "ACLs are processed top-down. First matching rule is applied. Order matters — more specific rules must precede general rules." },
  // CDP / LLDP
  { id: 52, cat: "CDP/LLDP", front: "CDP vs LLDP", back: "CDP: Cisco proprietary, Layer 2, enabled by default on Cisco. LLDP: IEEE 802.1ab, vendor-neutral, disabled by default on Cisco. Both discover directly connected neighbors." },
  { id: 53, cat: "CDP/LLDP", front: "CDP Timer defaults", back: "CDP advertisement timer: 60 seconds. CDP holdtime: 180 seconds. Change with 'cdp timer [sec]' and 'cdp holdtime [sec]'." },
  // IPv6
  { id: 54, cat: "IPv6", front: "IPv6 Address Types", back: "Unicast (global 2000::/3, link-local FE80::/10, loopback ::1). Multicast (FF00::/8). Anycast (same as unicast, routed to nearest). No broadcast in IPv6." },
  { id: 55, cat: "IPv6", front: "IPv6 Link-Local Address", back: "FE80::/10. Auto-generated on every IPv6 interface. Used for neighbor discovery, routing protocol hellos. Not routable beyond local link." },
  { id: 56, cat: "IPv6", front: "EUI-64", back: "Method to auto-generate 64-bit interface ID from MAC: Split MAC in half, insert FF:FE in middle, flip 7th bit (U/L bit). Example: AA:BB:CC → AABB:CCFF:FEDD:EEFF." },
  { id: 57, cat: "IPv6", front: "IPv6 Multicast FF02::1 / FF02::2", back: "FF02::1 = All nodes on link (like broadcast). FF02::2 = All routers on link. FF02::5 = OSPF routers. FF02::6 = OSPF DR/BDR." },
  // Additional
  { id: 58, cat: "IOS Commands", front: "show interfaces trunk", back: "Displays trunk ports, their encapsulation (ISL or 802.1q), status, native VLAN, and allowed VLANs." },
  { id: 59, cat: "STP", front: "PortFast", back: "Allows an access port to skip Listening/Learning states and go directly to Forwarding. Only use on ports connected to end devices, never between switches." },
  { id: 60, cat: "OSPF", front: "OSPF Area Types", back: "Backbone (Area 0), Standard, Stub (no external routes), Totally Stubby (no external or inter-area), NSSA (allows external with N2 routes), Totally NSSA." },
  { id: 61, cat: "Port Numbers", front: "TCP 21 / TCP 20", back: "FTP — Control connection on 21, Data transfer on 20 (active mode). Passive mode uses ephemeral ports." },
  { id: 62, cat: "Port Numbers", front: "UDP 69", back: "TFTP — Trivial FTP. No authentication, minimal overhead. Used to transfer IOS images, configs on Cisco devices." },
  { id: 63, cat: "IOS Commands", front: "ip route [network] [mask] [next-hop]", back: "Configures a static route. Use 'ip route 0.0.0.0 0.0.0.0 [next-hop]' for a default route (gateway of last resort)." },
  { id: 64, cat: "EIGRP", front: "EIGRP Feasibility Condition", back: "A route qualifies as a Feasible Successor if its Reported Distance (RD) is less than the current Successor's Feasible Distance (FD). Guarantees loop-free backup." },
  { id: 65, cat: "IPv6", front: "IPv6 NDP (Neighbor Discovery Protocol)", back: "Replaces ARP in IPv6. Uses ICMPv6 messages: Router Solicitation/Advertisement (RS/RA), Neighbor Solicitation/Advertisement (NS/NA). Stateless address autoconfiguration (SLAAC)." },
];

const ANKI_CARDS_WITH_IDS = ANKI_CARDS.map((c, i) => ({ ...c, id: 10001 + i }));
const ALL_CARDS = [...FLASHCARDS, ...ANKI_CARDS_WITH_IDS];

const FlashcardDrills = ({ user }) => {
  const [deckType, setDeckType] = useState("all");
  const [filter, setFilter] = useState("All");
  const [deckOrder, setDeckOrder] = useState(() => ALL_CARDS.map(f => f.id));
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [ratings, setRatings] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ccna_ratings") || "{}"); } catch { return {}; }
  });

  const getDeckCards = (type) => {
    if (type === "ccna") return ALL_CARDS.filter(f => f.cat === "CCNA 200-301");
    if (type === "itlab") return ALL_CARDS.filter(f => f.cat === "IT Lab");
    if (type === "core") return ALL_CARDS.filter(f => f.id <= 60);
    return ALL_CARDS;
  };

  const activeDeck = getDeckCards(deckType);
  const activeCategories = [...new Set(activeDeck.map(f => f.cat))];

  useEffect(() => {
    const d = getDeckCards(deckType);
    setDeckOrder(d.map(f => f.id));
    setFilter("All");
    setCardIdx(0);
    setFlipped(false);
  }, [deckType]);

  const filtered = activeDeck.filter(f => filter === "All" || f.cat === filter);
  const deck = deckOrder.map(id => filtered.find(f => f.id === id)).filter(Boolean);
  const current = deck[cardIdx % Math.max(deck.length, 1)];

  const mastered = filtered.filter(f => ratings[f.id] === "EASY").length;
  const pct = filtered.length > 0 ? mastered / filtered.length : 0;

  const rate = (r) => {
    const newRatings = { ...ratings, [current.id]: r };
    setRatings(newRatings);
    try { localStorage.setItem("ccna_ratings", JSON.stringify(newRatings)); } catch {}
    if (user) {
      supabase.from("flashcard_progress").insert({
        user_id: user.id,
        card_id: current.id,
        rating: r,
        last_reviewed: new Date().toISOString(),
      });
    }

    // Spaced repetition: AGAIN goes to front, EASY moves far back
    let newOrder = deckOrder.filter(id => id !== current.id);
    if (r === "AGAIN") newOrder = [current.id, ...newOrder];
    else if (r === "HARD") newOrder = [...newOrder.slice(0, 2), current.id, ...newOrder.slice(2)];
    else if (r === "GOOD") newOrder = [...newOrder, current.id];
    else if (r === "EASY") newOrder = [...newOrder]; // just remove from current rotation

    setDeckOrder(newOrder);
    setFlipped(false);
    setCardIdx(i => i % Math.max(newOrder.filter(id => filtered.find(f => f.id === id)).length, 1));
  };

  useEffect(() => {
    const handler = (e) => {
      if (e.key === " ") { e.preventDefault(); setFlipped(f => !f); }
      if (e.key === "1" && flipped) rate("AGAIN");
      if (e.key === "2" && flipped) rate("HARD");
      if (e.key === "3" && flipped) rate("GOOD");
      if (e.key === "4" && flipped) rate("EASY");
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [flipped, current]);

  const ratingColor = (r) => {
    if (r === "AGAIN") return "var(--red)";
    if (r === "HARD") return "var(--amber)";
    if (r === "GOOD") return "var(--cyan)";
    if (r === "EASY") return "var(--green)";
    return "var(--text-dim)";
  };

  const ringR = 40; const ringCirc = 2 * Math.PI * ringR;

  return (
    <div className="drills-layout" style={{ display: "flex", gap: 16, height: "calc(100vh - 120px)", minHeight: 600 }}>
      {/* Sidebar */}
      <div className="drills-sidebar" style={{ width: 220, flexShrink: 0, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 16 }}>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 10, color: "var(--cyan)", letterSpacing: 2, marginBottom: 12 }}>MASTERY</div>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
            <svg viewBox="0 0 100 100" width={100} height={100}>
              <circle cx={50} cy={50} r={ringR} fill="none" stroke="var(--border)" strokeWidth={6} />
              <circle cx={50} cy={50} r={ringR} fill="none" stroke="var(--green)" strokeWidth={6}
                strokeDasharray={ringCirc} strokeDashoffset={ringCirc * (1 - pct)} transform="rotate(-90 50 50)"
                style={{ transition: "stroke-dashoffset 0.5s ease" }} />
              <text x={50} y={46} textAnchor="middle" fill="var(--green)" fontSize={18} fontFamily="var(--font-hud)">{Math.round(pct * 100)}%</text>
              <text x={50} y={62} textAnchor="middle" fill="var(--text-dim)" fontSize={9} fontFamily="JetBrains Mono">mastered</text>
            </svg>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
            <span style={{ color: "var(--text-dim)" }}>Mastered:</span>
            <span style={{ color: "var(--green)" }}>{mastered}/{filtered.length}</span>
          </div>
        </div>

        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 10, color: "var(--cyan)", letterSpacing: 2, marginBottom: 8 }}>DECK</div>
          {[["all", "All Cards"], ["ccna", "CCNA 200-301 v1.2"], ["itlab", "IT Lab"], ["core", "Core Drills"]].map(([val, label]) => (
            <button key={val} onClick={() => setDeckType(val)}
              style={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "center", padding: "5px 8px", marginBottom: 3, borderRadius: 3, background: val === deckType ? "rgba(168,85,247,0.12)" : "transparent", border: `1px solid ${val === deckType ? "var(--purple)" : "transparent"}`, color: val === deckType ? "var(--purple)" : "var(--text-dim)", fontSize: 10, cursor: "pointer" }}>
              <span>{label}</span><span style={{ opacity: 0.6 }}>{getDeckCards(val).length}</span>
            </button>
          ))}
        </div>

        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 12 }}>
          <div style={{ fontFamily: "var(--font-hud)", fontSize: 10, color: "var(--cyan)", letterSpacing: 2, marginBottom: 8 }}>FILTER CATEGORY</div>
          {["All", ...activeCategories].map(cat => (
            <button key={cat} onClick={() => { setFilter(cat); setCardIdx(0); setFlipped(false); }}
              style={{ display: "block", width: "100%", textAlign: "left", padding: "5px 8px", marginBottom: 3, borderRadius: 3, background: cat === filter ? "rgba(0,212,255,0.1)" : "transparent", border: `1px solid ${cat === filter ? "var(--cyan)" : "transparent"}`, color: cat === filter ? "var(--cyan)" : "var(--text-dim)", fontSize: 10 }}>
              {cat}
            </button>
          ))}
        </div>

        <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: 12, fontSize: 10, color: "var(--text-dim)" }}>
          <div style={{ fontFamily: "var(--font-hud)", color: "var(--amber)", letterSpacing: 2, marginBottom: 6, fontSize: 9 }}>SHORTCUTS</div>
          <div>Space — flip card</div>
          <div style={{ marginTop: 4 }}>1 — Again</div>
          <div>2 — Hard</div>
          <div>3 — Good</div>
          <div>4 — Easy</div>
        </div>
      </div>

      {/* Card area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
        {current ? (
          <>
            <div style={{ fontSize: 11, color: "var(--text-dim)" }}>
              Card {(cardIdx % deck.length) + 1} of {deck.length} · <span style={{ color: "var(--cyan)" }}>{current.cat}</span>
            </div>

            <div className="card-scene drills-card-scene" style={{ width: "min(600px, 100%)", height: 300 }} onClick={() => setFlipped(f => !f)}>
              <div className={`card-inner ${flipped ? "flipped" : ""}`} style={{ width: "100%", height: "100%" }}>
                {/* Front */}
                <div className="card-front drills-card-face" style={{ background: "var(--panel)", border: "2px solid var(--cyan-dim)", borderRadius: 12, padding: 32, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", cursor: "pointer" }}>
                  <div style={{ fontFamily: "var(--font-hud)", fontSize: 10, color: "var(--amber)", letterSpacing: 2, marginBottom: 20 }}>QUESTION</div>
                  <div style={{ fontSize: 20, color: "var(--cyan)", fontFamily: "var(--font-mono)", textAlign: "center", lineHeight: 1.5 }}>{current.front}</div>
                  <div style={{ marginTop: 24, fontSize: 10, color: "var(--text-dim)" }}>Click or press Space to reveal</div>
                </div>
                {/* Back */}
                <div className="card-back drills-card-face" style={{ background: "var(--panel)", border: "2px solid var(--green)", borderRadius: 12, padding: 32, display: "flex", flexDirection: "column", justifyContent: "center", cursor: "pointer" }}>
                  <div style={{ fontFamily: "var(--font-hud)", fontSize: 10, color: "var(--green)", letterSpacing: 2, marginBottom: 16 }}>ANSWER</div>
                  <div style={{ fontSize: 14, color: "var(--text)", fontFamily: "var(--font-mono)", lineHeight: 1.7 }}>{current.back}</div>
                </div>
              </div>
            </div>

            {flipped && (
              <div className="rating-buttons" style={{ display: "flex", gap: 10, animation: "fadeIn 0.3s ease" }}>
                {[["AGAIN", "1"], ["HARD", "2"], ["GOOD", "3"], ["EASY", "4"]].map(([r, k]) => (
                  <button key={r} onClick={() => rate(r)}
                    style={{ padding: "10px 20px", background: `rgba(${r === "AGAIN" ? "255,68,102" : r === "HARD" ? "255,179,71" : r === "GOOD" ? "0,212,255" : "0,255,136"},0.12)`, border: `1px solid ${ratingColor(r)}`, color: ratingColor(r), borderRadius: 6, fontSize: 12, fontFamily: "var(--font-hud)", letterSpacing: 1 }}>
                    {r} <span style={{ opacity: 0.5, fontSize: 10 }}>[{k}]</span>
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => { setCardIdx(i => Math.max(0, i - 1)); setFlipped(false); }}
                style={{ padding: "6px 14px", background: "transparent", border: "1px solid var(--border)", color: "var(--text-dim)", borderRadius: 4, fontSize: 11 }}>← Prev</button>
              <button onClick={() => { setCardIdx(i => i + 1); setFlipped(false); }}
                style={{ padding: "6px 14px", background: "transparent", border: "1px solid var(--border)", color: "var(--text-dim)", borderRadius: 4, fontSize: 11 }}>Next →</button>
            </div>
          </>
        ) : (
          <div style={{ color: "var(--green)", fontFamily: "var(--font-hud)", fontSize: 18 }}>DECK COMPLETE — All cards mastered!</div>
        )}
      </div>
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [mode, setMode] = useState("topology");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) setShowAuthModal(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  const tabs = [
    { id: "topology", label: "⬡ TOPOLOGY LAB", shortLabel: "⬡ TOPO" },
    { id: "subnetting", label: "◈ SUBNETTING ARENA", shortLabel: "◈ SUBNET" },
    { id: "flashcards", label: "◇ FLASHCARD DRILLS", shortLabel: "◇ FLASH" },
  ];

  if (authLoading) {
    return (
      <>
        <style>{FONTS}{GLOBAL_CSS}</style>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)", fontFamily: "var(--font-hud)", color: "var(--cyan)", letterSpacing: 4, fontSize: 14 }}>
          INITIALIZING...
        </div>
      </>
    );
  }

  return (
    <>
      <style>{FONTS}{GLOBAL_CSS}</style>
      <div style={{ minHeight: "100vh", background: "var(--bg)", padding: "0 0 24px 0" }}>
        {/* Header */}
        <div style={{ background: "linear-gradient(180deg, #0d1220 0%, #0a0e1a 100%)", borderBottom: "1px solid var(--border)", padding: "0 24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 12, paddingBottom: 4 }}>
            <div>
              <div className="header-title" style={{ fontFamily: "var(--font-hud)", fontSize: 22, color: "var(--cyan)", letterSpacing: 4 }}>
                CCNA COMMAND CENTER
              </div>
              <div className="header-subtitle" style={{ fontSize: 10, color: "var(--text-dim)", fontFamily: "var(--font-mono)", letterSpacing: 2 }}>
                IOS EMULATOR · SUBNETTING ENGINE · FLASHCARD SYSTEM
              </div>
            </div>
            <div className="header-right" style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--green)", animation: "pulse 2s infinite" }} />
              <span className="system-status" style={{ fontSize: 10, color: "var(--green)", fontFamily: "var(--font-mono)" }}>SYSTEM ONLINE</span>
              {user ? (
                <>
                  <span style={{ fontSize: 10, color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>{user.email}</span>
                  <button onClick={() => supabase.auth.signOut()}
                    style={{ padding: "5px 12px", background: "rgba(255,68,102,0.1)", border: "1px solid var(--red)", color: "var(--red)", borderRadius: 4, fontFamily: "var(--font-hud)", fontSize: 10, letterSpacing: 1, cursor: "pointer" }}>
                    LOG OUT
                  </button>
                </>
              ) : (
                <button onClick={() => setShowAuthModal(true)}
                  className="header-signin"
                  style={{ padding: "5px 14px", background: "rgba(0,212,255,0.08)", border: "1px solid rgba(0,212,255,0.35)", color: "var(--cyan)", borderRadius: 4, fontFamily: "var(--font-hud)", fontSize: 10, letterSpacing: 1, cursor: "pointer" }}>
                  SIGN IN TO SAVE PROGRESS
                </button>
              )}
            </div>
          </div>
          {/* Tabs */}
          <div style={{ display: "flex", gap: 0, marginTop: 8 }}>
            {tabs.map(t => (
              <button key={t.id} onClick={() => setMode(t.id)}
                className={`${mode === t.id ? "tab-active" : "tab-inactive"} header-tab`}
                style={{ padding: "10px 24px", fontSize: 12, fontFamily: "var(--font-hud)", letterSpacing: 1.5, border: "none", borderBottom: "2px solid", cursor: "pointer", transition: "all 0.2s" }}>
                <span className="tab-label-full">{t.label}</span>
                <span className="tab-label-short">{t.shortLabel}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="main-content" style={{ padding: "20px 24px" }}>
          {mode === "topology" && <TopologyLab user={user} />}
          {mode === "subnetting" && <SubnettingArena user={user} />}
          {mode === "flashcards" && <FlashcardDrills user={user} />}
        </div>
      </div>

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
    </>
  );
}
