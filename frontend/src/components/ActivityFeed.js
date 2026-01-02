import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

// Helper to format time since the activity
const timeSince = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
};

const ActivityFeed = () => {
    const [feed, setFeed] = useState([]);
    const [loading, setLoading] = useState(true);
    const { authToken } = useAuth();

    useEffect(() => {
        const fetchFeed = async () => {
            if (!authToken) return;
            setLoading(true);
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            try {
                const res = await axios.get('http://localhost:5000/api/friends/feed', config);
                setFeed(res.data);
            } catch (err) {
                console.error("Failed to fetch activity feed", err);
            } finally {
                setLoading(false);
            }
        };
        fetchFeed();
    }, [authToken]);

    if (loading) {
        return <div className="text-center p-4 text-gray-500">Loading Activity Feed...</div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4 text-gray-700">Friend Activity</h2>
            {feed.length > 0 ? (
                <ul className="space-y-4">
                    {feed.map(item => (
                        <li key={item._id} className="flex items-start space-x-4 p-3 bg-gray-50 rounded-lg">
                            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${item.type === 'meal' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                                {item.type === 'meal' ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM5 10a1 1 0 112 0 1 1 0 01-2 0zM9 10a1 1 0 112 0 1 1 0 01-2 0zM15 10a1 1 0 11-2 0 1 1 0 012 0z" /></svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2H5zm0 2h10v10H5V5z" /></svg>
                                )}
                            </div>
                            <div>
                                <p className="text-gray-800">
                                    <span className="font-bold">{item.user.name}</span>
                                    {item.type === 'meal'
                                        ? ` logged a meal: ${item.name} (${item.calories} kcal)`
                                        : ` logged a workout: ${item.name} (${item.duration})`}
                                </p>
                                <p className="text-sm text-gray-500">{timeSince(item.date)}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-gray-500 mt-4">No recent activity from you or your friends. Start logging to see your feed come to life!</p>
            )}
        </div>
    );
};

export default ActivityFeed;
