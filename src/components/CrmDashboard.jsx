import React, { useState } from "react";
import {
  User,
  BarChart3,
  PieChart,
  MessageSquare,
  Mail,
  Phone,
  MessagesSquare,
  Ticket,
  Download,
  MoreHorizontal,
} from "lucide-react";

const NAV_SECTIONS = [
  {
    title: "PROFILE",
    icon: User,
    items: [],
  },
  {
    title: "REPPORT",
    icon: BarChart3,
    items: [
      { id: "graphs", label: "Graphs", icon: PieChart, active: true },
      { id: "texts", label: "Texts", icon: MessageSquare },
    ],
  },
  {
    title: "CHANNELS",
    icon: Mail,
    items: [
      { id: "email", label: "Email", icon: Mail },
      { id: "phone-call", label: "Phone Call", icon: Phone },
      { id: "online-chat", label: "Online Chat", icon: MessagesSquare },
    ],
  },
  {
    title: "TICKETS STATUS",
    icon: Ticket,
    items: [
      { id: "created", label: "Created" },
      { id: "oppen", label: "Oppen" },
      { id: "responded", label: "Responded" },
      { id: "solved", label: "Solved", badge: "new" },
      { id: "othr", label: "Othr" },
      { id: "deleted", label: "Deleted" },
    ],
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];
const Y_TICKS = [90, 80, 70, 60, 50, 40, 30, 20];

// Coordinates inside SVG viewBox="0 0 760 215"
// Plot area: x from 42 to 744 (width 702), y from 14 to 188 (height 174 for range 20..90 => 2.4857 px per unit)
const toChartY = (val) => 188 - ((val - 20) / 70) * 174;
const toChartX = (idx) => 44 + idx * (696 / (MONTHS.length - 1));

const SOLVED_VALUES = [26, 39, 48, 34, 68, 42, 56];
const CREATED_VALUES = [22, 31, 41, 29, 58, 37, 49];

function buildSmoothPath(points) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.y === 0 ? 0 : (p3.x - p1.x) / 6);
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

const WEEK_BARS = [
  { day: "Mon", heightPct: 58, value: 42 },
  { day: "Tue", heightPct: 30, value: 22 },
  { day: "Wed", heightPct: 76, value: 56 },
  { day: "Thu", heightPct: 44, value: 32 },
  { day: "Fri", heightPct: 92, value: 68 },
  { day: "Sat", heightPct: 38, value: 28 },
];

const TICKET_TYPES = [
  {
    label: "Sales",
    percent: 44,
    color: "#2998e6",
    labelPos: { x: 46, y: 120 },
  },
  {
    label: "Setup",
    percent: 25,
    color: "#23c2c9",
    labelPos: { x: 162, y: 84 },
  },
  { label: "Bug", percent: 19, color: "#1a56db", labelPos: { x: 124, y: 165 } },
  {
    label: "Features",
    percent: 12,
    color: "#13d8c4",
    labelPos: { x: 174, y: 135 },
  },
];

