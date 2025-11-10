import React from 'react'

const INTERESTS = ['cooking', 'diving', 'photography', 'languages']

export default function UserProfile({ selected = [], setSelected, mood, setMood }) {
    const toggle = (interest) => {
        if (selected.includes(interest)) {
            setSelected(selected.filter((s) => s !== interest))
        } else {
            setSelected([...selected, interest])
        }
    }

    return (
        <div className="bg-white p-4 rounded shadow">
            <h2 className="text-lg font-medium mb-2">Select your interests</h2>
            <div className="flex gap-3 flex-wrap">
                {INTERESTS.map((i) => (
                    <button
                        key={i}
                        onClick={() => toggle(i)}
                        className={`px-3 py-1 rounded-full border ${selected.includes(i) ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700'}`}
                    >
                        {i}
                    </button>
                ))}
            </div>
            <div className="mt-4">
                <h3 className="text-sm font-medium mb-2">Mood</h3>
                <div className="flex gap-2">
                    {['adventurous', 'relaxed', 'social'].map(m => (
                        <button key={m} onClick={() => setMood && setMood(m)} className={`px-3 py-1 rounded-full border ${mood === m ? 'bg-green-600 text-white' : 'bg-white text-gray-700'}`}>
                            {m}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}