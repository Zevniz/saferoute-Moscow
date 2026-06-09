import { Layer, Marker, Source } from "react-map-gl/maplibre";

import { getCrossingColor, getCrossingIcon, getCrossingLabel } from "../lib/crossing-utils";

export function MapOverlays({ animatedRoute, destination, layerOptions, originMarker, selectedRoute, sidewalkCells }) {
  return (
    <>
      {layerOptions.sidewalkQuality && sidewalkCells?.features?.length ? (
        <Source id="sidewalk-quality" type="geojson" data={sidewalkCells}>
          <Layer
            id="sidewalk-quality-fill"
            type="fill"
            paint={{
              "fill-color": [
                "case",
                ["<", ["get", "quality_score"], 55],
                "#ff453a",
                ["<", ["get", "quality_score"], 75],
                "#ffcc00",
                "#34c759",
              ],
              "fill-opacity": 0.22,
            }}
          />
          <Layer
            id="sidewalk-quality-line"
            type="line"
            paint={{
              "line-color": "#0070eb",
              "line-width": 1,
              "line-opacity": 0.18,
            }}
          />
        </Source>
      ) : null}

      {animatedRoute && layerOptions.route ? (
        <Source id="active-route" type="geojson" data={animatedRoute}>
          <Layer
            id="route-shadow"
            type="line"
            layout={{ "line-join": "round", "line-cap": "round" }}
            paint={{
              "line-color": "#0058bc",
              "line-width": layerOptions.routeEmphasis ? 12 : 8,
              "line-opacity": layerOptions.routeEmphasis ? 0.14 : 0.08,
            }}
          />
          <Layer
            id="route-core"
            type="line"
            layout={{ "line-join": "round", "line-cap": "round" }}
            paint={{
              "line-color": "#0070eb",
              "line-width": layerOptions.routeEmphasis ? 4.8 : 3.6,
              "line-opacity": 0.96,
            }}
          />
        </Source>
      ) : null}

      {selectedRoute?.properties?.crossings && layerOptions.route ? (
        <>
          {selectedRoute.properties.crossings.map((crossing, index) => (
            <Marker key={`crossing-${index}`} longitude={crossing.lon} latitude={crossing.lat}>
              <div
                className="crossing-marker"
                style={{
                  backgroundColor: getCrossingColor(crossing.type),
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "14px",
                  border: "2px solid white",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                  cursor: "pointer",
                }}
                title={getCrossingLabel(crossing.type)}
              >
                {getCrossingIcon(crossing.type)}
              </div>
            </Marker>
          ))}
        </>
      ) : null}

      {layerOptions.pins ? (
        <Marker longitude={originMarker.lon} latitude={originMarker.lat}>
          <div className="relative">
            {layerOptions.gpsAccuracy ? <div className="origin-ping" /> : null}
            <div className="relative h-3 w-3 rounded-full bg-primary shadow-[0_0_0_10px_rgba(0,88,188,0.18)]" />
          </div>
        </Marker>
      ) : null}

      {destination && layerOptions.pins ? (
        <Marker longitude={destination.lon} latitude={destination.lat}>
          <div className="h-3 w-3 rounded-[4px] bg-error shadow-[0_0_0_10px_rgba(186,26,26,0.14)]" />
        </Marker>
      ) : null}
    </>
  );
}
