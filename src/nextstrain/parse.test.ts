import { describe, expect, it } from "vitest";
import { buildColorScale, countTips, formatYear, parseDataset, subtreeIds } from "./parse";
import type { RawDataset } from "./types";

const attrs = (date: number, country: string, region = "Asia") => ({
  num_date: { value: date },
  country: { value: country },
  region: { value: region },
});

const raw: RawDataset = {
  meta: {
    title: "Test virus",
    colorings: [
      { key: "country", type: "categorical" },
      { key: "region", type: "categorical" },
    ],
    geo_resolutions: [
      { key: "country", demes: { Brazil: { latitude: -10, longitude: -53 }, India: { latitude: 21, longitude: 78 } } },
    ],
  },
  tree: {
    name: "root",
    node_attrs: attrs(2000, "Brazil"),
    children: [
      { name: "A", node_attrs: attrs(2010, "Brazil"), branch_attrs: { mutations: { nuc: ["A1T", "C2G"] } } },
      {
        name: "internal",
        node_attrs: attrs(2005, "India"),
        children: [
          { name: "B", node_attrs: attrs(2015, "India") },
          { name: "C", node_attrs: attrs(2020, "Brazil") },
        ],
      },
    ],
  },
};

describe("parseDataset", () => {
  const data = parseDataset(raw);

  it("flattens the tree and counts tips", () => {
    expect(data.nodes).toHaveLength(5);
    expect(data.tipCount).toBe(3);
    expect(data.nodes[data.root].tipCount).toBe(3);
  });

  it("lays out tips evenly on [0, 1] and centers parents", () => {
    const tips = data.nodes.filter((n) => n.isTip).map((n) => n.y);
    expect(tips).toEqual([0, 0.5, 1]);
    expect(data.nodes.find((n) => n.name === "internal")!.y).toBe(0.75);
  });

  it("uses decimal-year dates for x and tracks the sampled range", () => {
    expect(data.xMin).toBe(2010);
    expect(data.xMax).toBe(2020);
  });

  it("clamps ancestors older than the first sample to the left edge", () => {
    expect(data.nodes[data.root].x).toBe(2010);
  });

  it("reads mutations and geography", () => {
    expect(data.nodes.find((n) => n.name === "A")!.mutations).toBe(2);
    expect(data.geo.country.Brazil).toEqual({ lat: -10, lng: -53 });
  });
});

describe("tree helpers", () => {
  const data = parseDataset(raw);

  it("returns the subtree of a node", () => {
    const internal = data.nodes.find((n) => n.name === "internal")!;
    expect(subtreeIds(data.nodes, internal.id)).toHaveLength(3);
  });

  it("counts tips per place up to a cutoff date", () => {
    const all = data.nodes.map((n) => n.id);
    expect(countTips(data.nodes, all, "country")).toEqual({ Brazil: 2, India: 1 });
    expect(countTips(data.nodes, all, "country", 2012)).toEqual({ Brazil: 1 });
  });

  it("ranks colors by frequency", () => {
    const { colors, legend } = buildColorScale(data.nodes, "country");
    expect(legend[0]).toEqual({ value: "Brazil", count: 2 });
    expect(colors.has("India")).toBe(true);
  });

  it("formats decimal years", () => {
    expect(formatYear(2016.5)).toBe("2016-07");
  });
});


