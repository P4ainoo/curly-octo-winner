import React, { useEffect, useState } from 'react'

export default function Toast() {
    const [msg, setMsg] = useState(null)
    const [type, setType] = useState('info')

    useEffect(() => {
        function handler(e) {
            const { message, kind } = e.detail || {}
            setMsg(message)
            setType(kind || 'info')
            // auto-dismiss
            setTimeout(() => setMsg(null), 3500)
        }
        window.addEventListener('toast', handler)
        return () => window.removeEventListener('toast', handler)
    }, [])

    if (!msg) return null

    const bg = type === 'error' ? 'bg-red-600' : type === 'success' ? 'bg-green-600' : 'bg-indigo-600'

    return (
        <div className="fixed right-4 top-4 z-50">
            <div className={`${bg} text-white px-4 py-2 rounded shadow`}>{msg}</div>
        </div>
    )
}
