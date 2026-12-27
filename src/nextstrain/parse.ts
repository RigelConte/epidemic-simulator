import type { Dataset, RawDataset, RawNode, TreeNode } from "./types";

const MAX_COLOR_VALUES = 60;
const COLOR_KEY_WHITELIST = [
  "clade_membership",
  "subclade",
  "lineage",
  "region",
  "country",
  "division",
  "host",
];

/** Keeps only well-formed amino-acid substitutions (e.g. "V120I"); drops nucleotide entries. */
function extractAaMutations(muts: Record<string, string[]> | undefined): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!muts) return out;
  for (const [gene, list] of Object.entries(muts)) {
    if (gene === "nuc" || !Array.isArray(list)) continue;
    const valid = list.filter((m) => AA_MUTATION.test(m));
    if (valid.length) out[gene] = valid;
  }
  return out;
}

const AA_MUTATION = /^[A-Z*-]\d+[A-Z*-]$/;

/** Converts a Nextstrain auspice JSON document into a flat, layout-ready tree. */
export function parseDataset(raw: RawDataset): Dataset {
  const geo: Dataset["geo"] = {};
  for (const g of raw.meta.geo_resolutions ?? []) {
    geo[g.key] = Object.fromEntries(
      Object.entries(g.demes).map(([name, d]) => [name, { lat: d.latitude, lng: d.longitude }]),
    );
  }

  const categorical = (raw.meta.colorings ?? []).filter((c) => c.type === "categorical");
  const attrKeys = [...new Set([...categorical.map((c) => c.key), ...Object.keys(geo)])];

  const nodes: TreeNode[] = [];
  let nextLeaf = 0;

  const visit = (r: RawNode, parent: number): number => {
    const id = nodes.length;
    const attrs: Record<string, string> = {};
    for (const k of attrKeys) {
      const v = r.node_attrs?.[k]?.value;
      if (typeof v === "string") attrs[k] = v;
    }
    const date = r.node_attrs?.num_date?.value;
    const div = r.node_attrs?.div;
    const node: TreeNode = {
      id,
      name: r.name ?? "",
      parent,
      children: [],
      x: typeof date === "number" ? date : typeof div === "number" ? div : 0,
      y: 0,
      isTip: !r.children?.length,
      attrs,
      mutations: r.branch_attrs?.mutations?.nuc?.length ?? 0,
      aa: extractAaMutations(r.branch_attrs?.mutations),
      tipCount: 0,
    };
    nodes.push(node);

    if (node.isTip) {
      node.y = nextLeaf++;
      node.tipCount = 1;
    } else {
      for (const c of r.children ?? []) node.children.push(visit(c, id));
      const kids = node.children.map((c) => nodes[c]);
      node.y = kids.reduce((s, k) => s + k.y, 0) / kids.length;
      node.tipCount = kids.reduce((s, k) => s + k.tipCount, 0);
    }
    return id;
  };

  const root = visit(raw.tree, -1);
  const span = Math.max(nextLeaf - 1, 1);
  for (const n of nodes) n.y /= span;

  // The time axis spans the sampled tips. Inferred ancestors that predate the first sample
  // (e.g. a root dated centuries earlier) are clamped to the left edge so they don't squash
  // the tree.
  let xMin = Infinity;
  let xMax = -Infinity;
  for (const n of nodes) {
    if (!n.isTip) continue;
    xMin = Math.min(xMin, n.x);
    xMax = Math.max(xMax, n.x);
  }
  for (const n of nodes) n.x = Math.max(n.x, xMin);

  // Only keep meaningful biological/geographic keys with a manageable number of values.
  const colorKeys = categorical
    .filter((c) => COLOR_KEY_WHITELIST.includes(c.key))
    .filter((c) => {
      const values = new Set<string>();
      for (const n of nodes) if (n.isTip && n.attrs[c.key]) values.add(n.attrs[c.key]);
      return values.size > 1 && values.size <= MAX_COLOR_VALUES;
    })
    .map((c) => ({ key: c.key, title: c.title ?? c.key }));

  return {
    title: raw.meta.title ?? "Untitled dataset",
    updated: raw.meta.updated,
    buildUrl: raw.meta.build_url,
    nodes,
    root,
    xMin,
    xMax,
    tipCount: nextLeaf,
    geo,
    colorKeys,
  };
}

/** Node ids in the subtree rooted at `id` (inclusive). */
export function subtreeIds(nodes: TreeNode[], id: number): number[] {
  const out: number[] = [];
  const stack = [id];
  while (stack.length) {
    const cur = stack.pop()!;
    out.push(cur);
    stack.push(...nodes[cur].children);
  }
  return out;
}

/** Counts tips per value of `key`, ignoring tips dated after `maxX`. */
export function countTips(
  nodes: TreeNode[],
  ids: number[],
  key: string,
  maxX = Infinity,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const id of ids) {
    const n = nodes[id];
    if (!n.isTip || n.x > maxX) continue;
    const v = n.attrs[key];
    if (v) counts[v] = (counts[v] ?? 0) + 1;
  }
  return counts;
}

export const PALETTE = [
  "#38bdf8", "#f43f5e", "#4ade80", "#f59e0b", "#a78bfa", "#fb7185",
  "#2dd4bf", "#facc15", "#818cf8", "#f97316", "#84cc16",
];
export const OTHER_COLOR = "#64748b";

/** Assigns palette colors to the most frequent tip values of `key`. */
export function buildColorScale(nodes: TreeNode[], key: string) {
  const counts = countTips(
    nodes,
    nodes.map((n) => n.id),
    key,
  );
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const colors = new Map<string, string>();
  ranked.slice(0, PALETTE.length).forEach(([value], i) => colors.set(value, PALETTE[i]));
  return { colors, legend: ranked.slice(0, PALETTE.length).map(([value, count]) => ({ value, count })), hasOther: ranked.length > PALETTE.length };
}

/** Formats a decimal year as YYYY-MM. */
export function formatYear(x: number): string {
  const year = Math.floor(x);
  const month = Math.min(12, Math.floor((x - year) * 12) + 1);
  return `${year}-${String(month).padStart(2, "0")}`;
}



