import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Leaderboard = ({ onNameClick }) => { // <-- Accept the click handler
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);
    const { authToken } = useAuth();

    useEffect(() => {
        const fetchLeaderboard = async () => {
            if (!authToken) return;
            setLoading(true);
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            try {
                const res = await axios.get('http://localhost:5000/api/friends/leaderboard', config);
                setLeaderboard(res.data);
            } catch (err) {
                console.error("Failed to fetch leaderboard", err);
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, [authToken]);

    const getRankIcon = (rank) => {
        if (rank === 0) return '🥇';
        if (rank === 1) return '🥈';
        if (rank === 2) return '🥉';
        return `#${rank + 1}`;
    };

    if (loading) {
        return <div className="text-center p-4">Loading Leaderboard...</div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4 text-gray-700 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-yellow-500" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                </svg>
                Weekly Friends Leaderboard
            </h2>
            {leaderboard.length > 0 ? (
                <ol className="space-y-3">
                    {leaderboard.map((user, index) => (
                        <li key={user.userId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center">
                                <span className="text-lg font-bold w-10 text-center text-gray-600">{getRankIcon(index)}</span>
                                {/* --- MAKE NAME CLICKABLE --- */}
                                <span onClick={() => onNameClick(user.userId)} className="font-medium text-gray-800 ml-4 cursor-pointer hover:underline">
                                    {user.name}
                                </span>
                                {/* --- END --- */}
                            </div>
                            <span className="font-semibold text-pink-500">{user.fitScore} points</span>
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="text-gray-500 mt-4">No data yet. Log activities to see the leaderboard!</p>
            )}
        </div>
    );
};

export default Leaderboard;
