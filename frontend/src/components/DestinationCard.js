import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { FaCamera, FaUtensils, FaLanguage } from 'react-icons/fa'

const ACTIVITY_ICON = {
    cooking: { icon: <FaUtensils />, label: 'Cooking' },
    diving: { icon: '🤿', label: 'Diving' },
    photography: { icon: <FaCamera />, label: 'Photography' },
    languages: { icon: <FaLanguage />, label: 'Languages' }
}

function sustainabilityColor(score = 5) {
    const pct = Math.max(0, Math.min(1, Number(score) / 10))
    const r = Math.round(255 * (1 - pct))
    const g = Math.round(200 * pct)
    return `rgb(${r},${g},60)`
}

function saveToItinerary(dest) {
    try {
        const key = 'itinerary'
        const raw = localStorage.getItem(key)
        const arr = raw ? JSON.parse(raw) : []
        const exists = arr.find(i => i.id === dest.id || i.name === dest.name)
        if (!exists) {
            arr.push({ id: dest.id, name: dest.name, latitude: dest.latitude, longitude: dest.longitude })
            localStorage.setItem(key, JSON.stringify(arr))
            return true
        }
        return false
    } catch (e) {
        console.error('saveToItinerary', e)
        return false
    }
}

export default function DestinationCard({ dest }) {
    // Build a prioritized list of Unsplash queries to try so images match the country/place better.
    // Many destinations come as "Place, Country" in the name (e.g. "Palau, Micronesia").
    // Parse that so we can query Unsplash with both place and country separately.
    let rawName = (dest && dest.name) ? String(dest.name) : ''
    let place = rawName
    let country = ''
    if (rawName.includes(',')) {
        const parts = rawName.split(',').map(s => s.trim()).filter(Boolean)
        if (parts.length >= 2) {
            place = parts.slice(0, parts.length - 1).join(', ')
            country = parts[parts.length - 1]
        }
    }
    // Also respect explicit country fields if present
    if (!country && dest && (dest.country || dest.country_name || dest.countryName)) {
        country = dest.country || dest.country_name || dest.countryName
    }

    const queries = []
    if (place && country) {
        queries.push(`${place} ${country} landscape`)
        queries.push(`${place} ${country} landmarks`)
        queries.push(`${country} landmarks`)
        queries.push(`${country} skyline`)
    } else if (place) {
        queries.push(`${place} landscape`)
        queries.push(`${place} landmarks`)
        queries.push(`${place} city`)
    } else if (country) {
        queries.push(`${country} landscape`)
        queries.push(`${country} landmarks`)
        queries.push(`${country} skyline`)
    }
    // Always include a generic fallback query using the place name
    if (place) queries.push(place)

    const unsplashFor = (q) => `https://source.unsplash.com/800x600/?${encodeURIComponent(q)}`
    const defaultRemote = dest.image || (queries.length > 0 ? unsplashFor(queries[0]) : `https://source.unsplash.com/800x600/?travel`)
    const fallback = `https://picsum.photos/seed/${encodeURIComponent(place || country || 'travel')}/600/400`

    const [src, setSrc] = useState(defaultRemote)
    const [loaded, setLoaded] = useState(false)
    const [tryIndex, setTryIndex] = useState(0)
    const score = dest.sustainability_score || 5

    const handleAdd = () => {
        const ok = saveToItinerary(dest)
        const ev = new CustomEvent('toast', { detail: { message: ok ? 'Added to itinerary' : 'Already in itinerary', kind: ok ? 'success' : 'info' } })
        window.dispatchEvent(ev)
    }

    return (
        <motion.div className="card-hero p-4 rounded-lg" whileHover={{ scale: 1.02 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <div className="relative rounded overflow-hidden">
                {!loaded && (
                    <div className="w-full h-44 bg-gradient-to-r from-gray-200 to-gray-100 animate-pulse" />
                )}
                <img
                    src={src}
                    alt={dest.name}
                    className={`w-full h-44 object-cover ${loaded ? 'block' : 'hidden'}`}
                    onLoad={() => setLoaded(true)}
                    onError={() => {
                        // Try the next query in the list, otherwise fallback to picsum
                        const nextIndex = tryIndex + 1
                        if (nextIndex < queries.length) {
                            setTryIndex(nextIndex)
                            setSrc(unsplashFor(queries[nextIndex]))
                        } else if (src !== fallback) {
                            setSrc(fallback)
                        }
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute left-4 bottom-4 text-white">
                    <div className="text-lg font-semibold">{dest.name}</div>
                    <div className="text-sm opacity-90 max-w-xl">{dest.description}</div>
                </div>
                <div style={{ position: 'absolute', right: 12, top: 12 }}>
                    <div style={{ background: 'rgba(255,255,255,0.9)', padding: '6px 10px', borderRadius: 20 }} className="flex items-center gap-2">
                        <div style={{ width: 12, height: 12, background: sustainabilityColor(score), borderRadius: 6 }} />
                        <div className="text-xs font-medium">Sustainability: {score}</div>
                    </div>
                </div>
            </div>

            <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    {(dest.activities || []).slice(0, 3).map((a) => (
                        <div key={a} className="flex items-center gap-2 text-sm bg-white/80 text-black px-2 py-1 rounded">
                            <span className="text-lg">{(ACTIVITY_ICON[a] && ACTIVITY_ICON[a].icon) || '•'}</span>
                            <span>{(ACTIVITY_ICON[a] && ACTIVITY_ICON[a].label) || a}</span>
                        </div>
                    ))}
                </div>

                <div>
                    <button className="btn" onClick={handleAdd}>Explore</button>
                </div>
            </div>
        </motion.div>
    )
}