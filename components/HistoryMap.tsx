"use client";

import { MapContainer, GeoJSON, Marker, Popup } from "react-leaflet";
import type { Feature, FeatureCollection } from "geojson";
import { divIcon } from "leaflet";
import type { Polity } from "@/lib/types";

interface HistoryMapProps {
  regions: FeatureCollection;
  divergencePoint?: { lat: number; lng: number; label: string } | null;
  onSelectPolity?: (polity: Polity) => void;
}

const divergenceIcon = divIcon({
  className: "",
  html: `<div style="
    width: 14px;
    height: 14px;
    border-radius: 999px;
    background: #D4AF5C;
    box-shadow: 0 0 0 4px rgba(212,175,92,0.25), 0 0 12px rgba(212,175,92,0.8);
    border: 2px solid #14171F;
  "></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export default function HistoryMap({
  regions,
  divergencePoint,
  onSelectPolity,
}: HistoryMapProps) {
  const style = (feature?: Feature) => {
    const color = (feature?.properties as { color?: string })?.color ?? "#8A8272";
    return {
      fillColor: color,
      fillOpacity: 0.55,
      weight: 1,
      color: "#14171F",
      opacity: 0.9,
    };
  };

  return (
    <MapContainer
      center={[47.5, 3.0]}
      zoom={5}
      minZoom={3}
      maxZoom={8}
      scrollWheelZoom
      style={{ height: "100%", width: "100%", background: "#10131A" }}
      attributionControl={false}
    >
      <GeoJSON
        data={regions}
        style={style}
        onEachFeature={(feature, layer) => {
          const props = feature.properties as Polity | undefined;
          if (!props) return;
          layer.bindTooltip(
            `<strong>${props.name}</strong><br/>${props.ruler} · House of ${props.dynasty}`,
            { sticky: true }
          );
          layer.on("click", () => {
            if (onSelectPolity) onSelectPolity(props);
          });
        }}
      />
      {divergencePoint && (
        <Marker
          position={[divergencePoint.lat, divergencePoint.lng]}
          icon={divergenceIcon}
        >
          <Popup>{divergencePoint.label}</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
