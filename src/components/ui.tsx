import Link from "next/link";
import { CONFIRM, DISCLAIMER } from "@/lib/constants";
import { classify, windowLabel } from "@/lib/window";
import { formatDay } from "@/lib/format";
import type { ScreeningCard } from "@/lib/screenings";

export function Flash({ error, notice }: { error?: string; notice?: string }) {
  if (error) return <p className="banner bad" role="alert">{error}</p>;
  if (notice) return <p className="banner good" role="status">{notice}</p>;
  return null;
}

export function PageHead({ kicker, title, lede }: { kicker?: string; title: string; lede?: string }) {
  return (
    <header className="page-head">
      {kicker ? <p className="kicker">{kicker}</p> : null}
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function ConfirmLine() {
  return <p className="confirm">{CONFIRM}</p>;
}

export function Disclaimer() {
  return <p className="note">{DISCLAIMER}</p>;
}

export function Prose({ text }: { text: string }) {
  return (
    <div>
      {text.split(/\n\n+/).map((paragraph) => (
        <p key={paragraph.slice(0, 48)}>{paragraph}</p>
      ))}
    </div>
  );
}

export function EmptyState({ title, body, href, label }: { title: string; body: string; href?: string; label?: string }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <p>{body}</p>
      {href && label ? <Link className="btn btn-primary" href={href}>{label}</Link> : null}
    </div>
  );
}

export function TodayStamp({ date }: { date: Date }) {
  return (
    <div className="stamp" aria-hidden>
      <span>{date.toLocaleDateString("en-US", { month: "short" })}</span>
      <strong>{date.getDate()}</strong>
      <em>{date.getFullYear()}</em>
    </div>
  );
}

export function WindowPill({ nextDue, status }: { nextDue: Date; status?: string }) {
  if (status === "done") return <span className="pill pill-done">done</span>;
  const view = classify(nextDue);
  const tone = view.kind === "due" ? "pill-due" : view.kind === "later" ? "pill-later" : "pill-off";
  return <span className={`pill ${tone}`}>{windowLabel(view.kind, view.days)}</span>;
}

export function WindowRibbon({ nextDue }: { nextDue: Date }) {
  const days = classify(nextDue).days;
  const min = -45;
  const max = 90;
  const span = max - min;
  const pos = (value: number) => `${((Math.max(min, Math.min(max, value)) - min) / span) * 100}%`;
  const start = ((-30 - min) / span) * 100;
  const end = ((30 - min) / span) * 100;
  return (
    <div>
      <div className="ribbon" aria-hidden>
        <div className="ribbon-window" style={{ left: `${start}%`, width: `${end - start}%` }} />
        <div className="ribbon-today" style={{ left: pos(0) }} />
        <div className="ribbon-mark" style={{ left: pos(days) }} />
      </div>
      <div className="ribbon-caption">
        <span>30 days ago</span>
        <span>Today</span>
        <span>30 days ahead</span>
      </div>
    </div>
  );
}

export function BarList({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div className="bars">
      {rows.map((row) => (
        <div className="bar-row" key={row.label}>
          <span>{row.label}</span>
          <div className="bar-track" aria-hidden>
            <div className="bar-fill" style={{ width: `${(row.value / max) * 100}%` }} />
          </div>
          <strong>{row.value}</strong>
        </div>
      ))}
    </div>
  );
}

export function WindowChart({ points }: { points: { id: string; name: string; days: number; href: string }[] }) {
  const width = 640;
  const height = 180;
  const xFor = (days: number) => ((Math.max(-30, Math.min(30, days)) + 30) / 60) * (width - 40) + 20;
  return (
    <svg className="window-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Scheduled screenings inside the 30-day window">
      <line className="axis" x1="20" y1="100" x2={width - 20} y2="100" />
      <line className="today" x1={xFor(0)} y1="36" x2={xFor(0)} y2="150" />
      <text x={xFor(0)} y="28" textAnchor="middle">Today</text>
      <text x="20" y="168">-30</text>
      <text x={width - 36} y="168">+30</text>
      {points.map((point, index) => (
        <a key={point.id} href={point.href}>
          <circle cx={xFor(point.days)} cy={100 - (index % 3) * 18} r="7" />
          <text x={xFor(point.days) + 10} y={96 - (index % 3) * 18}>{point.name}</text>
        </a>
      ))}
    </svg>
  );
}

export function ScreeningTable({ rows, hrefBase }: { rows: ScreeningCard[]; hrefBase: string }) {
  if (!rows.length) {
    return <EmptyState title="Nothing on this list" body="When a screening is entered, its name and next-due date show up here." />;
  }
  return (
    <div className="table-wrap card">
      <table>
        <thead>
          <tr>
            <th>Screening</th>
            <th>Next due</th>
            <th>Window</th>
            <th>Status</th>
            <th>Holder</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const view = classify(row.nextDue);
            return (
              <tr key={row.id} className={view.kind}>
                <td><Link href={`${hrefBase}/${row.id}`}>{row.name}</Link></td>
                <td>{formatDay(row.nextDue)}</td>
                <td><WindowPill nextDue={row.nextDue} status={row.status} /></td>
                <td>{row.status}</td>
                <td>{row.holder?.name || "Unassigned"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <ConfirmLine />
    </div>
  );
}
