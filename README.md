# Simulador Epidemiológico SIR

Aplicação web interativa do modelo compartimental **Suscetíveis–Infectados–Recuperados**,
feita com React, TypeScript, Vite e Recharts.

## Recursos

- Controle de população, infectados iniciais, transmissão (β), recuperação (γ) e duração
- Cálculo de R₀, pico de infectados e taxa de ataque
- Gráfico temporal com marcação do pico
- Exportação dos resultados em CSV
- Integração numérica por Runge–Kutta de 4ª ordem, com testes automatizados

## Executar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm test         # testes do modelo
npm run build    # build de produção (pasta dist)
```

## Modelo

```
dS/dt = -β·S·I/N
dI/dt =  β·S·I/N - γ·I
dR/dt =  γ·I
R₀ = β/γ
```

## Roadmap

- Comparação de cenários lado a lado
- Modelos SEIR e intervenções (vacinação, distanciamento)
- Simulação espacial em grade
- Deploy no GitHub Pages

## Licença

MIT

