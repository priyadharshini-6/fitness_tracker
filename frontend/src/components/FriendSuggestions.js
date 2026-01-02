import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const FriendSuggestions = ({ onSendRequest, sentRequests }) => {
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const { authToken } = useAuth();

    useEffect(() => {
        const fetchSuggestions = async () => {
            if (!authToken) return;
            setLoading(true);
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            try {
                const res = await axios.get('http://localhost:5000/api/friends/suggestions', config);
                setSuggestions(res.data);
            } catch (err) {
                console.error("Failed to fetch friend suggestions", err);
            } finally {
                setLoading(false);
            }
        };

        fetchSuggestions();
    }, [authToken]);

    // Don't render the component if there's nothing to show
    if (loading || suggestions.length === 0) {
        return null;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in">
            <h2 className="text-2xl font-semibold mb-4 text-gray-700">People You May Know</h2>
            <ul className="space-y-3">
                {suggestions.map(user => (
                    <li key={user._id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium text-gray-800">{user.name}</span>
                        <button
                            onClick={() => onSendRequest(user._id)}
                            disabled={sentRequests.includes(user._id)}
                            className="text-sm bg-green-500 text-white py-1 px-3 rounded-md font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed transition hover:bg-green-600"
                        >
                            {sentRequests.includes(user._id) ? 'Request Sent' : 'Add Friend'}
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default FriendSuggestions;