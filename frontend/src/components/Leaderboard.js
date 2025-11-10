import React, { useEffect, useState } from 'react'
import axios from 'axios'

function ProgressBar({ pct = 0 }) {
    return (
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#ffdf5d,#ff7a66)' }} />
        </div>
    )
}

export default function Leaderboard() {
    const [board, setBoard] = useState([])

    useEffect(() => {
        axios.get('http://localhost:5000/leaderboard').then(res => setBoard(res.data.leaderboard || [])).catch(console.error)
    }, [])

    return (
        <div className="bg-white p-4 rounded shadow">
            <h3 className="text-lg font-medium">Leaderboard</h3>
            <div className="mt-3 space-y-3">
                {board.map((u, idx) => (
                    <div key={u.id} className={`flex items-center gap-3 p-2 rounded ${idx === 0 ? 'ring-2 ring-yellow-300' : ''}`}>
                        <img src={u.avatar_url || `https://i.pravatar.cc/40?u=${u.id}`} alt={u.name} className="w-10 h-10 rounded-full" />
                        <div className="flex-1">
                            <div className="flex justify-between items-center">
                                <div className="font-semibold">{u.name}</div>
                                <div className="text-sm text-gray-500">{u.points} pts</div>
                            </div>
                            <div className="mt-1">
                                <ProgressBar pct={Math.min(100, u.points || 0)} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
