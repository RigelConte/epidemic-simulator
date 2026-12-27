import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { useDataset } from "../nextstrain/useDataset";
import { VIRUSES } from "../nextstrain/viruses";
import {
  OTHER_COLOR,
  buildColorScale,
  countTips,
  formatYear,
  subtreeIds,
} from "../nextstrain/parse";
import MapView, { type Place } from "./MapView";
import TreeView from "./TreeView";
import StructurePanel from "../structure/StructurePanel";
import "./explorer.css";

function pickDefaultColorKey(keys: string[]): string {
  for (const preferred of ["clade_membership", "region", "country"]) {
    if (keys.includes(preferred)) return preferred;
  }
  return keys[0] ?? "";
}

export default function Explorer() {
  const [virusId, setVirusId] = useState(VIRUSES[0].id);
  const { data, loading, error } = useDataset(virusId);

  const [geoKey, setGeoKey] = useState("country");
  const [colorKey, setColorKey] = useState("");
  const [cutoff, setCutoff] = useState(Infinity);
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<string | null>(null);

  // Reset view state whenever a new dataset arrives.
  useEffect(() => {
    if (!data) return;
    const geoKeys = Object.keys(data.geo);
    setGeoKey(geoKeys.includes("country") ? "country" : (geoKeys[0] ?? ""));
    setColorKey(pickDefaultColorKey(data.colorKeys.map((c) => c.key)));
    setCutoff(data.xMax);
    setSelectedNode(null);
    setSelectedPlace(null);
  }, [data]);

  const deferredCutoff = useDeferredValue(cutoff);
  const virus = VIRUSES.find((v) => v.id === virusId)!;

  const colorScale = useMemo(
    () => (data && colorKey ? buildColorScale(data.nodes, colorKey) : null),
    [data, colorKey],
  );

  const scopeIds = useMemo(() => {
    if (!data) return [];
    return selectedNode === null ? data.nodes.map((n) => n.id) : subtreeIds(data.nodes, selectedNode);
  }, [data, selectedNode]);

  const counts = useMemo(
    () => (data && geoKey ? countTips(data.nodes, scopeIds, geoKey, deferredCutoff) : {}),
    [data, scopeIds, geoKey, deferredCutoff],
  );

  const places: Place[] = useMemo(() => {
    const coords = data?.geo[geoKey] ?? {};
    return Object.entries(counts)
      .filter(([name]) => coords[name])
      .map(([name, count]) => ({ name, count, lat: coords[name].lat, lng: coords[name].lng }));
  }, [data, geoKey, counts]);

  const ranked = useMemo(
    () => Object.entries(counts).sort((a, b) => b[1] - a[1]),
    [counts],
  );
  const shownTips = ranked.reduce((s, [, c]) => s + c, 0);
  const unmapped = shownTips - places.reduce((s, p) => s + p.count, 0);

  const clade = useMemo(() => {
    if (!data || selectedNode === null) return null;
    const tips = scopeIds.map((id) => data.nodes[id]).filter((n) => n.isTip);
    return {
      tips: tips.length,
      from: Math.min(...tips.map((t) => t.x)),
      to: Math.max(...tips.map((t) => t.x)),
      mutations: data.nodes[selectedNode].mutations,
      label: data.nodes[selectedNode].attrs[colorKey],
    };
  }, [data, selectedNode, scopeIds, colorKey]);

  const geoKeys = data ? Object.keys(data.geo) : [];

  return (
    <div className="explorer">
      <div className="toolbar panel">
        <label>
          Virus
          <select value={virusId} onChange={(e) => setVirusId(e.target.value)}>
            {VIRUSES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        {data && geoKeys.length > 1 && (
          <label>
            Map resolution
            <select
              value={geoKey}
              onChange={(e) => {
                setGeoKey(e.target.value);
                setSelectedPlace(null);
              }}
            >
              {geoKeys.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
        )}
        {data && data.colorKeys.length > 0 && (
          <label>
            Color tree by
            <select value={colorKey} onChange={(e) => setColorKey(e.target.value)}>
              {data.colorKeys.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
        )}
        {data && (
          <label className="grow">
            Sampled up to <strong>{formatYear(cutoff)}</strong>
            <input
              type="range"
              min={data.xMin}
              max={data.xMax}
              step={0.05}
              value={Math.min(cutoff, data.xMax)}
              onChange={(e) => setCutoff(Number(e.target.value))}
            />
          </label>
        )}
      </div>

      <p className="muted source">
        {virus.note}.{" "}
        {data && (
          <>
            {data.tipCount.toLocaleString("en-US")} sequences
            {data.updated ? `, build updated ${data.updated}` : ""}.{" "}
            {data.buildUrl && (
              <a href={data.buildUrl} target="_blank" rel="noreferrer">
                View on Nextstrain
              </a>
            )}
          </>
        )}
      </p>

      {loading && <div className="status panel">Loading {virus.name} data…</div>}
      {error && (
        <div className="status panel error" role="alert">
          Could not load data: {error}
        </div>
      )}

      {data && !loading && (
        <>
          <div className="explorer-grid">
            <section className="panel">
              <h2>Occurrences by {geoKey}</h2>
              <MapView
                places={places}
                selected={selectedPlace}
                onSelect={setSelectedPlace}
                fitKey={`${virusId}:${geoKey}`}
              />
              <p className="muted">
                Click a marker to highlight its sequences on the tree.
                {unmapped > 0 && ` ${unmapped.toLocaleString("en-US")} sequences have no map coordinates.`}
              </p>
            </section>

            <section className="panel">
              <h2>Phylogenetic tree</h2>
              {colorScale && (
                <ul className="legend">
                  {colorScale.legend.map(({ value }) => (
                    <li key={value}>
                      <span className="swatch" style={{ background: colorScale.colors.get(value) }} />
                      {value}
                    </li>
                  ))}
                  {colorScale.hasOther && (
                    <li>
                      <span className="swatch" style={{ background: OTHER_COLOR }} />
                      other
                    </li>
                  )}
                </ul>
              )}
              <TreeView
                data={data}
                colorKey={colorKey}
                colors={colorScale?.colors ?? new Map()}
                geoKey={geoKey}
                cutoff={deferredCutoff}
                selectedNode={selectedNode}
                selectedPlace={selectedPlace}
                onSelectNode={setSelectedNode}
              />
              <p className="muted">Click a branch to select a clade. Click empty space to clear.</p>
            </section>
          </div>

          <StructurePanel virusId={virusId} nodes={data.nodes} selectedNode={selectedNode} />

          <section className="panel stats">
            <div>
              <h2>Selection</h2>
              <p>
                <strong>{shownTips.toLocaleString("en-US")}</strong> sequences
                {selectedNode !== null ? " in selected clade" : " in total"}, sampled up to{" "}
                {formatYear(deferredCutoff)}.
              </p>
              {clade ? (
                <ul className="plain">
                  {clade.label && <li>Group: {clade.label}</li>}
                  <li>
                    Sampled {formatYear(clade.from)} – {formatYear(clade.to)}
                  </li>
                  <li>{clade.mutations} nucleotide mutations on its stem branch</li>
                  <li>
                    <button onClick={() => setSelectedNode(null)}>Clear clade</button>
                  </li>
                </ul>
              ) : (
                <p className="muted">No clade selected.</p>
              )}
            </div>
            <div>
              <h2>Top {geoKey}s</h2>
              <ol className="plain">
                {ranked.slice(0, 8).map(([name, count]) => (
                  <li key={name}>
                    <button
                      className={`link ${name === selectedPlace ? "active" : ""}`}
                      onClick={() => setSelectedPlace(name === selectedPlace ? null : name)}
                    >
                      {name}
                    </button>
                    <span>{count.toLocaleString("en-US")}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </>
      )}

      <footer className="muted credits">
        Data: <a href="https://nextstrain.org" target="_blank" rel="noreferrer">Nextstrain</a> public
        builds (see each build for data provenance and authors). Map tiles © OpenStreetMap
        contributors.
      </footer>
    </div>
  );
}



