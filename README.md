# CRM Dashboard (React + Tailwind CSS)

A dark-mode CRM analytics dashboard interface built with **React**, **Vite**, and **Tailwind CSS**, featuring custom interactive SVG visualizations, gradient KPI cards, channel trend pills, and a collapsible navigation sidebar.

## Features

- **Sidebar Navigation:** Includes `PROFILE`, `REPPORT` (`Graphs`, `Texts`), `CHANNELS` (`Email`, `Phone Call`, `Online Chat`), and `TICKETS STATUS` (`Created`, `Oppen`, `Responded`, `Solved` with a `new` badge, `Othr`, `Deleted`), plus a CSV export action under **Full Tickets Report**.
- **KPI & Channel Cards:** Highlights `Avg First Reply Time` (`30 h 15 min`), `Avg Full Resolve Time` (`22 h 40 min`), and channel change indicators for `Messages` (`-20%`) and `Emails` (`+33%`).
- **Tickets Created vs Tickets Solved:** Smooth spline line chart with a solid cyan series, dotted purple series, hoverable month columns, and a highlighted peak callout (`Max = 68`).
- **Tickets By Type:** Multi-segment donut chart displaying `Sales` (`44%`), `Setup` (`25%`), `Bug` (`19%`), and `Features` (`12%`) with inline percentages and legend.
- **New Tickets vs Returned Tickets:** Overlapping rounded-cap ring chart (`1,200` returned tickets center readout) paired with `36.2%` new and `62.8%` returned ticket breakdowns.
- **First Reply and Full Resolve Time:** Layered gradient area chart with a floating timestamp tooltip (`24 October` / `2.5 hours`) and statement footer link.
- **Number of Tickets / Week Day:** Vertical gradient bar chart covering `Mon` through `Sat` with hover value tooltips.

## Tech Stack

- React 18
- Vite 5
- Tailwind CSS 3
- Lucide React

## Getting Started

1. Install dependencies:

```bash
npm install
```
