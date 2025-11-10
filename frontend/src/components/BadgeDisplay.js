import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'

export default function BadgeDisplay({ userId = null }) {
    const [badges, setBadges] = useState([])

    useEffect(() => {
        if (!userId) return
        axios.get(`http://localhost:5000/badges?user_id=${userId}`).then(res => {
            setBadges(res.data.badges || [])
        }).catch(console.error)
    }, [userId])

    if (!userId) {
        return (
            <div className="bg-white p-4 rounded shadow">
                <h3 className="text-lg font-medium">Badges</h3>
                <div className="mt-2 text-sm text-gray-500">Login to see your badges.</div>
            </div>
        )
    }

    return (
        <div className="bg-white p-4 rounded shadow">
            <h3 className="text-lg font-medium">Badges</h3>
            <div className="mt-2 flex gap-3 flex-wrap">
                {badges.length === 0 && <div className="text-sm text-gray-500">No badges yet.</div>}
                {badges.map(b => (
                    <motion.div key={b.id} className="flex items-center gap-2 bg-gray-50 p-2 rounded" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} whileHover={{ scale: 1.05 }}>
                        <img src={b.icon_url || 'https://via.placeholder.com/48'} alt={b.name} className="w-10 h-10" />
                        <div>
                            <div className="text-sm font-semibold">{b.name}</div>
                            <div className="text-xs text-gray-500">{new Date(b.date_earned).toLocaleDateString()}</div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    )
}
