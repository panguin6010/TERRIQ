"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource, Map as MapLibreMap, StyleSpecification } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { Lens } from "../Lens";
import { useLanguage } from "@/i18n/context";
import type { PlotResult } from "@/search/types";
import { SwissBuildingsLayer } from "./swissbuildings";

const STYLE = "https://vectortiles.geo.admin.ch/styles/ch.swisstopo.lightbasemap.vt/style.json";
const AERIAL = "https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{x}/{y}.jpeg";
const EMPTY: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };
const COLOR: maplibregl.ExpressionSpecification = ["match", ["get", "verdict"], "match", "#1f9d55", "#e08a00"];

export interface MapPadding { left: number; right: number; top: number; bottom: number }
interface Props {
  plots: PlotResult[];
  outlines: GeoJSON.FeatureCollection;
  /** A plot opened from the shortlist can be outside the results. */
  extraOutline: GeoJSON.FeatureCollection | null;
  selected: { id: string; center: [number, number] | null } | null;
  hovered: string | null;
  padding: MapPadding;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
}

// The bundler cannot follow the worker inside the package, so it is served as a file. See scripts/copy-assets.mjs.
maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function prepareStyle(style: StyleSpecification): StyleSpecification {
  const firstLabel = style.layers.findIndex((layer) => layer.type === "symbol");
  const base = Object.keys(style.sources).find((id) => id.startsWith("base"))!;
  const at = firstLabel < 0 ? style.layers.length : firstLabel;
  style.sources.aerial = { type: "raster", tiles: [AERIAL], tileSize: 256, maxzoom: 20, attribution: "© swisstopo" };
  style.sources.plots = { type: "geojson", data: EMPTY, promoteId: "id" };
  style.sources.points = { type: "geojson", data: EMPTY, promoteId: "id" };
  style.sources.selected = { type: "geojson", data: EMPTY };
  const active: maplibregl.ExpressionSpecification = ["boolean", ["feature-state", "hover"], false];
  style.layers.splice(at, 0,
    { id: "aerial", type: "raster", source: "aerial", layout: { visibility: "none" } },
    { id: "plots-fill", type: "fill", source: "plots", minzoom: 12, paint: { "fill-color": COLOR, "fill-opacity": ["case", active, 0.6, 0.36] } },
    { id: "plots-line", type: "line", source: "plots", minzoom: 12, paint: { "line-color": COLOR, "line-width": ["case", active, 3, 1.75] } },
    { id: "selected-fill", type: "fill", source: "selected", paint: { "fill-color": "#0a6cff", "fill-opacity": 0.3 } },
    { id: "selected-glow", type: "line", source: "selected", paint: { "line-color": "#ffffff", "line-width": 7, "line-opacity": 0.9 } },
    { id: "selected-line", type: "line", source: "selected", paint: { "line-color": "#0a6cff", "line-width": 3.5 } },
    {
      id: "blocks", type: "fill-extrusion", source: base, "source-layer": "building", minzoom: 13.5,
      paint: {
        "fill-extrusion-color": "#eceef1", "fill-extrusion-vertical-gradient": true, "fill-extrusion-opacity": 0.92,
        "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
        "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 13.5, 0, 14.5, ["coalesce", ["get", "render_height"], 6]],
      },
    },
  );
  style.layers.push({
    id: "points", type: "circle", source: "points", maxzoom: 15,
    paint: { "circle-color": COLOR, "circle-radius": ["case", active, 9, 6.5], "circle-stroke-color": "#fff", "circle-stroke-width": 2 },
  });
  return style;
}

