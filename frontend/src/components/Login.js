import React, { useState, useEffect } from 'react'
import axios from 'axios'

export default function Login({ onLogin }) {
    const [name, setName] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const raw = localStorage.getItem('user')
        if (raw) {
            try { onLogin(JSON.parse(raw)) } catch (e) { }
        }
    }, [])

    async function doLogin(e) {
        e && e.preventDefault()
        if (!name) return
        setLoading(true)
        try {
            const res = await axios.post('http://localhost:5000/auth/login', { name })
            if (res.data && res.data.user) {
                localStorage.setItem('user', JSON.stringify(res.data.user))
                onLogin(res.data.user)
            }
        } catch (err) {
            console.error('login', err)
        } finally { setLoading(false) }
    }

    function logout() {
        localStorage.removeItem('user')
        onLogin(null)
    }

    const stored = (() => { try { return JSON.parse(localStorage.getItem('user')) } catch { return null } })()

    if (stored) {
        return (
            <div className="p-2 bg-white rounded shadow">
                <div className="flex items-center gap-3">
                    <img src={stored.avatar_url || `https://i.pravatar.cc/48?u=${stored.id}`} alt="avatar" className="w-10 h-10 rounded-full" />
                    <div>
                        <div className="font-semibold">{stored.name}</div>
                        <div className="text-xs text-gray-500">ID: {stored.id}</div>
                    </div>
                </div>
                <button className="mt-3 btn" onClick={logout}>Logout</button>
            </div>
        )
    }

    return (
        <form className="p-2 bg-white rounded shadow" onSubmit={doLogin}>
            <label className="block text-sm font-medium">Your name</label>
            <input value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full border px-2 py-1 rounded" />
            <div className="mt-3 flex gap-2">
                <button type="submit" className="btn" disabled={loading}>{loading ? 'Logging in...' : 'Login / Register'}</button>
            </div>
        </form>
    )
}
