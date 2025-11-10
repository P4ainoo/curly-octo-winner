import React from 'react'
import UserProfile from '../components/UserProfile'

export default function Profile() {
    // Simple static profile page — in a real app you'd fetch/save user data
    return (
        <div className="space-y-4">
            <div className="bg-white p-4 rounded shadow">
                <h2 className="text-lg font-medium">Your profile</h2>
                <p className="text-sm text-gray-600">Set your interests and preferences for more tailored recommendations.</p>
            </div>

            <UserProfile selected={[]} setSelected={() => { }} />
        </div>
    )
}