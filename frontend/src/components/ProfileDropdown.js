// frontend/src/components/ProfileDropdown.js

import React from 'react';
import { Link } from 'react-router-dom';

// A small component to display each stat
const Stat = ({ label, value, unit = '' }) => (
    <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="font-semibold text-gray-800">
            {value || 'N/A'} {unit}
        </p>
    </div>
);

function ProfileDropdown({ user, onLogout }) {
    if (!user) return null;

    return (
        // This is the main dropdown card
        <div 
            className="absolute top-16 right-4 w-72 bg-white rounded-xl shadow-2xl border border-gray-100 p-4 animate-fade-in-up z-30"
            // Stop click events inside the dropdown from closing it
            onClick={(e) => e.stopPropagation()} 
        >
            <div className="border-b pb-4 mb-4">
                <p className="font-bold text-lg text-gray-800">{user.name}</p>
                <p className="text-sm text-gray-500">{user.email}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
                <Stat label="Weight" value={user.weight} unit="kg" />
                <Stat label="Height" value={user.height} unit="cm" />
                <Stat label="Goal" value={user.goalType} />
                <Stat label="Target" value={user.targetWeight} unit="kg" />
            </div>

            <div className="flex flex-col space-y-2">
                <Link to="/profile" className="text-center w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors">
                    View Full Profile
                </Link>
                <button 
                    onClick={onLogout} 
                    className="w-full px-4 py-2 text-sm font-medium text-white bg-pink-500 hover:bg-pink-600 rounded-md transition-colors"
                >
                    Logout
                </button>
            </div>
        </div>
    );
}

export default ProfileDropdown;