import React from 'react'

/**
 * HeroSection
 * Props:
 * - imageUrl: background image URL
 * - title: main title
 * - subtitle: subtitle text
 * - children: optional overlay content (cards/buttons)
 */
export default function HeroSection({ imageUrl, title, subtitle, children }) {
    return (
        <section className="w-full relative overflow-hidden" style={{ minHeight: 320 }}>
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.18), rgba(0,0,0,0.08)), url('${imageUrl}')` }}
                role="img"
                aria-label={title}
            />

            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.06), rgba(255,120,60,0.08))' }} />

            <div className="relative max-w-7xl mx-auto px-6 py-16 md:py-24">
                <div className="max-w-3xl text-white">
                    <h1 className="font-title text-3xl md:text-5xl font-bold drop-shadow-lg">{title}</h1>
                    {subtitle && <p className="mt-4 text-lg md:text-xl opacity-90">{subtitle}</p>}
                </div>

                {/* overlay children (cards/buttons) placed on the hero */}
                {children && (
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                        {children}
                    </div>
                )}
            </div>
        </section>
    )
}
