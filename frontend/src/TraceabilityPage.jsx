import React, { useRef, useState } from "react";
import { ScanLine } from "lucide-react";

export default function TraceabilityPage({ api }) {
  const [barcode, setBarcode] = useState("");
  const [trace, setTrace] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  async function lookUp(value) {
    const code = value.trim();
    if (!code) {
      setError("Scan or enter a bottle barcode.");
      inputRef.current?.focus();
      return;
    }
    setBarcode(code);
    setError("");
    setLoading(true);
    setTrace(null);
    try {
      const { data } = await api.get("/traceability", { params: { barcode: code } });
      setTrace(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not find this bottle. Check the barcode and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <header>
        <p className="eyebrow">BOTTLE HISTORY</p>
        <h1>Traceability</h1>
        <p className="muted">Scan a bottle to see its recorded path through the laboratory.</p>
      </header>
      <section className="panel trace-search">
        <form onSubmit={(event) => { event.preventDefault(); lookUp(barcode); }}>
          <label htmlFor="trace-barcode">Bottle barcode</label>
          <div className="trace-search-row">
            <input id="trace-barcode" ref={inputRef} value={barcode} autoFocus
              onChange={(event) => setBarcode(event.target.value)}
              placeholder="Scan label or type bottle code" autoComplete="off" />
            <button type="submit" disabled={loading}><ScanLine size={18} aria-hidden="true" />{loading ? "Searching…" : "Show history"}</button>
          </div>
          <p className="muted">A barcode scanner can submit with Enter. The printed bottle code works too.</p>
        </form>
      </section>
      {error && <p className="form-error" role="alert">{error}</p>}
      {trace && (
        <div className="trace-results">
          <section className="panel trace-overview">
            <div>
              <p className="eyebrow">SCANNED BOTTLE</p>
              <h2>{trace.selected.barcode}</h2>
              <p>{trace.plantCode} · {trace.plantName}</p>
            </div>
            <div className="trace-facts">
              <span><small>Stage</small><b>{trace.selected.stage}</b></span>
              <span><small>Status</small><b>{trace.selected.status}</b></span>
              <span><small>Media code</small><b>{trace.selected.mediaCode}</b></span>
              <span><small>Plants on record</small><b>{trace.selected.plantsOnRecord}</b></span>
            </div>
          </section>
          {trace.note && <p className="trace-note" role="note">{trace.note}</p>}
          <section className="panel trace-history">
            <h2>Recorded path</h2>
            <ol className="trace-timeline">
              {trace.lineage.map((step, index) => (
                <li key={step.barcode} className={step.barcode === trace.selected.barcode ? "selected" : ""}>
                  <div className="trace-step-head">
                    <span className="trace-step-number">{index + 1}</span>
                    <div><b>{step.stage}</b><strong>{step.barcode}</strong></div>
                    <time>{step.date}</time>
                  </div>
                  <p>Media: <b>{step.mediaCode}</b> · Technician: <b>{step.technician}</b> · Plants on record: <b>{step.plantsOnRecord}</b>{step.laminaFlow ? <> · Lamina flow: <b>{step.laminaFlow}</b></> : null}</p>
                </li>
              ))}
            </ol>
          </section>
          {trace.events.length > 0 && (
            <section className="panel trace-events">
              <h2>What happened to this bottle</h2>
              {trace.events.map((event, index) => (
                <div className="trace-event" key={`${event.type}-${event.date}-${index}`}>
                  <div><b>{event.type}</b><span>{event.detail}</span></div>
                  <div><strong>{event.plants} plants</strong><small>{event.date} · {event.technician}</small></div>
                </div>
              ))}
            </section>
          )}
          {trace.children.length > 0 && (
            <section className="panel trace-children">
              <h2>Bottles made from this bottle <span>{trace.children.length}</span></h2>
              <div className="trace-child-list">
                {trace.children.map((child) => (
                  <button type="button" className="trace-child" key={child.barcode} onClick={() => lookUp(child.barcode)}>
                    <span><b>{child.barcode}</b><small>{child.stage} · {child.date} · Media {child.mediaCode}</small></span>
                    <span>View history →</span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </>
  );
}
