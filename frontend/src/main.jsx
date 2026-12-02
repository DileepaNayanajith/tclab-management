import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import Barcode from "react-barcode";
import {
  Leaf,
  LayoutDashboard,
  Sprout,
  FlaskConical,
  PackageOpen,
  RefreshCw,
  Trash2,
  LogOut,
  Users,
  BadgeDollarSign,
  ShoppingCart,
  BarChart3,
  ScanLine,
  Pencil,
  Menu,
  X,
} from "lucide-react";
import labAisle1280 from "./assets/lab-aisle-1280.webp";
import labAisle1920 from "./assets/lab-aisle-1920.webp";
import labAisleFallback from "./assets/lab-aisle-1280.jpg";
import labAislePortrait720 from "./assets/lab-aisle-portrait-720.webp";
import labAislePortrait1080 from "./assets/lab-aisle-portrait-1080.webp";
import "./styles.css";
import "./staff.css";
import "./dashboard.css";
import TraceabilityPage from "./TraceabilityPage.jsx";
import "./traceability.css";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});
const nav = [
  ["Dashboard", LayoutDashboard],
  ["Analytics", BarChart3],
  ["Traceability", ScanLine],
  ["Plants", Sprout],
  ["Media Compositions", FlaskConical],
  ["Media Bottles", PackageOpen],
  ["Plant Initiation", PackageOpen],
  ["Subcultures", RefreshCw],
  ["Discards", Trash2],
  ["Plant Exit", BadgeDollarSign],
  ["Price List", BadgeDollarSign],
  ["Sales / POS", ShoppingCart],
  ["Staff", Users],
];
const accessOptions = [
  ["Dashboard", "ACCESS_DASHBOARD"],
  ["Analytics", "ACCESS_ANALYTICS"],
  ["Traceability", "ACCESS_TRACEABILITY"],
  ["Plants", "ACCESS_PLANTS"],
  ["Media Bottles", "ACCESS_MEDIA"],
  ["Plant Initiation", "ACCESS_MOTHER_BOTTLES"],
  ["Subcultures", "ACCESS_SUBCULTURES"],
  ["Discards", "ACCESS_DISCARDS"],
  ["Plant Exit", "ACCESS_PLANT_EXIT"],
  ["Price List", "ACCESS_PRICE_LIST"],
  ["Sales / POS", "ACCESS_SALES"],
];
const hormoneOptions = [
  "BAP",
  "2,4-D",
  "2iP",
  "IBA",
  "IAA",
  "Ascorbic Acid",
  "Gibberellic Acid",
  "Adenine Sulfate",
];

function currentIsoDate() {
  const date = new Date(),
    utc = new Date(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
    );
  utc.setUTCDate(utc.getUTCDate() + 4 - (utc.getUTCDay() || 7));
  const year = utc.getUTCFullYear(),
    yearStart = new Date(Date.UTC(year, 0, 1));
  return {
    date: date.toLocaleDateString("en-CA"),
    year,
    week: Math.ceil(((utc - yearStart) / 86400000 + 1) / 7),
  };
}

function scrollToTop() {
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
}

function LabPhoto() {
  const imageRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (imageRef.current?.complete) setLoaded(true);
  }, []);
  return (
    <picture className={`login-photo${loaded ? " is-loaded" : ""}`}>
      <source
        media="(max-aspect-ratio: 4/5)"
        type="image/webp"
        srcSet={`${labAislePortrait720} 720w, ${labAislePortrait1080} 1080w`}
        sizes="100vw"
      />
      <source
        type="image/webp"
        srcSet={`${labAisle1280} 1280w, ${labAisle1920} 1920w`}
        sizes="100vw"
      />
      <img
        ref={imageRef}
        src={labAisleFallback}
        alt=""
        decoding="async"
        fetchPriority="high"
        onLoad={() => setLoaded(true)}
      />
    </picture>
  );
}

function AuthLayout({ story = false, children }) {
  return (
    <main className={`login${story ? " has-story" : ""}`}>
      <LabPhoto />
      {children}
      {story && (
        <section className="login-story" aria-labelledby="login-story-title">
          <p className="eyebrow">TISSUE CULTURE LABORATORY</p>
          <h2 id="login-story-title">Every culture, tracked bottle by bottle.</h2>
          <p>
            Register subcultures, scan bottle barcodes and keep live inventory
            accurate across every shelf in the lab.
          </p>
          <ul className="login-flow" aria-label="Laboratory workflow">
            <li>Initiation</li>
            <li>Subculture</li>
            <li>Rooting</li>
            <li>Hardening</li>
            <li>Sales</li>
          </ul>
        </section>
      )}
    </main>
  );
}

function Login({ onLogin }) {
  const [username, setUsername] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [submitting, setSubmitting] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const token = btoa(`${username.trim()}:${password}`);
    api.defaults.headers.common.Authorization = `Basic ${token}`;
    try {
      const { data } = await api.get("/me");
      sessionStorage.setItem("labAuth", token);
      onLogin(data);
    } catch {
      delete api.defaults.headers.common.Authorization;
      setError("Username or password is incorrect.");
      setSubmitting(false);
    }
  }
  return (
    <AuthLayout story>
      <form className="login-card" onSubmit={submit} autoComplete="off">
        <header className="login-card-head">
          <div className="brand-mark">
            <Leaf aria-hidden="true" />
          </div>
          <p className="eyebrow">NATURAL FOLIAGE</p>
          <h1>Lab Management</h1>
          <p className="muted">Sign in to manage cultures and inventory.</p>
        </header>
        {error && <div className="error" role="alert">{error}</div>}
        <label>
          Username
          <input
            value={username}
            autoComplete="off"
            required
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            autoComplete="off"
            required
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button disabled={submitting}>{submitting ? "Signing in…" : "Sign in"}</button>
        <p className="login-help">Need access? Ask a lab administrator.</p>
      </form>
    </AuthLayout>
  );
}

function LaminaFlowSetup({ user, onSelect, onSignOut }) {
  const [value, setValue] = useState("LF-01");
  return (
    <AuthLayout>
      <form
        className="login-card"
        onSubmit={(e) => {
          e.preventDefault();
          onSelect(value);
        }}
      >
        <header className="login-card-head">
          <div className="brand-mark">
            <RefreshCw aria-hidden="true" />
          </div>
          <p className="eyebrow">SUBCULTURE SESSION</p>
          <h1>Hello, {user.fullName}</h1>
          <p className="muted">
            Select the lamina flow cabinet you are using for this login session.
          </p>
        </header>
        <label>
          Lamina flow
          <select value={value} onChange={(e) => setValue(e.target.value)}>
            <option>LF-01</option>
            <option>LF-02</option>
            <option>LF-03</option>
            <option>LF-04</option>
          </select>
        </label>
        <button>Start session</button>
        <button type="button" className="secondary" onClick={onSignOut}>
          <LogOut size={16} aria-hidden="true" />
          Not you? Sign out
        </button>
      </form>
    </AuthLayout>
  );
}

function OperationalTables({ details }) {
  const [expandedOldGroups, setExpandedOldGroups] = useState([]);
  function toggleOldGroup(groupKey) {
    setExpandedOldGroups((current) =>
      current.includes(groupKey)
        ? current.filter((key) => key !== groupKey)
        : [...current, groupKey],
    );
  }
  return (
    <section className="dashboard-tables">
      <article className="panel table-wrap dashboard-table">
        <div className="table-heading">
          <div>
            <p className="eyebrow">LIVE INVENTORY</p>
            <h2>Available plants</h2>
          </div>
          <span className="count-pill">
            {details.availablePlants.length} varieties
          </span>
        </div>
        <div className="dashboard-table-scroll"><table>
          <thead>
            <tr>
              <th>Plant code</th>
              <th>Plant name</th>
              <th>Initiation</th>
              <th>Multiply</th>
              <th>Rooting</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {details.availablePlants.map((row) => (
              <tr key={row.plantCode}>
                <td>
                  <b>{row.plantCode}</b>
                </td>
                <td>{row.plantName}</td>
                <td>{row.initiation}</td>
                <td>{row.multiply}</td>
                <td>{row.rooting}</td>
                <td>
                  <b>{row.total}</b>
                </td>
              </tr>
            ))}
            {!details.availablePlants.length && (
              <tr>
                <td colSpan="6" className="empty">
                  No active plants yet.
                </td>
              </tr>
            )}
          </tbody>
        </table></div>
      </article>
      <article className="panel table-wrap dashboard-table warning-table">
        <div className="table-heading">
          <div>
            <p className="eyebrow warning">ATTENTION REQUIRED</p>
            <h2>Initiation &amp; multiply bottles older than 6 weeks</h2>
          </div>
          <span className="count-pill warning">
            {details.oldCultures.length} groups
          </span>
        </div>
        <div className="dashboard-table-scroll"><table>
          <thead>
            <tr>
              <th>Stage</th>
              <th>Week</th>
              <th>Code</th>
              <th>Variety</th>
              <th>Bottles</th>
              <th>Total plants</th>
              <th>Age</th>
            </tr>
          </thead>
          <tbody>
            {details.oldCultures.map((row, index) => {
              const groupKey = `${row.stage}-${row.plantCode}-${row.subcultureWeek}-${row.ageWeeks}-${index}`;
              const expanded = expandedOldGroups.includes(groupKey);
              return <React.Fragment key={groupKey}><tr>
                <td>{row.stage}</td>
                <td>{row.subcultureWeek || "—"}</td>
                <td>
                  <b>{row.plantCode}</b>
                </td>
                <td>{row.variety}</td>
                <td><button type="button" className="bottle-count-button" onClick={() => toggleOldGroup(groupKey)} aria-expanded={expanded}>{row.bottles} {expanded ? "Hide" : "View"}</button></td>
                <td>{row.totalPlants}</td>
                <td>
                  <span className="age-alert">{row.ageWeeks} weeks</span>
                </td>
              </tr>{expanded && <tr className="barcode-detail-row"><td colSpan="7"><b>Bottles to subculture</b><div className="overdue-barcode-list">{(row.barcodes || []).map((barcode) => <code key={barcode}>{barcode}</code>)}</div></td></tr>}</React.Fragment>;
            })}
            {!details.oldCultures.length && (
              <tr>
                <td colSpan="7" className="empty healthy">
                  No overdue initiation or multiply bottles.
                </td>
              </tr>
            )}
          </tbody>
        </table></div>
      </article>
    </section>
  );
}

