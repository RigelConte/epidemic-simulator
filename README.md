# Epidemic Lab

An interactive web app for exploring **real pathogen genomic data** and modeling epidemic dynamics.
Built with React, TypeScript, Vite, Leaflet, and Recharts.

## Outbreak Explorer

Pick a virus and explore its public [Nextstrain](https://nextstrain.org) build:

- **Phylogenetic tree** drawn on a time axis, colored by clade, region, country, or host
- **Occurrence map** with markers sized by number of sequences per country/region/division
- **Linked views**: click a map marker to highlight its sequences on the tree, or click a branch
  to select a clade and see where it circulates
- **Time slider** to replay the spread of the pathogen up to any sampling date
- Clade details: sampling window and number of mutations on its stem branch

Available builds: Zika, Ebola, Measles, Dengue, Mpox (clade IIb), and seasonal Influenza A/H3N2.
Data is fetched at runtime from `data.nextstrain.org` and parsed in the browser (no backend needed).

## SIR Simulator

Compartmental Susceptible–Infected–Recovered model with:

- Adjustable population, initial infected, transmission (β), recovery (γ), and duration
- Illustrative disease presets (seasonal flu, COVID-19, measles)
- Baseline comparison: pin a run and overlay it on new runs, with per-metric deltas
- R₀, peak infections, attack rate, and CSV export
- 4th-order Runge–Kutta integration, covered by automated tests

```
dS/dt = -β·S·I/N
dI/dt =  β·S·I/N - γ·I
dR/dt =  γ·I
R₀ = β/γ
```

## Getting Started

```bash
npm install
npm run dev      # start the development server
npm test         # run the unit tests
npm run build    # production build (output in dist/)
```

## Project Structure

```
src/
  nextstrain/    Dataset types, parser, tree helpers, and data-fetching hook
  explorer/      Outbreak Explorer (map, tree, linked selection)
  components/    SIR simulator UI components
  sir.ts         SIR model and numerical integration
```

## Data Sources and Credits

- Genomic data and phylogenies: [Nextstrain](https://nextstrain.org) public builds. See each build
  for data provenance, authors, and license terms.
- Map tiles: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.

## Roadmap

- SEIR model and interventions (vaccination, social distancing)
- Fit the simulator to observed case counts
- Frequency-over-time charts per clade
- Tree zoom, tip search, and mutation viewer
- Deployment to GitHub Pages

## License

MIT

