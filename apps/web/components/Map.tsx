'use client';

/**
 * Mapa interactivo de canguros (MapLibre GL).
 *
 * Privacidad: el API devuelve lat/lng APROXIMADOS (difuminados a rejilla,
 * ver GEO_BLUR_GRID_METERS en @canguro/shared). Aquí solo pintamos esos
 * puntos aproximados — nunca la ubicación real del canguro.
 *
 * Se importa de forma dinámica con ssr:false desde la página, porque
 * maplibre-gl accede a `window` y al DOM en el constructor del mapa.
 *
 * Sincronización con la lista:
 *  - `selectedId` resalta el pin correspondiente y abre su popup.
 *  - `onSelect` notifica a la página cuando se pulsa un pin.
 *  - `onMoveEnd` informa del centro y radio visibles para re-buscar.
 */
import { useEffect, useRef } from 'react';
import maplibregl, {
  type Map as MlMap,
  type Marker as MlMarker,
  type Popup as MlPopup,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { formatEuros, type LatLng } from '@canguro/shared';
import type { SitterSearchResult } from '../lib/api';

export interface MapProps {
  /** Centro inicial del mapa (Barcelona por defecto desde la página). */
  center: LatLng;
  /** Radio de búsqueda actual en metros (para dibujar el círculo). */
  radiusMeters: number;
  /** Resultados a representar como pins. */
  sitters: SitterSearchResult[];
  /** Canguro seleccionado (resaltado + popup abierto). */
  selectedId?: string | null;
  /** Pin pulsado en el mapa. */
  onSelect?: (sitterId: string | null) => void;
  /** Centro arrastrado: permite "buscar en esta zona". */
  onMoveEnd?: (center: LatLng) => void;
  className?: string;
}

/**
 * Estilo de teselas raster (OpenStreetMap) — gratuito y sin API key.
 * Es el respaldo por defecto para no incurrir en servicios de mapa con coste
 * (regla TIER 1 de control de costes). En producción se puede inyectar un
 * estilo vectorial vía NEXT_PUBLIC_MAP_STYLE_URL (p. ej. MapTiler).
 */
const OSM_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap',
    },
  },
  layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
};

/** Estilo a usar: el de la variable de entorno si existe, o el raster OSM. */
const MAP_STYLE: string | maplibregl.StyleSpecification =
  process.env.NEXT_PUBLIC_MAP_STYLE_URL || OSM_STYLE;

/** ¿El badge indica un canguro verificado? (mini-badge en el pin). */
function isVerified(badges: string[]): boolean {
  return badges.some(
    (b) => b === 'verified' || b === 'identity' || b === 'criminal_clear',
  );
}

/** HTML del pin con precio + mini-badge de verificado. */
function pinHtml(sitter: SitterSearchResult, active: boolean): string {
  const price = formatEuros(sitter.hourlyRate);
  const verified = isVerified(sitter.badges)
    ? `<span class="cg-pin__check" aria-label="Verificado">✓</span>`
    : '';
  return `
    <button type="button" class="cg-pin${active ? ' cg-pin--active' : ''}"
            aria-label="${sitter.firstName}, ${price} por hora">
      ${verified}
      <span class="cg-pin__price">${price}</span>
    </button>`;
}

/** HTML del popup de un canguro. */
function popupHtml(sitter: SitterSearchResult): string {
  const price = formatEuros(sitter.hourlyRate);
  const rating =
    sitter.ratingCount > 0
      ? `<span class="cg-popup__rating">★ ${sitter.ratingAvg.toFixed(1)} (${sitter.ratingCount})</span>`
      : `<span class="cg-popup__rating cg-popup__rating--new">Nuevo</span>`;
  const verified = isVerified(sitter.badges)
    ? `<span class="cg-popup__badge">✓ Verificado</span>`
    : '';
  return `
    <div class="cg-popup">
      <div class="cg-popup__name">${sitter.firstName}</div>
      ${sitter.headline ? `<div class="cg-popup__headline">${sitter.headline}</div>` : ''}
      <div class="cg-popup__meta">${rating}${verified}</div>
      <div class="cg-popup__row">
        <span class="cg-popup__price">${price}<span>/h</span></span>
        <a class="cg-popup__cta" href="/canguro/${sitter.sitterId}">Ver perfil</a>
      </div>
    </div>`;
}

