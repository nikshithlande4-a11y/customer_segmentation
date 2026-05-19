import { useState, useEffect, useRef } from "react";

const SEGMENTS = [
  {
    id: 0,
    name: "High-Value Loyalists",
    color: "#00FFB2",
    bgColor: "rgba(0,255,178,0.08)",
    borderColor: "rgba(0,255,178,0.3)",
    count: 1243,
    pct: 18,
    avgSpend: 4820,
    frequency: 8.4,
    recency: 6,
    traits: ["Premium buyers", "High repeat rate", "Brand advocates"],
    icon: "◆",
  },
  {
    id: 1,
    name: "Rising Stars",
    color: "#FFB800",
    bgColor: "rgba(255,184,0,0.08)",
    borderColor: "rgba(255,184,0,0.3)",
    count: 2108,
    pct: 31,
    avgSpend: 2340,
    frequency: 5.1,
    recency: 14,
    traits: ["Growing spend", "Trend-sensitive", "Promotion-responsive"],
    icon: "▲",
  },
  {
    id: 2,
    name: "Casual Browsers",
    color: "#7B9FFF",
    bgColor: "rgba(123,159,255,0.08)",
    borderColor: "rgba(123,159,255,0.3)",
    count: 1876,
    pct: 27,
    avgSpend: 890,
    frequency: 2.2,
    recency: 42,
    traits: ["Low commitment", "Seasonal", "Price-sensitive"],
    icon: "●",
  },
  {
    id: 3,
    name: "At-Risk Churners",
    color: "#FF5E5E",
    bgColor: "rgba(255,94,94,0.08)",
    borderColor: "rgba(255,94,94,0.3)",
    count: 1647,
    pct: 24,
    avgSpend: 1560,
    frequency: 1.3,
    recency: 91,
    traits: ["Declining activity", "Past high-value", "Winback potential"],
    icon: "▼",
  },
];

const SCATTER_DATA = (() => {
  const pts = [];
  const segDefs = [
    { cx: 78, cy: 22, rx: 12, ry: 10, seg: 0 },
    { cx: 55, cy: 45, rx: 16, ry: 14, seg: 1 },
    { cx: 30, cy: 70, rx: 14, ry: 12, seg: 2 },
    { cx: 20, cy: 35, rx: 13, ry: 11, seg: 3 },
  ];
  const rand = (seed) => {
    let s = seed;
    return () => { s = (s * 1664525 + 1013904223) % 2 ** 32; return s / 2 ** 32; };
  };
  segDefs.forEach(({ cx, cy, rx, ry, seg }, si) => {
    const r = rand(si * 999 + 42);
    const n = [60, 90, 70, 65][seg];
    for (let i = 0; i < n; i++) {
      const angle = r() * 2 * Math.PI;
      const dist = r();
      pts.push({
        x: Math.max(2, Math.min(98, cx + Math.cos(angle) * rx * dist)),
        y: Math.max(2, Math.min(98, cy + Math.sin(angle) * ry * dist)),
        seg,
        size: 3 + r() * 4,
      });
    }
  });
  return pts;
})();

const PURCHASE_DATA = [
  { month: "Jan", s0: 420, s1: 310, s2: 180, s3: 290 },
  { month: "Feb", s0: 460, s1: 340, s2: 160, s3: 250 },
  { month: "Mar", s0: 490, s1: 390, s2: 200, s3: 220 },
  { month: "Apr", s0: 510, s1: 420, s2: 230, s3: 195 },
  { month: "May", s0: 540, s1: 460, s2: 210, s3: 170 },
  { month: "Jun", s0: 580, s1: 490, s2: 240, s3: 150 },
];

const METRICS = [
  { label: "Total Customers", value: "6,874", sub: "+12.4% YoY" },
  { label: "Avg. LTV", value: "$2,403", sub: "Lifetime Value" },
  { label: "Churn Risk", value: "24%", sub: "1,647 customers" },
  { label: "Segments", value: "4", sub: "K-Means clusters" },
];

