import { Suspense, lazy, useMemo } from "react";
import type { TreeNode } from "../nextstrain/types";
import { descendantMutations, pathMutations, type AaMutation } from "./mutations";
import { STRUCTURES, pdbPageUrl } from "./structures";

const StructureViewer = lazy(() => import("./StructureViewer"));

interface Props {
  virusId: string;
  nodes: TreeNode[];
  selectedNode: number | null;
}

const MAX_CHIPS = 60;

function Chips({ muts }: { muts: AaMutation[] }) {
  return (
    <ul className="chips">
      {muts.slice(0, MAX_CHIPS).map((m) => (
        <li key={`${m.gene}:${m.pos}`} title={`${m.gene} ${m.ref}${m.pos}${m.alt}`}>
          {m.gene}:{m.ref}
          {m.pos}
          {m.alt}
        </li>
      ))}
      {muts.length > MAX_CHIPS && <li className="more">+{muts.length - MAX_CHIPS} more</li>}
    </ul>
  );
}

export default function StructurePanel({ virusId, nodes, selectedNode }: Props) {
  const structure = STRUCTURES[virusId];

  const pathMuts = useMemo(
    () => (selectedNode === null ? [] : pathMutations(nodes, selectedNode)),
    [nodes, selectedNode],
  );
  const insideMuts = useMemo(
    () => (selectedNode === null ? [] : descendantMutations(nodes, selectedNode)),
    [nodes, selectedNode],
  );

  if (!structure) {
    return (
      <section className="panel">
        <h2>3D structure</h2>
        <p className="muted">No experimental structure is configured for this virus yet.</p>
      </section>
    );
  }

  const genes = new Set(structure.proteins.map((p) => p.gene));
  const onProtein = (m: AaMutation) => genes.has(m.gene);
  const pathOn = pathMuts.filter(onProtein);
  const insideOn = insideMuts.filter(onProtein);
  const pathHidden = new Set(pathOn.map((m) => `${m.gene}:${m.pos}`));
  const insideOnly = insideOn.filter((m) => !pathHidden.has(`${m.gene}:${m.pos}`));

  return (
    <section className="panel structure-panel">
      <h2>
        3D structure: {structure.title}{" "}
        <a className="pdb-link" href={pdbPageUrl(structure.pdbId)} target="_blank" rel="noreferrer">
          PDB {structure.pdbId}
        </a>
      </h2>
      <div className="structure-layout">
        <Suspense fallback={<div className="structure-wrap"><div className="structure-overlay">Loading 3D viewer…</div></div>}>
          <StructureViewer
            virusId={virusId}
            structure={structure}
            pathMuts={pathOn}
            insideMuts={insideOnly}
          />
        </Suspense>

        <div className="structure-info">
          <p className="muted">{structure.note}</p>
          <ul className="legend">
            {structure.proteins.map((p) => (
              <li key={p.gene}>
                <span className="swatch" style={{ background: p.color }} />
                {p.label}
              </li>
            ))}
            <li>
              <span className="swatch" style={{ background: "#f59e0b" }} />
              Clade-defining substitutions
            </li>
            <li>
              <span className="swatch" style={{ background: "#f43f5e" }} />
              Arose within the clade
            </li>
          </ul>

          {selectedNode === null ? (
            <p>Select a clade on the tree to map its amino-acid substitutions onto the structure.</p>
          ) : (
            <>
              <h3>Defining substitutions ({pathOn.length})</h3>
              {pathOn.length ? <Chips muts={pathOn} /> : <p className="muted">None on this protein.</p>}
              <h3>Within the clade ({insideOnly.length})</h3>
              {insideOnly.length ? <Chips muts={insideOnly} /> : <p className="muted">None on this protein.</p>}
              <p className="muted">
                Only substitutions inside the modeled region are drawn. Sites are matched by residue
                number, so treat the mapping as approximate for strains that differ from the
                structure.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