function AnalyticsChart({ data, type, metricLabel, chartRef }) {
  if (!data.length) return <div className="empty">No matching discard data yet.</div>;
  const width = Math.max(720, data.length * 92);
  const height = 360;
  const margin = { top: 28, right: 24, bottom: 82, left: 58 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const maximum = Math.max(1, ...data.map((item) => item.value));
  const y = (value) => margin.top + plotHeight - (value / maximum) * plotHeight;
  const x = (index) =>
    data.length === 1
      ? margin.left + plotWidth / 2
      : margin.left + (index / (data.length - 1)) * plotWidth;
  const linePoints = data.map((item, index) => `${x(index)},${y(item.value)}`).join(" ");
  const ticks = [...new Set([0, 1, 2, 3, 4].map((step) => Math.round((maximum * step) / 4)))];
  const slotWidth = plotWidth / data.length;
  const barWidth = Math.min(48, slotWidth * 0.62);
  return (
    <div className="analytics-chart-scroll">
      <svg ref={chartRef} className="analytics-chart" viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={`${type} chart of ${metricLabel}`} xmlns="http://www.w3.org/2000/svg">
        <rect width={width} height={height} fill="#ffffff" />
        <text x={margin.left} y="16" fill="#496158" fontSize="11" fontWeight="700">{metricLabel}</text>
        {ticks.map((tick) => {
          const tickY = y(tick);
          return <g key={tick}><line x1={margin.left} x2={width - margin.right} y1={tickY} y2={tickY} stroke="#e6eeea" /><text x={margin.left - 10} y={tickY + 4} textAnchor="end" fill="#708079" fontSize="10">{tick}</text></g>;
        })}
        {type === "line" ? <>
          <polygon points={`${margin.left},${margin.top + plotHeight} ${linePoints} ${x(data.length - 1)},${margin.top + plotHeight}`} fill="#64aa8a22" />
          {data.length > 1 && <polyline points={linePoints} fill="none" stroke="#277657" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
          {data.map((item, index) => <g key={item.label}><circle cx={x(index)} cy={y(item.value)} r="5" fill="#277657" stroke="#fff" strokeWidth="2" /><text x={x(index)} y={y(item.value) - 10} textAnchor="middle" fill="#214f3b" fontSize="10" fontWeight="700">{item.value}</text></g>)}
        </> : data.map((item, index) => {
          const barX = margin.left + slotWidth * index + (slotWidth - barWidth) / 2;
          const barY = y(item.value);
          return <g key={item.label}><rect x={barX} y={barY} width={barWidth} height={margin.top + plotHeight - barY} rx="5" fill="#3a8b69" /><text x={barX + barWidth / 2} y={barY - 8} textAnchor="middle" fill="#214f3b" fontSize="10" fontWeight="700">{item.value}</text></g>;
        })}
        {data.map((item, index) => {
          const labelX = type === "bar" ? margin.left + slotWidth * index + slotWidth / 2 : x(index);
          return <text key={item.label} x={labelX} y={height - margin.bottom + 22} transform={`rotate(-35 ${labelX} ${height - margin.bottom + 22})`} textAnchor="end" fill="#5c7067" fontSize="10">{item.label}</text>;
        })}
      </svg>
    </div>
  );
}

function ProductionOverview() {
  const [interval, setInterval] = useState("month");
  const [measure, setMeasure] = useState("plants");
  const [year, setYear] = useState("");
  const [plantId, setPlantId] = useState("");
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setReport(null);
    setError("");
    api.get("/analytics/output", { params: { interval } })
      .then(({ data }) => { if (!cancelled) setReport(data); })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.response?.data?.message || "Could not load production totals.");
      });
    return () => { cancelled = true; };
  }, [interval]);

  const varieties = [...new Map((report?.rows || []).map((row) => [row.plantId, {
    id: row.plantId, code: row.plantCode, name: row.plantName, variety: row.plantVariety,
  }])).values()].sort((a, b) => a.name.localeCompare(b.name));
  const varietyRows = (report?.rows || []).filter((row) => !plantId || String(row.plantId) === plantId);
  const years = [...new Set(varietyRows.map((row) => row.period.slice(0, 4)))];
  const rows = varietyRows.filter((row) => interval === "year" || !year || row.period.startsWith(year));
  const groupedPeriods = new Map();
  rows.forEach((row) => {
    const total = groupedPeriods.get(row.period) || { period: row.period, initiationBottles: 0,
      initiationPlants: 0, subcultureBottles: 0, subculturePlants: 0 };
    total.initiationBottles += row.initiationBottles;
    total.initiationPlants += row.initiationPlants;
    total.subcultureBottles += row.subcultureBottles;
    total.subculturePlants += row.subculturePlants;
    groupedPeriods.set(row.period, total);
  });
  const periodRows = [...groupedPeriods.values()];
  const totals = rows.reduce((sum, row) => ({
    initiationBottles: sum.initiationBottles + row.initiationBottles,
    initiationPlants: sum.initiationPlants + row.initiationPlants,
    subcultureBottles: sum.subcultureBottles + row.subcultureBottles,
    subculturePlants: sum.subculturePlants + row.subculturePlants,
  }), { initiationBottles: 0, initiationPlants: 0, subcultureBottles: 0, subculturePlants: 0 });
  const initiationKey = measure === "plants" ? "initiationPlants" : "initiationBottles";
  const subcultureKey = measure === "plants" ? "subculturePlants" : "subcultureBottles";
  const maxValue = Math.max(1, ...periodRows.flatMap((row) => [row[initiationKey], row[subcultureKey]]));

  function downloadOutputCsv() {
    const escape = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const values = [["Period", "Plant code", "Plant name", "Variety", "Initiation bottles", "Initiation plants", "Subculture bottles", "Subculture plants"],
      ...rows.map((row) => [row.period, row.plantCode, row.plantName, row.plantVariety || "", row.initiationBottles, row.initiationPlants,
        row.subcultureBottles, row.subculturePlants])];
    const url = URL.createObjectURL(new Blob([values.map((row) => row.map(escape).join(",")).join("\n")],
      { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `lab-production-${interval}${year && interval === "month" ? `-${year}` : ""}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <section className="panel production-report output-report">
    <div className="chart-title"><div><h2>Initiation & subculture production</h2><span>Monthly and yearly output, shown separately for each workflow.</span></div>
      <button type="button" className="secondary compact" onClick={downloadOutputCsv} disabled={!rows.length}>Download report (CSV)</button></div>
    <div className="report-controls">
      <label>Group by<select value={interval} onChange={(event) => { setInterval(event.target.value); setYear(""); }}><option value="month">Monthly</option><option value="year">Yearly</option></select></label>
      <label>Show<select value={measure} onChange={(event) => setMeasure(event.target.value)}><option value="plants">Plants</option><option value="bottles">Bottles</option></select></label>
      <label>Plant variety<select value={plantId} onChange={(event) => { setPlantId(event.target.value); setYear(""); }}><option value="">All varieties</option>{varieties.map((plant) => <option key={plant.id} value={plant.id}>{plant.code} — {plant.name}</option>)}</select></label>
      {interval === "month" && <label>Year<select value={year} onChange={(event) => setYear(event.target.value)}><option value="">All years</option>{years.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>}
    </div>
    {error && <div className="error">{error}</div>}
    {!report && !error && <p className="muted">Loading production totals…</p>}
    {report && <>
      <div className="output-totals">
        <div><span>Initiation</span><strong>{totals.initiationPlants.toLocaleString()} plants</strong><small>{totals.initiationBottles.toLocaleString()} bottles registered</small></div>
        <div><span>Subculture</span><strong>{totals.subculturePlants.toLocaleString()} plants</strong><small>{totals.subcultureBottles.toLocaleString()} bottles produced</small></div>
      </div>
      {periodRows.length ? <div className="output-chart-scroll" role="img" aria-label={`${interval === "month" ? "Monthly" : "Yearly"} initiation and subculture ${measure} chart`}>
        <div className="output-chart">
          {periodRows.toReversed().map((row) => <div className="output-chart-group" key={row.period}>
            <div className="output-bars">
              <div className="output-bar initiation" style={{ height: `${Math.max(row[initiationKey] ? 2 : 0, row[initiationKey] / maxValue * 100)}%` }} title={`${row.period}: ${row[initiationKey]} initiation ${measure}`} />
              <div className="output-bar subculture" style={{ height: `${Math.max(row[subcultureKey] ? 2 : 0, row[subcultureKey] / maxValue * 100)}%` }} title={`${row.period}: ${row[subcultureKey]} subculture ${measure}`} />
            </div>
            <span>{row.period}</span>
          </div>)}
        </div>
      </div> : <p className="muted">No production was registered for this period.</p>}
      <div className="output-legend"><span><i className="initiation" /> Initiation</span><span><i className="subculture" /> Subculture</span></div>
      <details className="report-details"><summary>View production by variety <span>{rows.length} rows</span></summary>
        <div className="table-wrap report-table"><table><thead><tr><th>Period</th><th>Plant variety</th><th>Initiation bottles</th><th>Initiation plants</th><th>Subculture bottles</th><th>Subculture plants</th></tr></thead><tbody>
          {rows.map((row) => <tr key={`${row.period}-${row.plantId}`}><td><b>{row.period}</b></td><td><b>{row.plantCode}</b><br />{row.plantName}{row.plantVariety && <small className="output-variety-name">{row.plantVariety}</small>}</td><td>{row.initiationBottles.toLocaleString()}</td><td>{row.initiationPlants.toLocaleString()}</td><td>{row.subcultureBottles.toLocaleString()}</td><td>{row.subculturePlants.toLocaleString()}</td></tr>)}
          {!rows.length && <tr><td colSpan="6" className="empty">No production was registered for this period.</td></tr>}
        </tbody></table></div>
      </details>
      <p className="report-definition">Grouped by bottle registration date. These are historical production totals, so bottles later discarded remain counted in the month or year they were made.</p>
    </>}
  </section>;
}

function AnalyticsPage() {
  const [records, setRecords] = useState([]),
    [production, setProduction] = useState(null),
    [interval, setInterval] = useState("day"),
    [technician, setTechnician] = useState(""),
    [reportMetric, setReportMetric] = useState("multiplyPlants"),
    [fromDate, setFromDate] = useState(""),
    [toDate, setToDate] = useState(""),
    [productionError, setProductionError] = useState(""),
    [xAxis, setXAxis] = useState("month"),
    [yAxis, setYAxis] = useState("plants"),
    [reasonFilter, setReasonFilter] = useState("All"),
    [chartType, setChartType] = useState("auto"),
    [error, setError] = useState("");
  const chartRef = useRef(null);

  useEffect(() => {
    api
      .get("/analytics/discards")
      .then((response) => setRecords(response.data))
      .catch((requestError) =>
        setError(requestError.response?.data?.message || "Could not load analytics data."),
      );
  }, []);

  useEffect(() => {
    if (fromDate && toDate && fromDate > toDate) {
      setProduction(null);
      setProductionError("From date must be on or before to date.");
      return;
    }
    let cancelled = false;
    setProduction(null);
    setProductionError("");
    api.get("/analytics/production", { params: {
      interval, technician, ...(fromDate && { from: fromDate }), ...(toDate && { to: toDate }),
    } }).then(({ data }) => {
      if (!cancelled) setProduction(data);
    }).catch((requestError) => {
      if (!cancelled) setProductionError(requestError.response?.data?.message || "Could not load subculture report.");
    });
    return () => { cancelled = true; };
  }, [interval, technician, fromDate, toDate]);

  const filtered = records.filter(
    (item) =>
      reasonFilter === "All" ||
      (item.reason || "").toLowerCase().includes(reasonFilter.toLowerCase()),
  );
  function dimensionValues(item) {
    const date = new Date(`${item.discardedDate}T00:00:00`);
    const dimensions = {
      laminaFlow: item.sourceLaminaFlow || "Unknown / legacy data",
      technician: item.sourceTechnician || "Unknown",
      discardedBy: item.technician || "Unknown",
      year: String(date.getFullYear()),
      month: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      plant: item.plantCode || "Unknown",
      cycle: `Cycle ${item.cycle}`,
      week: `${Number.isNaN(date.getFullYear()) ? "Unknown" : date.getFullYear()}-W${String(item.cultureWeek || 0).padStart(2, "0")}`,
    };
    if (xAxis === "reason") {
      return (item.reason || "Unknown").split(",").map((reason) => reason.trim()).filter(Boolean);
    }
    return [dimensions[xAxis]];
  }
  const grouped = new Map();
  filtered.forEach((item) => {
    dimensionValues(item).forEach((label) => {
      const amount = yAxis === "plants" ? Number(item.plantCount || 0) : 1;
      grouped.set(label, (grouped.get(label) || 0) + amount);
    });
  });
  const chartData = [...grouped.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) =>
      ["year", "month", "week", "cycle"].includes(xAxis)
        ? a.label.localeCompare(b.label, undefined, { numeric: true })
        : b.value - a.value,
    );
  const totalPlants = filtered.reduce(
    (total, item) => total + Number(item.plantCount || 0),
    0,
  );
  const temporalAxis = ["year", "month", "week"].includes(xAxis);
  const effectiveChartType = chartType === "auto" ? (temporalAxis ? "line" : "bar") : chartType;
  const metricLabel = yAxis === "plants" ? "Number of plants affected" : "Number of bottles discarded";
  const trend = temporalAxis && chartData.length > 1
    ? chartData.at(-1).value - chartData[0].value
    : null;
  const trendPercent = trend !== null && chartData[0].value > 0
    ? Math.abs((trend / chartData[0].value) * 100).toFixed(1)
    : null;
  function safeFilename(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  function downloadChart() {
    if (!chartRef.current) return;
    const copy = chartRef.current.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const source = new XMLSerializer().serializeToString(copy);
    const url = URL.createObjectURL(new Blob([source], { type: "image/svg+xml;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `discard-analysis-${safeFilename(xAxis)}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function downloadCsv() {
    const escape = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const rows = [["Category", metricLabel], ...chartData.map((item) => [item.label, item.value])];
    const content = rows.map((row) => row.map(escape).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `discard-analysis-${safeFilename(xAxis)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadProductionCsv() {
    if (!production) return;
    const escape = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const rows = [["Period", "Technician", "Initiation bottles", "Plants initiated", "Multiply bottles", "Multiply plants", "Rooting bottles", "Rooting plants", "Contaminated culture bottles", "Plants affected by contamination", "Overall plant contamination rate (%)"],
      ...production.rows.map((row) => [row.period, row.technicianName, row.initiationBottles, row.initiationPlants, row.bottles - row.rootedBottles, row.plants - row.rootedPlants,
        row.rootedBottles, row.rootedPlants, row.contaminatedBottles, row.contaminatedPlants, row.contaminationRate])];
    const url = URL.createObjectURL(new Blob([rows.map((row) => row.map(escape).join(",")).join("\n")],
      { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `production-report-${interval}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const reportMetrics = {
    initiationPlants: { label: "Plants initiated", key: "initiationPlants" },
    initiationBottles: { label: "Initiation bottles", key: "initiationBottles" },
    multiplyPlants: { label: "Multiply plants", key: "multiplyPlants" },
    multiplyBottles: { label: "Multiply bottles", key: "multiplyBottles" },
    rootedPlants: { label: "Rooting plants", key: "rootedPlants" },
    rootedBottles: { label: "Rooting bottles produced", key: "rootedBottles" },
    contaminatedBottles: { label: "Contaminated culture bottles", key: "contaminatedBottles" },
    contaminatedPlants: { label: "Plants affected by contamination", key: "contaminatedPlants" },
    contaminationRate: { label: "Overall plant contamination rate", key: "contaminationRate" },
  };
  const selectedReportMetric = reportMetrics[reportMetric];
  const reportContext = (total) => reportMetric === "contaminationRate"
    ? `${total.contaminatedPlants.toLocaleString()} affected of ${(total.initiationPlants + total.plants).toLocaleString()} initiation, multiply and rooting plants`
    : reportMetric === "contaminatedPlants"
      ? `Across ${total.contaminatedBottles.toLocaleString()} contaminated initiation and subculture bottles`
    : reportMetric === "contaminatedBottles"
      ? `${total.contaminatedPlants.toLocaleString()} plants affected in the selected dates`
    : reportMetric.startsWith("rooted")
      ? `${total.rootedBottles.toLocaleString()} rooting bottles made in the selected dates`
    : reportMetric.startsWith("initiation")
      ? `${total.initiationBottles.toLocaleString()} initiation bottles in the selected dates`
      : `${(total.bottles - total.rootedBottles).toLocaleString()} multiply bottles in the selected dates`;
  const reportValue = (total) => reportMetric === "multiplyPlants"
    ? total.plants - total.rootedPlants
    : reportMetric === "multiplyBottles"
      ? total.bottles - total.rootedBottles
      : total[selectedReportMetric.key];
  const formatReportMetric = (total) => reportMetric === "contaminationRate"
    ? `${total.initiationPlants + total.plants ? (100 * total.contaminatedPlants / (total.initiationPlants + total.plants)).toFixed(1) : "0.0"}%`
    : reportValue(total).toLocaleString();
  const staffTotals = new Map();
  (production?.rows || []).forEach((row) => {
    const total = staffTotals.get(row.technician) || {
      username: row.technician, name: row.technicianName, initiationBottles: 0,
      initiationPlants: 0, bottles: 0, plants: 0, rootedBottles: 0,
      rootedPlants: 0, contaminatedBottles: 0, contaminatedPlants: 0,
    };
    total.initiationBottles += row.initiationBottles;
    total.initiationPlants += row.initiationPlants;
    total.bottles += row.bottles;
    total.plants += row.plants;
    total.rootedBottles += row.rootedBottles;
    total.rootedPlants += row.rootedPlants;
    total.contaminatedBottles += row.contaminatedBottles;
    total.contaminatedPlants += row.contaminatedPlants;
    staffTotals.set(row.technician, total);
  });
  const staffBreakdown = [...staffTotals.values()].sort((a, b) => a.name.localeCompare(b.name));
  const periodTotals = new Map();
  (production?.rows || []).forEach((row) => {
    const total = periodTotals.get(row.period) || { period: row.period, initiationBottles: 0,
      initiationPlants: 0, bottles: 0, plants: 0, rootedBottles: 0,
      rootedPlants: 0, contaminatedBottles: 0, contaminatedPlants: 0 };
    total.initiationBottles += row.initiationBottles;
    total.initiationPlants += row.initiationPlants;
    total.bottles += row.bottles;
    total.plants += row.plants;
    total.rootedBottles += row.rootedBottles;
    total.rootedPlants += row.rootedPlants;
    total.contaminatedBottles += row.contaminatedBottles;
    total.contaminatedPlants += row.contaminatedPlants;
    periodTotals.set(row.period, total);
  });
  const recentPeriods = [...periodTotals.values()].sort((a, b) => b.period.localeCompare(a.period)).slice(0, 6);

  return (
    <>
      <header>
        <p className="eyebrow">LAB ANALYTICS</p>
        <h1>Laboratory analytics</h1>
        <p className="muted">Review work by technician and period, then explore discard trends below.</p>
      </header>
      <ProductionOverview />
      <section className="panel production-report">
        <div className="chart-title"><div><h2>Initiation, subculture, rooting & contamination report</h2><span>Choose a staff member, a metric, and a day, ISO week, or month.</span></div><button type="button" className="secondary compact" onClick={downloadProductionCsv} disabled={!production?.rows.length}>Download full report (CSV)</button></div>
        <div className="report-controls">
          <label>Technician<select value={technician} onChange={(event) => setTechnician(event.target.value)}><option value="">All staff</option>{(production?.technicians || []).map((person) => <option key={person.username} value={person.username}>{person.name} ({person.username})</option>)}</select></label>
          <label>Show metric<select value={reportMetric} onChange={(event) => setReportMetric(event.target.value)}>{Object.entries(reportMetrics).map(([key, metric]) => <option key={key} value={key}>{metric.label}</option>)}</select></label>
          <label>Group by<select value={interval} onChange={(event) => setInterval(event.target.value)}><option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option></select></label>
          <label>From<input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></label>
          <label>To<input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} /></label>
        </div>
        {productionError && <div className="error">{productionError}</div>}
        {!production && !productionError && <p className="muted">Loading report…</p>}
        {production && <>
          <div className="report-focus"><span>{selectedReportMetric.label} · {technician ? production.technicians.find((person) => person.username === technician)?.name || technician : "All staff"}</span><strong>{formatReportMetric(production.summary)}</strong><small>{reportContext(production.summary)}</small></div>
          <div className="staff-breakdown">
            <div className="staff-breakdown-heading"><h3>By staff member</h3>{technician && <button type="button" className="secondary compact" onClick={() => setTechnician("")}>Show all staff</button>}</div>
            {staffBreakdown.map((person) => <button type="button" className="staff-metric-row" key={person.username} onClick={() => setTechnician(person.username)} aria-label={`View ${person.name} report`}>
              <span><b>{person.name}</b><small>{person.username}</small></span><strong>{formatReportMetric(person)}</strong>
            </button>)}
            {!staffBreakdown.length && <p className="muted">No initiation or subculture work matches these filters.</p>}
          </div>
          <div className="staff-breakdown">
            <div className="staff-breakdown-heading"><h3>Recent {interval === "day" ? "days" : interval === "week" ? "weeks" : "months"}</h3><small>{selectedReportMetric.label}</small></div>
            {recentPeriods.map((period) => <div className="staff-metric-row report-period-row" key={period.period}><span><b>{period.period}</b></span><strong>{formatReportMetric(period)}</strong></div>)}
            {!recentPeriods.length && <p className="muted">No periods match these filters.</p>}
          </div>
          {reportMetric === "contaminationRate" && <p className="report-definition">Overall plant contamination rate = plants in initiation, multiply or rooting bottles later discarded for contamination ÷ plants initiated plus multiply and rooting plants in the selected period. Each bottle is counted once. Results use each bottle's production date and technician. Plant-death and other non-contamination discards are excluded.</p>}
          {reportMetric === "contaminatedPlants" && <p className="report-definition">Plants affected by contamination are counted from initiation and subculture bottle discard records, including rooting bottles. Results use each bottle's production date and technician. Plant-death and other non-contamination discards are excluded.</p>}
          {(reportMetric === "rootedPlants" || reportMetric === "rootedBottles") && <p className="report-definition">Rooting production is counted when a staff member registers a subculture bottle as Rooting. It is historical output, including bottles later used, discarded, or sold.</p>}
          <details className="report-details"><summary>View detailed period table <span>{production.rows.length} rows</span></summary>
            <div className="table-wrap report-table"><table><thead><tr><th>Period</th><th>Technician</th><th>Initiation bottles</th><th>Plants initiated</th><th>Multiply bottles</th><th>Multiply plants</th><th>Rooting bottles</th><th>Rooting plants</th><th>Contaminated culture bottles</th><th>Plants affected by contamination</th><th>Overall plant contamination rate</th></tr></thead><tbody>{production.rows.map((row) => <tr key={`${row.period}-${row.technician}`}><td>{row.period}</td><td>{row.technicianName}</td><td>{row.initiationBottles}</td><td><b>{row.initiationPlants}</b></td><td>{row.bottles - row.rootedBottles}</td><td><b>{row.plants - row.rootedPlants}</b></td><td>{row.rootedBottles}</td><td><b>{row.rootedPlants}</b></td><td>{row.contaminatedBottles}</td><td><b>{row.contaminatedPlants}</b></td><td><b>{row.contaminationRate.toFixed(1)}%</b></td></tr>)}{!production.rows.length && <tr><td colSpan="11" className="empty">No initiation or subculture bottles match these filters.</td></tr>}</tbody></table></div>
          </details>
        </>}
      </section>
      {error && <div className="error">{error}</div>}
      <section className="analytics-summary">
        <article className="stat"><span>Discarded bottles</span><strong>{filtered.length}</strong></article>
        <article className="stat discard"><span>Number of plants affected</span><strong>{totalPlants}</strong></article>
      </section>
      <section className="panel analytics-panel">
        <div className="chart-controls">
          <label>Reason filter<select value={reasonFilter} onChange={(event) => setReasonFilter(event.target.value)}><option>All</option><option>Bacterial</option><option>Fungal</option><option>Lid fungus</option><option>Mites</option><option>Plant dead</option><option>Other</option></select></label>
          <label>X-axis<select value={xAxis} onChange={(event) => setXAxis(event.target.value)}><option value="month">Year / month</option><option value="year">Year</option><option value="laminaFlow">Lamina flow</option><option value="technician">Subculture technician</option><option value="discardedBy">Discarded by</option><option value="plant">Plant variety</option><option value="reason">Discard reason</option><option value="cycle">Culture cycle</option><option value="week">Culture week</option></select></label>
          <label>Y-axis<select value={yAxis} onChange={(event) => setYAxis(event.target.value)}><option value="plants">Number of plants affected</option><option value="bottles">Number of bottles discarded</option></select></label>
          <label>Chart type<select value={chartType} onChange={(event) => setChartType(event.target.value)}><option value="auto">Automatic (recommended)</option><option value="line">Line chart</option><option value="bar">Bar chart</option></select></label>
        </div>
        <div className="chart-title"><div><h2>{reasonFilter} discards by {xAxis === "laminaFlow" ? "lamina flow" : xAxis}</h2><span>{metricLabel}</span></div><div className="chart-downloads"><button type="button" className="secondary compact" onClick={downloadCsv} disabled={!chartData.length}>Download data (CSV)</button><button type="button" onClick={downloadChart} disabled={!chartData.length}>Download chart (SVG)</button></div></div>
        <div className={`trend-summary ${trend > 0 ? "up" : trend < 0 ? "down" : "stable"}`}>
          {temporalAxis ? chartData.length > 1 ? <><b>{trend > 0 ? "Increasing" : trend < 0 ? "Decreasing" : "Stable"}</b><span>{trend === 0 ? `Latest period is the same as the first period (${chartData.at(-1).value}).` : `Latest period is ${Math.abs(trend)} ${metricLabel.toLowerCase()} ${trend > 0 ? "higher" : "lower"} than the first period${trendPercent ? ` (${trendPercent}%)` : ""}.`}</span></> : <span>Add data from at least two periods to calculate an increase/decrease trend.</span> : chartData.length ? <><b>Highest category</b><span>{chartData[0].label}: {chartData[0].value} {metricLabel.toLowerCase()}</span></> : <span>No matching data to analyse.</span>}
        </div>
        <AnalyticsChart data={chartData} type={effectiveChartType} metricLabel={metricLabel} chartRef={chartRef} />
      </section>
    </>
  );
}

function Dashboard({ user }) {
  const [details, setDetails] = useState({ availablePlants: [], oldCultures: [] }),
    [mediaStock, setMediaStock] = useState([]),
    [detailsError, setDetailsError] = useState(""),
    [mediaError, setMediaError] = useState(""),
    [detailsLoaded, setDetailsLoaded] = useState(false),
    [mediaLoaded, setMediaLoaded] = useState(false),
    [mediaExpanded, setMediaExpanded] = useState(false),
    [rootedExpanded, setRootedExpanded] = useState(false);
  useEffect(() => {
    api.get("/dashboard/details").then((response) => {
      setDetails(response.data);
      setDetailsLoaded(true);
    }).catch(() => setDetailsError("Could not load dashboard plant details. Refresh or sign in again after your access has been updated."));
    async function loadMediaStock() {
      try {
        const response = await api.get("/dashboard/media-stock");
        setMediaStock(response.data);
        setMediaLoaded(true);
      } catch {
        setMediaError("Could not load dashboard media stock. Refresh or sign in again after your access has been updated.");
      }
    }
    loadMediaStock();
  }, []);
  const tech = user.role === "TECHNICIAN";
  const availableMediaBottles = mediaStock.reduce(
    (total, item) => total + Number(item.availableBottles || 0),
    0,
  );
  const rootedStock = details.availablePlants.filter((item) => item.rooting > 0);
  const rootedTotal = rootedStock.reduce(
    (total, item) => total + Number(item.rooting || 0),
    0,
  );
  const sellableTotal = rootedStock.reduce(
    (total, item) => total + Math.floor(Number(item.rooting || 0) * 0.8),
    0,
  );
  const totalActivePlants = details.availablePlants.reduce(
    (total, item) => total + Number(item.total || 0),
    0,
  );
  const cards = [
    ["Available media bottles", mediaLoaded ? availableMediaBottles : null, "media"],
    ["Rooted plants", detailsLoaded ? rootedTotal : null, "rooted"],
    ["Total active plants / clumps", detailsLoaded ? totalActivePlants : null, "plants-total"],
  ];
  return (
    <>
      <header className="dashboard-header">
        <div><p className="eyebrow">{tech ? "MY WORKSPACE" : "OVERVIEW"}</p>
          <h1>{tech ? "Technician dashboard" : "Laboratory dashboard"}</h1>
          <p className="muted">{tech ? `${user.fullName} · ${user.employeeId} · ${user.labSection}` : "A quick view of today’s tissue-culture inventory."}</p>
        </div>
      </header>
      <section className="cards dashboard-cards">
        {cards.map(([l, v, c]) => (
          <article
            className={`stat ${c} ${c === "media" || c === "rooted" ? "expandable" : ""}`}
            key={l}
            onClick={
              c === "media" ? () => setMediaExpanded((open) => !open) : c === "rooted" ? () => setRootedExpanded((open) => !open) : undefined
            }
            onKeyDown={
              c === "media" || c === "rooted"
                ? (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      if (c === "media") setMediaExpanded((open) => !open);
                      if (c === "rooted") setRootedExpanded((open) => !open);
                    }
                  }
                : undefined
            }
            role={c === "media" || c === "rooted" ? "button" : undefined}
            tabIndex={c === "media" || c === "rooted" ? 0 : undefined}
            aria-expanded={c === "media" ? mediaExpanded : c === "rooted" ? rootedExpanded : undefined}
          >
            <span>{l}</span>
            <strong>{v ?? "—"}</strong>
            {c === "media" && (
              <small className="stock-toggle">
                {mediaExpanded ? "Hide composition details" : "View composition details"}
              </small>
            )}
            {c === "rooted" && detailsLoaded && (
              <small className="sellable-summary">
                Sellable 80%: <b>{sellableTotal}</b> · {rootedExpanded ? "Hide details" : "View details"}
              </small>
            )}
            {c === "media" && mediaExpanded && mediaStock.length > 0 && (
              <div className="media-stock-list">
                {mediaStock.map((item) => (
                  <div key={item.id}>
                    <b>{item.code}</b>
                    <span>{item.availableBottles} bottles</span>
                  </div>
                ))}
              </div>
            )}
            {c === "rooted" && rootedExpanded && rootedStock.length > 0 && (
              <div className="media-stock-list rooted-stock-list">{rootedStock.map((item) => <div key={item.plantCode}><span><b>{item.plantCode}</b> · {item.plantName}</span><span>{item.rooting} rooted · {Math.floor(item.rooting * 0.8)} sellable</span></div>)}</div>
            )}
          </article>
        ))}
      </section>
      {mediaError && <div className="error" role="alert">{mediaError}</div>}
      {detailsError && <div className="error" role="alert">{detailsError}</div>}
      {detailsLoaded && <OperationalTables details={details} />}
    </>
  );
}

function HormoneMultiSelect({ value, onChange }) {
  const segments = (value || "").split(";").map((item) => item.trim()).filter(Boolean);
  const parseSegment = (segment) => {
    const match = segment.match(/^(.*?)(?:\s+([0-9]*\.?[0-9]+)\s*mg\/L)?$/i);
    return { name: match?.[1]?.trim() || "", quantity: match?.[2] || "" };
  };
  const parsed = segments.map(parseSegment);
  const fixedEntry = (option) => parsed.find((item) => item.name.toLowerCase() === option.toLowerCase());
  const selected = hormoneOptions.filter((option) => fixedEntry(option));
  const quantity = (option) => fixedEntry(option)?.quantity || "";
  const savedOther = parsed.find((item) => !hormoneOptions.some((option) => option.toLowerCase() === item.name.toLowerCase()));
  const [otherEnabled, setOtherEnabled] = useState(Boolean(savedOther));
  const [otherName, setOtherName] = useState(savedOther?.name || "");
  const [otherQuantity, setOtherQuantity] = useState(savedOther?.quantity || "");
  useEffect(() => {
    setOtherEnabled(Boolean(savedOther));
    setOtherName(savedOther?.name || "");
    setOtherQuantity(savedOther?.quantity || "");
  }, [value]);
  function serialize(options, customName = otherName, customQuantity = otherQuantity) {
    const fixed = options.map((option) => quantity(option) ? `${option} ${quantity(option)} mg/L` : option);
    if (customName.trim()) fixed.push(customQuantity ? `${customName.trim()} ${customQuantity} mg/L` : customName.trim());
    return fixed.join("; ");
  }
  function toggle(option) {
    onChange(serialize(selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]));
  }
  function setQuantity(option, amount) {
    const fixed = selected.map((item) => item === option ? (amount ? `${item} ${amount} mg/L` : item) : quantity(item) ? `${item} ${quantity(item)} mg/L` : item);
    if (otherName.trim()) fixed.push(otherQuantity ? `${otherName.trim()} ${otherQuantity} mg/L` : otherName.trim());
    onChange(fixed.join("; "));
  }
  function toggleOther() {
    if (otherEnabled) {
      setOtherEnabled(false); setOtherName(""); setOtherQuantity("");
      onChange(serialize(selected, "", ""));
    } else setOtherEnabled(true);
  }
  function updateOther(name, amount) {
    setOtherName(name); setOtherQuantity(amount);
    onChange(serialize(selected, name, amount));
  }
  const summaries = selected.map((option) => quantity(option) ? `${option} ${quantity(option)} mg/L` : option);
  if (otherEnabled) summaries.push(otherName ? `${otherName}${otherQuantity ? ` ${otherQuantity} mg/L` : ""}` : "Other (enter name)");
  return (
    <details className="multi-select">
      <summary>
        {summaries.length
          ? summaries.join(", ")
          : "Select one or more hormones"}
      </summary>
      <div className="multi-select-menu">
        {hormoneOptions.map((option) => (
          <div
            className={`hormone-row ${selected.includes(option) ? "selected" : ""}`}
            key={option}
          >
            <label>
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={() => toggle(option)}
              />
              <span>{option}</span>
            </label>
            {selected.includes(option) && (
              <div className="quantity-field">
                <input
                  aria-label={`${option} quantity`}
                  type="number"
                  min="0"
                  step="0.001"
                  placeholder="0.000"
                  value={quantity(option)}
                  onChange={(e) => setQuantity(option, e.target.value)}
                  required
                />
                <span>mg/L</span>
              </div>
            )}
          </div>
        ))}
        <div className={`hormone-row other-hormone-row ${otherEnabled ? "selected" : ""}`}>
          <label><input type="checkbox" checked={otherEnabled} onChange={toggleOther} /><span>Other</span></label>
          {otherEnabled && <div className="other-hormone-fields"><input aria-label="Other hormone name" placeholder="Hormone name" value={otherName} onChange={(e) => updateOther(e.target.value, otherQuantity)} required /><div className="quantity-field"><input aria-label="Other hormone quantity" type="number" min="0" step="0.001" placeholder="0.000" value={otherQuantity} onChange={(e) => updateOther(otherName, e.target.value)} required /><span>mg/L</span></div></div>}
        </div>
      </div>
      {summaries.length > 0 && (
        <div className="selected-values">
          {selected.map((option) => (
            <span key={option}>
              {option}
              {quantity(option)
                ? ` · ${quantity(option)} mg/L`
                : " · quantity required"}
            </span>
          ))}
          {otherEnabled && <span>{otherName || "Other hormone name required"}{otherQuantity ? ` · ${otherQuantity} mg/L` : " · quantity required"}</span>}
        </div>
      )}
    </details>
  );
}

const configs = {
  Plants: {
    url: "/plants",
    title: "Plant catalogue",
    buttonLabel: "plant",
    fields: [
      ["code", "Plant code"],
      ["name", "Plant name"],
      ["variety", "Variety"],
      ["description", "Description"],
    ],
  },
  Media: {
    url: "/media",
    title: "Media compositions",
    buttonLabel: "media",
    fields: [
      ["code", "Media code"],
      ["basalMedia", "Basal media"],
      ["hormones", "Hormones"],
      ["ph", "pH", "number"],
      ["agar", "Agar (g/L)", "number"],
    ],
  },
  "Price List": {
    url: "/price-list",
    title: "Plant price list",
    buttonLabel: "price",
    fields: [
      ["plantCode", "Plant code"],
      ["varietyName", "Variety name"],
      ["price", "Unit price (LKR)", "number"],
    ],
  },
};
function CrudPage({ type, user }) {
  const c = configs[type],
    empty = Object.fromEntries(c.fields.map((f) => [f[0], ""]));
  const [rows, setRows] = useState([]),
    [form, setForm] = useState(empty),
    [editingId, setEditingId] = useState(null),
    [error, setError] = useState("");
  const load = () => api.get(c.url).then((r) => setRows(r.data));
  useEffect(() => {
    setForm(empty);
    setEditingId(null);
    load();
  }, [type]);
  async function save(e) {
    e.preventDefault();
    setError("");
    try {
      if (editingId) await api.put(`${c.url}/${editingId}`, form);
      else await api.post(c.url, form);
      setForm(empty);
      setEditingId(null);
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not save this record.");
    }
  }
  async function remove(id) {
    if (confirm("Delete this record?")) {
      await api.delete(`${c.url}/${id}`);
      if (editingId === id) {
        setEditingId(null);
        setForm(empty);
      }
      load();
    }
  }
  function edit(row) {
    setEditingId(row.id);
    setForm(Object.fromEntries(c.fields.map(([key]) => [key, row[key] ?? ""])));
    setError("");
    scrollToTop();
  }
  function cancelEdit() {
    setEditingId(null);
    setForm(empty);
    setError("");
  }
  return (
    <>
      <header>
        <p className="eyebrow">MASTER DATA</p>
        <h1>{c.title}</h1>
      </header>
      <section className="split">
        <form className="panel form" onSubmit={save}>
          <h2>{editingId ? `Edit ${c.buttonLabel}` : "Add new"}</h2>
          {error && <div className="error">{error}</div>}
          {c.fields.map(([key, label, t]) => (
            <label key={key}>
              {label}
              {type === "Media" && key === "hormones" ? (
                <HormoneMultiSelect
                  value={form.hormones}
                  onChange={(hormones) => setForm({ ...form, hormones })}
                />
              ) : (
                <input
                  type={t || "text"}
                  step="any"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  required={!(type === "Plants" && key === "description")}
                />
              )}
            </label>
          ))}
          <button>{editingId ? `Update ${c.buttonLabel}` : `Save ${c.buttonLabel}`}</button>
          {editingId && <button type="button" className="secondary" onClick={cancelEdit}>Cancel editing</button>}
        </form>
        <section className={`panel table-wrap ${type === "Plants" ? "plant-list-panel" : ""}`}>
          <table>
            <thead>
              <tr>
                {c.fields.slice(0, 3).map((f) => (
                  <th key={f[0]}>{f[1]}</th>
                ))}
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  {c.fields.slice(0, 3).map((f) => (
                    <td key={f[0]}>{r[f[0]] ?? "—"}</td>
                  ))}
                  <td>
                    {user.role === "ADMIN" && type === "Plants" && (
                      <div className="record-actions"><button type="button" className="icon edit" aria-label={`Edit ${r.code || r.name}`} onClick={() => edit(r)}><Pencil size={16} /></button><button type="button" className="icon danger" aria-label={`Delete ${r.code || r.name}`} onClick={() => remove(r.id)}><Trash2 size={16} /></button></div>
                    )}
                    {user.role === "ADMIN" && type !== "Plants" && <button type="button" className="icon danger" aria-label={`Delete ${r.code || r.name}`} onClick={() => remove(r.id)}><Trash2 size={16} /></button>}
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan="4" className="empty">
                    No records yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </section>
    </>
  );
}

function MediaCompositionPage() {
  const initial = {
    code: "",
    basalMedia: "",
    hormones: "",
    ph: "",
    agar: "",
  };
  const [rows, setRows] = useState([]),
    [form, setForm] = useState(initial),
    [editingId, setEditingId] = useState(null),
    [error, setError] = useState("");
  const load = () => api.get("/media").then((r) => setRows(r.data));
  useEffect(() => {
    load();
  }, []);
  async function save(e) {
    e.preventDefault();
    setError("");
    try {
      if (editingId) await api.put(`/media/${editingId}`, form);
      else await api.post("/media", form);
      setForm(initial);
      setEditingId(null);
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not save media.");
    }
  }
  function edit(item) {
    setEditingId(item.id);
    setForm({
      code: item.code || "",
      basalMedia: item.basalMedia || "",
      hormones: item.hormones || "",
      ph: item.ph ?? "",
      agar: item.agar ?? "",
    });
    setError("");
    scrollToTop();
  }
  function cancelEdit() {
    setEditingId(null);
    setForm(initial);
    setError("");
  }
  async function remove(item) {
    if (!confirm(`Delete media composition ${item.code}?`)) return;
    setError("");
    try {
      await api.delete(`/media/${item.id}`);
      if (editingId === item.id) cancelEdit();
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "This media composition cannot be deleted because it is already used by bottles or laboratory records.");
    }
  }
  return (
    <>
      <header>
        <p className="eyebrow">ADMIN · SECRET RECIPES</p>
        <h1>Media compositions</h1>
        <p className="muted">
          Maintain confidential laboratory recipes. This tab is available to
          administrators only.
        </p>
      </header>
      <section className="split">
        <form className="panel form media-composition-form" onSubmit={save}>
          <h2>{editingId ? "Edit media composition" : "Add media composition"}</h2>
          {error && <div className="error">{error}</div>}
          <label>
            Media code
            <input
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              required
            />
          </label>
          <label>
            Basal media
            <input
              value={form.basalMedia}
              onChange={(e) => setForm({ ...form, basalMedia: e.target.value })}
              required
            />
          </label>
          <label>
            Hormones
            <HormoneMultiSelect
              value={form.hormones}
              onChange={(hormones) => setForm({ ...form, hormones })}
            />
          </label>
          <label>
            pH
            <input
              type="number"
              step="0.01"
              value={form.ph}
              onChange={(e) => setForm({ ...form, ph: e.target.value })}
              required
            />
          </label>
          <label>
            Agar (g/L)
            <input
              type="number"
              step="0.01"
              value={form.agar}
              onChange={(e) => setForm({ ...form, agar: e.target.value })}
              required
            />
          </label>
          <button>{editingId ? "Update media" : "Save media"}</button>
          {editingId && <button type="button" className="secondary" onClick={cancelEdit}>Cancel editing</button>}
        </form>
        <section className="panel table-wrap media-composition-list">
          <table>
            <thead>
              <tr>
                <th>Code / recipe</th>
                <th>Hormones</th>
                <th>Available bottles</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td>
                    <b>{item.code}</b>
                    <small className="cell-sub">{item.basalMedia}</small>
                  </td>
                  <td>{item.hormones || "—"}</td>
                  <td>
                    <b>{item.availableBottles}</b>
                  </td>
                  <td><div className="record-actions"><button type="button" className="secondary compact" onClick={() => edit(item)}><Pencil size={14} /> Edit</button><button type="button" className="icon danger" aria-label={`Delete ${item.code}`} onClick={() => remove(item)}><Trash2 size={16} /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </section>
    </>
  );
}

function MediaBottlesPage({ user }) {
  const legacyHistoryKey = `media-preparations:${user.username}`;
  const [compositions, setCompositions] = useState([]),
    [rows, setRows] = useState([]),
    [mediaId, setMediaId] = useState(""),
    [bottleCount, setBottleCount] = useState(""),
    [ph, setPh] = useState(""),
    [agar, setAgar] = useState(""),
    [sterilizationMethod, setSterilizationMethod] = useState(""),
    [editingId, setEditingId] = useState(null),
    [error, setError] = useState("");
  async function load() {
    setError("");
    let loadedCompositions = [];

    // Load the two sections independently. This keeps the composition selector
    // usable when a previously started backend does not yet expose preparation
    // history, and the fallback supports that backend's media lookup route.
    try {
      let media;
      try {
        media = await api.get("/media/options");
      } catch (requestError) {
        if (requestError.response?.status !== 404 && requestError.response?.status !== 405) {
          throw requestError;
        }
        media = await api.get("/media");
      }
      loadedCompositions = media.data;
      setCompositions(loadedCompositions);
    } catch (requestError) {
      setCompositions([]);
      setError(
        requestError.response?.data?.message ||
          "Could not load saved media compositions.",
      );
    }

    try {
      const preparations = await api.get("/media-preparations");
      setRows(preparations.data);
    } catch (requestError) {
      if (requestError.response?.status !== 404 && requestError.response?.status !== 405) {
        setError((current) =>
          current ||
          requestError.response?.data?.message ||
          "Could not load media preparation history.",
        );
        setRows([]);
        return;
      }

      let savedRows = [];
      try {
        savedRows = JSON.parse(localStorage.getItem(legacyHistoryKey) || "[]");
      } catch {
        localStorage.removeItem(legacyHistoryKey);
      }
      const recordedMediaIds = new Set(
        savedRows.map((item) => String(item.media.id)),
      );
      const existingStockRows = loadedCompositions
        .filter(
          (item) =>
            item.availableBottles > 0 && !recordedMediaIds.has(String(item.id)),
        )
        .map((item) => ({
          id: `existing-stock-${item.id}`,
          preparedAt: null,
          media: item,
          bottleCount: item.availableBottles,
          technician: "Previous stock",
        }));
      setRows([...savedRows, ...existingStockRows]);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function save(e) {
    e.preventDefault();
    setError("");
    try {
      const amount = Number(bottleCount);
      try {
        const preparation = { bottleCount: amount, ph: Number(ph), agar: Number(agar), sterilizationMethod };
        if (editingId) await api.put(`/media-preparations/${editingId}`, preparation);
        else await api.post("/media-preparations", { mediaId, ...preparation });
      } catch (requestError) {
        if (requestError.response?.status !== 404 && requestError.response?.status !== 405) {
          throw requestError;
        }

        // Compatibility for an already-running backend from before preparation
        // history was introduced. It still updates the composition's stock.
        if (editingId) throw requestError;
        const composition = compositions.find(
          (item) => String(item.id) === String(mediaId),
        );
        if (!composition) throw requestError;
        const updatedComposition = {
          ...composition,
          availableBottles: composition.availableBottles + amount,
        };
        await api.patch(`/media/${mediaId}/stock`, {
          availableBottles: updatedComposition.availableBottles,
        });
        const savedRows = JSON.parse(
          localStorage.getItem(legacyHistoryKey) || "[]",
        );
        localStorage.setItem(
          legacyHistoryKey,
          JSON.stringify([
            {
              id: `legacy-${Date.now()}`,
              preparedAt: new Date().toISOString(),
              media: updatedComposition,
              bottleCount: amount,
              ph: Number(ph),
              agar: Number(agar),
              sterilizationMethod,
              technician: user.username,
            },
            ...savedRows,
          ]),
        );
      }
      setBottleCount("");
      setPh(""); setAgar(""); setSterilizationMethod("");
      setMediaId(""); setEditingId(null);
      await load();
    } catch (e) {
      setError(
        e.response?.data?.message || "Could not save media preparation.",
      );
    }
  }
  const selected = compositions.find(
    (item) => String(item.id) === String(mediaId),
  );
  function selectComposition(value) {
    setMediaId(value);
    const composition = compositions.find((item) => String(item.id) === String(value));
    setPh(composition?.ph ?? "");
    setAgar(composition?.agar ?? "");
  }
  function editPreparation(item) {
    setEditingId(item.id); setMediaId(String(item.media.id));
    setBottleCount(String(item.bottleCount));
    setPh(item.ph ?? item.media.ph ?? ""); setAgar(item.agar ?? item.media.agar ?? "");
    setSterilizationMethod(item.sterilizationMethod || ""); setError("");
    scrollToTop();
  }
  function cancelEdit() {
    setEditingId(null); setMediaId(""); setBottleCount(""); setPh(""); setAgar("");
    setSterilizationMethod(""); setError("");
  }
  return (
    <>
      <header>
        <p className="eyebrow">MEDIA PREPARATION</p>
        <h1>Register prepared media bottles</h1>
        <p className="muted">
          Select an approved composition and record the number of bottles
          prepared. Stock updates automatically.
        </p>
      </header>
      <section className="split workflow-layout">
        <form className="panel form media-preparation-form" onSubmit={save}>
          <h2>{editingId ? "Edit media preparation" : "New preparation"}</h2>
          {error && <div className="error">{error}</div>}
          <label>
            Media composition
            <select
              value={mediaId}
              onChange={(e) => selectComposition(e.target.value)}
              disabled={Boolean(editingId)}
              required
            >
              <option value="">Select composition…</option>
              {compositions.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.code} — {item.basalMedia}
                </option>
              ))}
            </select>
          </label>
          {selected && (
            <div className="stock-status">
              Currently available: <b>{selected.availableBottles}</b> bottles
            </div>
          )}
          <label>
            Batch pH
            <input type="number" min="0" step="0.01" value={ph} onChange={(e) => setPh(e.target.value)} required />
          </label>
          <label>
            Batch agar (g/L)
            <input type="number" min="0" step="0.01" value={agar} onChange={(e) => setAgar(e.target.value)} required />
          </label>
          <label>
            Sterilization method
            <select value={sterilizationMethod} onChange={(e) => setSterilizationMethod(e.target.value)} required>
              <option value="" disabled>Select sterilization method...</option>
              <option value="AUTOCLAVE">Autoclave</option>
              <option value="CSUP">CSUP</option>
            </select>
          </label>
          <label>
            Number of prepared bottles
            <input
              type="number"
              min="1"
              value={bottleCount}
              onChange={(e) => setBottleCount(e.target.value)}
              disabled={Boolean(editingId) && user.role !== "ADMIN"}
              required
            />
          </label>
          {editingId && user.role !== "ADMIN" && <small className="authority-note">Only an administrator can change the bottle quantity of a past preparation.</small>}
          <button>{editingId ? "Update preparation" : "Add bottles to inventory"}</button>
          {editingId && <button type="button" className="secondary" onClick={cancelEdit}>Cancel editing</button>}
        </form>
        <section className="panel table-wrap media-preparation-list">
          <table>
            <thead>
              <tr>
                <th>Date / time</th>
                <th>Media</th>
                <th>Bottles added</th>
                <th>pH / agar</th>
                <th>Sterilization</th>
                {user.role === "ADMIN" && <th>Prepared by</th>}
                <th>Current stock</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.preparedAt
                      ? new Date(item.preparedAt).toLocaleString()
                      : "Before history tracking"}
                  </td>
                  <td>
                    <b>{item.media.code}</b>
                    <small className="cell-sub">{item.media.basalMedia}</small>
                  </td>
                  <td>+{item.bottleCount}</td>
                  <td>{item.ph ?? item.media.ph ?? "—"} / {item.agar ?? item.media.agar ?? "—"} g/L</td>
                  <td>{item.sterilizationMethod === "AUTOCLAVE" ? "Autoclave" : item.sterilizationMethod === "CSUP" ? "CSUP" : "Not recorded"}</td>
                  {user.role === "ADMIN" && <td>{item.technician}</td>}
                  <td>{item.media.availableBottles}</td>
                  <td>{!String(item.id).startsWith("legacy-") && !String(item.id).startsWith("existing-stock-") ? <button type="button" className="secondary compact" onClick={() => editPreparation(item)}><Pencil size={14} /> Edit</button> : "—"}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={user.role === "ADMIN" ? 8 : 7} className="empty">
                    No media preparations yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </section>
    </>
  );
}

function BottleBarcodeLabel({ item }) {
  const scanCode = `92${String(item.id).padStart(8, "0")}`;
  return (
    <div className="print-label initiation-print-label" data-subculture-label-id={item.id}>
      <Barcode
        value={scanCode}
        format="CODE128C"
        width={1.5}
        height={18}
        margin={0}
        displayValue={false}
      />
      <strong className="barcode-label-name">{item.barcode}</strong>
      <span className="barcode-label-media">MEDIA: {item.media.code}</span>
    </div>
  );
}

function InitiationBarcodeLabel({ item }) {
  const scanCode = `91${String(item.id).padStart(8, "0")}`;
  return (
    <div className="print-label initiation-print-label" data-initiation-label-id={item.id}>
      <Barcode
        value={scanCode}
        format="CODE128C"
        width={1.5}
        height={18}
        margin={0}
        displayValue={false}
      />
      <strong className="barcode-label-name">{item.barcode}</strong>
      <span className="barcode-label-media">MEDIA: {item.media.code}</span>
    </div>
  );
}

function SubculturePage({ user, sessionLaminaFlow }) {
  const blankLine = {
    bottleCount: 1,
    plantsPerBottle: 1,
    cultureType: "MULTIPLY",
  };
  const clearedLine = {
    bottleCount: "",
    plantsPerBottle: "",
    cultureType: "",
  };
  const [rows, setRows] = useState([]),
    [options, setOptions] = useState({ media: [], bottles: [] }),
    [parentBarcode, setParentBarcode] = useState(""),
    [scan, setScan] = useState(null),
    [mediaId, setMediaId] = useState(""),
    [lines, setLines] = useState([{ ...blankLine }]),
    [laminaFlow, setLaminaFlow] = useState(sessionLaminaFlow || "LF-01"),
    [technicianUsername, setTechnicianUsername] = useState(user.username),
    [staff, setStaff] = useState([]),
    [selectedForPrint, setSelectedForPrint] = useState([]),
    [created, setCreated] = useState([]),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  const parentBarcodeInput = useRef(null);
  function resetSubcultureEntry(preserveCreated = false) {
    setScan(null);
    setParentBarcode("");
    setMediaId("");
    setLines([{ ...clearedLine }]);
    setSelectedForPrint([]);
    setError("");
    if (!preserveCreated) setCreated([]);
    window.setTimeout(() => parentBarcodeInput.current?.focus(), 0);
  }
  async function load() {
    const [records, lookups] = await Promise.all([
      api.get("/subcultures"),
      api.get("/workflow/options"),
    ]);
    setRows(records.data);
    setOptions(lookups.data);
  }
  useEffect(() => {
    load();
    if (user.role === "ADMIN") {
      api.get("/users").then((response) =>
        setStaff(response.data.filter((person) => person.active)),
      );
    }
  }, []);
  async function scanParent() {
    setError("");
    try {
      const { data } = await api.get(
        `/workflow/scan/${encodeURIComponent(parentBarcode)}`,
      );
      if (data.status !== "ACTIVE") {
        const statusMessages = {
          USED: "This bottle has already been subcultured. Scan an active bottle instead.",
          DISCARDED: "This bottle has already been discarded and cannot be subcultured.",
          EXITED: "The plants in this bottle have already left the laboratory.",
        };
        const message =
          statusMessages[data.status] || "This bottle is not available for subculture.";
        window.alert(message);
        resetSubcultureEntry();
        return;
      }
      setScan(data);
    } catch (e) {
      const message = e.response?.data?.message || "Barcode not found.";
      window.alert(message);
      resetSubcultureEntry();
    }
  }
  function updateLine(index, key, value) {
    setLines(
      lines.map((line, i) => (i === index ? { ...line, [key]: value } : line)),
    );
  }
  async function save(e) {
    e.preventDefault();
    if (saving) return;
    setError("");
    setSaving(true);
    try {
      const { data } = await api.post("/subcultures", {
        parentBarcode,
        mediaId,
        lines,
        laminaFlow,
        technicianUsername,
      });
      setCreated(data);
      resetSubcultureEntry(true);
      await load();
    } catch (e) {
      const message =
        e.response?.data?.message ||
        (e.response
          ? "Could not create subculture bottles. Please check the selected bottle and media stock."
          : "Could not reach the server. Check the internet connection and try again.");
      setError(message);
      window.alert(message);
      resetSubcultureEntry();
    } finally {
      setSaving(false);
    }
  }
  const selectedMedia = options.media.find(
    (item) => String(item.id) === String(mediaId),
  );
  const totalBottles = lines.reduce(
    (sum, line) => sum + Number(line.bottleCount || 0),
    0,
  );
  const admin = user.role === "ADMIN";
  const printRows = created.length
    ? created
    : rows.filter((item) => selectedForPrint.includes(item.id));
  function togglePrint(id) {
    setCreated([]);
    setSelectedForPrint((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }
  function printOne(id) {
    setCreated([]);
    setSelectedForPrint([id]);
    window.setTimeout(() => printSubcultureLabels([id]), 100);
  }
  function printSubcultureLabels(ids) {
    const labels = ids
      .map((id) => document.querySelector(`[data-subculture-label-id="${id}"]`)?.outerHTML)
      .filter(Boolean);
    if (!labels.length) return;
    const frame = document.createElement("iframe");
    frame.setAttribute("title", "Subculture barcode labels");
    frame.style.cssText = "position:fixed;width:0;height:0;border:0;right:0;bottom:0";
    document.body.appendChild(frame);
    const printDocument = frame.contentDocument;
    printDocument.open();
    printDocument.write(`<!doctype html><html><head><title></title><style>
      @page { size: 10mm 30mm; margin: 0; }
      html, body { width: 10mm; height: 30mm; margin: 0; padding: 0; background: #fff; }
      * { box-sizing: border-box; }
      .initiation-print-label { position: relative; width: 30mm; height: 10mm; padding: .35mm .6mm; overflow: hidden; text-align: center; transform: translateX(10mm) rotate(90deg); transform-origin: top left; break-inside: avoid; page-break-inside: avoid; page-break-after: always; }
      .initiation-print-label:last-child { page-break-after: auto; }
      .initiation-print-label svg { display: block; width: 28.8mm; max-width: 28.8mm; height: 6.2mm; margin: 0 auto; }
      .barcode-label-name, .barcode-label-media { position: absolute; left: .6mm; right: .6mm; display: block; overflow: hidden; white-space: nowrap; }
      .barcode-label-name { top: 6.55mm; font: 700 5pt/1 monospace; letter-spacing: -.15pt; }
      .barcode-label-media { top: 8.3mm; font: 700 4pt/1 monospace; letter-spacing: -.15pt; }
    </style></head><body>${labels.join("")}</body></html>`);
    printDocument.close();
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setTimeout(() => frame.remove(), 1500);
  }
  return (
    <>
      <header>
        <p className="eyebrow">SUBCULTURE TRANSACTION</p>
        <h1>Register subculture</h1>
        <p className="muted">
          Scan a parent bottle, split the work into bottle groups, then generate
          every child barcode.
        </p>
      </header>
      <section className="panel subculture-form">
        <div className="session-fields">
          {admin ? <><label>Technician<select value={technicianUsername} onChange={(e) => setTechnicianUsername(e.target.value)}>{staff.map((person) => <option value={person.username} key={person.id}>{person.fullName} ({person.username})</option>)}</select></label><label>Lamina flow<select value={laminaFlow} onChange={(e) => setLaminaFlow(e.target.value)}><option>LF-01</option><option>LF-02</option><option>LF-03</option><option>LF-04</option></select></label></> : <div className="stock-status">Session: <b>{user.fullName}</b> · Lamina flow: <b>{laminaFlow}</b></div>}
        </div>
        <div className="scan-row">
          <label>
            Scan/read parent barcode
            <input
              ref={parentBarcodeInput}
              list="active-barcodes"
              value={parentBarcode}
              onChange={(e) => {
                setParentBarcode(e.target.value);
                setScan(null);
                setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  scanParent();
                }
              }}
              autoFocus
            />
          </label>
          <datalist id="active-barcodes">
            {options.bottles.map((item) => (
              <option value={item.value} key={item.value}>
                {item.label}
              </option>
            ))}
          </datalist>
          <button type="button" onClick={scanParent}>
            Detect barcode
          </button>
        </div>
        {error && <div className="error">{error}</div>}
        {scan && (
          <div className="scan-result">
            <span>
              <small>PLANT</small>
              <b>
                {scan.plantCode} — {scan.plantName}
              </b>
            </span>
            <span>
              <small>CURRENT CYCLE</small>
              <b>{scan.cycle}</b>
            </span>
            <span>
              <small>NEXT CYCLE</small>
              <b>{scan.nextCycle}</b>
            </span>
            <span>
              <small>YEAR / WEEK</small>
              <b>
                {scan.currentYear} / {String(scan.currentWeek).padStart(2, "0")}
              </b>
            </span>
          </div>
        )}
        <form onSubmit={save}>
          <div className="subculture-meta">
            <label>
              Subculture media
              <select
                value={mediaId}
                onChange={(e) => setMediaId(e.target.value)}
                required
              >
                <option value="">Select media…</option>
                {options.media.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.label} — {item.availableBottles} bottles available
                  </option>
                ))}
              </select>
            </label>
            <div
              className={`stock-status ${selectedMedia && selectedMedia.availableBottles < totalBottles ? "low" : ""}`}
            >
              Available: <b>{selectedMedia?.availableBottles ?? "—"}</b> ·
              Required: <b>{totalBottles}</b>
            </div>
          </div>
          <div className="culture-lines">
            <div className="line-head">
              <h2>Bottle groups</h2>
              <button
                type="button"
                className="secondary compact"
                onClick={() => setLines([...lines, { ...blankLine }])}
              >
                + Add line
              </button>
            </div>
            {lines.map((line, index) => (
              <div className="culture-line" key={index}>
                <label>
                  Number of bottles
                  <input
                    type="number"
                    min="1"
                    value={line.bottleCount}
                    onChange={(e) =>
                      updateLine(index, "bottleCount", e.target.value)
                    }
                    required
                  />
                </label>
                <label>
                  Plants / clumps per bottle
                  <input
                    type="number"
                    min="1"
                    value={line.plantsPerBottle}
                    onChange={(e) =>
                      updateLine(index, "plantsPerBottle", e.target.value)
                    }
                    required
                  />
                </label>
                <label>
                  Culture type
                  <select
                    value={line.cultureType}
                    onChange={(e) =>
                      updateLine(index, "cultureType", e.target.value)
                    }
                    required
                  >
                    <option value="">Select culture type…</option>
                    <option value="MULTIPLY">Multiply</option>
                    <option value="ROOTING">Rooting</option>
                  </select>
                </label>
                {lines.length > 1 && (
                  <button
                    type="button"
                    className="icon danger"
                    onClick={() =>
                      setLines(lines.filter((_, i) => i !== index))
                    }
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button disabled={!scan || !mediaId || saving}>
            {saving
              ? "Creating bottles…"
              : `Create ${totalBottles} bottles & generate barcodes`}
          </button>
        </form>
        {created.length > 0 && (
          <div className="print-panel">
            <div>
              <b>{created.length} barcodes created</b>
              <p>Print now or reopen this recent batch later.</p>
            </div>
            <button onClick={() => printSubcultureLabels(created.map((item) => item.id))}>Print all barcodes</button>
            <div className="barcode-sheet">
              {printRows.map((item) => (
                <BottleBarcodeLabel item={item} key={item.id} />
              ))}
            </div>
          </div>
        )}
        {!created.length && selectedForPrint.length > 0 && (
          <div className="barcode-sheet">{printRows.map((item) => <BottleBarcodeLabel item={item} key={item.id} />)}</div>
        )}
      </section>
      <section className="panel table-wrap recent-subcultures">
        <div className="line-head">
          <div>
            <p className="eyebrow">RECENTLY ADDED</p>
            <h2>{admin ? "All subculture bottles" : "Your recent subculture bottles"}</h2>
          </div>
          <button
            type="button"
            disabled={!selectedForPrint.length}
            onClick={() => printSubcultureLabels(selectedForPrint)}
          >
            Print selected ({selectedForPrint.length})
          </button>
        </div>
        <table>
          <thead><tr><th>Print</th><th>Barcode</th><th>Plant</th><th>Cycle / week</th><th>Type</th>{admin && <><th>Technician</th><th>Lamina flow</th></>}<th>Status</th></tr></thead>
          <tbody>{rows.map((item) => <tr key={item.id}><td><div className="print-actions"><input type="checkbox" aria-label={`Select ${item.barcode} for printing`} checked={selectedForPrint.includes(item.id)} onChange={() => togglePrint(item.id)}/><button type="button" className="secondary compact" onClick={() => printOne(item.id)}>Print one</button></div></td><td><b>{item.barcode}</b></td><td>{item.parent.plant.name}</td><td>C{item.cycle} · W{item.subcultureWeek}</td><td>{item.rooting ? "Rooting" : "Multiply"}</td>{admin && <><td>{item.technician}</td><td>{item.laminaFlow || "—"}</td></>}<td><span className="badge">{item.status}</span></td></tr>)}</tbody>
        </table>
      </section>
    </>
  );
}

function DiscardPage({ user }) {
  const [rows, setRows] = useState([]),
    [options, setOptions] = useState({ bottles: [] }),
    [barcode, setBarcode] = useState(""),
    [selectedReasons, setSelectedReasons] = useState([]),
    [otherReason, setOtherReason] = useState(""),
    [scan, setScan] = useState(null),
    [error, setError] = useState("");
  const discardBarcodeInput = useRef(null);
  function resetDiscardEntry() {
    setBarcode("");
    setSelectedReasons([]);
    setOtherReason("");
    setScan(null);
    setError("");
    window.setTimeout(() => discardBarcodeInput.current?.focus(), 0);
  }
  async function load() {
    const [records, lookups] = await Promise.all([
      api.get("/discards"),
      api.get("/workflow/options"),
    ]);
    setRows(records.data);
    setOptions(lookups.data);
  }
  useEffect(() => {
    load();
  }, []);
  async function detect() {
    setError("");
    try {
      const { data } = await api.get(
        `/workflow/scan/${encodeURIComponent(barcode)}`,
      );
      if (data.status !== "ACTIVE") {
        const statusMessages = {
          USED: "This bottle has already been subcultured and cannot be discarded as an active bottle.",
          DISCARDED: "This bottle has already been discarded.",
          EXITED: "The plants in this bottle have already left the laboratory.",
        };
        window.alert(
          statusMessages[data.status] || "This bottle is not available for discard.",
        );
        resetDiscardEntry();
        return;
      }
      setScan(data);
    } catch (e) {
      window.alert(e.response?.data?.message || "Barcode not found.");
      resetDiscardEntry();
    }
  }
  async function save(e) {
    e.preventDefault();
    setError("");
    const reason = selectedReasons
      .map((item) => (item === "Other" ? otherReason.trim() : item))
      .filter(Boolean)
      .join(", ");
    if (!reason) {
      setError("Select at least one discard reason.");
      return;
    }
    try {
      await api.post("/discards", { barcode, reason });
      resetDiscardEntry();
      await load();
    } catch (e) {
      window.alert(e.response?.data?.message || "Could not record discard.");
      resetDiscardEntry();
    }
  }
  const admin = user.role === "ADMIN";
  function toggleReason(reason) {
    setSelectedReasons((current) =>
      current.includes(reason)
        ? current.filter((item) => item !== reason)
        : [...current, reason],
    );
  }
  return (
    <>
      <header>
        <p className="eyebrow">DISCARD TRANSACTION</p>
        <h1>Record discarded bottle</h1>
        <p className="muted">
          Scan the bottle, verify its source, then record why it was discarded.
          Its plants leave active inventory automatically.
        </p>
      </header>
      <section className="panel subculture-form">
        <div className="scan-row">
          <label>
            Scan/read bottle barcode
            <input
              ref={discardBarcodeInput}
              list="discard-barcodes"
              value={barcode}
              onChange={(e) => {
                setBarcode(e.target.value);
                setScan(null);
                setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  detect();
                }
              }}
              autoFocus
            />
          </label>
          <datalist id="discard-barcodes">
            {options.bottles.map((item) => (
              <option value={item.value} key={item.value}>
                {item.label}
              </option>
            ))}
          </datalist>
          <button type="button" onClick={detect}>
            Detect barcode
          </button>
        </div>
        {error && <div className="error">{error}</div>}
        {scan && (
          <div className="scan-result">
            <span>
              <small>PLANT</small>
              <b>
                {scan.plantCode} — {scan.plantName}
              </b>
            </span>
            <span>
              <small>SUBCULTURE TECHNICIAN</small>
              <b>{scan.technician}</b>
            </span>
            <span>
              <small>CYCLE</small>
              <b>{scan.cycle}</b>
            </span>
            <span>
              <small>PARENT WEEK</small>
              <b>{scan.parentWeek}</b>
            </span>
          </div>
        )}
        <form className="form discard-reason" onSubmit={save}>
          <fieldset className="access-picker">
            <legend>Discard reason</legend>
            <p>Select every reason that applies.</p>
            <div>
              {["Bacterial", "Fungal", "Lid fungus", "Mites", "Plant dead", "Other"].map(
                (reason) => (
                  <label className="access-option" key={reason}>
                    <input
                      type="checkbox"
                      checked={selectedReasons.includes(reason)}
                      onChange={() => toggleReason(reason)}
                    />
                    <span>{reason}</span>
                  </label>
                ),
              )}
            </div>
          </fieldset>
          {selectedReasons.includes("Other") && (
            <label>
              Other reason
              <textarea
                value={otherReason}
                onChange={(e) => setOtherReason(e.target.value)}
                placeholder="Enter the other discard reason"
                required
              />
            </label>
          )}
          <button disabled={!scan}>Confirm discard & reduce inventory</button>
        </form>
      </section>
      <section className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Barcode</th>
              <th>Plant</th>
              <th>Plants removed</th>
              <th>Cycle / week</th>
              <th>Reason</th>
              {admin && (
                <>
                  <th>Original technician</th>
                  <th>Discarded by</th>
                </>
              )}
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id}>
                <td>
                  <b>{item.barcode}</b>
                </td>
                <td>
                  {item.plantCode} — {item.plantName}
                </td>
                <td>{item.plantCount}</td>
                <td>
                  C{item.cycle} · W{item.cultureWeek}
                </td>
                <td>{item.reason}</td>
                {admin && (
                  <>
                    <td>{item.sourceTechnician || "—"}</td>
                    <td>{item.technician}</td>
                  </>
                )}
                <td>{item.discardedDate}</td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={admin ? 8 : 6} className="empty">
                  No discarded bottles yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}

function SalesPage() {
  const [inventory, setInventory] = useState([]),
    [invoices, setInvoices] = useState([]),
    [quantities, setQuantities] = useState({}),
    [selectedCodes, setSelectedCodes] = useState([]),
    [search, setSearch] = useState(""),
    [customerName, setCustomerName] = useState(""),
    [customerContact, setCustomerContact] = useState(""),
    [lastInvoice, setLastInvoice] = useState(null),
    [saleSaved, setSaleSaved] = useState(false),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");

  async function load() {
    try {
      const [stock, sales] = await Promise.all([
        api.get("/sales/inventory"),
        api.get("/sales"),
      ]);
      setInventory(stock.data);
      setInvoices(sales.data);
    } catch (requestError) {
      setError(
        requestError.response?.status === 404 || requestError.response?.status === 405
          ? "Restart the backend once to activate Sales / POS."
          : requestError.response?.data?.message || "Could not load sales data.",
      );
    }
  }
  useEffect(() => {
    load();
  }, []);

  const selectedPlants = inventory.filter((item) =>
    selectedCodes.includes(item.plantCode),
  );
  const items = selectedPlants
    .map((item) => ({
      ...item,
      quantity: Number(quantities[item.plantCode] || 0),
    }))
    .filter((item) => item.quantity > 0);
  const searchTerm = search.trim().toLowerCase();
  const searchResults = searchTerm
    ? inventory.filter(
        (item) =>
          item.plantCode.toLowerCase().includes(searchTerm) ||
          item.plantName.toLowerCase().includes(searchTerm),
      )
    : [];
  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  useEffect(() => {
    if (lastInvoice) document.getElementById("sale-invoice")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [lastInvoice]);

  async function completeSale(event) {
    event.preventDefault();
    if (saving) return;
    setError("");
    if (!customerName.trim()) {
      setError("Enter the customer name before completing the sale.");
      return;
    }
    if (!selectedPlants.length) {
      setError("Search for a plant and add it to this sale.");
      return;
    }
    const invalidItem = selectedPlants.find((item) => {
      const quantity = Number(quantities[item.plantCode]);
      return !Number.isInteger(quantity) || quantity < 1 || quantity > item.sellableQuantity;
    });
    if (invalidItem) {
      setError(`Enter a whole number from 1 to ${invalidItem.sellableQuantity} for ${invalidItem.plantCode}.`);
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.post("/sales", {
        customerName: customerName.trim(),
        customerContact: customerContact.trim(),
        items: items.map((item) => ({
          plantCode: item.plantCode,
          quantity: item.quantity,
        })),
      });
      setLastInvoice(data);
      setSaleSaved(true);
      setCustomerName("");
      setCustomerContact("");
      setQuantities({});
      setSelectedCodes([]);
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Sale was not saved. Please check the stock and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <header className="no-print">
        <p className="eyebrow">ROOTED PLANT SALES</p>
        <h1>Sales / POS</h1>
        <p className="muted">
          Sell up to 80% of available rooted plants and print the customer invoice.
        </p>
      </header>
      {error && <div className="error no-print" role="alert">{error}</div>}
      <form className="panel pos-panel no-print" onSubmit={completeSale}>
        <div className="pos-customer">
          <label>Customer name<input value={customerName} onChange={(event) => setCustomerName(event.target.value)} required /></label>
          <label>Contact / phone<input value={customerContact} onChange={(event) => setCustomerContact(event.target.value)} /></label>
        </div>
        <div className="plant-search">
          <label>
            Search rooted plants by code or name
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Example: PHYM or Philodendron" />
          </label>
          {searchTerm && (
            <div className="plant-search-results">
              {searchResults.map((item) => (
                <div key={item.plantCode}>
                  <span><b>{item.plantCode}</b><small>{item.plantName} · {item.sellableQuantity} sellable</small></span>
                  <button type="button" className="secondary compact" disabled={saving || selectedCodes.includes(item.plantCode) || item.sellableQuantity < 1} onClick={() => { setSelectedCodes([...selectedCodes, item.plantCode]); setQuantities({...quantities, [item.plantCode]: 1}); setSearch(""); }}>Add</button>
                </div>
              ))}
              {!searchResults.length && <p>No matching rooted plants.</p>}
            </div>
          )}
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Plant</th><th>Total rooted</th><th>Sellable 80%</th><th>Unit price</th><th>Sale quantity</th><th>Subtotal</th><th></th></tr></thead>
            <tbody>
              {selectedPlants.map((item) => {
                const quantity = Number(quantities[item.plantCode] || 0);
                return <tr key={item.plantCode}><td><b>{item.plantCode}</b><small className="cell-sub">{item.plantName}</small></td><td>{item.rootedQuantity}</td><td><span className="badge">{item.sellableQuantity}</span></td><td>LKR {item.unitPrice.toFixed(2)}</td><td><input className="pos-quantity" type="number" min="1" max={item.sellableQuantity} step="1" required disabled={saving} aria-label={`Sale quantity for ${item.plantCode}`} value={quantities[item.plantCode] || ""} onChange={(event) => setQuantities({...quantities, [item.plantCode]: event.target.value})} /></td><td>LKR {(quantity * item.unitPrice).toFixed(2)}</td><td><button type="button" className="icon danger" disabled={saving} aria-label={`Remove ${item.plantCode}`} onClick={() => { setSelectedCodes(selectedCodes.filter((code) => code !== item.plantCode)); const next = {...quantities}; delete next[item.plantCode]; setQuantities(next); }}><Trash2 size={16}/></button></td></tr>;
              })}
              {!selectedPlants.length && <tr><td colSpan="7" className="empty">Search above and add plants to this sale.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="pos-total"><span>Invoice total</span><strong>LKR {total.toFixed(2)}</strong><button disabled={saving || !selectedPlants.length}>{saving ? "Saving sale…" : "Complete sale"}</button></div>
      </form>
      {lastInvoice && (
        <section className="panel invoice" id="sale-invoice">
          <div className="invoice-head"><div><p className="eyebrow">NATURAL FOLIAGE TC LAB</p><h2>Sales Invoice</h2>{saleSaved && <p className="muted no-print">Sale saved successfully.</p>}</div><button className="no-print" onClick={() => window.print()}>Print invoice</button></div>
          <div className="invoice-meta"><span><small>INVOICE</small><b>{lastInvoice.invoiceNumber}</b></span><span><small>CUSTOMER</small><b>{lastInvoice.customerName}</b></span><span><small>DATE</small><b>{new Date(lastInvoice.soldAt).toLocaleString()}</b></span></div>
          <table><thead><tr><th>Plant</th><th>Quantity</th><th>Unit price</th><th>Total</th></tr></thead><tbody>{lastInvoice.items.map((item) => <tr key={item.id}><td>{item.plantCode} — {item.plantName}</td><td>{item.quantity}</td><td>LKR {item.unitPrice.toFixed(2)}</td><td>LKR {item.lineTotal.toFixed(2)}</td></tr>)}</tbody></table>
          <div className="invoice-grand-total">Total: LKR {lastInvoice.totalAmount.toFixed(2)}</div>
        </section>
      )}
      <section className="panel table-wrap no-print"><h2>Recent invoices</h2><table><thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Sold by</th><th>Total</th><th></th></tr></thead><tbody>{invoices.map((item) => <tr key={item.id}><td><b>{item.invoiceNumber}</b></td><td>{new Date(item.soldAt).toLocaleString()}</td><td>{item.customerName}</td><td>{item.soldBy}</td><td>LKR {item.totalAmount.toFixed(2)}</td><td><button type="button" className="secondary compact" onClick={() => { setSaleSaved(false); setLastInvoice(item); document.getElementById("sale-invoice")?.scrollIntoView({ behavior: "smooth" }); }}>View</button></td></tr>)}{!invoices.length && <tr><td colSpan="6" className="empty">No invoices yet.</td></tr>}</tbody></table></section>
    </>
  );
}

function HardeningExitReport({ refreshKey }) {
  const [interval, setInterval] = useState("month");
  const [plantCode, setPlantCode] = useState("");
  const [year, setYear] = useState("");
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setReport(null);
    setError("");
    api.get("/plant-exits/summary", { params: { interval } })
      .then(({ data }) => { if (!cancelled) setReport(data); })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.response?.data?.message || "Could not load hardening exit report.");
      });
    return () => { cancelled = true; };
  }, [interval, refreshKey]);

  const varieties = [...new Map((report?.rows || []).map((row) => [row.plantCode, row.plantName])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1]));
  const varietyRows = (report?.rows || []).filter((row) => !plantCode || row.plantCode === plantCode);
  const years = [...new Set(varietyRows.map((row) => row.period.slice(0, 4)))];
  const rows = varietyRows.filter((row) => interval === "year" || !year || row.period.startsWith(year));
  const totals = rows.reduce((sum, row) => ({ exits: sum.exits + row.exits, plants: sum.plants + row.plants }),
    { exits: 0, plants: 0 });
  const periods = new Map();
  rows.forEach((row) => {
    const total = periods.get(row.period) || { period: row.period, exits: 0, plants: 0 };
    total.exits += row.exits;
    total.plants += row.plants;
    periods.set(row.period, total);
  });

  return <section className="panel production-report hardening-report">
    <div className="chart-title"><div><h2>Hardening exit report</h2><span>Monthly and yearly totals for plants released from the lab.</span></div></div>
    <div className="report-controls">
      <label>Group by<select value={interval} onChange={(event) => { setInterval(event.target.value); setYear(""); }}><option value="month">Monthly</option><option value="year">Yearly</option></select></label>
      <label>Plant variety<select value={plantCode} onChange={(event) => { setPlantCode(event.target.value); setYear(""); }}><option value="">All varieties</option>{varieties.map(([code, name]) => <option value={code} key={code}>{code} — {name}</option>)}</select></label>
      {interval === "month" && <label>Year<select value={year} onChange={(event) => setYear(event.target.value)}><option value="">All years</option>{years.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>}
    </div>
    {error && <div className="error">{error}</div>}
    {!report && !error && <p className="muted">Loading hardening exits…</p>}
    {report && <>
      <div className="output-totals">
        <div><span>Plants sent to hardening</span><strong>{totals.plants.toLocaleString()}</strong></div>
        <div><span>Hardening exits</span><strong>{totals.exits.toLocaleString()}</strong></div>
      </div>
      <div className="staff-breakdown">
        <div className="staff-breakdown-heading"><h3>{interval === "month" ? "Recent months" : "Recent years"}</h3><small>Plants · exits</small></div>
        {[...periods.values()].slice(0, 6).map((period) => <div className="staff-metric-row report-period-row" key={period.period}><span><b>{period.period}</b><small>{period.exits.toLocaleString()} exits</small></span><strong>{period.plants.toLocaleString()} plants</strong></div>)}
        {!periods.size && <p className="muted">No hardening exits match these filters.</p>}
      </div>
      <details className="report-details"><summary>View exits by variety <span>{rows.length} rows</span></summary>
        <div className="table-wrap report-table"><table><thead><tr><th>Period</th><th>Plant variety</th><th>Exits</th><th>Plants sent</th></tr></thead><tbody>
          {rows.map((row) => <tr key={`${row.period}-${row.plantCode}`}><td><b>{row.period}</b></td><td><b>{row.plantCode}</b><br />{row.plantName}</td><td>{row.exits.toLocaleString()}</td><td><b>{row.plants.toLocaleString()}</b></td></tr>)}
          {!rows.length && <tr><td colSpan="4" className="empty">No hardening exits match these filters.</td></tr>}
        </tbody></table></div>
      </details>
    </>}
  </section>;
}

function PlantExitPage({ user }) {
  const [rows, setRows] = useState([]), [options, setOptions] = useState({ bottles: [] });
  const [barcode, setBarcode] = useState(""), [scan, setScan] = useState(null);
  const [quantity, setQuantity] = useState(""), [reference, setReference] = useState("");
  const [error, setError] = useState(""), [reportRefresh, setReportRefresh] = useState(0);
  async function load() {
    const [exits, lookups] = await Promise.all([api.get("/plant-exits"), api.get("/workflow/options")]);
    setRows(exits.data);
    setOptions(lookups.data);
  }
  useEffect(() => { load(); }, []);
  async function detect() {
    setError("");
    try {
      const { data } = await api.get(`/workflow/scan/${encodeURIComponent(barcode)}`);
      setScan(data);
      setQuantity(data.plantCount);
    } catch (requestError) {
      setScan(null);
      setError(requestError.response?.data?.message || "Barcode not found.");
    }
  }
  async function save(event) {
    event.preventDefault();
    setError("");
    try {
      await api.post("/plant-exits", { barcode, quantity: Number(quantity), destination: "HARDENING", reference });
      setBarcode(""); setScan(null); setQuantity(""); setReference("");
      setReportRefresh((value) => value + 1);
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not record hardening exit.");
    }
  }
  const admin = user.role === "ADMIN";
  const hardeningRows = rows.filter((item) => item.destination === "HARDENING");
  return <>
    <header><p className="eyebrow">HARDENING</p><h1>Plants sent for hardening</h1><p className="muted">Record healthy plants moved from the laboratory to hardening. Customer sales are handled only through Sales / POS.</p></header>
    <section className="split workflow-layout">
      <form className="panel form" onSubmit={save}>
        <h2>Release to hardening</h2>
        <label>Scan/read subculture barcode<input list="exit-barcodes" value={barcode} onChange={(event) => setBarcode(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); detect(); } }} required /></label>
        <datalist id="exit-barcodes">{options.bottles.filter((item) => item.label.includes("Subculture")).map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}</datalist>
        <button type="button" className="secondary" onClick={detect}>Detect barcode</button>
        {error && <div className="error">{error}</div>}
        {scan && <><div className="stock-status"><b>{scan.plantCode} — {scan.plantName}</b><br />Available in bottle: {scan.plantCount} · {scan.rooting ? "Rooting" : "Multiply"}</div><label>Quantity sent to hardening<input type="number" min="1" max={scan.plantCount} value={quantity} onChange={(event) => setQuantity(event.target.value)} required /></label><label>Hardening location / reference<input value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Optional reference" /></label><button>Confirm hardening exit</button></>}
      </form>
      <section className="panel table-wrap hardening-recent"><table><thead><tr><th>Date / time</th><th>Plant</th><th>Barcode</th><th>Quantity</th><th>Reference</th>{admin && <th>Released by</th>}</tr></thead><tbody>
        {hardeningRows.map((item) => <tr key={item.id}><td>{new Date(item.exitedAt).toLocaleString()}</td><td>{item.plantCode} — {item.plantName}</td><td><b>{item.barcode}</b></td><td>{item.quantity}</td><td>{item.reference || "—"}</td>{admin && <td>{item.technician}</td>}</tr>)}
        {!hardeningRows.length && <tr><td colSpan={admin ? 6 : 5} className="empty">No hardening exits yet.</td></tr>}
      </tbody></table></section>
    </section>
    <HardeningExitReport refreshKey={reportRefresh} />
  </>;
}

