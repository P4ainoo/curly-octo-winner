import React, { useMemo, useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import 'leaflet.heat'
import axios from 'axios'

// Simple, single-file canonical Map implementation.
function FlyTo({ position }) {
    const map = useMap()
    useEffect(() => {
        if (position) map.flyTo(position, 6)
    }, [map, position])
    return null
}

function makePulsingIcon(color = '#06b6d4') {
    return L.divIcon({
        className: 'pulse-marker',
        html: `<div style="background:${color}"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
    })
}

function MarkerPopup({ dest, interests = [] }) {
    const [explain, setExplain] = useState(null)
    const [loading, setLoading] = useState(false)

    async function loadExplain() {
        setLoading(true)
        try {
            const res = await axios.post('http://localhost:5000/explain', { interests, top_n: 20 })
            if (res.data && res.data.explanations) {
                const found = res.data.explanations.find(e => e.id === dest.id || e.name === dest.name)
                setExplain(found || null)
            }
        } catch (err) {
            console.error('explain fetch error', err)
        } finally {
            setLoading(false)
        }
    }

    function addToItinerary() {
        try {
            const key = 'itinerary'
            const raw = localStorage.getItem(key)
            const arr = raw ? JSON.parse(raw) : []
            const exists = arr.find(i => i.id === dest.id || i.name === dest.name)
            if (!exists) {
                arr.push({ id: dest.id, name: dest.name, latitude: dest.latitude, longitude: dest.longitude })
                localStorage.setItem(key, JSON.stringify(arr))
                window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Added to itinerary', kind: 'success' } }))
            } else {
                window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Already in itinerary', kind: 'info' } }))
            }
        } catch (e) {
            console.error('addToItinerary', e)
            window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Could not add to itinerary', kind: 'error' } }))
        }
    }

    return (
        <div style={{ minWidth: 220 }}>
            <div style={{ fontWeight: 700 }}>{dest.name}</div>
            <div style={{ fontSize: 13, marginTop: 6 }}>{dest.description}</div>
            <div style={{ fontSize: 12, marginTop: 6 }}>Sustainability: {dest.sustainability_score}</div>
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <button className="btn" onClick={loadExplain} disabled={loading}>{loading ? 'Loading...' : 'Explain'}</button>
                <button className="btn" onClick={addToItinerary}>Add to itinerary</button>
            </div>
            {explain && (
                <div style={{ marginTop: 8, fontSize: 13 }}>
                    <div><strong>Scores</strong></div>
                    <div>Activity: {explain.scores.activity_score}</div>
                    <div>Sustainability: {explain.scores.sustainability_score}</div>
                    <div>Popularity (norm): {explain.scores.popularity_norm}</div>
                    <div style={{ marginTop: 6 }}><strong>Total: {explain.scores.total_score}</strong></div>
                    <div style={{ marginTop: 8, fontSize: 12, color: '#444' }}><em>{explain.explanation}</em></div>
                </div>
            )}
        </div>
    )
}

function HeatmapLayer({ points = [] }) {
    const map = useMap()
    useEffect(() => {
        if (!map || !points.length) return
        const heatPoints = points.map(p => [p.latitude, p.longitude, Math.max(0.2, (p.popularity || 1) / 10)])
        const heat = L.heatLayer(heatPoints, { radius: 25, blur: 15, maxZoom: 10 })
        heat.addTo(map)
        return () => { try { map.removeLayer(heat) } catch (e) { } }
    }, [map, points])
    return null
}

export default function Map({ destinations = [], interests = [], mood = null }) {
    const center = useMemo(() => (destinations.length ? [destinations[0].latitude, destinations[0].longitude] : [20, 0]), [destinations])
    const [showHeat, setShowHeat] = useState(false)
    const [itinerary, setItinerary] = useState([])

    useEffect(() => {
        try {
            const raw = localStorage.getItem('itinerary')
            setItinerary(raw ? JSON.parse(raw) : [])
        } catch (e) { setItinerary([]) }
    }, [])

    return (
        <div className="rounded shadow overflow-hidden" style={{ height: '520px', position: 'relative' }}>
            <MapContainer center={center} zoom={2} className="leaflet-container" style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                <div style={{ position: 'absolute', zIndex: 450, right: 12, top: 12 }}>
                    <button className="btn mr-2" onClick={() => setShowHeat(s => !s)}>{showHeat ? 'Hide heatmap' : 'Show heatmap'}</button>
                </div>

                <MarkerClusterGroup chunkedLoading>
                    {destinations.map((d) => {
                        const s = Number(d.sustainability_score || 5)
                        const pct = Math.max(0, Math.min(1, s / 10))
                        const r = Math.round(255 * (1 - pct))
                        const g = Math.round(200 * pct)
                        const b = 60
                        const hex = `rgb(${r},${g},${b})`
                        const icon = makePulsingIcon(hex)
                        return (
                            <Marker key={d.id || d.name} position={[d.latitude, d.longitude]} icon={icon}>
                                <Popup>
                                    <MarkerPopup dest={d} interests={interests} />
                                </Popup>
                            </Marker>
                        )
                    })}
                </MarkerClusterGroup>

                {showHeat && <HeatmapLayer points={destinations} />}

                {itinerary && itinerary.length >= 2 && (
                    <Polyline positions={itinerary.map(i => [i.latitude, i.longitude])} color="#06b6d4" />
                )}

                <FlyTo position={center} />
            </MapContainer>
        </div>
    )
}
