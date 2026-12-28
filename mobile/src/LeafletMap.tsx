import { divIcon } from "leaflet";
import { AttributionControl, CircleMarker, MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./map.css";
import type { Cell } from "./api";

// Inline pins avoid remote icon downloads and keep the native marker colors.
function pin(color: string) {
  return divIcon({
    className: "prakriti-pin",
    iconSize: [30, 40],
    iconAnchor: [15, 39],
    popupAnchor: [0, -35],
    html: `<svg width="30" height="40" viewBox="0 0 30 40" aria-hidden="true">
      <path fill="${color}" stroke="white" stroke-width="2" d="M15 39S1 24 1 15a14 14 0 1 1 28 0C29 24 15 39 15 39Z"/>
      <circle cx="15" cy="15" r="5" fill="white"/>
    </svg>`,
  });
}

const finds = pin("#11694F");
const quizzes = pin("#CC6C1C");

export default function LeafletMap({ cells, embedded = false }: { cells: Cell[]; embedded?: boolean }) {
  return (
    <MapContainer
      className="discovery-map"
      style={embedded ? { position: "fixed", inset: 0 } : { height: "100%", width: "100%" }}
      bounds={cells.map((p) => [p.lat, p.lng])}
      boundsOptions={{ maxZoom: 13, padding: [28, 42] }}
      attributionControl={false}
    >
      <AttributionControl prefix={false} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        referrerPolicy={embedded ? "no-referrer" : "strict-origin-when-cross-origin"}
        updateWhenIdle
      />
      {cells.map(({ lat, lng, count, byCategory, quizCount }, i) => {
        const key = lat + "," + lng;
        const label =
          "Area " +
          (i + 1) +
          " · " +
          (byCategory ? count + (count === 1 ? " find" : " finds") : "Quiz area") +
          (quizCount ? " · " + quizCount + " quiz attempts" : "");
        const popup = (
          <Popup>
            <strong>{label}</strong>
            {byCategory ? (
              Object.entries(byCategory).map(([category, n]) => (
                <div key={category}>
                  {category.toLowerCase()} · {n}
                </div>
              ))
            ) : (
              <div>Quiz area</div>
            )}
          </Popup>
        );
        return embedded ? (
          <Marker key={key} position={[lat, lng]} icon={byCategory ? finds : quizzes} title={label}>
            {popup}
          </Marker>
        ) : (
          <CircleMarker key={key} radius={10} center={[lat, lng]} color={byCategory ? "#11694F" : "#CC6C1C"}>
            {popup}
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