function WorkflowPage({ type, user }) {
  const initiationListRef = useRef(null);
  const plantCountRef = useRef(null);
  const initialPrintSelectionLoaded = useRef(false);
  const paths = {
    "Plant Initiation": "/mother-bottles",
    Subcultures: "/subcultures",
    Discards: "/discards",
  };
  const initial =
    type === "Plant Initiation"
      ? { plantId: "", mediaId: "", plantCount: "", bottleCount: 1, cycle: 0, laminaFlow: "" }
      : type === "Subcultures"
        ? {
            barcode: "",
            parentId: "",
            mediaId: "",
            plantCount: "",
            subcultureWeek: "",
            rooting: false,
            laminaFlow: "",
          }
        : { barcode: "", reason: "" };
  const [rows, setRows] = useState([]),
    [options, setOptions] = useState({
      plants: [],
      media: [],
      mothers: [],
      bottles: [],
    }),
    [form, setForm] = useState(initial),
    [nextBarcode, setNextBarcode] = useState("Select a plant to generate"),
    [selectedForPrint, setSelectedForPrint] = useState([]),
    [pendingPrintIds, setPendingPrintIds] = useState([]),
    [savingPrintStatus, setSavingPrintStatus] = useState(false),
    [printStatusError, setPrintStatusError] = useState(""),
    [error, setError] = useState("");
  async function load() {
    const [records, lookups] = await Promise.all([
      api.get(paths[type]),
      api.get("/workflow/options"),
    ]);
    if (type === "Plant Initiation") {
      const sorted = [...records.data].sort((a, b) => a.id - b.id);
      setRows(sorted);
      const existingIds = new Set(sorted.map((bottle) => bottle.id));
      setSelectedForPrint((current) => initialPrintSelectionLoaded.current
        ? current.filter((id) => existingIds.has(id))
        : sorted.filter((bottle) => !bottle.printed).map((bottle) => bottle.id));
      initialPrintSelectionLoaded.current = true;
    } else {
      setRows(records.data);
    }
    setOptions(lookups.data);
  }
  useEffect(() => {
    initialPrintSelectionLoaded.current = false;
    load();
  }, [type]);
  useEffect(() => {
    if (type === "Plant Initiation" && initiationListRef.current) {
      initiationListRef.current.scrollTop = initiationListRef.current.scrollHeight;
    }
  }, [type, rows]);
  useEffect(() => {
    if (type === "Plant Initiation" && form.plantId)
      api
        .get(`/mother-bottles/next-barcode?plantId=${form.plantId}`)
        .then((r) => setNextBarcode(r.data));
  }, [type, form.plantId, rows]);
  async function save(e) {
    e.preventDefault();
    if (type === "Plant Initiation" && pendingPrintIds.length > 0) {
      setError("Confirm the previous label print before registering another initiation.");
      return;
    }
    setError("");
    try {
      const { data } = type === "Plant Initiation"
        ? await api.post("/mother-bottles/batch", {
            ...form,
            plantCount: Number(form.plantCount),
            bottleCount: Number(form.bottleCount),
          })
        : await api.post(paths[type], form);
      if (type === "Plant Initiation") {
        setSelectedForPrint((current) => [...new Set([...current, ...data.map((bottle) => bottle.id)])]);
        setForm((current) => ({ ...current, plantCount: "" }));
        plantCountRef.current?.focus({ preventScroll: true });
      } else {
        setForm(initial);
      }
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not save this entry.");
      if (type === "Plant Initiation") {
        try {
          const { data } = await api.get("/workflow/options");
          setOptions(data);
        } catch {
          // Keep the save error visible if the stock refresh also fails.
        }
      }
    }
  }
  async function removeInitiation(item) {
    if (!confirm(`Delete plant initiation ${item.barcode}?`)) return;
    setError("");
    try {
      await api.delete(`/mother-bottles/${item.id}`);
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not delete this plant initiation.");
    }
  }
  function toggleInitiationPrint(id) {
    setSelectedForPrint((selected) =>
      selected.includes(id) ? selected.filter((itemId) => itemId !== id) : [...selected, id],
    );
  }
  function printInitiationLabels(ids) {
    if (pendingPrintIds.length) return;
    const printable = ids.map((id) => ({ id, html: document.querySelector(`[data-initiation-label-id="${id}"]`)?.outerHTML }))
      .filter((item) => item.html);
    const labels = printable.map((item) => item.html);
    if (!labels.length) return;
    const frame = document.createElement("iframe");
    frame.setAttribute("title", "Plant initiation barcode labels");
    frame.style.cssText = "position:fixed;width:0;height:0;border:0;right:0;bottom:0";
    document.body.appendChild(frame);
    const printDocument = frame.contentDocument;
    printDocument.open();
    printDocument.write(`<!doctype html><html><head><title></title><style>
      @page { size: 10mm 30mm; margin: 0; }
      html, body { width: 10mm; height: 30mm; margin: 0; padding: 0; background: #fff; }
      * { box-sizing: border-box; }
      .initiation-print-label { position: relative; width: 30mm; height: 10mm; padding: .35mm .6mm; overflow: hidden; text-align: center; transform: translateX(10mm) rotate(90deg); transform-origin: top left; break-inside: avoid; page-break-inside: avoid; page-break-after: always; }
      .initiation-print-label:last-child { page-break-after: auto; }
      .initiation-print-label svg { display: block; width: 28.8mm; max-width: 28.8mm; height: 6.2mm; margin: 0 auto; }
      .barcode-label-name, .barcode-label-media { position: absolute; left: .6mm; right: .6mm; display: block; overflow: hidden; white-space: nowrap; }
      .barcode-label-name { top: 6.55mm; font: 700 5pt/1 monospace; letter-spacing: -.15pt; }
      .barcode-label-media { top: 8.3mm; font: 700 4pt/1 monospace; letter-spacing: -.15pt; }
    </style></head><body>${labels.join("")}</body></html>`);
    printDocument.close();
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setPrintStatusError("");
    setSelectedForPrint([]);
    setPendingPrintIds(printable.map((item) => item.id));
    setTimeout(() => frame.remove(), 1500);
  }
  function printInitiation(id) {
    printInitiationLabels([id]);
  }
  async function confirmInitiationPrint() {
    setSavingPrintStatus(true);
    setPrintStatusError("");
    try {
      const { data } = await api.patch("/mother-bottles/print-status", { ids: pendingPrintIds, printed: true });
      const updated = new Map(data.map((item) => [item.id, item]));
      setRows((current) => current.map((item) => updated.get(item.id) || item));
      setPendingPrintIds([]);
    } catch (requestError) {
      setPrintStatusError(requestError.response?.data?.message || "Could not save printed status. Please retry.");
    } finally {
      setSavingPrintStatus(false);
    }
  }
  function cancelInitiationPrint() {
    setSelectedForPrint((current) => [...new Set([...current, ...pendingPrintIds])]);
    setPendingPrintIds([]);
    setPrintStatusError("");
  }
  const selectedInitiationMedia = options.media.find((item) => String(item.id) === String(form.mediaId));
  const requiredInitiationBottles = Number(form.bottleCount) || 0;
  const insufficientInitiationStock = selectedInitiationMedia &&
    requiredInitiationBottles > selectedInitiationMedia.availableBottles;
  const select = (key, label, items) => (
    <label>
      {label}
      <select
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        required
      >
        <option value="">Select…</option>
        {items.map((item) => (
          <option value={item.id ?? item.value} key={item.id ?? item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <>
      {type === "Plant Initiation" && pendingPrintIds.length > 0 && (
        <div className="initiation-print-overlay">
          <div className="initiation-print-dialog" role="dialog" aria-modal="true" aria-labelledby="initiation-print-title">
            <h2 id="initiation-print-title">Confirm barcode labels</h2>
            <p>Did all {pendingPrintIds.length} labels print successfully? Choose an option before registering another plant initiation.</p>
            {printStatusError && <div className="error" role="alert">{printStatusError}</div>}
            <div className="initiation-print-dialog-actions">
              <button type="button" autoFocus disabled={savingPrintStatus} onClick={confirmInitiationPrint}>Yes, mark as printed</button>
              <button type="button" className="secondary" disabled={savingPrintStatus} onClick={cancelInitiationPrint}>Not printed / retry later</button>
            </div>
          </div>
        </div>
      )}
      <header>
        <p className="eyebrow">LAB WORKFLOW</p>
        <h1>{type}</h1>
        <p className="muted">
          Register laboratory work and keep every entry linked to the signed-in
          technician.
        </p>
      </header>
      <section className="split workflow-layout">
        <form className={`panel form ${type === "Plant Initiation" ? "plant-initiation-form" : ""}`} onSubmit={save} inert={type === "Plant Initiation" && pendingPrintIds.length > 0}>
          <h2>
            {type === "Discards"
              ? "Record discard"
              : `Register ${type === "Plant Initiation" ? "plant initiation" : "subculture"}`}
          </h2>
          {error && <div className="error">{error}</div>}
          <label className={type !== "Subcultures" ? "hidden-field" : ""}>
            Barcode
            <input
              value={form.barcode || ""}
              onChange={(e) => setForm({ ...form, barcode: e.target.value })}
              required={type === "Subcultures"}
            />
          </label>
          {type === "Plant Initiation" && (
            <>
              {select("plantId", "Plant", options.plants)}
              <div className="barcode-preview">
                <small>AUTOMATIC BARCODE</small>
                <strong>{nextBarcode}</strong>
                <small>First bottle barcode · each additional bottle gets its own barcode</small>
              </div>
              {select("mediaId", "Media composition", options.media)}
              <div className={`stock-status${insufficientInitiationStock ? " low" : ""}`} role="status" aria-live="polite">
                {selectedInitiationMedia ? (
                  <>
                    Media bottles available now: <b>{selectedInitiationMedia.availableBottles}</b> ·
                    This entry: <b>{requiredInitiationBottles}</b> ·
                    After save: <b>{insufficientInitiationStock ? "—" : selectedInitiationMedia.availableBottles - requiredInitiationBottles}</b>
                    {insufficientInitiationStock && <div>Not enough media bottles for this initiation.</div>}
                  </>
                ) : "Select a media composition to see remaining bottle stock."}
              </div>
              <label>
                Number of plants per bottle
                <input
                  ref={plantCountRef}
                  type="number"
                  min="1"
                  value={form.plantCount}
                  onChange={(e) =>
                    setForm({ ...form, plantCount: e.target.value })
                  }
                  required
                />
              </label>
              <label>
                Number of bottles
                <input
                  type="number"
                  min="1"
                  max="100"
                  step="1"
                  value={form.bottleCount}
                  onChange={(e) => setForm({ ...form, bottleCount: e.target.value })}
                  required
                />
              </label>
              <label>
                Cycle
                <input
                  type="number"
                  min="0"
                  value={form.cycle}
                  onChange={(e) => setForm({ ...form, cycle: e.target.value })}
                  required
                />
              </label>
              <div className="barcode-preview">
                <small>AUTOMATIC CULTURE DATE · ISO YEAR / WEEK</small>
                <strong>
                  {currentIsoDate().date} · {currentIsoDate().year} / W
                  {String(currentIsoDate().week).padStart(2, "0")}
                </strong>
              </div>
              <label>
                Lamina flow
                <input
                  value={form.laminaFlow}
                  onChange={(e) =>
                    setForm({ ...form, laminaFlow: e.target.value })
                  }
                  placeholder="e.g. LF1"
                />
              </label>
            </>
          )}
          {type === "Subcultures" && (
            <>
              {select("parentId", "Active plant initiation", options.mothers)}
              {select("mediaId", "Media composition", options.media)}
              <label>
                Number of plants
                <input
                  type="number"
                  min="1"
                  value={form.plantCount}
                  onChange={(e) =>
                    setForm({ ...form, plantCount: e.target.value })
                  }
                  required
                />
              </label>
              <label>
                Subculture week
                <input
                  type="number"
                  min="1"
                  max="53"
                  value={form.subcultureWeek}
                  onChange={(e) =>
                    setForm({ ...form, subcultureWeek: e.target.value })
                  }
                  required
                />
              </label>
              <label>
                Lamina flow
                <input
                  value={form.laminaFlow}
                  onChange={(e) =>
                    setForm({ ...form, laminaFlow: e.target.value })
                  }
                  placeholder="e.g. LF1"
                />
              </label>
              <label className="checkbox-field">
                <input
                  type="checkbox"
                  checked={form.rooting}
                  onChange={(e) =>
                    setForm({ ...form, rooting: e.target.checked })
                  }
                />
                <span>Rooting culture</span>
              </label>
            </>
          )}
          {type === "Discards" && (
            <>
              {select("barcode", "Active bottle", options.bottles)}
              <label>
                Discard reason
                <textarea
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  placeholder="Bacterial, fungal, lid fungus, mites, plant dead, or other"
                  required
                />
              </label>
            </>
          )}
          <button disabled={type === "Plant Initiation" && insufficientInitiationStock}>
            {type === "Discards" ? "Save discard" : "Register entry"}
          </button>
        </form>
        <section ref={initiationListRef} className={`panel table-wrap ${type === "Plant Initiation" ? "plant-initiation-list" : ""}`}>
          {type === "Plant Initiation" && (
            <div className="line-head initiation-print-toolbar">
              <div>
                <b>30 mm × 10 mm barcode labels</b>
                <p>Unprinted labels are selected automatically. Untick any you don't need.</p>
              </div>
              <button type="button" disabled={!selectedForPrint.length || pendingPrintIds.length > 0} onClick={() => printInitiationLabels(selectedForPrint)}>
                Print selected ({selectedForPrint.length})
              </button>
            </div>
          )}
          <table>
            <thead>
              <tr>
                {type === "Plant Initiation" && <th>Print</th>}
                <th>Barcode</th>
                <th>Plant / reason</th>
                <th>Technician</th>
                <th>Status / date</th>
                {type === "Plant Initiation" && user.role === "ADMIN" && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  {type === "Plant Initiation" && (
                    <td>
                      <div className="print-actions">
                        <input
                          type="checkbox"
                          aria-label={`Select ${r.barcode} for printing`}
                          checked={selectedForPrint.includes(r.id)}
                          onChange={() => toggleInitiationPrint(r.id)}
                        />
                        <button type="button" className="secondary compact" disabled={pendingPrintIds.length > 0} onClick={() => printInitiation(r.id)}>{r.printed ? "Reprint" : "Print one"}</button>
                      </div>
                      <small>{r.printed ? "✓ Printed" : "Not printed"}</small>
                    </td>
                  )}
                  <td>
                    <b>{r.barcode}</b>
                  </td>
                  <td>
                    {r.plant?.name || r.parent?.plant?.name || r.reason || "—"}
                  </td>
                  <td>{r.technician}</td>
                  <td>
                    <span className="badge">
                      {type === "Plant Initiation"
                        ? ({ ACTIVE: "Active", USED: "Subcultured", DISCARDED: "Discarded" }[r.status] || r.status)
                        : r.status || r.discardedDate}
                    </span>
                  </td>
                  {type === "Plant Initiation" && user.role === "ADMIN" && (
                    <td><button type="button" className="icon danger" aria-label={`Delete ${r.barcode}`} onClick={() => removeInitiation(r)}><Trash2 size={16} /></button></td>
                  )}
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={type === "Plant Initiation" ? (user.role === "ADMIN" ? 6 : 5) : 4} className="empty">
                    No records yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {type === "Plant Initiation" && (
            <div className="initiation-label-library" aria-hidden="true">
              {rows.map((item) => <InitiationBarcodeLabel item={item} key={item.id} />)}
            </div>
          )}
        </section>
      </section>
    </>
  );
}

function StaffPage() {
  const initial = {
    employeeId: "",
    fullName: "",
    username: "",
    password: "",
    confirmPassword: "",
    role: "TECHNICIAN",
    labSection: "Subculture",
    active: true,
    permissions: ["ACCESS_DASHBOARD"],
  };
  const [staff, setStaff] = useState([]),
    [form, setForm] = useState(initial),
    [editingId, setEditingId] = useState(null),
    [error, setError] = useState("");
  const load = () => api.get("/users").then((r) => setStaff(r.data));
  useEffect(() => {
    load();
  }, []);
  async function save(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }
    if (!editingId && !form.password) {
      setError("Password is required.");
      return;
    }
    try {
      const { confirmPassword: _confirmPassword, ...payload } = form;
      if (editingId) await api.put(`/users/${editingId}`, payload);
      else await api.post("/users", payload);
      resetForm();
      await load();
    } catch (e) {
      setError(e.response?.data?.message || `Could not ${editingId ? "update" : "create"} staff account.`);
    }
  }
  function resetForm() {
    setForm({ ...initial, permissions: [...initial.permissions] });
    setEditingId(null);
    setError("");
  }
  function edit(person) {
    setEditingId(person.id);
    setForm({
      employeeId: person.employeeId || "",
      fullName: person.fullName || "",
      username: person.username || "",
      password: "",
      confirmPassword: "",
      role: person.role || "TECHNICIAN",
      labSection: person.labSection || "Subculture",
      active: person.active,
      permissions: [...(person.permissions || [])],
    });
    setError("");
  }
  async function remove(person) {
    if (!window.confirm(`Delete ${person.fullName}'s staff account?`)) return;
    try {
      await api.delete(`/users/${person.id}`);
      if (editingId === person.id) resetForm();
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not delete staff account.");
    }
  }
  async function toggle(person) {
    try {
      await api.patch(`/users/${person.id}/status`, { active: !person.active });
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not change account status.");
    }
  }
  async function updateAccess(person, permission) {
    const current = person.permissions || [];
    const permissions = current.includes(permission)
      ? current.filter((item) => item !== permission)
      : [...current, permission];
    try {
      await api.patch(`/users/${person.id}/permissions`, { permissions });
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not change user access.");
    }
  }
  function changeAccess(permission) {
    setForm({
      ...form,
      permissions: form.permissions.includes(permission)
        ? form.permissions.filter((item) => item !== permission)
        : [...form.permissions, permission],
    });
  }
  return (
    <>
      <header>
        <p className="eyebrow">ADMINISTRATION</p>
        <h1>Staff & access control</h1>
        <p className="muted">
          Create individual accounts and choose exactly which parts of the
          system they can use.
        </p>
      </header>
      <section className="split staff-layout">
        <form className="panel form staff-form-panel" onSubmit={save}>
          <h2>{editingId ? "Edit staff account" : "Create staff account"}</h2>
          {error && <div className="error">{error}</div>}
          <label>
            Employee ID
            <input
              value={form.employeeId}
              onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
              required
            />
          </label>
          <label>
            Full name
            <input
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </label>
          <label>
            Username
            <input
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
          </label>
          <label>
            Password {editingId && <small className="field-hint">(leave blank to keep current password)</small>}
            <input
              type="password"
              minLength="8"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required={!editingId}
            />
          </label>
          <label>
            Confirm password
            <input
              type="password"
              minLength="8"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              required={!editingId || Boolean(form.password)}
            />
          </label>
          <label>
            Role
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="TECHNICIAN">Technician</option>
              <option value="ADMIN">Administrator (full access)</option>
            </select>
          </label>
          <label>
            Lab section
            <select
              value={form.labSection}
              onChange={(e) => setForm({ ...form, labSection: e.target.value })}
            >
              <option>Subculture</option>
              <option>Media Preparation</option>
              <option>Mother Culture</option>
              <option>Rooting</option>
              <option>Administration</option>
            </select>
          </label>
          {form.role === "TECHNICIAN" && (
            <fieldset className="access-picker">
              <legend>System access</legend>
              <p>Select the tabs this user is allowed to open.</p>
              <div>
                {accessOptions.map(([label, permission]) => (
                  <label className="access-option" key={permission}>
                    <input
                      type="checkbox"
                      checked={form.permissions.includes(permission)}
                      onChange={() => changeAccess(permission)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <div className="staff-form-actions">
            <button>{editingId ? "Save changes" : "Create account"}</button>
            {editingId && <button type="button" className="secondary" onClick={resetForm}>Cancel</button>}
          </div>
        </form>
        <section className="panel table-wrap staff-list-panel">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Username</th>
                <th>Role / section</th>
                <th>Access</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((person) => (
                <tr key={person.id}>
                  <td>
                    <b>{person.fullName}</b>
                    <small className="cell-sub">{person.employeeId}</small>
                  </td>
                  <td>{person.username}</td>
                  <td>
                    {person.role}
                    <small className="cell-sub">
                      {person.labSection || "—"}
                    </small>
                  </td>
                  <td>
                    <div className="permission-list">
                      {person.role === "ADMIN" ? (
                        <span className="permission-tag admin-access">
                          Full access
                        </span>
                      ) : (
                        accessOptions.map(([label, permission]) => (
                          <label className="permission-toggle" key={permission}>
                            <input
                              type="checkbox"
                              checked={(person.permissions || []).includes(
                                permission,
                              )}
                              onChange={() => updateAccess(person, permission)}
                            />
                            <span>{label}</span>
                          </label>
                        ))
                      )}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge ${person.active ? "" : "inactive"}`}
                    >
                      {person.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <div className="staff-row-actions">
                      <button type="button" className="icon edit" aria-label={`Edit ${person.fullName}`} title="Edit" onClick={() => edit(person)}><Pencil size={16} /></button>
                      {person.username.toLowerCase() !== "admin" && <button type="button" className="icon danger" aria-label={`Delete ${person.fullName}`} title="Delete" onClick={() => remove(person)}><Trash2 size={16} /></button>}
                      <button type="button" className="secondary compact" onClick={() => toggle(person)}>
                        {person.active ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </section>
    </>
  );
}

function WorkspaceClock({ activePage, user }) {
  const [now, setNow] = useState(new Date());
  const [environment, setEnvironment] = useState(null);
  const [sensorError, setSensorError] = useState(false);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    let mounted = true;
    async function refreshEnvironment() {
      try {
        const { data } = await api.get("/lab-environment", { timeout: 10000 });
        if (mounted) {
          setEnvironment(data);
          setSensorError(false);
        }
      } catch {
        if (mounted) setSensorError(true);
      }
    }
    refreshEnvironment();
    const timer = window.setInterval(refreshEnvironment, 15000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, []);
  const sensorAge = environment?.recordedAt ? now.getTime() - new Date(environment.recordedAt).getTime() : Infinity;
  const sensorLive = !sensorError && sensorAge >= 0 && sensorAge < 120000;
  const hasReading = environment?.temperatureC != null && environment?.humidityPercent != null;
  const sensorStatus = sensorLive ? "Live · updated recently" : hasReading ? "Sensor offline · last reading" : "Waiting for ESP32 sensor";
  return <section className="workspace-clock">
    <div><small>CURRENT SECTION</small><b>{activePage}</b><span>{user.fullName} · {user.role}</span></div>
    <div className={`workspace-environment ${sensorLive ? "is-live" : "is-offline"}`} aria-live="polite">
      <small>LAB TEMPERATURE & HUMIDITY</small>
      <b>{hasReading ? `${Number(environment.temperatureC).toFixed(1)} °C  ·  ${Number(environment.humidityPercent).toFixed(0)}% RH` : "— °C  ·  — % RH"}</b>
      <span>{sensorStatus}</span>
    </div>
    <time dateTime={now.toISOString()}><small>LOCAL DATE & TIME</small><b>{new Intl.DateTimeFormat("en-LK", { dateStyle: "full", timeStyle: "medium" }).format(now)}</b></time>
  </section>;
}

function OperationalCleanupPage() {
  const [preview, setPreview] = useState(null);
  const [backupReady, setBackupReady] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = () => api.get("/admin/data/operational-preview").then(({ data }) => setPreview(data));
  useEffect(() => { refresh().catch(() => setMessage("Could not load cleanup preview.")); }, []);
  const labels = ["sales", "discards", "plantExits", "subcultures", "initiations", "mediaPreparations", "prices"];
  async function backup() {
    setBusy(true);
    setMessage("");
    try {
      const paths = ["plants", "media", "users", "media-preparations", "mother-bottles", "subcultures", "discards", "plant-exits", "price-list", "sales"];
      const results = await Promise.all(paths.map((path) => api.get(`/${path}`)));
      const data = Object.fromEntries(paths.map((path, index) => [path, results[index].data]));
      const latest = (await api.get("/admin/data/operational-preview")).data;
      const match = labels.every((key, index) => latest[key] === data[["sales", "discards", "plant-exits", "subcultures", "mother-bottles", "media-preparations", "price-list"][index]].length);
      if (!match || latest.preservedPlants !== data.plants.length || latest.preservedMediaCompositions !== data.media.length || latest.preservedStaffAccounts !== data.users.length) {
        throw new Error("Records changed during backup. Please try again.");
      }
      const document = { exportedAt: new Date().toISOString(), preview: latest, data };
      const url = URL.createObjectURL(new Blob([JSON.stringify(document, null, 2)], { type: "application/json" }));
      const link = window.document.createElement("a");
      link.href = url;
      link.download = `natural-foliage-before-cleanup-${new Date().toISOString().replaceAll(":", "-")}.json`;
      window.document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      setPreview(latest);
      setBackupReady(true);
      setMessage("Backup download started. Verify the file before clearing data.");
    } catch (error) {
      setBackupReady(false);
      setMessage(error.message || "Backup failed.");
    } finally { setBusy(false); }
  }
  async function clear() {
    if (!backupReady || !preview || busy) return;
    if (!window.confirm("Permanently clear sales, discards, exits, subcultures, initiations, media preparations and prices? Plant varieties, media compositions and staff accounts will remain.")) return;
    setBusy(true);
    setMessage("");
    try {
      const expectedCounts = Object.fromEntries(labels.map((key) => [key, preview[key]]));
      await api.delete("/admin/data/operational", { data: { confirmation: "CLEAR OPERATIONAL DATA", expectedCounts } });
      await refresh();
      setMessage("Operational records cleared. Plant varieties, media compositions and staff accounts retained.");
      setBackupReady(false);
    } catch (error) {
      setMessage(error.response?.data?.message || "Cleanup failed. No data should have been cleared.");
    } finally { setBusy(false); }
  }
  return <AuthLayout><section className="login-card" style={{ width: "min(680px, 100%)" }}>
    <h1>One-time operational cleanup</h1>
    <p>Preserve plant varieties, media compositions and all staff accounts. Clear only operational records and reset media bottle stock to zero.</p>
    {preview && <ul>{Object.entries(preview).map(([key, value]) => <li key={key}>{key}: {value}</li>)}</ul>}
    {message && <p role="status">{message}</p>}
    <button type="button" disabled={busy || !preview} onClick={backup}>Download full data backup</button>
    <button type="button" disabled={busy || !backupReady} onClick={clear} style={{ marginTop: 12, background: "#a32525" }}>Clear operational data</button>
  </section></AuthLayout>;
}

function App() {
  const token = sessionStorage.getItem("labAuth");
  if (token) api.defaults.headers.common.Authorization = `Basic ${token}`;
  const [user, setUser] = useState(null),
    [page, setPage] = useState(null),
    [loading, setLoading] = useState(!!token),
    [sessionLaminaFlow, setSessionLaminaFlow] = useState(
      sessionStorage.getItem("laminaFlow") || "",
    ),
    [navOpen, setNavOpen] = useState(false);
  const sidebarRef = useRef(null),
    menuButtonRef = useRef(null),
    mainRef = useRef(null),
    navFocusTarget = useRef(null);
  useEffect(() => {
    if (token)
      api
        .get("/me")
        .then((r) => setUser(r.data))
        .catch(() => sessionStorage.removeItem("labAuth"))
        .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    if (!navOpen) {
      const target = navFocusTarget.current === "main" ? mainRef.current : navFocusTarget.current === "menu" ? menuButtonRef.current : null;
      navFocusTarget.current = null;
      // Keep the page's own autofocus (e.g. barcode scan fields) when it has one.
      if (target === mainRef.current && target?.contains(document.activeElement)) return;
      target?.focus({ preventScroll: true });
      return;
    }
    const desktop = window.matchMedia("(min-width: 1024px)");
    function onKeyDown(event) {
      if (event.key === "Escape") {
        navFocusTarget.current = "menu";
        setNavOpen(false);
      }
    }
    function onViewportChange(event) {
      if (event.matches) setNavOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onViewportChange);
    document.body.classList.add("nav-locked");
    const sidebar = sidebarRef.current;
    (sidebar?.querySelector(".sidebar-nav .active") || sidebar?.querySelector(".sidebar-nav button"))?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onViewportChange);
      document.body.classList.remove("nav-locked");
    };
  }, [navOpen]);
  function closeNav(focusTarget) {
    navFocusTarget.current = focusTarget;
    setNavOpen(false);
  }
  function signOut() {
    sessionStorage.clear();
    delete api.defaults.headers.common.Authorization;
    setNavOpen(false);
    setUser(null);
  }
  if (loading) return <div className="loading" role="status">Loading…</div>;
  if (!user) return <Login onLogin={setUser} />;
  if (user.role === "ADMIN" && new URLSearchParams(window.location.search).get("cleanup") === "1") {
    return <OperationalCleanupPage />;
  }
  const allowed = new Set(user.permissions || []);
  if (
    user.role === "TECHNICIAN" &&
    allowed.has("ACCESS_SUBCULTURES") &&
    !sessionLaminaFlow
  ) {
    return (
      <LaminaFlowSetup
        user={user}
        onSelect={(value) => {
          sessionStorage.setItem("laminaFlow", value);
          setSessionLaminaFlow(value);
        }}
        onSignOut={signOut}
      />
    );
  }
  const visibleNav = nav.filter(
    ([label]) =>
      user.role === "ADMIN" ||
      (label !== "Staff" &&
        allowed.has(accessOptions.find((item) => item[0] === label)?.[1])),
  );
  const activePage =
    page && visibleNav.some(([label]) => label === page)
      ? page
      : visibleNav[0]?.[0];
  if (!activePage)
    return (
      <AuthLayout>
        <section className="login-card">
          <header className="login-card-head">
            <div className="brand-mark">
              <Leaf aria-hidden="true" />
            </div>
            <p className="eyebrow">NATURAL FOLIAGE</p>
            <h1>No system access</h1>
          </header>
          <p className="muted">
            Your account has no system access. Ask an administrator to assign
            access.
          </p>
          <button type="button" className="secondary" onClick={signOut}>
            <LogOut size={16} aria-hidden="true" />
            Sign out
          </button>
        </section>
      </AuthLayout>
    );
  function selectPage(label) {
    if (label !== activePage) window.scrollTo({ top: 0 });
    setPage(label);
    if (navOpen) closeNav("main");
  }
  let content =
    activePage === "Dashboard" ? (
      <Dashboard user={user} />
    ) : activePage === "Analytics" ? (
      <AnalyticsPage />
    ) : activePage === "Traceability" ? (
      <TraceabilityPage api={api} />
    ) : activePage === "Staff" ? (
      <StaffPage />
    ) : activePage === "Media Compositions" ? (
      <MediaCompositionPage />
    ) : activePage === "Media Bottles" ? (
      <MediaBottlesPage user={user} />
    ) : activePage === "Subcultures" ? (
      <SubculturePage user={user} sessionLaminaFlow={sessionLaminaFlow} />
    ) : activePage === "Discards" ? (
      <DiscardPage user={user} />
    ) : activePage === "Plant Exit" ? (
      <PlantExitPage user={user} />
    ) : activePage === "Sales / POS" ? (
      <SalesPage />
    ) : configs[activePage] ? (
      <CrudPage type={activePage} user={user} />
    ) : (
      <WorkflowPage type={activePage} user={user} />
    );
  return (
    <div className={`shell${navOpen ? " nav-open" : ""}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="topbar" inert={navOpen}>
        <button
          type="button"
          className="menu-toggle"
          ref={menuButtonRef}
          aria-label="Open navigation menu"
          aria-controls="app-sidebar"
          aria-expanded={navOpen}
          onClick={() => setNavOpen(true)}
        >
          <Menu size={22} aria-hidden="true" />
        </button>
        <div className="topbar-title">
          <span>Natural Foliage Lab</span>
          <b>{activePage}</b>
        </div>
        <span className="avatar" aria-hidden="true">{user.fullName[0]}</span>
      </header>
      <aside id="app-sidebar" className="sidebar" ref={sidebarRef} aria-label="Lab navigation">
        <div className="sidebar-head">
          <div className="logo">
            <Leaf aria-hidden="true" />
            <div>
              <b>Natural Foliage</b>
              <span>LAB SYSTEM</span>
            </div>
          </div>
          <button
            type="button"
            className="nav-close"
            aria-label="Close navigation menu"
            onClick={() => closeNav("menu")}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <nav className="sidebar-nav" aria-label="Sections">
          {visibleNav.map(([label, Icon]) => (
            <button
              type="button"
              className={activePage === label ? "active" : ""}
              aria-current={activePage === label ? "page" : undefined}
              onClick={() => selectPage(label)}
              key={label}
            >
              <Icon size={19} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
        <div className="profile">
          <div className="avatar" aria-hidden="true">{user.fullName[0]}</div>
          <div className="profile-id">
            <b>{user.fullName}</b>
            <span>{user.role}</span>
          </div>
          <button type="button" className="sign-out" onClick={signOut}>
            <LogOut size={17} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>
      <div className="nav-backdrop" aria-hidden="true" onClick={() => closeNav("menu")} />
      <main className="content" id="main-content" tabIndex={-1} ref={mainRef} inert={navOpen}>
        <WorkspaceClock activePage={activePage} user={user} />
        {content}
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
