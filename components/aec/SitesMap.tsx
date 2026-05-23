'use client';
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { sites } from '@/lib/mock/data';

export function SitesMap() {
  return (
    <div className="h-80 rounded-xl overflow-hidden border border-ink-200 dark:border-ink-700 relative">
      <MapContainer
        center={[54.3, -3.0]}
        zoom={5}
        scrollWheelZoom={false}
        className="h-full w-full"
        style={{ background: '#F5F5F7' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        {sites.map((s, i) => {
          const critical = i % 3 === 0;
          return (
            <CircleMarker
              key={s.id}
              center={[s.lat, s.lng]}
              radius={8}
              pathOptions={{
                color: critical ? '#F2753D' : '#27272A',
                fillColor: critical ? '#F2753D' : '#27272A',
                fillOpacity: 0.85,
                weight: 2,
              }}
            >
              <Tooltip direction="top" offset={[0, -6]} opacity={1}>
                <span className="text-xs font-medium">{s.name}</span>
              </Tooltip>
              <Popup>
                <div className="text-sm">
                  <div className="font-semibold text-ink-900">{s.name}</div>
                  <div className="text-xs text-ink-500 mt-0.5">{s.region}</div>
                  <div className="text-xs mt-2">
                    Status:{' '}
                    <span className={critical ? 'text-status-danger font-medium' : 'text-status-success font-medium'}>
                      {critical ? 'Open criticals' : 'Nominal'}
                    </span>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
