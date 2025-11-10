import React from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'

// Simplified fallback Map used for debugging
export default function MapFixed({ destinations = [] }) {
    const center = destinations.length ? [destinations[0].latitude, destinations[0].longitude] : [20, 0]
    return (
        <div className="rounded shadow overflow-hidden" style={{ height: 500 }}>
            <MapContainer center={center} zoom={2} className="leaflet-container" style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {destinations.map((d, idx) => (
                    <Marker key={idx} position={[d.latitude, d.longitude]}>
                        <Popup>
                            <div>
                                <strong>{d.name}</strong>
                                <div className="text-sm">{d.description}</div>
                                <div className="text-xs mt-1">Sustainability: {d.sustainability_score}</div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    )
}