function ScatterPlot({ activeSegment, onHover }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Grid lines
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath(); ctx.moveTo(i * W / 4, 0); ctx.lineTo(i * W / 4, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * H / 4); ctx.lineTo(W, i * H / 4); ctx.stroke();
    }

    SCATTER_DATA.forEach(pt => {
      const seg = SEGMENTS[pt.seg];
      const isActive = activeSegment === null || activeSegment === pt.seg;
      const x = (pt.x / 100) * W;
      const y = (pt.y / 100) * H;
      const r = pt.size * (isActive ? 1 : 0.5);

      if (isActive) {
        ctx.shadowColor = seg.color;
        ctx.shadowBlur = 10;
      } else {
        ctx.shadowBlur = 0;
      }

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? seg.color + "cc" : seg.color + "22";
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Centroids
    const centroids = [
      { x: 78, y: 22 }, { x: 55, y: 45 }, { x: 30, y: 70 }, { x: 20, y: 35 }
    ];
    centroids.forEach((c, i) => {
      if (activeSegment !== null && activeSegment !== i) return;
      const x = (c.x / 100) * W, y = (c.y / 100) * H;
      ctx.strokeStyle = SEGMENTS[i].color;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + 10, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y + 10); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.strokeStyle = SEGMENTS[i].color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });
  }, [activeSegment]);

  return (
    <canvas
      ref={canvasRef}
      width={460}
      height={320}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
}

