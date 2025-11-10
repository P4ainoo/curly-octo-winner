import React, { useState } from 'react'
import Home from './pages/Home'
import Profile from './pages/Profile'
import Toast from './components/Toast'

export default function App() {
    const [page, setPage] = useState('home')

    return (
        <div className="min-h-screen">
            <header className="shadow">
                <div className="max-w-6xl mx-auto py-4 px-6 flex items-center justify-between site-header rounded-md">
                    <h1 className="text-2xl font-semibold title">Aetheria journeys</h1>
                    <nav className="space-x-4">
                        <button onClick={() => setPage('home')} className="text-sm text-white/90">Home</button>
                        <button onClick={() => setPage('profile')} className="text-sm text-white/90">Profile</button>
                    </nav>
                </div>
            </header>

            <main className="max-w-6xl mx-auto p-6">
                {page === 'home' ? <Home /> : <Profile />}
            </main>
            <Toast />
        </div>
    )
}