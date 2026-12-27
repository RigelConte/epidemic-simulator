# Epidemic Simulator (SIR)

An interactive web app for the **Susceptible–Infected–Recovered (SIR)** compartmental model,
built with React, TypeScript, Vite, and Recharts.

## Features

- Adjustable population, initial infected, transmission rate (β), recovery rate (γ), and duration
- Live calculation of R₀, peak infections, and attack rate
- Time-series chart with the epidemic peak highlighted
- CSV export of simulation results
- 4th-order Runge–Kutta numerical integration, covered by automated tests

## Getting Started

```bash
npm install
npm run dev      # start the development server
npm test         # run the model tests
npm run build    # production build (output in dist/)
```

## The Model

```
dS/dt = -β·S·I/N
dI/dt =  β·S·I/N - γ·I
dR/dt =  γ·I
R₀ = β/γ
```

Where `S`, `I`, and `R` are the susceptible, infected, and recovered counts, and `N` is the total
population. An epidemic occurs when R₀ > 1.

## Roadmap

- Side-by-side scenario comparison
- SEIR model and interventions (vaccination, social distancing)
- Spatial grid simulation
- Deployment to GitHub Pages

## License

MIT