/** Anillo de radio (círculo aproximado) como GeoJSON. */
function radiusCircle(center: LatLng, radiusMeters: number) {
  const points = 64;
  const coords: [number, number][] = [];
  const latRad = (center.lat * Math.PI) / 180;
  const dLat = radiusMeters / 111_320;
  const dLng = radiusMeters / (111_320 * Math.cos(latRad));
  for (let i = 0; i <= points; i++) {
    const theta = (i / points) * 2 * Math.PI;
    coords.push([
      center.lng + dLng * Math.cos(theta),
      center.lat + dLat * Math.sin(theta),
    ]);
  }
  return {
    type: 'Feature' as const,
    geometry: { type: 'Polygon' as const, coordinates: [coords] },
    properties: {},
  };
}

export default function Map({
  center,
  radiusMeters,
  sitters,
  selectedId,
  onSelect,
  onMoveEnd,
  className,
}: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const markersRef = useRef<globalThis.Map<string, MlMarker>>(new globalThis.Map());
  const popupRef = useRef<MlPopup | null>(null);
  const readyRef = useRef(false);

  // Callbacks en refs para no recrear el mapa en cada render.
  const onSelectRef = useRef(onSelect);
  const onMoveEndRef = useRef(onMoveEnd);
  onSelectRef.current = onSelect;
  onMoveEndRef.current = onMoveEnd;

  // ── Inicialización del mapa (una sola vez) ──
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: [center.lng, center.lat],
      zoom: 12,
    });
    mapRef.current = map;

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    map.on('load', () => {
      readyRef.current = true;
      // Capa del radio de búsqueda.
      map.addSource('radius', {
        type: 'geojson',
        data: radiusCircle(center, radiusMeters),
      });
      map.addLayer({
        id: 'radius-fill',
        type: 'fill',
        source: 'radius',
        paint: { 'fill-color': '#FF6B5E', 'fill-opacity': 0.06 },
      });
      map.addLayer({
        id: 'radius-line',
        type: 'line',
        source: 'radius',
        paint: {
          'line-color': '#FF6B5E',
          'line-width': 1.5,
          'line-dasharray': [2, 2],
          'line-opacity': 0.5,
        },
      });
      map.resize();
    });

    // Al soltar el mapa, informamos del nuevo centro (buscar en esta zona).
    map.on('moveend', () => {
      if (!readyRef.current) return;
      const c = map.getCenter();
      onMoveEndRef.current?.({ lat: c.lat, lng: c.lng });
    });

    // Pulsar fondo cierra la selección.
    map.on('click', () => onSelectRef.current?.(null));

    return () => {
      map.remove();
      mapRef.current = null;
      readyRef.current = false;
      markersRef.current.clear();
    };
    // Solo en el montaje: el centro/radio se actualizan en efectos aparte.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Actualiza el círculo de radio cuando cambia centro/radio ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    const src = map.getSource('radius') as maplibregl.GeoJSONSource | undefined;
    src?.setData(radiusCircle(center, radiusMeters));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center.lat, center.lng, radiusMeters]);

  // ── Pinta / refresca los pins de los canguros ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const next = new Set(sitters.map((s) => s.sitterId));

    // Elimina los marcadores que ya no están en los resultados.
    for (const [id, marker] of markersRef.current) {
      if (!next.has(id)) {
        marker.remove();
        markersRef.current.delete(id);
      }
    }

    // Crea / actualiza el resto.
    for (const sitter of sitters) {
      const active = sitter.sitterId === selectedId;
      const existing = markersRef.current.get(sitter.sitterId);

      if (existing) {
        existing.setLngLat([sitter.lng, sitter.lat]);
        const el = existing.getElement().querySelector<HTMLButtonElement>('.cg-pin');
        el?.classList.toggle('cg-pin--active', active);
        continue;
      }

      const el = document.createElement('div');
      el.innerHTML = pinHtml(sitter, active);
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectRef.current?.(sitter.sitterId);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([sitter.lng, sitter.lat])
        .addTo(map);
      markersRef.current.set(sitter.sitterId, marker);
    }
  }, [sitters, selectedId]);

  // ── Abre el popup del canguro seleccionado y centra suavemente ──
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    popupRef.current?.remove();
    popupRef.current = null;

    if (!selectedId) return;
    const sitter = sitters.find((s) => s.sitterId === selectedId);
    if (!sitter) return;

    popupRef.current = new maplibregl.Popup({
      offset: 28,
      closeButton: true,
      className: 'cg-popup-wrap',
      maxWidth: '260px',
    })
      .setLngLat([sitter.lng, sitter.lat])
      .setHTML(popupHtml(sitter))
      .addTo(map);

    map.easeTo({ center: [sitter.lng, sitter.lat], duration: 400 });
  }, [selectedId, sitters]);

  return (
    <div className={className}>
      <div ref={containerRef} className="h-full w-full" />

      {/* Estilos de pins y popups (inyectados con la marca Canguro). */}
      <style jsx global>{`
        .cg-pin {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          padding: 4px 9px;
          border-radius: 9999px;
          background: #ffffff;
          color: #1d2330;
          font-family: var(--font-inter);
          font-size: 13px;
          font-weight: 700;
          line-height: 1;
          border: 1.5px solid #ffe0dc;
          box-shadow: 0 2px 10px -2px rgba(45, 30, 25, 0.28);
          cursor: pointer;
          transition:
            transform 0.12s ease,
            background 0.12s ease,
            color 0.12s ease;
          white-space: nowrap;
        }
        .cg-pin:hover {
          transform: scale(1.06);
          border-color: #ff9d91;
        }
        .cg-pin--active {
          background: #ff6b5e;
          color: #ffffff;
          border-color: #ed5246;
          transform: scale(1.08);
          z-index: 5;
        }
        .cg-pin__check {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 14px;
          height: 14px;
          border-radius: 9999px;
          background: #10b0a0;
          color: #ffffff;
          font-size: 9px;
          font-weight: 800;
        }
        .cg-pin--active .cg-pin__check {
          background: #ffffff;
          color: #ed5246;
        }
        .cg-popup-wrap .maplibregl-popup-content {
          border-radius: 16px;
          padding: 12px 14px;
          box-shadow: 0 12px 32px -8px rgba(45, 30, 25, 0.28);
          font-family: var(--font-inter);
        }
        .cg-popup-wrap .maplibregl-popup-close-button {
          font-size: 18px;
          color: #7c889a;
          padding: 2px 6px;
        }
        .cg-popup__name {
          font-size: 15px;
          font-weight: 800;
          color: #1d2330;
        }
        .cg-popup__headline {
          margin-top: 2px;
          font-size: 12px;
          color: #56627a;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .cg-popup__meta {
          margin-top: 6px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
        }
        .cg-popup__rating {
          color: #c73d33;
          font-weight: 700;
        }
        .cg-popup__rating--new {
          color: #0a8e82;
        }
        .cg-popup__badge {
          color: #0a8e82;
          font-weight: 700;
        }
        .cg-popup__row {
          margin-top: 10px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .cg-popup__price {
          font-size: 16px;
          font-weight: 800;
          color: #ed5246;
        }
        .cg-popup__price span {
          font-size: 11px;
          font-weight: 500;
          color: #7c889a;
        }
        .cg-popup__cta {
          display: inline-flex;
          align-items: center;
          height: 32px;
          padding: 0 12px;
          border-radius: 10px;
          background: #ff6b5e;
          color: #ffffff;
          font-size: 12px;
          font-weight: 700;
          text-decoration: none;
        }
        .cg-popup__cta:hover {
          background: #ed5246;
        }
      `}</style>
    </div>
  );
}
