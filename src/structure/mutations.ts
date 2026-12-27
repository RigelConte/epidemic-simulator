import type { TreeNode } from "../nextstrain/types";

export interface AaMutation {
  gene: string;
  ref: string;
  pos: number;
  alt: string;
  /** Number of branches carrying a substitution at this position (>= 1). */
  branches: number;
}

const PATTERN = /^([A-Z*-])(\d+)([A-Z*-])$/;

export function parseMutation(gene: string, text: string): Omit<AaMutation, "branches"> | null {
  const m = PATTERN.exec(text);
  return m ? { gene, ref: m[1], pos: Number(m[2]), alt: m[3] } : null;
}

/** Adds the substitutions on `node`'s branch to `acc`, keyed by `gene:pos`. */
function accumulate(acc: Map<string, AaMutation>, node: TreeNode) {
  for (const [gene, list] of Object.entries(node.aa)) {
    for (const text of list) {
      const m = parseMutation(gene, text);
      if (!m) continue;
      const key = `${gene}:${m.pos}`;
      const prev = acc.get(key);
      if (prev) {
        // Several substitutions at one site: keep the original residue and the latest one.
        prev.alt = m.alt;
        prev.branches += 1;
      } else {
        acc.set(key, { ...m, branches: 1 });
      }
    }
  }
}

function sorted(acc: Map<string, AaMutation>): AaMutation[] {
  return [...acc.values()].sort((a, b) => a.gene.localeCompare(b.gene) || a.pos - b.pos);
}

/** Substitutions accumulated on the path from the root down to `id` (the clade's defining changes). */
export function pathMutations(nodes: TreeNode[], id: number): AaMutation[] {
  const chain: TreeNode[] = [];
  for (let cur = id; cur >= 0; cur = nodes[cur].parent) chain.push(nodes[cur]);
  const acc = new Map<string, AaMutation>();
  for (const n of chain.reverse()) accumulate(acc, n);
  return sorted(acc);
}

/** Substitutions on every branch below `id`, excluding the clade's own stem branch. */
export function descendantMutations(nodes: TreeNode[], id: number): AaMutation[] {
  const acc = new Map<string, AaMutation>();
  const stack = [...nodes[id].children];
  while (stack.length) {
    const n = nodes[stack.pop()!];
    accumulate(acc, n);
    stack.push(...n.children);
  }
  return sorted(acc);
}