export default function CrmDashboard() {
  const [activeNav, setActiveNav] = useState("graphs");
  const [hoveredBar, setHoveredBar] = useState(null);
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState(4); // May highlighted by default like screenshot
  const [downloading, setDownloading] = useState(false);

  const solvedPts = SOLVED_VALUES.map((v, i) => ({
    x: toChartX(i),
    y: toChartY(v),
    val: v,
  }));
  const createdPts = CREATED_VALUES.map((v, i) => ({
    x: toChartX(i),
    y: toChartY(v),
    val: v,
  }));

  const solvedPath = buildSmoothPath(solvedPts);
  const createdPath = buildSmoothPath(createdPts);
  const peakPt = solvedPts[hoveredMonthIdx] || solvedPts[4];

  const handleDownloadReport = () => {
    setDownloading(true);
    const csvRows = [
      ["Month", "Tickets Solved", "Tickets Created"],
      ...MONTHS.map((m, i) => [m, SOLVED_VALUES[i], CREATED_VALUES[i]]),
    ];
    const csvContent =
      "data:text/csv;charset=utf-8," +
      csvRows.map((r) => r.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "full-tickets-report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setDownloading(false), 900);
  };

  // Donut geometry (r = 52, circumference = 2 * pi * 52 = 326.7256)
  const donutRadius = 52;
  const donutCircumference = 2 * Math.PI * donutRadius;
  let cumulativeOffset = 0;

  // Ring chart geometry for New Tickets vs Returned Tickets (r = 56, circumference = 2 * pi * 56 = 351.858)
  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;

  return (
    <div>
      {/* Main Dashboard Container */}
      <div className="relative z-10 w-full bg-[#111221] shadow-[0_28px_80px_rgba(0,0,0,0.65)] border border-white/[0.04] overflow-hidden flex flex-col lg:flex-row">
        {/* LEFT SIDEBAR */}
        <aside className="w-full lg:w-[218px] shrink-0 bg-[#131424] border-b lg:border-b-0 lg:border-r border-white/[0.04] py-7 flex flex-col justify-between select-none">
          <div>
            {/* Brand Title */}
            <div className="px-6 mb-8">
              <h1 className="text-[17px] font-semibold tracking-tight text-white">
                CRM Dashboard
              </h1>
            </div>

            {/* Navigation Sections */}
            <nav className="space-y-6">
              {NAV_SECTIONS.map((section) => {
                const SectionIcon = section.icon;
                return (
                  <div key={section.title}>
                    <div className="px-6 flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.09em] text-[#8d8fa8] uppercase mb-2.5">
                      <SectionIcon
                        className="w-3.5 h-3.5 text-[#8d8fa8]"
                        strokeWidth={1.8}
                      />
                      <span>{section.title}</span>
                    </div>

                    {section.items.length > 0 && (
                      <ul className="space-y-1">
                        {section.items.map((item) => {
                          const ItemIcon = item.icon;
                          const isActive = activeNav === item.id;
                          return (
                            <li key={item.id} className="relative">
                              <button
                                type="button"
                                onClick={() => setActiveNav(item.id)}
                                className={`w-full flex items-center justify-between py-2 pl-9 pr-5 text-[12px] transition-all duration-150 relative ${
                                  isActive
                                    ? "text-white font-medium"
                                    : "text-[#6e708a] hover:text-[#b6b8d0]"
                                }`}
                              >
                                {/* Active gradient bar + left pointer notch */}
                                {isActive && (
                                  <>
                                    <span
                                      aria-hidden="true"
                                      className="absolute inset-y-0 left-0 right-0 bg-gradient-to-r from-[#5b2c6f]/75 via-[#3e2257]/55 to-transparent"
                                    />
                                    <span
                                      aria-hidden="true"
                                      className="absolute left-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[7px] border-l-[#c084fc]"
                                    />
                                  </>
                                )}

                                <span className="relative z-10 flex items-center gap-2.5">
                                  {ItemIcon && (
                                    <ItemIcon
                                      className={`w-3.5 h-3.5 ${
                                        isActive
                                          ? "text-[#d8b4fe]"
                                          : "text-[#6e708a]"
                                      }`}
                                      strokeWidth={1.8}
                                    />
                                  )}
                                  <span>{item.label}</span>
                                </span>

                                {item.badge && (
                                  <span className="relative z-10 px-2.5 py-0.5 rounded-full text-[9px] font-semibold tracking-wide bg-gradient-to-r from-[#ec4899] to-[#d946ef] text-white shadow-sm">
                                    {item.badge}
                                  </span>
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Bottom Full Tickets Report Block */}
          <div className="px-6 pt-10">
            <p className="text-[11px] font-semibold text-white mb-0.5">
              Full Tickets Report
            </p>
            <p className="text-[10px] text-[#686a82] mb-3.5">Download report</p>
            <button
              type="button"
              onClick={handleDownloadReport}
              className="w-full h-8 rounded-[6px] bg-gradient-to-r from-[#b56cff] via-[#9c5cff] to-[#7c69ff] hover:brightness-110 active:scale-[0.99] transition-all text-white text-[11px] font-medium flex items-center justify-between px-3.5 shadow-[0_6px_18px_rgba(140,92,255,0.35)]"
            >
              <span>{downloading ? "Downloading..." : "Download"}</span>
              <Download className="w-3.5 h-3.5 text-white/95" strokeWidth={2} />
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 p-5 sm:p-6 lg:p-7 grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* LEFT / CENTER ANALYTICS COLUMN (8 cols on xl) */}
          <div className="xl:col-span-8 flex flex-col gap-5">
            {/* TOP ROW: 2 KPI GRADIENT CARDS + 2 CHANNEL PILL CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
              {/* KPI 1: Avg First Reply Time */}
              <div className="sm:col-span-4 rounded-[14px] p-5 bg-gradient-to-br from-[#f368b8] via-[#d56be8] to-[#9b72f2] flex flex-col justify-between min-h-[126px] shadow-[0_10px_28px_rgba(196,95,226,0.22)]">
                <span className="text-[11px] font-medium text-white/90">
                  Avg First Reply Time
                </span>
                <div className="flex items-baseline gap-1.5 mt-4 text-white">
                  <span className="text-[32px] sm:text-[34px] font-bold leading-none tracking-tight">
                    30
                  </span>
                  <span className="text-[11px] font-normal text-white/80 mr-1">
                    h
                  </span>
                  <span className="text-[32px] sm:text-[34px] font-bold leading-none tracking-tight">
                    15
                  </span>
                  <span className="text-[11px] font-normal text-white/80">
                    min
                  </span>
                </div>
              </div>

              {/* KPI 2: Avg Full Resolve Time */}
              <div className="sm:col-span-4 rounded-[14px] p-5 bg-gradient-to-br from-[#35d6e8] via-[#3498eb] to-[#4b6ef5] flex flex-col justify-between min-h-[126px] shadow-[0_10px_28px_rgba(52,152,235,0.22)]">
                <span className="text-[11px] font-medium text-white/90">
                  Avg Full Resolve Time
                </span>
                <div className="flex items-baseline gap-1.5 mt-4 text-white">
                  <span className="text-[32px] sm:text-[34px] font-bold leading-none tracking-tight">
                    22
                  </span>
                  <span className="text-[11px] font-normal text-white/80 mr-1">
                    h
                  </span>
                  <span className="text-[32px] sm:text-[34px] font-bold leading-none tracking-tight">
                    40
                  </span>
                  <span className="text-[11px] font-normal text-white/80">
                    min
                  </span>
                </div>
              </div>

              {/* Stacked Pills: Messages & Emails */}
              <div className="sm:col-span-4 flex flex-col justify-between gap-3">
                <div className="h-[56px] rounded-[12px] bg-[#18192c] border border-white/[0.03] px-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-[#241b38] flex items-center justify-center text-[#c084fc]">
                      <MessageSquare
                        className="w-3.5 h-3.5"
                        strokeWidth={1.9}
                      />
                    </span>
                    <span className="text-[12px] font-medium text-[#d4d6e8]">
                      Messages
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#2a1a3a] text-[#e879f9]">
                    -20%
                  </span>
                </div>

                <div className="h-[56px] rounded-[12px] bg-[#18192c] border border-white/[0.03] px-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-[#16283b] flex items-center justify-center text-[#38bdf8]">
                      <Mail className="w-3.5 h-3.5" strokeWidth={1.9} />
                    </span>
                    <span className="text-[12px] font-medium text-[#d4d6e8]">
                      Emails
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#132d3b] text-[#22d3ee]">
                    +33%
                  </span>
                </div>
              </div>
            </div>

            {/* MIDDLE CARD: TICKETS CREATED VS TICKETS SOLVED (SPLINE LINE CHART) */}
            <section className="rounded-[14px] bg-[#18192c] border border-white/[0.03] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <h2 className="text-[12px] font-semibold text-white">
                  Tickets Created vs Tickets Solved
                </h2>

                <div className="flex items-center gap-5 text-[10px] text-[#9b9db5]">
                  <div className="flex items-center gap-2">
                    <span>Tickets Solved</span>
                    <span className="w-4 h-[2px] rounded-full bg-[#22d3ee] inline-block" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span>Tickets Created</span>
                    <span className="w-4 border-t-[2px] border-dotted border-[#c084fc] inline-block" />
                  </div>
                </div>
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox="0 0 760 218"
                  className="w-full h-[205px] min-w-[520px] overflow-visible"
                  role="img"
                  aria-label="Tickets Created vs Tickets Solved spline chart"
                >
                  <defs>
                    <linearGradient
                      id="solvedLineGrad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="55%" stopColor="#67e8f9" />
                      <stop offset="100%" stopColor="#22d3ee" />
                    </linearGradient>
                    <filter
                      id="peakGlow"
                      x="-60%"
                      y="-60%"
                      width="220%"
                      height="220%"
                    >
                      <feGaussianBlur stdDeviation="5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Horizontal grid lines & Y-axis labels */}
                  {Y_TICKS.map((tick) => {
                    const y = toChartY(tick);
                    return (
                      <g key={tick}>
                        <text
                          x="26"
                          y={y + 3}
                          textAnchor="end"
                          className="fill-[#64667e] text-[9px] font-medium"
                        >
                          {tick}
                        </text>
                        <line
                          x1="38"
                          y1={y}
                          x2="746"
                          y2={y}
                          stroke="#25273e"
                          strokeWidth="1"
                        />
                      </g>
                    );
                  })}

                  {/* X-axis month labels */}
                  {MONTHS.map((month, idx) => (
                    <text
                      key={month}
                      x={toChartX(idx)}
                      y="208"
                      textAnchor="middle"
                      className={`text-[9.5px] transition-colors ${
                        idx === hoveredMonthIdx
                          ? "fill-white font-semibold"
                          : "fill-[#64667e] font-normal"
                      }`}
                    >
                      {month}
                    </text>
                  ))}

                  {/* Dotted Purple Line (Tickets Created) */}
                  <path
                    d={createdPath}
                    fill="none"
                    stroke="#c084fc"
                    strokeWidth="1.75"
                    strokeDasharray="2 4"
                    strokeLinecap="round"
                  />

                  {/* Solid Cyan Line (Tickets Solved) */}
                  <path
                    d={solvedPath}
                    fill="none"
                    stroke="url(#solvedLineGrad)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />

                  {/* Interactive hover columns */}
                  {MONTHS.map((month, idx) => {
                    const cx = toChartX(idx);
                    return (
                      <rect
                        key={month}
                        x={cx - 35}
                        y="10"
                        width="70"
                        height="185"
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredMonthIdx(idx)}
                      />
                    );
                  })}

                  {/* Highlighted Peak Point & Floating Badge ("Max = 68") */}
                  {peakPt && (
                    <g>
                      <circle
                        cx={peakPt.x}
                        cy={peakPt.y}
                        r="8"
                        fill="#22d3ee"
                        fillOpacity="0.32"
                        filter="url(#peakGlow)"
                      />
                      <circle
                        cx={peakPt.x}
                        cy={peakPt.y}
                        r="4.2"
                        fill="#ffffff"
                        stroke="#22d3ee"
                        strokeWidth="2.2"
                      />

                      {/* Floating Pill Callout */}
                      <g
                        transform={`translate(${Math.min(
                          Math.max(peakPt.x - 31, 45),
                          675,
                        )}, ${Math.max(peakPt.y - 34, 4)})`}
                      >
                        <rect
                          x="0"
                          y="0"
                          width="62"
                          height="21"
                          rx="10.5"
                          fill="#f472b6"
                        />
                        <polygon points="27,21 35,21 31,26" fill="#f472b6" />
                        <text
                          x="31"
                          y="13.5"
                          textAnchor="middle"
                          className="fill-white text-[9.5px] font-semibold"
                        >
                          Max = {peakPt.val}
                        </text>
                      </g>
                    </g>
                  )}
                </svg>
              </div>
            </section>

            {/* BOTTOM ROW: TICKETS BY TYPE (DONUT) + NEW TICKETS VS RETURNED TICKETS (RING) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* DONUT CARD: TICKETS BY TYPE */}
              <section className="rounded-[14px] bg-[#18192c] border border-white/[0.03] p-5 flex flex-col justify-between">
                <h2 className="text-[12px] font-semibold text-white mb-2">
                  Tickets By Type
                </h2>

                <div className="flex items-center justify-between gap-2">
                  {/* Donut SVG */}
                  <div className="relative w-[170px] h-[170px] shrink-0">
                    <svg viewBox="0 0 170 170" className="w-full h-full">
                      <g transform="translate(85, 85) rotate(-145)">
                        {TICKET_TYPES.map((slice) => {
                          const dashLen =
                            (slice.percent / 100) * donutCircumference;
                          const strokeDasharray = `${dashLen} ${donutCircumference}`;
                          const strokeDashoffset = -cumulativeOffset;
                          cumulativeOffset += dashLen;
                          return (
                            <circle
                              key={slice.label}
                              r={donutRadius}
                              cx="0"
                              cy="0"
                              fill="transparent"
                              stroke={slice.color}
                              strokeWidth="26"
                              strokeDasharray={strokeDasharray}
                              strokeDashoffset={strokeDashoffset}
                            />
                          );
                        })}
                      </g>

                      {/* Inline percentage labels over donut segments */}
                      <text
                        x="42"
                        y="112"
                        textAnchor="middle"
                        className="fill-white text-[9.5px] font-semibold"
                      >
                        44%
                      </text>
                      <text
                        x="118"
                        y="56"
                        textAnchor="middle"
                        className="fill-white text-[9.5px] font-semibold"
                      >
                        25%
                      </text>
                      <text
                        x="86"
                        y="134"
                        textAnchor="middle"
                        className="fill-white text-[9.5px] font-semibold"
                      >
                        19%
                      </text>
                      <text
                        x="126"
                        y="108"
                        textAnchor="middle"
                        className="fill-white text-[9.5px] font-semibold"
                      >
                        12%
                      </text>
                    </svg>
                  </div>

                  {/* Right Legend */}
                  <ul className="space-y-2.5 pr-2">
                    {TICKET_TYPES.map((item) => (
                      <li
                        key={item.label}
                        className="flex items-center gap-2.5 text-[11px] text-[#c8cadf]"
                      >
                        <span
                          className="w-3 h-3 rounded-full border-[2.5px] inline-block shrink-0"
                          style={{ borderColor: item.color }}
                        />
                        <span>{item.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* RING CARD: NEW TICKETS VS RETURNED TICKETS */}
              <section className="rounded-[14px] bg-[#18192c] border border-white/[0.03] p-5 flex flex-col justify-between">
                <h2 className="text-[12px] font-semibold text-white mb-2">
                  New Tickets vs Returned Tickets
                </h2>

                <div className="flex items-center justify-between gap-2">
                  {/* Overlapping Rounded Ring SVG */}
                  <div className="relative w-[156px] h-[156px] shrink-0 flex items-center justify-center">
                    <svg viewBox="0 0 156 156" className="w-full h-full">
                      <defs>
                        <linearGradient
                          id="returnedRingGrad"
                          x1="0%"
                          y1="0%"
                          x2="100%"
                          y2="100%"
                        >
                          <stop offset="0%" stopColor="#ec4899" />
                          <stop offset="55%" stopColor="#d946ef" />
                          <stop offset="100%" stopColor="#9333ea" />
                        </linearGradient>
                      </defs>

                      {/* Background track */}
                      <circle
                        cx="78"
                        cy="78"
                        r={ringRadius}
                        fill="none"
                        stroke="#23243b"
                        strokeWidth="11"
                      />

                      {/* Returned Tickets arc (~62.8%) */}
                      <circle
                        cx="78"
                        cy="78"
                        r={ringRadius}
                        fill="none"
                        stroke="url(#returnedRingGrad)"
                        strokeWidth="11"
                        strokeLinecap="round"
                        strokeDasharray={`${ringCircumference * 0.628} ${ringCircumference}`}
                        transform="rotate(95 78 78)"
                      />

                      {/* New Tickets arc (~36.2%) */}
                      <circle
                        cx="78"
                        cy="78"
                        r={ringRadius}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="11"
                        strokeLinecap="round"
                        strokeDasharray={`${ringCircumference * 0.362} ${ringCircumference}`}
                        transform="rotate(-38 78 78)"
                      />
                    </svg>

                    {/* Center Label */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                      <span className="text-[9.5px] text-[#8d8fa8] leading-tight">
                        Returned Tickets
                      </span>
                      <span className="text-[16px] font-bold text-white mt-0.5">
                        1,200
                      </span>
                    </div>
                  </div>

                  {/* Right Breakdown Stats */}
                  <div className="space-y-4 pr-1">
                    <div>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-white">
                        <span className="w-2.5 h-2.5 rounded-full border-2 border-[#38bdf8] inline-block" />
                        <span>36.2%</span>
                      </div>
                      <p className="text-[10px] text-[#7b7d96] pl-4.5 mt-0.5">
                        New Tickets
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-white">
                        <span className="w-2.5 h-2.5 rounded-full border-2 border-[#e879f9] inline-block" />
                        <span>62.8%</span>
                      </div>
                      <p className="text-[10px] text-[#7b7d96] pl-4.5 mt-0.5">
                        Returned Tickets
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* RIGHT COLUMN (4 cols on xl): FIRST REPLY & FULL RESOLVE AREA + NUMBER OF TICKETS / WEEK DAY BAR */}
          <div className="xl:col-span-4 flex flex-col gap-5">
            {/* TOP RIGHT CARD: FIRST REPLY AND FULL RESOLVE TIME (AREA WAVE) */}
            <section className="rounded-[14px] bg-[#18192c] border border-white/[0.03] p-5 flex flex-col justify-between">
              <h2 className="text-[12px] font-semibold text-white mb-3">
                First Reply and Full Resolve Time
              </h2>

              <div className="relative w-full h-[182px] rounded-[10px] overflow-hidden">
                <svg
                  viewBox="0 0 340 182"
                  className="w-full h-full"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label="First Reply and Full Resolve Time area chart"
                >
                  <defs>
                    <linearGradient
                      id="purpleWaveGrad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        stopColor="#9333ea"
                        stopOpacity="0.88"
                      />
                      <stop
                        offset="60%"
                        stopColor="#6366f1"
                        stopOpacity="0.72"
                      />
                      <stop
                        offset="100%"
                        stopColor="#3b82f6"
                        stopOpacity="0.55"
                      />
                    </linearGradient>
                    <linearGradient
                      id="cyanWaveGrad"
                      x1="0%"
                      y1="0%"
                      x2="0%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        stopColor="#22d3ee"
                        stopOpacity="0.95"
                      />
                      <stop
                        offset="100%"
                        stopColor="#0284c7"
                        stopOpacity="0.45"
                      />
                    </linearGradient>
                  </defs>

                  {/* Back purple/indigo wave */}
                  <path
                    d="M 0 112 C 45 70, 95 145, 155 110 C 215 75, 270 135, 340 92 L 340 182 L 0 182 Z"
                    fill="url(#purpleWaveGrad)"
                  />

                  {/* Front cyan wave peak */}
                  <path
                    d="M 75 182 C 115 110, 150 48, 185 48 C 222 48, 255 125, 295 182 Z"
                    fill="url(#cyanWaveGrad)"
                  />

                  {/* Highlighted point & tooltip ("24 October / 2.5 hours") */}
                  <circle
                    cx="185"
                    cy="96"
                    r="4.5"
                    fill="#ffffff"
                    stroke="#38bdf8"
                    strokeWidth="2"
                  />
                </svg>

                {/* Floating Tooltip Card */}
                <div className="absolute top-5 left-1/2 -translate-x-1/2 bg-[#0d0e1a]/95 border border-white/10 rounded-[8px] px-3.5 py-1.5 text-center shadow-lg pointer-events-none">
                  <div className="text-[9px] text-[#9b9db5] leading-tight">
                    24 October
                  </div>
                  <div className="text-[11px] font-bold text-[#22d3ee] leading-tight mt-0.5">
                    2.5 hours
                  </div>
                </div>
              </div>

              {/* Footer link */}
              <div className="mt-4 pt-2 flex items-center justify-between text-[11px]">
                <button
                  type="button"
                  onClick={() => setActiveNav("graphs")}
                  className="text-[#c8cadf] hover:text-white transition-colors font-medium"
                >
                  View full statement
                </button>
                <button
                  type="button"
                  aria-label="More options"
                  className="text-[#7b7d96] hover:text-white transition-colors"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </section>

            {/* BOTTOM RIGHT CARD: NUMBER OF TICKETS / WEEK DAY (VERTICAL BAR CHART) */}
            <section className="rounded-[14px] bg-[#18192c] border border-white/[0.03] p-5 flex-1 flex flex-col justify-between">
              <h2 className="text-[12px] font-semibold text-white mb-4">
                Number of Tickets / Week Day
              </h2>

              <div className="flex-1 flex flex-col justify-end">
                <div className="relative h-[225px] flex items-end justify-between gap-2 sm:gap-3 pt-6 pb-1 px-2 border-b border-white/[0.06]">
                  {/* Subtle vertical & horizontal guide lines */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex flex-col justify-between py-4"
                  >
                    <span className="w-full border-t border-white/[0.035]" />
                    <span className="w-full border-t border-white/[0.035]" />
                    <span className="w-full border-t border-white/[0.035]" />
                    <span className="w-full border-t border-white/[0.035]" />
                  </div>

                  {WEEK_BARS.map((bar, idx) => {
                    const isHovered = hoveredBar === idx;
                    return (
                      <div
                        key={bar.day}
                        className="relative z-10 flex-1 h-full flex flex-col items-center justify-end group"
                        onMouseEnter={() => setHoveredBar(idx)}
                        onMouseLeave={() => setHoveredBar(null)}
                      >
                        {isHovered && (
                          <div className="mb-1.5 px-2 py-0.5 rounded bg-[#0c0d18] border border-white/10 text-[9.5px] font-semibold text-[#22d3ee] whitespace-nowrap shadow">
                            {bar.value}
                          </div>
                        )}
                        <div
                          style={{ height: `${bar.heightPct}%` }}
                          className={`w-3.5 sm:w-4 rounded-t-[3px] bg-gradient-to-t from-[#2563eb] via-[#22b8cf] to-[#2dd4bf] transition-all duration-200 ${
                            isHovered
                              ? "brightness-125 scale-x-105"
                              : "opacity-95"
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Week day labels */}
                <div className="flex items-center justify-between gap-2 sm:gap-3 pt-2.5 px-2">
                  {WEEK_BARS.map((bar, idx) => (
                    <div
                      key={bar.day}
                      className={`flex-1 text-center text-[10px] transition-colors ${
                        hoveredBar === idx
                          ? "text-white font-medium"
                          : "text-[#6e708a]"
                      }`}
                    >
                      {bar.day}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
