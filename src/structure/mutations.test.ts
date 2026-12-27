import { describe, expect, it } from "vitest";
import type { TreeNode } from "../nextstrain/types";
import { descendantMutations, parseMutation, pathMutations } from "./mutations";

function node(id: number, parent: number, children: number[], aa: TreeNode["aa"] = {}): TreeNode {
  return { id, name: `n${id}`, parent, children, x: 0, y: 0, isTip: !children.length, attrs: {}, mutations: 0, aa, tipCount: 1 };
}

// 0 (root) -> 1 {E:V10I} -> 2 {E:I10L, E:A50T}, 3 {E:K99R}
const nodes = [
  node(0, -1, [1]),
  node(1, 0, [2, 3], { E: ["V10I"] }),
  node(2, 1, [], { E: ["I10L", "A50T"] }),
  node(3, 1, [], { E: ["K99R"] }),
];

describe("amino-acid mutation mapping", () => {
  it("parses substitutions and rejects malformed ones", () => {
    expect(parseMutation("E", "V120I")).toEqual({ gene: "E", ref: "V", pos: 120, alt: "I" });
    expect(parseMutation("E", "120")).toBeNull();
  });

  it("accumulates the path from the root and merges repeated sites", () => {
    const muts = pathMutations(nodes, 2);
    expect(muts.map((m) => `${m.ref}${m.pos}${m.alt}`)).toEqual(["V10L", "A50T"]);
    expect(muts[0].branches).toBe(2);
  });

  it("collects descendant substitutions without the stem branch", () => {
    const muts = descendantMutations(nodes, 1);
    expect(muts.map((m) => m.pos)).toEqual([10, 50, 99]);
    expect(descendantMutations(nodes, 2)).toEqual([]);
  });
});

