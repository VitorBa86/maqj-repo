import { useEffect, useMemo, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Layers, LocateFixed, Minus, Plus } from 'lucide-react';
import type { Machine, MachineStatus } from '../data/mockData';
import { PETROLINA_CENTER } from '../data/mockData';
import { categoryIcon, statusColor } from './ui';
import { cn } from '../lib/format';

/* Pins are pure inline HTML/SVG — no <img>, so a broken image can never appear. */
const iconCache = new Map<string, L.DivIcon>();

const svgCache = new Map<string, string>();
const categorySvg = (m: Machine, color: string) => {
  const key = `${m.category}-${color}`;
  if (!svgCache.has(key)) {
    const Icon = categoryIcon[m.category];
    svgCache.set(key, renderToStaticMarkup(<Icon size={15} strokeWidth={2.4} color={color} />));
  }
  return svgCache.get(key)!;
};

const priceLabel = (v: number) => `R$ ${v.toLocaleString('pt-BR')}`;

function getPinIcon(m: Machine, status: MachineStatus, active: boolean) {
  const key = `${m.id}|${status}|${active}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const bg = active ? '#156638' : '#ffffff';
  const fg = active ? '#ffffff' : '#0f172a';
  const iconBg = active ? 'rgba(255,255,255,0.18)' : '#effaf2';
  const iconColor = active ? '#ffffff' : '#1a8043';
  const dimmed = status !== 'available' && !active ? 'opacity:0.8;' : '';

  const html = `
    <div class="maqja-pin-inner ${active ? 'is-active' : ''}" style="${dimmed}">
      <div style="display:flex;align-items:center;gap:6px;padding:4px 10px 4px 4px;border-radius:999px;background:${bg};color:${fg};white-space:nowrap;font:700 13px/1 Inter,system-ui,sans-serif;letter-spacing:-0.01em;">
        <span style="display:grid;place-items:center;width:26px;height:26px;border-radius:999px;background:${iconBg};">${categorySvg(m, iconColor)}</span>
        <span>${priceLabel(m.dailyRate)}</span>
        <span style="width:8px;height:8px;border-radius:999px;background:${statusColor[status]};box-shadow:0 0 0 2px ${active ? 'rgba(255,255,255,0.35)' : '#fff'};"></span>
      </div>
      <div style="width:12px;height:12px;margin-top:-7px;background:${bg};transform:rotate(45deg);border-radius:0 0 3px 0;"></div>
    </div>`;

  const icon = L.divIcon({ className: 'maqja-pin', html, iconSize: [0, 0], iconAnchor: [0, 0] });
  iconCache.set(key, icon);
  return icon;
}

/* ───────────────────────── Helpers inside the map ───────────────────────── */

function FlyToSelected({ machine }: { machine?: Machine }) {
  const map = useMap();
  useEffect(() => {
    if (!machine) return;
    const target = L.latLng(machine.location.lat, machine.location.lng);
    map.flyTo(target, Math.max(map.getZoom(), 13), { duration: 0.6 });
  }, [machine, map]);
  return null;
}

function FitToMachines({ machines, fitKey }: { machines: Machine[]; fitKey: string }) {
  const map = useMap();
  useEffect(() => {
    if (machines.length === 0) return;
    const bounds = L.latLngBounds(machines.map((m) => [m.location.lat, m.location.lng] as [number, number]));
    map.flyToBounds(bounds.pad(0.25), { maxZoom: 14, duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, map]);
  return null;
}

function InvalidateOnResize() {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);
    return () => ro.disconnect();
  }, [map]);
  return null;
}

function Controls({ layer, setLayer }: { layer: 'sat' | 'map'; setLayer: (l: 'sat' | 'map') => void }) {
  const map = useMap();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) {
      L.DomEvent.disableClickPropagation(ref.current);
      L.DomEvent.disableScrollPropagation(ref.current);
    }
  }, []);
  const btn = 'grid size-10 place-items-center text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900';
  return (
    <div ref={ref} className="pointer-events-auto absolute right-4 top-4 z-[500] flex flex-col gap-2">
      <div className="glass flex flex-col overflow-hidden rounded-xl">
        <button type="button" className={btn} onClick={() => map.zoomIn()} aria-label="Aproximar">
          <Plus className="size-4" />
        </button>
        <span className="mx-2 h-px bg-slate-200" />
        <button type="button" className={btn} onClick={() => map.zoomOut()} aria-label="Afastar">
          <Minus className="size-4" />
        </button>
      </div>
      <button
        type="button"
        className={cn('glass rounded-xl', btn)}
        onClick={() => map.flyTo(PETROLINA_CENTER, 13, { duration: 0.6 })}
        aria-label="Centralizar em Petrolina"
        title="Centralizar"
      >
        <LocateFixed className="size-4" />
      </button>
      <button
        type="button"
        className={cn('glass rounded-xl', btn, layer === 'map' && 'text-brand-600')}
        onClick={() => setLayer(layer === 'sat' ? 'map' : 'sat')}
        aria-label="Alternar camada do mapa"
        title={layer === 'sat' ? 'Ver mapa' : 'Ver satélite'}
      >
        <Layers className="size-4" />
      </button>
    </div>
  );
}

/* ─────────────────────────────── Component ─────────────────────────────── */

interface Props {
  machines: Machine[];
  statusOf: (m: Machine) => MachineStatus;
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (m: Machine) => void;
  fitKey: string;
}

export default function MapView({ machines, statusOf, selectedId, hoveredId, onSelect, fitKey }: Props) {
  const [layer, setLayer] = useState<'sat' | 'map'>('sat');
  const selected = useMemo(() => machines.find((m) => m.id === selectedId), [machines, selectedId]);

  return (
    <MapContainer center={PETROLINA_CENTER} zoom={12} zoomControl={false} className="size-full" attributionControl>
      {layer === 'sat' ? (
        <>
          <TileLayer
            key="sat"
            attribution="Imagens &copy; Esri"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            maxZoom={18}
          />
          <TileLayer
            key="sat-labels"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
            maxZoom={18}
          />
        </>
      ) : (
        <TileLayer
          key="map"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CARTO'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          maxZoom={19}
        />
      )}

      {machines.map((m) => {
        const active = m.id === selectedId || m.id === hoveredId;
        return (
          <Marker
            key={m.id}
            position={[m.location.lat, m.location.lng]}
            icon={getPinIcon(m, statusOf(m), active)}
            zIndexOffset={active ? 1000 : 0}
            eventHandlers={{ click: () => onSelect(m) }}
            title={m.name}
            alt={m.name}
          />
        );
      })}

      <FlyToSelected machine={selected} />
      <FitToMachines machines={machines} fitKey={fitKey} />
      <InvalidateOnResize />
      <Controls layer={layer} setLayer={setLayer} />
    </MapContainer>
  );
}
