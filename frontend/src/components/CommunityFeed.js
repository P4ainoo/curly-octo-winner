import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function CommunityFeed() {
    const [posts, setPosts] = useState([])
    const [form, setForm] = useState({ title: '', text: '', destination: '' })

    useEffect(() => {
        axios
            .get('http://localhost:5000/community')
            .then(res => setPosts(res.data.posts || []))
            .catch(console.error)
    }, [])

    const submit = async () => {
        try {
            await axios.post('http://localhost:5000/community', form)
            const res = await axios.get('http://localhost:5000/community')
            setPosts(res.data.posts || [])
            setForm({ title: '', text: '', destination: '' })
        } catch (e) {
            console.error(e)
        }
    }

    return (
        <div className="space-y-4">
            <div className="bg-white p-4 rounded shadow">
                <h3 className="font-medium">Share with the community</h3>
                <input className="w-full mt-2 p-2 border rounded" placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                <textarea className="w-full mt-2 p-2 border rounded" placeholder="Write something..." value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} />
                <input className="w-full mt-2 p-2 border rounded" placeholder="Destination" value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} />
                <div className="mt-2 flex justify-end">
                    <button onClick={submit} className="px-3 py-2 bg-green-600 text-white rounded">Post</button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {posts.map(p => (
                    <div key={p.id} className="bg-white p-3 rounded shadow">
                        <div className="text-sm font-semibold">{p.title}</div>
                        <div className="text-xs text-gray-500">{p.destination} • {new Date(p.created_at).toLocaleString()}</div>
                        <p className="mt-2 text-sm">{p.text}</p>
                        <div className="mt-2 flex gap-2">
                            <button className="px-2 py-1 bg-blue-100 rounded">Like</button>
                            <button className="px-2 py-1 bg-gray-100 rounded">Share</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
