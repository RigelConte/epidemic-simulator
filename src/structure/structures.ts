/**
 * Experimental 3D structures (RCSB Protein Data Bank) mapped to Nextstrain builds.
 *
 * `gene` is the gene name used in the build's amino-acid mutations. `chains` lists every
 * PDB chain carrying that protein (identical copies share one set of mutations) and `range`
 * is the residue interval with modeled coordinates in the entry.
 */
export interface StructureProtein {
  gene: string;
  label: string;
  chains: string[];
  range: [number, number];
  color: string;
}

export interface VirusStructure {
  pdbId: string;
  /** Load biological assembly 1 (e.g. the full trimer) instead of the asymmetric unit. */
  assembly?: boolean;
  title: string;
  /** What the structure shows and how well it represents the build. */
  note: string;
  proteins: StructureProtein[];
}

export const STRUCTURES: Record<string, VirusStructure> = {
  zika: {
    pdbId: "5IRE",
    title: "Zika virion (cryo-EM)",
    note: "Envelope (E) and membrane (M) proteins of the mature virion, one asymmetric unit.",
    proteins: [
      { gene: "ENV", label: "Envelope protein E", chains: ["A", "C", "E"], range: [1, 501], color: "#38bdf8" },
    ],
  },
  ebola: {
    pdbId: "5JQ3",
    assembly: true,
    title: "Ebola glycoprotein GP",
    note: "Surface glycoprotein trimer: three GP1/GP2 units (GP1 chain A, GP2 chain B).",
    proteins: [
      { gene: "GP", label: "Glycoprotein GP1/GP2", chains: ["A", "B"], range: [32, 631], color: "#4ade80" },
    ],
  },
  measles: {
    pdbId: "2RKC",
    title: "Measles virus hemagglutinin (H)",
    note: "Receptor-binding head domain (residues 189–606) of the H protein.",
    proteins: [{ gene: "H", label: "Hemagglutinin H", chains: ["A"], range: [189, 606], color: "#a78bfa" }],
  },
  dengue_all: {
    pdbId: "1OAN",
    title: "Dengue virus 2 envelope protein",
    note: "Serotype 2 ectodomain. Numbering is approximate for the other serotypes.",
    proteins: [{ gene: "E", label: "Envelope protein E", chains: ["A", "B"], range: [1, 394], color: "#f59e0b" }],
  },
  "mpox_clade-IIb": {
    pdbId: "1YPY",
    title: "Vaccinia L1 (mpox OPG099 homolog)",
    note: "Vaccinia virus L1 protein, the closest experimental structure to mpox OPG099. Numbering is approximate.",
    proteins: [{ gene: "OPG099", label: "L1 / OPG099", chains: ["A", "B"], range: [4, 185], color: "#fb7185" }],
  },
  flu_seasonal_h3n2_ha_2y: {
    pdbId: "4FNK",
    title: "Influenza H3 hemagglutinin",
    note: "A/Hong Kong/1/1968 (H3N2) trimer. Residue numbering follows the build's HA1/HA2 genes.",
    proteins: [
      { gene: "HA1", label: "HA1 (head)", chains: ["A", "C", "E"], range: [9, 326], color: "#2dd4bf" },
      { gene: "HA2", label: "HA2 (stalk)", chains: ["B", "D", "F"], range: [1, 172], color: "#818cf8" },
    ],
  },
};

export const pdbFileUrl = (id: string, assembly = false) =>
  `https://files.rcsb.org/download/${id}.${assembly ? "pdb1" : "pdb"}`;
export const pdbPageUrl = (id: string) => `https://www.rcsb.org/structure/${id}`;




