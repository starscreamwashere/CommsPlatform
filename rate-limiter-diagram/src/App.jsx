import { useState } from "react";

const nodes = {
  client: { id: "client", label: "Client / User", x: 50, y: 240, type: "actor", icon: "⬡" },
  main: { id: "main", label: "app/main.py", x: 210, y: 240, type: "app" },
  mw: { id: "mw", label: "app/middleware/\nrate_limit.py", x: 390, y: 160, type: "middleware" },
  route: { id: "route", label: "app/main.py\n@app.get/ping", x: 570, y: 160, type: "app" },
  config: { id: "config", label: "app/core/\nconfig.py", x: 390, y: 340, type: "config" },
  redis: { id: "redis", label: "app/core/\nredis_client.py", x: 570, y: 340, type: "redis" },
  exredis: { id: "exredis", label: "External\nRedis Store", x: 750, y: 340, type: "store" },
};

const edges = [
  { from: "client", to: "main", label: "HTTP Request", step: 0, dir: "right", bidirectional: false },
  { from: "main", to: "mw", label: "1. Intercepts", step: 1, dir: "right-up", bidirectional: false },
  { from: "mw", to: "config", label: "2. Check Limits", step: 2, dir: "down", dashed: true, bidirectional: false },
  { from: "mw", to: "redis", label: "3. Atomic INCR/EXPIRE", step: 3, dir: "right-down", bidirectional: true },
  { from: "mw", to: "route", label: "4. If Allowed", step: 4, dir: "right", bidirectional: false },
  { from: "route", to: "mw", label: "5. Response Body", step: 5, dir: "left", bidirectional: false, offset: true },
  { from: "mw", to: "main", label: "6. Add Headers", step: 6, dir: "left-down", bidirectional: false },
  { from: "redis", to: "exredis", label: "Network Connection", step: 7, dir: "right", bidirectional: true },
  { from: "main", to: "client", label: "7. Final HTTP Response", step: 8, dir: "left", bidirectional: false, offset: true },
];

const typeStyles = {
  actor: { bg: "#0f172a", border: "#38bdf8", text: "#38bdf8", glow: "#38bdf8" },
  app: { bg: "#1e1b4b", border: "#818cf8", text: "#c7d2fe", glow: "#818cf8" },
  middleware: { bg: "#172554", border: "#60a5fa", text: "#bfdbfe", glow: "#60a5fa" },
  config: { bg: "#1c1917", border: "#fb923c", text: "#fed7aa", glow: "#fb923c" },
  redis: { bg: "#1a1a2e", border: "#f472b6", text: "#fbcfe8", glow: "#f472b6" },
  store: { bg: "#0d1117", border: "#34d399", text: "#a7f3d0", glow: "#34d399" },
};

const nodePositions = {
  client: { cx: 90, cy: 300 },
  main: { cx: 270, cy: 300 },
  mw: { cx: 470, cy: 190 },
  route: { cx: 680, cy: 190 },
  config: { cx: 470, cy: 400 },
  redis: { cx: 680, cy: 400 },
  exredis: { cx: 880, cy: 400 },
};

const W = 140, H = 56;

function getEdgePoints(from, to, offset = false) {
  const f = nodePositions[from];
  const t = nodePositions[to];
  const dx = t.cx - f.cx;
  const dy = t.cy - f.cy;
  const len = Math.sqrt(dx * dx + dy * dy);
  const nx = dx / len, ny = dy / len;
  const hw = W / 2, hh = H / 2;
  const sx = f.cx + nx * hw * 1.1;
  const sy = f.cy + ny * hh * 1.15;
  const ex = t.cx - nx * hw * 1.1;
  const ey = t.cy - ny * hh * 1.15;
  const off = offset ? 10 : 0;
  const perp = { x: -ny * off, y: nx * off };
  return { x1: sx + perp.x, y1: sy + perp.y, x2: ex + perp.x, y2: ey + perp.y };
}

