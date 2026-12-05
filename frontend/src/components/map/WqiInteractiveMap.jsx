import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import { useState } from 'react'
import L from 'leaflet'
import { DEMO_STATIONS, getWqiStatusColor, getWqiStatusLabel } from '../../data/demoStations'
import StatusBadge from '../common/StatusBadge'

const createWqiMarker = (wqi) => {
  const color = getWqiStatusColor(wqi)
  return new L.DivIcon({
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 3px solid #050B14;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 12px;
        box-shadow: 0 0 12px ${color}90;
      ">
        ${wqi}
      </div>
    `,
    iconSize: [32, 32],
    className: 'wqi-marker',
  })
}

function LocationPicker({ pickMode, onPickLocation }) {
  useMapEvents({
    click(e) {
      if (pickMode && onPickLocation) {
        onPickLocation({
          lat: Number(e.latlng.lat.toFixed(6)),
          lng: Number(e.latlng.lng.toFixed(6)),
        })
      }
    },
  })
  return null
}

export default function WqiInteractiveMap({ onStationClick, stations = DEMO_STATIONS, pickMode = false, pickedCoords = null, onPickLocation = null }) {
  const [selectedStation, setSelectedStation] = useState(null)
  const mapCenter = [11.8250, 75.9850] // Mananthavady & Thalappuzha, Wayanad, Kerala

  return (
    <div className={`relative w-full h-full bg-slate-900 rounded-xl border border-white/10 overflow-hidden ${pickMode ? 'cursor-crosshair ring-2 ring-sky-500' : ''}`}>
      <MapContainer center={mapCenter} zoom={12} className="w-full h-full" style={{ zIndex: 1 }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />

        <LocationPicker pickMode={pickMode} onPickLocation={onPickLocation} />

        {pickedCoords && (
          <Marker position={[pickedCoords.lat, pickedCoords.lng]}>
            <Popup>
              <div className="p-2 text-xs font-mono">
                <p className="font-bold text-sky-400">Selected Location</p>
                <p>Lat: {pickedCoords.lat}</p>
                <p>Lng: {pickedCoords.lng}</p>
              </div>
            </Popup>
          </Marker>
        )}

        {(stations || []).map((station) => {
          const lat = station.location?.lat || station.lat || 11.825
          const lng = station.location?.lng || station.lng || 75.985
          const wqi = station.wqi || station.latestReadings?.wqi || 75
          return (
            <Marker
              key={station.id || station.deviceId}
              position={[lat, lng]}
              icon={createWqiMarker(wqi)}
              eventHandlers={{
                click: () => {
                  setSelectedStation(station)
                  onStationClick?.(station)
                },
              }}
            >
              <Popup className="map-popup">
                <div className="p-3 w-64">
                  <h4 className="font-bold text-slate-900 mb-2">{station.name}</h4>
                  <p className="text-sm text-slate-700 mb-3">{station.location?.address || station.address || 'Wayanad, Kerala'}</p>
                  <StatusBadge wqi={wqi} />
                  <div className="mt-3 text-sm text-slate-700">
                    <p><span className="font-semibold">ID:</span> {station.id || station.deviceId}</p>
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>

      {pickMode && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20 bg-sky-600 text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-lg animate-pulse">
          🎯 Click anywhere on the map to drop station coordinates
        </div>
      )}

      {!pickMode && (
        <div className="absolute bottom-6 left-6 z-10 bg-slate-900/90 backdrop-blur border border-white/10 rounded-xl p-4 max-w-xs shadow-xl">
          <h3 className="text-sm font-bold text-sky-400 mb-3">WQI Status</h3>
          <div className="space-y-2 text-xs">
            {[
              { label: 'Excellent', color: '#10B981', range: '80–100' },
              { label: 'Good', color: '#84CC16', range: '60–79' },
              { label: 'Fair', color: '#F59E0B', range: '40–59' },
              { label: 'Poor', color: '#EF4444', range: '0–39' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: item.color }}></div>
                <span className="text-slate-300">{item.label} ({item.range})</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
