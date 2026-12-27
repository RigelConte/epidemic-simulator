export interface VirusOption {
  id: string;
  name: string;
  note: string;
}

/** Public Nextstrain builds served from data.nextstrain.org. */
export const VIRUSES: VirusOption[] = [
  { id: "zika", name: "Zika virus", note: "Global phylogeny, 2013 onward" },
  { id: "ebola", name: "Ebola virus", note: "West Africa outbreak (2013–2016)" },
  { id: "measles", name: "Measles virus", note: "Genotype D8 and others" },
  { id: "dengue_all", name: "Dengue virus", note: "All serotypes" },
  { id: "mpox_clade-IIb", name: "Mpox virus (clade IIb)", note: "Global lineage B.1 and descendants" },
  { id: "flu_seasonal_h3n2_ha_2y", name: "Influenza A/H3N2", note: "Seasonal, HA segment, last 2 years" },
];

