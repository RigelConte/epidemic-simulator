import { useEffect } from "react";
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export interface Place {
  name: string;
  lat: number;
  lng: number;
  count: number;
}

interface Props {
  places: Place[];
  selected: string | null;
  onSelect: (name: string | null) => void;
  /** Changes when the dataset / resolution changes so the view re-fits. */
  fitKey: string;
}

function FitBounds({ places, fitKey }: { places: Place[]; fitKey: string }) {
  const map = useMap();
  useEffect(() => {
    if (!places.length) return;
    map.fitBounds(
      places.map((p) => [p.lat, p.lng] as [number, number]),
      { padding: [30, 30], maxZoom: 4 },
    );
    // Only re-fit when the dataset or resolution changes, not on every filter tweak.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, map]);
  return null;
}

export default function MapView({ places, selected, onSelect, fitKey }: Props) {
  return (
    <MapContainer center={[20, 0]} zoom={2} minZoom={1} className="map" worldCopyJump>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds places={places} fitKey={fitKey} />
      {places.map((p) => {
        const isSelected = p.name === selected;
        return (
          <CircleMarker
            key={p.name}
            center={[p.lat, p.lng]}
            radius={Math.min(30, 4 + 2.2 * Math.sqrt(p.count))}
            pathOptions={{
              color: isSelected ? "#f59e0b" : "#be123c",
              fillColor: isSelected ? "#f59e0b" : "#f43f5e",
              fillOpacity: 0.55,
              weight: isSelected ? 3 : 1,
            }}
            eventHandlers={{ click: () => onSelect(isSelected ? null : p.name) }}
          >
            <Tooltip>
              {p.name}: {p.count.toLocaleString("en-US")} sequences
            </Tooltip>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}

