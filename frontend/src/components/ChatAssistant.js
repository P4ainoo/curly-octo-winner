import React, { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import axios from 'axios'

// Single clean ChatAssistant component.
export default function ChatAssistant({ defaultInterests = [] }) {
    const [messages, setMessages] = useState([])
    const [text, setText] = useState('')
    const boxRef = useRef()

    useEffect(() => {
        if (boxRef.current) boxRef.current.scrollTo({ top: boxRef.current.scrollHeight, behavior: 'smooth' })
    }, [messages])

    async function send() {
        if (!text.trim()) return
        const userMsg = { role: 'user', text }
        setMessages(m => [...m, userMsg])
        setText('')
        try {
            const res = await axios.post('http://localhost:5000/chat', { q: text, interests: defaultInterests })
            const ai = { role: 'ai', text: res.data?.answer || 'Here are some suggestions.' }
            setMessages(m => [...m, ai])
        } catch (e) {
            setMessages(m => [...m, { role: 'ai', text: 'Sorry, I could not reach the server.' }])
        }
    }

    return (
        <div className="bg-white/90 rounded p-3 shadow max-w-md" style={{ backdropFilter: 'blur(6px)' }}>
            <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-travel-sun to-travel-coral flex items-center justify-center text-white">✈️</div>
                <div className="font-semibold">Travel Assistant</div>
            </div>

            <div ref={boxRef} className="h-44 overflow-auto p-2 space-y-2 rounded bg-gradient-to-b from-white/60 to-white/30">
                {messages.map((m, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-2 rounded-lg max-w-full ${m.role === 'user' ? 'ml-auto bg-blue-100 text-blue-900' : 'bg-orange-100 text-orange-900'}`}
                    >
                        <div className="flex items-start gap-2">
                            <div className="text-xl">{m.role === 'user' ? '🧳' : '🗺️'}</div>
                            <div className="text-sm">{m.text}</div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="mt-2 flex gap-2">
                <input value={text} onChange={e => setText(e.target.value)} className="flex-1 border px-3 py-2 rounded" placeholder="Ask about trips, learning paths..." />
                <button className="btn" onClick={send}>Send</button>
            </div>
        </div>
    )
}