function BarChart({ data }) {
  const maxVal = Math.max(...data.flatMap(d => [d.s0, d.s1, d.s2, d.s3]));
  const colors = SEGMENTS.map(s => s.color);
  const keys = ["s0", "s1", "s2", "s3"];

  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 160, padding: "0 4px" }}>
      {data.map((d, di) => (
        <div key={di} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 140, width: "100%" }}>
            {keys.map((k, ki) => (
              <div
                key={ki}
                style={{
                  flex: 1,
                  height: `${(d[k] / maxVal) * 100}%`,
                  background: colors[ki],
                  borderRadius: "2px 2px 0 0",
                  opacity: 0.85,
                  transition: "height 0.5s ease",
                }}
              />
            ))}
          </div>
          <span style={{ fontSize: 10, color: "#666", fontFamily: "monospace" }}>{d.month}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart({ segments, activeSegment, onHover }) {
  const size = 160;
  const cx = size / 2, cy = size / 2, r = 60, innerR = 36;
  let cumPct = 0;
  const slices = segments.map(seg => {
    const start = cumPct;
    cumPct += seg.pct;
    return { ...seg, start, end: cumPct };
  });

  const polarToXY = (pct, radius) => {
    const angle = (pct / 100) * 2 * Math.PI - Math.PI / 2;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  };

  const describeSlice = (startPct, endPct, outerR, innerR) => {
    const [x1, y1] = polarToXY(startPct, outerR);
    const [x2, y2] = polarToXY(endPct, outerR);
    const [x3, y3] = polarToXY(endPct, innerR);
    const [x4, y4] = polarToXY(startPct, innerR);
    const large = endPct - startPct > 50 ? 1 : 0;
    return `M ${x1} ${y1} A ${outerR} ${outerR} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 ${large} 0 ${x4} ${y4} Z`;
  };

  const active = activeSegment !== null ? segments[activeSegment] : null;

  return (
    <svg width={size} height={size} style={{ overflow: "visible" }}>
      {slices.map((s) => {
        const isActive = activeSegment === null || activeSegment === s.id;
        const scale = activeSegment === s.id ? 1.08 : 1;
        return (
          <path
            key={s.id}
            d={describeSlice(s.start, s.end, r, innerR)}
            fill={s.color}
            opacity={isActive ? 0.9 : 0.2}
            style={{ transform: `scale(${scale})`, transformOrigin: `${cx}px ${cy}px`, transition: "all 0.2s", cursor: "pointer" }}
            onMouseEnter={() => onHover(s.id)}
            onMouseLeave={() => onHover(null)}
          />
        );
      })}
      <text x={cx} y={cy - 8} textAnchor="middle" fill="white" fontSize={20} fontWeight="700" fontFamily="monospace">
        {active ? `${active.pct}%` : "100%"}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="#888" fontSize={9} fontFamily="monospace">
        {active ? active.name.split(" ")[0] : "All Segments"}
      </text>
    </svg>
  );
}

export default function CustomerSegmentation() {
  const [activeSegment, setActiveSegment] = useState(null);
  const [animIn, setAnimIn] = useState(false);

  useEffect(() => {
    setTimeout(() => setAnimIn(true), 100);
  }, []);

  const activeSeg = activeSegment !== null ? SEGMENTS[activeSegment] : null;

  return (
    <div style={{
      background: "#080B10",
      minHeight: "100vh",
      fontFamily: "'Courier New', monospace",
      color: "#E8E8E8",
      padding: "28px 32px",
      boxSizing: "border-box",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "flex-start",
        marginBottom: 32,
        opacity: animIn ? 1 : 0, transform: animIn ? "none" : "translateY(-16px)",
        transition: "all 0.6s ease",
      }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: 4, color: "#00FFB2", marginBottom: 6, textTransform: "uppercase" }}>
            ◈ Analytics Platform v2.4
          </div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: -0.5, color: "#FFFFFF" }}>
            Customer Segmentation
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: 12, color: "#555", letterSpacing: 1 }}>
            K-Means Clustering · RFM Analysis · Behavioral Profiling
          </p>
        </div>
        <div style={{
          background: "rgba(0,255,178,0.06)", border: "1px solid rgba(0,255,178,0.2)",
          borderRadius: 4, padding: "8px 16px", fontSize: 10, color: "#00FFB2", letterSpacing: 2,
        }}>
          LIVE · 6,874 CUSTOMERS
        </div>
      </div>

      {/* KPI Strip */}
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24,
        opacity: animIn ? 1 : 0, transition: "all 0.6s ease 0.1s",
      }}>
        {METRICS.map((m, i) => (
          <div key={i} style={{
            background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 6, padding: "16px 20px",
          }}>
            <div style={{ fontSize: 10, color: "#555", letterSpacing: 2, marginBottom: 6 }}>{m.label.toUpperCase()}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: "#FFF", letterSpacing: -1 }}>{m.value}</div>
            <div style={{ fontSize: 10, color: "#444", marginTop: 4 }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 340px", gap: 16, marginBottom: 16,
        opacity: animIn ? 1 : 0, transition: "all 0.6s ease 0.2s",
      }}>
        {/* Scatter Plot */}
        <div style={{
          background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 8, padding: 24,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 4 }}>CLUSTER MAP</div>
              <div style={{ fontSize: 14, color: "#CCC" }}>Purchase Value vs. Frequency</div>
            </div>
            <div style={{ display: "flex", gap: 16, fontSize: 10, color: "#444" }}>
              <span>↑ HIGH VALUE</span>
              <span>→ HIGH FREQUENCY</span>
            </div>
          </div>
          <div style={{ height: 280, position: "relative" }}>
            <ScatterPlot activeSegment={activeSegment} />
            {/* Axis Labels */}
            <div style={{ position: "absolute", bottom: -18, left: "50%", transform: "translateX(-50%)", fontSize: 9, color: "#444", letterSpacing: 2 }}>
              FREQUENCY (visits/quarter)
            </div>
            <div style={{ position: "absolute", top: "50%", left: -20, transform: "rotate(-90deg) translateX(-50%)", fontSize: 9, color: "#444", letterSpacing: 2, whiteSpace: "nowrap" }}>
              AVG SPEND ($)
            </div>
          </div>
        </div>

        {/* Segment Legend + Donut */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{
            background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 8, padding: 20,
            display: "flex", flexDirection: "column", alignItems: "center",
          }}>
            <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 16, alignSelf: "flex-start" }}>DISTRIBUTION</div>
            <DonutChart segments={SEGMENTS} activeSegment={activeSegment} onHover={setActiveSegment} />
          </div>

          <div style={{
            background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 8, padding: 16, flex: 1,
          }}>
            <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 12 }}>SEGMENTS</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {SEGMENTS.map(seg => (
                <div
                  key={seg.id}
                  onMouseEnter={() => setActiveSegment(seg.id)}
                  onMouseLeave={() => setActiveSegment(null)}
                  style={{
                    background: activeSegment === seg.id ? seg.bgColor : "transparent",
                    border: `1px solid ${activeSegment === seg.id ? seg.borderColor : "transparent"}`,
                    borderRadius: 5, padding: "10px 12px", cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ color: seg.color, fontSize: 12 }}>{seg.icon}</span>
                      <span style={{ fontSize: 12, color: "#CCC" }}>{seg.name}</span>
                    </div>
                    <span style={{ fontSize: 11, color: seg.color, fontWeight: 700 }}>{seg.pct}%</span>
                  </div>
                  <div style={{
                    marginTop: 6, height: 2, background: "rgba(255,255,255,0.05)",
                    borderRadius: 2, overflow: "hidden",
                  }}>
                    <div style={{
                      width: `${seg.pct}%`, height: "100%", background: seg.color,
                      transition: "width 0.8s ease", borderRadius: 2,
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16,
        opacity: animIn ? 1 : 0, transition: "all 0.6s ease 0.35s",
      }}>
        {/* Purchase Trends */}
        <div style={{
          background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 8, padding: 24,
        }}>
          <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 4 }}>PURCHASE TRENDS</div>
          <div style={{ fontSize: 13, color: "#999", marginBottom: 20 }}>Monthly revenue by segment (H1 2025)</div>
          <BarChart data={PURCHASE_DATA} />
          <div style={{ display: "flex", gap: 16, marginTop: 12, flexWrap: "wrap" }}>
            {SEGMENTS.map(s => (
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10, color: "#555" }}>
                <div style={{ width: 8, height: 8, background: s.color, borderRadius: 1 }} />
                {s.name.split(" ")[0]}
              </div>
            ))}
          </div>
        </div>

        {/* Segment Detail */}
        <div style={{
          background: "rgba(255,255,255,0.02)", border: `1px solid ${activeSeg ? activeSeg.borderColor : "rgba(255,255,255,0.06)"}`,
          borderRadius: 8, padding: 24, transition: "border-color 0.3s",
        }}>
          <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 4 }}>SEGMENT PROFILE</div>
          {activeSeg ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <span style={{ fontSize: 24, color: activeSeg.color }}>{activeSeg.icon}</span>
                <span style={{ fontSize: 18, fontWeight: 700, color: "#FFF" }}>{activeSeg.name}</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
                {[
                  { label: "Customers", val: activeSeg.count.toLocaleString() },
                  { label: "Avg Spend", val: `$${activeSeg.avgSpend.toLocaleString()}` },
                  { label: "Recency (days)", val: activeSeg.recency },
                ].map((m, i) => (
                  <div key={i} style={{
                    background: activeSeg.bgColor, borderRadius: 5,
                    padding: "12px", textAlign: "center",
                  }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: activeSeg.color }}>{m.val}</div>
                    <div style={{ fontSize: 9, color: "#555", marginTop: 3, letterSpacing: 1 }}>{m.label.toUpperCase()}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 10 }}>BEHAVIORAL TRAITS</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {activeSeg.traits.map((t, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 4, height: 4, background: activeSeg.color, borderRadius: "50%", flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: "#BBB" }}>{t}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "40px 0", gap: 12 }}>
              <div style={{ fontSize: 32, opacity: 0.2 }}>◈</div>
              <p style={{ fontSize: 12, color: "#444", textAlign: "center", margin: 0, letterSpacing: 1 }}>
                HOVER A SEGMENT<br />TO VIEW PROFILE
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between", fontSize: 10, color: "#2A2A2A", letterSpacing: 1 }}>
        <span>K-MEANS · k=4 · SILHOUETTE SCORE 0.72</span>
        <span>RFM FEATURES: RECENCY · FREQUENCY · MONETARY</span>
        <span>MODEL TRAINED: MAY 2025</span>
      </div>
    </div>
  );
}