export default function App() {
  const [activeStep, setActiveStep] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);

  const stepLabels = [
    "HTTP Request sent",
    "Middleware intercepts",
    "Rate limit config checked",
    "Redis INCR/EXPIRE",
    "Request allowed through",
    "Response body returned",
    "Headers added",
    "Redis network connection",
    "Final HTTP response",
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#060b14",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      padding: "32px 16px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;600;700&display=swap');
        .edge-path { transition: stroke-opacity 0.3s, stroke-width 0.3s; }
        .node-rect { transition: filter 0.3s; cursor: pointer; }
        .node-rect:hover { filter: brightness(1.4); }
        .step-btn { transition: all 0.2s; border: none; cursor: pointer; font-family: inherit; }
        .step-btn:hover { transform: scale(1.05); }
        @keyframes dash { to { stroke-dashoffset: -20; } }
        @keyframes pulse-glow { 0%,100% { opacity:0.6; } 50% { opacity:1; } }
      `}</style>

      <div style={{ marginBottom: 24, textAlign: "center" }}>
        <div style={{ fontSize: 11, letterSpacing: 4, color: "#475569", textTransform: "uppercase", marginBottom: 6 }}>Architecture Diagram</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#e2e8f0", letterSpacing: 1 }}>FastAPI Rate Limiting</div>
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Request lifecycle with Redis middleware</div>
      </div>

      <div style={{ position: "relative", width: "100%", maxWidth: 1000 }}>
        {/* Subgraph labels */}
        <div style={{
          position: "absolute", left: "21%", top: "6%",
          border: "1px dashed #334155", borderRadius: 8,
          width: "58%", height: "72%",
          pointerEvents: "none",
        }}>
          <span style={{ position: "absolute", top: -10, left: 12, background: "#060b14", padding: "0 6px", fontSize: 10, color: "#475569", letterSpacing: 2 }}>FastAPI Framework</span>
        </div>
        <div style={{
          position: "absolute", left: "37%", top: "55%",
          border: "1px dashed #334155", borderRadius: 8,
          width: "56%", height: "40%",
          pointerEvents: "none",
        }}>
          <span style={{ position: "absolute", top: -10, left: 12, background: "#060b14", padding: "0 6px", fontSize: 10, color: "#475569", letterSpacing: 2 }}>Core Configuration & Data</span>
        </div>

        <svg width="100%" viewBox="0 0 980 560" style={{ display: "block" }}>
          <defs>
            {Object.entries(typeStyles).map(([type, s]) => (
              <filter key={type} id={`glow-${type}`}>
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            ))}
            <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L8,3 z" fill="#64748b" />
            </marker>
            <marker id="arrow-active" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L8,3 z" fill="#38bdf8" />
            </marker>
            <marker id="arrow-back" markerWidth="8" markerHeight="8" refX="2" refY="3" orient="auto-start-reverse">
              <path d="M8,0 L8,6 L0,3 z" fill="#64748b" />
            </marker>
          </defs>

          {/* Edges */}
          {edges.map((edge, i) => {
            const pts = getEdgePoints(edge.from, edge.to, edge.offset);
            const isActive = activeStep === edge.step;
            const midX = (pts.x1 + pts.x2) / 2;
            const midY = (pts.y1 + pts.y2) / 2;
            const color = isActive ? "#38bdf8" : "#334155";
            return (
              <g key={i} className="edge-path" onClick={() => setActiveStep(isActive ? null : edge.step)} style={{ cursor: "pointer" }}>
                <line
                  x1={pts.x1} y1={pts.y1} x2={pts.x2} y2={pts.y2}
                  stroke={color}
                  strokeWidth={isActive ? 2.5 : 1.5}
                  strokeDasharray={edge.dashed ? "6 4" : undefined}
                  strokeOpacity={isActive ? 1 : 0.5}
                  markerEnd="url(#arrow)"
                  markerStart={edge.bidirectional ? "url(#arrow-back)" : undefined}
                  style={isActive ? { filter: "drop-shadow(0 0 6px #38bdf8)" } : {}}
                />
                <rect x={midX - 52} y={midY - 11} width={104} height={22} rx={4} fill="#0a1120" stroke={color} strokeWidth={isActive ? 1.5 : 0.7} strokeOpacity={isActive ? 1 : 0.6} />
                <text x={midX} y={midY + 4} textAnchor="middle" fontSize={9} fill={isActive ? "#e2e8f0" : "#64748b"} fontFamily="inherit">
                  {edge.label}
                </text>
              </g>
            );
          })}

          {/* Nodes */}
          {Object.values(nodePositions).map((pos, i) => {
            const nodeKey = Object.keys(nodePositions)[i];
            const nodeData = nodes[nodeKey];
            if (!nodeData) return null;
            const style = typeStyles[nodeData.type];
            const isHovered = hoveredNode === nodeKey;
            const lines = nodeData.label.split("\n");
            return (
              <g key={nodeKey}
                onMouseEnter={() => setHoveredNode(nodeKey)}
                onMouseLeave={() => setHoveredNode(null)}
                className="node-rect"
              >
                {isHovered && (
                  <rect x={pos.cx - W / 2 - 4} y={pos.cy - H / 2 - 4} width={W + 8} height={H + 8} rx={10}
                    fill="none" stroke={style.glow} strokeWidth={2} strokeOpacity={0.4}
                    style={{ animation: "pulse-glow 1.5s ease-in-out infinite" }}
                    filter={`url(#glow-${nodeData.type})`}
                  />
                )}
                <rect
                  x={pos.cx - W / 2} y={pos.cy - H / 2} width={W} height={H}
                  rx={8}
                  fill={style.bg}
                  stroke={style.border}
                  strokeWidth={isHovered ? 2 : 1.5}
                  filter={isHovered ? `url(#glow-${nodeData.type})` : undefined}
                />
                {lines.map((line, li) => (
                  <text key={li}
                    x={pos.cx} y={pos.cy + (li - (lines.length - 1) / 2) * 14 + 1}
                    textAnchor="middle" dominantBaseline="middle"
                    fontSize={10.5} fontWeight={600} fill={style.text} fontFamily="inherit"
                  >
                    {line}
                  </text>
                ))}
                {nodeData.type === "store" && (
                  <ellipse cx={pos.cx} cy={pos.cy - H / 2 + 4} rx={W / 2} ry={8} fill={style.border} fillOpacity={0.15} stroke={style.border} strokeWidth={1} />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Step navigator */}
      <div style={{ marginTop: 24, width: "100%", maxWidth: 960 }}>
        <div style={{ fontSize: 10, letterSpacing: 3, color: "#475569", textTransform: "uppercase", marginBottom: 10, textAlign: "center" }}>Click a step or edge to highlight</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
          {stepLabels.map((label, i) => (
            <button key={i}
              className="step-btn"
              onClick={() => setActiveStep(activeStep === i ? null : i)}
              style={{
                background: activeStep === i ? "#0ea5e9" : "#0f172a",
                color: activeStep === i ? "#fff" : "#64748b",
                border: `1px solid ${activeStep === i ? "#0ea5e9" : "#1e293b"}`,
                borderRadius: 6, padding: "5px 12px", fontSize: 11,
                fontWeight: activeStep === i ? 600 : 400,
                boxShadow: activeStep === i ? "0 0 12px #0ea5e944" : "none",
              }}
            >
              {i === 0 || i === 8 ? label : `Step ${i}: ${label}`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}