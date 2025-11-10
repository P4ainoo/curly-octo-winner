import React, { useState } from 'react'
import UserProfile from '../components/UserProfile'
import DestinationCard from '../components/DestinationCard'
import Map from '../components/MapGood'
import ItineraryPanel from '../components/ItineraryPanel'
import axios from 'axios'
import ChatAssistant from '../components/ChatAssistant'
import BadgeDisplay from '../components/BadgeDisplay'
import CommunityFeed from '../components/CommunityFeed'
import Leaderboard from '../components/Leaderboard'
import ARPreview from '../components/ARPreview'
import Login from '../components/Login'

export default function Home() {
    const [selected, setSelected] = useState([])
    const [mood, setMood] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [results, setResults] = useState([])
    const [user, setUser] = useState(() => {
        try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
    })

    const fetchRecommendations = async () => {
        setLoading(true)
        setError(null)
        setResults([])
        try {
            const res = await axios.post('http://localhost:5000/recommend', { interests: selected, mood })
            setResults(res.data.recommendations || [])
        } catch (e) {
            setError(e.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-4 sidebar-fixed">
                <Login onLogin={u => setUser(u)} />
                <UserProfile selected={selected} setSelected={setSelected} mood={mood} setMood={setMood} user={user} />

                <div>
                    <button onClick={fetchRecommendations} disabled={loading} className="mt-2 w-full bg-indigo-600 text-white px-4 py-2 rounded">
                        {loading ? 'Loading...' : 'Get Recommendations'}
                    </button>
                    {error && <div className="text-red-500 mt-2">Error: {error}</div>}
                </div>

                <div className="mt-4">
                    <ItineraryPanel />
                </div>
            </div>

            <div className="lg:col-span-2 space-y-4">
                <div>
                    <h2 className="text-lg font-medium">Top recommendations</h2>
                    {results.length === 0 && !loading && (
                        <p className="text-sm text-gray-500">No recommendations yet. Select interests and click Get Recommendations.</p>
                    )}
                </div>

                <div className="space-y-4">
                    {results.map((r) => (
                        <DestinationCard key={r.name} dest={r} />
                    ))}
                </div>

                {results.length > 0 && <Map destinations={results} interests={selected} mood={mood} />}

                {/* Dashboard widgets */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    <div className="md:col-span-1">
                        <ChatAssistant defaultInterests={selected} />
                    </div>
                    <div className="md:col-span-1 space-y-4">
                        <BadgeDisplay userId={user ? user.id : null} />
                        <Leaderboard />
                    </div>
                    <div className="md:col-span-1">
                        <ARPreview />
                    </div>
                </div>

                <div className="mt-4">
                    <CommunityFeed />
                </div>
            </div>
        </div>
    )
}