import { useEffect, useMemo, useRef, useState } from "react";
import type { AaMutation } from "./mutations";
import { pdbFileUrl, type VirusStructure } from "./structures";

const PATH_COLOR = "#f59e0b";
const INSIDE_COLOR = "#f43f5e";
const MAX_LABELS = 40;

const fileCache = new Map<string, Promise<string>>();
function loadPdb(id: string, assembly: boolean): Promise<string> {
  const key = `${id}:${assembly}`;
  let p = fileCache.get(key);
  if (!p) {
    p = fetch(pdbFileUrl(id, assembly)).then((r) => {
      if (!r.ok) throw new Error(`PDB download failed (${r.status})`);
      return r.text();
    });
    p.catch(() => fileCache.delete(key));
    fileCache.set(key, p);
  }
  return p;
}

interface Props {
  virusId: string;
  structure: VirusStructure;
  /** Defining substitutions from the root to the selected clade. */
  pathMuts: AaMutation[];
  /** Substitutions that arose inside the selected clade. */
  insideMuts: AaMutation[];
}

type Status = "loading" | "ready" | "error";

/** Maps substitutions to modeled residues of each protein. */
function residuesByChain(structure: VirusStructure, muts: AaMutation[]) {
  const out = new Map<string, number[]>();
  for (const p of structure.proteins) {
    const pos = muts
      .filter((m) => m.gene === p.gene && m.pos >= p.range[0] && m.pos <= p.range[1])
      .map((m) => m.pos);
    if (!pos.length) continue;
    for (const c of p.chains) out.set(c, [...(out.get(c) ?? []), ...pos]);
  }
  return out;
}

export default function StructureViewer({ virusId, structure, pathMuts, insideMuts }: Props) {
  const host = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const viewer = useRef<any>(null);
  const loadedFor = useRef<string | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState("");
  const [spin, setSpin] = useState(false);

  const pathRes = useMemo(() => residuesByChain(structure, pathMuts), [structure, pathMuts]);
  const insideRes = useMemo(() => residuesByChain(structure, insideMuts), [structure, insideMuts]);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");

    (async () => {
      try {
        const [lib, pdb] = await Promise.all([import("3dmol"), loadPdb(structure.pdbId, !!structure.assembly)]);
        if (cancelled || !host.current) return;

        if (!viewer.current) {
          viewer.current = lib.createViewer(host.current, { backgroundColor: "#0b1220" });
        }
        const v = viewer.current;
        const newStructure = loadedFor.current !== virusId;
        v.clear();
        v.addModel(pdb, "pdb", { multimodel: true, onemol: true });

        for (const p of structure.proteins) {
          v.setStyle({ chain: p.chains }, { cartoon: { color: p.color, opacity: 0.85 } });
        }
        // Everything else (ligands, other chains) as faint cartoon.
        const styled = new Set(structure.proteins.flatMap((p) => p.chains));
        v.setStyle({ not: { chain: [...styled] } }, { cartoon: { color: "#64748b", opacity: 0.5 } });

        const mark = (res: Map<string, number[]>, color: string, size: number) => {
          for (const [chain, resi] of res) {
            const sel = { chain, resi: [...new Set(resi)] };
            v.addStyle(sel, {
              cartoon: { color },
              stick: { color, radius: 0.22 },
              sphere: { color, radius: size },
            });
          }
        };
        mark(insideRes, INSIDE_COLOR, 0.9);
        mark(pathRes, PATH_COLOR, 1.3);

        // Label residues on the first chain only, and only when the view stays readable.
        const first = structure.proteins[0]?.chains[0];
        const labelled = [...pathRes.entries()].filter(([c]) => c === first || !pathRes.has(first));
        if (labelled.length && labelled[0][1].length <= MAX_LABELS) {
          const [chain, resi] = labelled[0];
          v.addResLabels(
            { chain, resi: [...new Set(resi)] },
            { fontSize: 11, fontColor: "white", backgroundOpacity: 0.55, showBackground: true },
          );
        }

        if (newStructure) {
          v.resize();
          v.zoomTo();
          v.zoom(0.85);
          loadedFor.current = virusId;
        }
        v.render();
        setStatus("ready");
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : String(e));
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [virusId, structure, pathRes, insideRes]);

  useEffect(() => {
    viewer.current?.spin(spin ? "y" : false);
  }, [spin, status]);

  useEffect(
    () => () => {
      viewer.current?.spin(false);
      viewer.current?.clear();
      viewer.current = null;
      loadedFor.current = null;
    },
    [],
  );

  return (
    <div className="structure-wrap">
      <div ref={host} className="structure-canvas" role="img" aria-label={`3D structure of ${structure.title}`} />
      {status === "loading" && <div className="structure-overlay">Loading {structure.pdbId}…</div>}
      {status === "error" && (
        <div className="structure-overlay error" role="alert">
          Could not load structure: {error}
        </div>
      )}
      <div className="structure-controls">
        <button
          onClick={() => {
            viewer.current?.resize();
            viewer.current?.zoomTo();
            viewer.current?.zoom(0.85);
            viewer.current?.render();
          }}
        >Reset view</button>
        <button onClick={() => setSpin((s) => !s)} aria-pressed={spin}>
          {spin ? "Stop rotation" : "Rotate"}
        </button>
      </div>
    </div>
  );
}







