import React, { useState } from 'react'

// Replace the old static placeholder with a small image gallery / preview area.
// If a `modelUrl` prop is provided, show a simple link to open it.
export default function ARPreview({ modelUrl }) {
    const seeds = ['travel', 'landscape', 'city', 'beach', 'mountain']
    const [idx, setIdx] = useState(0)

    const next = () => setIdx((i) => (i + 1) % seeds.length)
    const prev = () => setIdx((i) => (i - 1 + seeds.length) % seeds.length)

    return (
        <div className="p-4 rounded shadow card-hero">
            <h3 className="text-lg font-medium text-white">Explore</h3>
            <div className="mt-2 text-sm text-white/90">Preview scenic photos and quick tips for destinations.</div>

            <div className="mt-4 relative rounded overflow-hidden">
                <img
                    src={`https://picsum.photos/seed/ar-${seeds[idx]}/600/360`}
                    alt="preview"
                    className="w-full h-40 object-cover"
                />
                <div className="absolute left-3 bottom-3 bg-white/90 text-black px-3 py-1 rounded text-sm">{seeds[idx]}</div>
            </div>

            <div className="mt-3 flex items-center justify-between">
                <div className="flex gap-2">
                    <button onClick={prev} className="btn" aria-label="previous preview">◀</button>
                    <button onClick={next} className="btn" aria-label="next preview">▶</button>
                </div>
                <div>
                    {modelUrl ? (
                        <a href={modelUrl} target="_blank" rel="noreferrer" className="btn">Open 3D</a>
                    ) : (
                        <button className="btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Explore</button>
                    )}
                </div>
            </div>
        </div>
    )
}
