/** Minimal typings for the Nextstrain "auspice v2" dataset JSON we consume. */
export interface RawNode {
  name?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  node_attrs?: Record<string, any>;
  branch_attrs?: { mutations?: Record<string, string[]> };
  children?: RawNode[];
}

export interface RawDataset {
  meta: {
    title?: string;
    updated?: string;
    build_url?: string;
    colorings?: { key: string; title?: string; type: string }[];
    geo_resolutions?: {
      key: string;
      demes: Record<string, { latitude: number; longitude: number }>;
    }[];
  };
  tree: RawNode;
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface TreeNode {
  id: number;
  name: string;
  parent: number;
  children: number[];
  /** Time (decimal year) when available, otherwise divergence. */
  x: number;
  /** Normalized vertical position in [0, 1]. */
  y: number;
  isTip: boolean;
  /** Categorical attributes (country, region, clade, ...). */
  attrs: Record<string, string>;
  /** Number of nucleotide mutations on the branch leading to this node. */
  mutations: number;
  /** Amino-acid substitutions on the branch leading to this node, keyed by gene (e.g. "E": ["V120I"]). */
  aa: Record<string, string[]>;
  tipCount: number;
}

export interface Dataset {
  title: string;
  updated?: string;
  buildUrl?: string;
  nodes: TreeNode[];
  root: number;
  xMin: number;
  xMax: number;
  tipCount: number;
  /** Geographic resolutions: key -> place name -> coordinates. */
  geo: Record<string, Record<string, LatLng>>;
  /** Categorical attributes usable for coloring the tree. */
  colorKeys: { key: string; title: string }[];
}

