import React, { useEffect, useState } from 'react'

export default function ItineraryPanel() {
    const [items, setItems] = useState([])

    useEffect(() => {
        const raw = localStorage.getItem('itinerary')
        setItems(raw ? JSON.parse(raw) : [])
    }, [])

    function removeItem(id) {
        const arr = items.filter(i => i.id !== id)
        setItems(arr)
        localStorage.setItem('itinerary', JSON.stringify(arr))
    }

    function haversine(lat1, lon1, lat2, lon2) {
        function toRad(x) { return x * Math.PI / 180 }
        const R = 6371 // km
        const dLat = toRad(lat2 - lat1)
        const dLon = toRad(lon2 - lon1)
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
        return R * c
    }

    function totalDistance(arr) {
        if (!arr || arr.length < 2) return 0
        let sum = 0
        for (let i = 0; i < arr.length - 1; i++) {
            sum += haversine(+arr[i].latitude, +arr[i].longitude, +arr[i + 1].latitude, +arr[i + 1].longitude)
        }
        return sum
    }

    const dist = totalDistance(items)

    if (!items.length) return (
        <div className="bg-white p-3 rounded shadow">
            <h4 className="font-semibold">Itinerary</h4>
            <p className="text-sm text-gray-500">No items yet. Add destinations to your itinerary.</p>
        </div>
    )

    return (
        <div className="bg-white p-3 rounded shadow">
            <h4 className="font-semibold">Itinerary</h4>
            <div className="text-sm text-gray-600">Total distance: {dist.toFixed(1)} km</div>
            <ul className="mt-2 space-y-2">
                {items.map(it => (
                    <li key={it.id || it.name} className="flex justify-between items-center">
                        <div>
                            <div className="font-medium">{it.name}</div>
                            <div className="text-xs text-gray-500">{it.latitude}, {it.longitude}</div>
                        </div>
                        <button onClick={() => removeItem(it.id)} className="text-sm text-red-600">Remove</button>
                    </li>
                ))}
            </ul>
        </div>
    )
}
