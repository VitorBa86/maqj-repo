import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Layers, LocateFixed, Minus, Plus } from 'lucide-react';
import type { Machine, MachineStatus } from '../data/mockData';
import { PETROLINA_CENTER } from '../data/mockData';
import { cn } from '../lib/format';

/* ─────────────────────────── Pins (Figma: preço + foto redonda) ─────────────────────────── */

const iconCache = new Map<string, L.DivIcon>();
const priceLabel = (v: number) => `R$${v.toLocaleString('pt-BR')}`;

function getPinIcon(m: Machine, status: MachineStatus, active: boolean) {
  const key = `${m.id}|${status}|${active}`;
  const cached = iconCache.get(key);
  if (cached) return cached;
  const dim = status === 'rented' || status === 'maintenance';
  const html = `
    <div class="maqja-pin-inner ${active ? 'is-active' : ''}">
      <span class="pin-price">${priceLabel(m.dailyRate)}</span>
      <img class="pin-photo ${dim ? 'is-rented' : ''}" src="${m.images[0].src}" alt="" draggable="false" />
    </div>`;
  const icon = L.divIcon({ className: 'maqja-pin', html, iconSize: [0, 0], iconAnchor: [0, 0] });
  iconCache.set(key, icon);
  return icon;
}

/* ───────────────────────── Helpers inside the map ───────────────────────── */

function FlyToSelected({ machine, offsetY }: { machine?: Machine; offsetY: number }) {
  const map = useMap();
  useEffect(() => {
    if (!machine) return;
    const target = L.latLng(machine.location.lat, machine.location.lng);
    const zoom = Math.max(map.getZoom(), 13);
    // Desloca o alvo para cima quando há um sheet cobrindo a parte inferior
    const point = map.project(target, zoom).add([0, offsetY / 2]);
    map.flyTo(map.unproject(point, zoom), zoom, { duration: 0.6 });
  }, [machine, map, offsetY]);
  return null;
}

function FitToMachines({ machines, fitKey, padding }: { machines: Machine[]; fitKey: string; padding: [number, number, number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (machines.length === 0) return;
    const bounds = L.latLngBounds(machines.map((m) => [m.location.lat, m.location.lng] as [number, number]));
    map.flyToBounds(bounds, { maxZoom: 13, duration: 0.6, paddingTopLeft: [padding[3], padding[0]], paddingBottomRight: [padding[1], padding[2]] });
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

function Controls({ layer, setLayer, compact, bottomOffset }: { layer: 'sat' | 'map'; setLayer: (l: 'sat' | 'map') => void; compact: boolean; bottomOffset: number }) {
  const map = useMap();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) {
      L.DomEvent.disableClickPropagation(ref.current);
      L.DomEvent.disableScrollPropagation(ref.current);
    }
  }, []);
  const btn = 'grid size-11 place-items-center rounded-full bg-white text-n-800 shadow-[var(--shadow-ds-3)] transition-colors hover:bg-n-50 active:scale-95';
  if (compact) {
    return (
      <div ref={ref} className="pointer-events-auto absolute right-4 z-[500] flex flex-col gap-2" style={{ bottom: bottomOffset + 16 }}>
        <button type="button" className={btn} onClick={() => map.flyTo(PETROLINA_CENTER, 13, { duration: 0.6 })} aria-label="Minha localização">
          <LocateFixed className="size-5 text-green-600" />
        </button>
      </div>
    );
  }
  return (
    <div ref={ref} className="pointer-events-auto absolute right-4 top-4 z-[500] flex flex-col gap-2">
      <div className="glass flex flex-col overflow-hidden rounded-xl">
        <button type="button" className="grid size-10 place-items-center text-n-700 hover:bg-n-50" onClick={() => map.zoomIn()} aria-label="Aproximar">
          <Plus className="size-4" />
        </button>
        <span className="mx-2 h-px bg-n-200" />
        <button type="button" className="grid size-10 place-items-center text-n-700 hover:bg-n-50" onClick={() => map.zoomOut()} aria-label="Afastar">
          <Minus className="size-4" />
        </button>
      </div>
      <button type="button" className={cn('glass rounded-xl', 'grid size-10 place-items-center text-n-700 hover:bg-n-50')} onClick={() => map.flyTo(PETROLINA_CENTER, 13, { duration: 0.6 })} aria-label="Centralizar">
        <LocateFixed className="size-4" />
      </button>
      <button type="button" className={cn('glass rounded-xl grid size-10 place-items-center text-n-700 hover:bg-n-50', layer === 'sat' && 'text-green-600')} onClick={() => setLayer(layer === 'sat' ? 'map' : 'sat')} aria-label="Alternar camada">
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
  /** Controles reduzidos (mobile) */
  compact?: boolean;
  /** Área coberta por overlays, em px: [top, right, bottom, left] */
  padding?: [number, number, number, number];
}

export default function MapView({ machines, statusOf, selectedId, hoveredId, onSelect, fitKey, compact = false, padding = [24, 24, 24, 24] }: Props) {
  const [layer, setLayer] = useState<'sat' | 'map'>('map');
  const selected = useMemo(() => machines.find((m) => m.id === selectedId), [machines, selectedId]);

  return (
    <MapContainer center={PETROLINA_CENTER} zoom={12} zoomControl={false} className="size-full" attributionControl>
      {layer === 'sat' ? (
        <>
          <TileLayer key="sat" attribution="Imagens &copy; Esri" url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" maxZoom={18} />
          <TileLayer key="sat-labels" url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}" maxZoom={18} />
        </>
      ) : (
        <TileLayer key="map" attribution="Mapas &copy; Esri, HERE, Garmin, OpenStreetMap contributors" url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}" maxZoom={19} />
      )}

      {machines.map((m) => {
        const active = m.id === selectedId || m.id === hoveredId;
        return (
          <Marker key={m.id} position={[m.location.lat, m.location.lng]} icon={getPinIcon(m, statusOf(m), active)} zIndexOffset={active ? 1000 : 0} eventHandlers={{ click: () => onSelect(m) }} title={m.name} alt={m.name} />
        );
      })}

      <FlyToSelected machine={selected} offsetY={padding[2]} />
      <FitToMachines machines={machines} fitKey={fitKey} padding={padding} />
      <InvalidateOnResize />
      <Controls layer={layer} setLayer={setLayer} compact={compact} bottomOffset={padding[2]} />
    </MapContainer>
  );
}