export function PlotMap({ plots, outlines, extraOutline, selected, hovered, padding, onSelect, onHover }: Props) {
  const { t } = useLanguage();
  const container = useRef<HTMLDivElement>(null);
  const kind = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [failed, setFailed] = useState(false);
  const [aerial, setAerial] = useState(false);
  const [view, setView] = useState({ bearing: -18, tilted: true });
  const callbacks = useRef({ onSelect, onHover });
  const paddingRef = useRef(padding);
  useEffect(() => {
    callbacks.current = { onSelect, onHover };
    paddingRef.current = padding;
  });

  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      const response = await fetch(STYLE);
      if (!response.ok) throw new Error(`Map style: HTTP ${response.status}`);
      const style = prepareStyle((await response.json()) as StyleSpecification);
      if (cancelled) return;
      const created = new maplibregl.Map({
        container: container.current!, style, center: [7.9455, 47.2885], zoom: 15.7, pitch: 58, bearing: -18, maxPitch: 72, minZoom: 6.5,
        maxBounds: [[4.8, 45.2], [11.6, 48.4]], attributionControl: false, canvasContextAttributes: { antialias: true },
      });
      mapRef.current = created;
      created.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
      created.touchZoomRotate.enable();
      let hoveredId: string | null = null;
      const hover = (id: string | null) => {
        if (id === hoveredId) return;
        hoveredId = id;
        created.getCanvas().style.cursor = id ? "pointer" : "";
        callbacks.current.onHover(id);
      };
      const layers = ["points", "plots-fill"];
      const idAt = (point: maplibregl.Point) => (created.queryRenderedFeatures(point, { layers })[0]?.properties.id as string | undefined) ?? null;
      created.on("mousemove", (event) => hover(idAt(event.point)));
      created.on("mouseout", () => hover(null));
      created.on("click", (event) => {
        const id = idAt(event.point);
        if (id) callbacks.current.onSelect(id);
      });
      const onView = () => setView({ bearing: created.getBearing(), tilted: created.getPitch() > 5 });
      created.on("rotateend", onView);
      created.on("pitchend", onView);
      created.on("load", () => {
        if (cancelled) return;
        created.setLight({ anchor: "map", color: "#ffffff", intensity: 0.22, position: [1.3, 215, 40] });
        const roofs = new SwissBuildingsLayer();
        roofs.onCovered = (coordinates, radius) => created.setFilter("blocks", [">", ["distance", { type: "Point", coordinates }], radius]);
        created.addLayer(roofs, created.getStyle().layers.find((layer) => layer.type === "symbol")?.id);
        setMap(created);
      });
    };
    start().catch((error) => {
      console.error(error);
      if (!cancelled) setFailed(true);
    });
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!map) return;
    const verdicts = new Map(plots.map((plot) => [plot.id, plot.verdict]));
    const withVerdict = outlines.features.map((feature) => ({ ...feature, properties: { id: feature.id, verdict: verdicts.get(String(feature.id)) } }));
    (map.getSource("plots") as GeoJSONSource).setData({ ...outlines, features: withVerdict });
    (map.getSource("points") as GeoJSONSource).setData({
      type: "FeatureCollection",
      features: plots.map((plot) => ({ type: "Feature", id: plot.id, properties: { id: plot.id, verdict: plot.verdict }, geometry: { type: "Point", coordinates: plot.center } })),
    });
    if (plots.length === 0) return;
    const bounds = new maplibregl.LngLatBounds();
    for (const plot of plots) bounds.extend(plot.center);
    map.fitBounds(bounds, { padding: withMargin(paddingRef.current), pitch: 45, bearing: map.getBearing(), maxZoom: 16.5, duration: calm() ? 0 : 1800 });
  }, [map, plots, outlines]);

  const selectedId = selected?.id ?? null;
  const selectedCenter = selected?.center ?? null;
  useEffect(() => {
    if (!map) return;
    const features = [...outlines.features, ...(extraOutline?.features ?? [])].filter((feature) => feature.id === selectedId).slice(0, 1);
    map.setFilter("plots-fill", selectedId ? ["!=", ["get", "id"], selectedId] : null);
    (map.getSource("selected") as GeoJSONSource).setData({ type: "FeatureCollection", features });
  }, [map, selectedId, outlines, extraOutline]);

  useEffect(() => {
    if (!map || !selectedId || !selectedCenter) return;
    map.flyTo({
      center: selectedCenter, zoom: Math.max(17, map.getZoom()), pitch: Math.max(map.getPitch(), 52), padding: paddingRef.current,
      duration: calm() ? 0 : 1600, essential: true,
    });
    // The centre belongs to the id, so a new array with the same plot must not move the map again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, selectedId, selectedCenter?.[0], selectedCenter?.[1]]);

  useEffect(() => {
    if (!map || !hovered) return;
    const targets = ["plots", "points"].map((source) => ({ source, id: hovered }));
    for (const target of targets) map.setFeatureState(target, { hover: true });
    return () => {
      if (mapRef.current) for (const target of targets) map.setFeatureState(target, { hover: false });
    };
  }, [map, hovered]);

  const toggleAerial = (next: boolean) => {
    setAerial(next);
    map?.setLayoutProperty("aerial", "visibility", next ? "visible" : "none");
  };
  const ease = (options: maplibregl.EaseToOptions) => map?.easeTo({ ...options, duration: calm() ? 0 : 500 });

  return (
    <div className="map-root">
      <div ref={container} className="map-canvas" />
      {failed && <p className="map-failed" role="alert">{t.mapFailed}</p>}
      <div className="map-controls" style={{ right: `calc(var(--gap) + ${padding.right > 60 ? "var(--inspector) + var(--gap)" : "0px"})` }}>
        <Lens of={kind} />
        <Lens of={stack} />
        <div ref={kind} className="glass capsule segmented" role="group">
          <button type="button" aria-pressed={!aerial} onClick={() => toggleAerial(false)}>{t.map}</button>
          <button type="button" aria-pressed={aerial} onClick={() => toggleAerial(true)}>{t.aerial}</button>
        </div>
        <div ref={stack} className="glass capsule control-stack">
          <button type="button" aria-label={t.zoomIn} title={t.zoomIn} onClick={() => ease({ zoom: map!.getZoom() + 1 })}><Icon path="M12 5v14M5 12h14" /></button>
          <button type="button" aria-label={t.zoomOut} title={t.zoomOut} onClick={() => ease({ zoom: map!.getZoom() - 1 })}><Icon path="M5 12h14" /></button>
          <button type="button" aria-pressed={view.tilted} className="text-control" onClick={() => { ease({ pitch: view.tilted ? 0 : 58 }); setView({ ...view, tilted: !view.tilted }); }}>{t.tilt}</button>
          <button type="button" aria-label={t.north} title={t.north} onClick={() => { ease({ bearing: 0 }); setView({ ...view, bearing: 0 }); }}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden style={{ transform: `rotate(${-view.bearing}deg)` }}><path d="M12 3l4 9H8z" fill="#ff3b30" /><path d="M12 21l4-9H8z" fill="currentColor" opacity=".45" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

function withMargin({ left, right, top, bottom }: MapPadding): MapPadding {
  return { left: left + 50, right: right + 50, top: top + 60, bottom: bottom + 60 };
}

function Icon({ path }: { path: string }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={path} /></svg>;
}
