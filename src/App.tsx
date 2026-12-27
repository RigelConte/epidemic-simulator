import { useState } from "react";
import Explorer from "./explorer/Explorer";
import SimulatorView from "./SimulatorView";

type Tab = "explorer" | "simulator";

const TABS: { id: Tab; label: string }[] = [
  { id: "explorer", label: "Outbreak Explorer" },
  { id: "simulator", label: "SIR Simulator" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("explorer");

  return (
    <div className="app">
      <header className="topbar">
        <h1>Epidemic Lab</h1>
        <p>
          Explore real pathogen genomic data on a map and a phylogenetic tree, and model epidemic
          dynamics with the SIR simulator.
        </p>
        <nav className="tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              className={tab === t.id ? "tab active" : "tab"}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main>{tab === "explorer" ? <Explorer /> : <SimulatorView />}</main>
    </div>
  );
}

