import { useMemo } from "react";
import { OTHER_COLOR, formatYear, subtreeIds } from "../nextstrain/parse";
import type { Dataset } from "../nextstrain/types";

const W = 900;
const H = 640;
const M = { l: 12, r: 12, t: 12, b: 30 };

interface Props {
  data: Dataset;
  colorKey: string;
  colors: Map<string, string>;
  geoKey: string;
  cutoff: number;
  selectedNode: number | null;
  selectedPlace: string | null;
  onSelectNode: (id: number | null) => void;
}

export default function TreeView({
  data,
  colorKey,
  colors,
  geoKey,
  cutoff,
  selectedNode,
  selectedPlace,
  onSelectNode,
}: Props) {
  const { nodes, xMin, xMax } = data;
  const span = xMax - xMin || 1;
  const px = (x: number) => M.l + ((x - xMin) / span) * (W - M.l - M.r);
  const py = (y: number) => M.t + y * (H - M.t - M.b);

  const inSubtree = useMemo(
    () => (selectedNode === null ? null : new Set(subtreeIds(nodes, selectedNode))),
    [nodes, selectedNode],
  );

  const { paths, dots } = useMemo(() => {
    const groups = new Map<string, string>();
    const add = (color: string, dim: boolean, d: string) => {
      const k = `${color}|${dim ? 1 : 0}`;
      groups.set(k, (groups.get(k) ?? "") + d);
    };
    const dotList: { x: number; y: number }[] = [];

    for (const n of nodes) {
      if (n.x > cutoff && n.parent !== -1) {
        const p = nodes[n.parent];
        if (p.x >= cutoff) continue;
      }
      const color = colors.get(n.attrs[colorKey]) ?? OTHER_COLOR;
      const dim = inSubtree ? !inSubtree.has(n.id) : false;

      if (n.parent !== -1) {
        const p = nodes[n.parent];
        if (p.x < cutoff) {
          const x1 = px(p.x).toFixed(1);
          const x2 = px(Math.min(n.x, cutoff)).toFixed(1);
          add(color, dim, `M${x1} ${py(n.y).toFixed(1)}H${x2}`);
        }
      }
      if (!n.isTip && n.x <= cutoff) {
        const first = nodes[n.children[0]];
        const last = nodes[n.children[n.children.length - 1]];
        add(color, dim, `M${px(n.x).toFixed(1)} ${py(first.y).toFixed(1)}V${py(last.y).toFixed(1)}`);
      }
      if (n.isTip && n.x <= cutoff && !dim && selectedPlace && n.attrs[geoKey] === selectedPlace) {
        dotList.push({ x: px(n.x), y: py(n.y) });
      }
    }
    return { paths: [...groups.entries()], dots: dotList };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, colors, colorKey, cutoff, inSubtree, selectedPlace, geoKey, xMin, xMax]);

  const ticks = useMemo(() => {
    const step = Math.max(1, Math.ceil(span / 6));
    const out: number[] = [];
    for (let y = Math.ceil(xMin); y <= xMax; y += step) out.push(y);
    return out;
  }, [xMin, xMax, span]);

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    let best = -1;
    let bestDist = 8;
    for (const n of nodes) {
      if (n.parent === -1 || n.x > cutoff) continue;
      const p = nodes[n.parent];
      if (x < px(p.x) - 3 || x > px(Math.min(n.x, cutoff)) + 3) continue;
      const d = Math.abs(y - py(n.y));
      if (d < bestDist) {
        bestDist = d;
        best = n.id;
      }
    }
    onSelectNode(best >= 0 ? best : null);
  };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="tree-svg"
      role="img"
      aria-label="Phylogenetic tree. Click a branch to select a clade."
      onClick={handleClick}
    >
      {ticks.map((t) => (
        <g key={t}>
          <line x1={px(t)} x2={px(t)} y1={M.t} y2={H - M.b} stroke="#1f2937" />
          <text x={px(t)} y={H - 10} fill="#94a3b8" fontSize="11" textAnchor="middle">
            {t}
          </text>
        </g>
      ))}
      {paths.map(([key, d]) => {
        const [color, dim] = key.split("|");
        return (
          <path
            key={key}
            d={d}
            stroke={color}
            strokeWidth={1}
            fill="none"
            opacity={dim === "1" ? 0.15 : 0.9}
          />
        );
      })}
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={3} fill="#f59e0b" stroke="#0b1120" strokeWidth={0.5} />
      ))}
      {cutoff < xMax && (
        <g>
          <line x1={px(cutoff)} x2={px(cutoff)} y1={M.t} y2={H - M.b} stroke="#f59e0b" strokeDasharray="4 4" />
          <text x={px(cutoff) - 4} y={M.t + 10} fill="#f59e0b" fontSize="11" textAnchor="end">
            {formatYear(cutoff)}
          </text>
        </g>
      )}
    </svg>
  );
}

