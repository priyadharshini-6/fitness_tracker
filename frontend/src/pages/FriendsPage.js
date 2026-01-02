import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Leaderboard from '../components/Leaderboard';
import ActivityFeed from '../components/ActivityFeed';
import FriendProfileModal from '../components/FriendProfileModal';
import FriendSuggestions from '../components/FriendSuggestions'; // <-- Make sure this is imported

function FriendsPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [friends, setFriends] = useState([]);
    const [requests, setRequests] = useState([]);
    const [sentRequests, setSentRequests] = useState([]);
    const [notification, setNotification] = useState({ message: '', type: '' });
    const { authToken } = useAuth();
    const [viewingProfileId, setViewingProfileId] = useState(null);

    const fetchFriendsAndRequests = async () => {
        if (!authToken) return;
        const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
        try {
            const res = await axios.get('http://localhost:5000/api/friends', config);
            setFriends(res.data.friends || []);
            setRequests(res.data.friendRequests || []);
        } catch (err) {
            console.error('Could not fetch friends', err);
        }
    };

    useEffect(() => {
        fetchFriendsAndRequests();
    }, [authToken]);
    
    const showNotification = (message, type) => {
        setNotification({ message, type });
        setTimeout(() => setNotification({ message: '', type: '' }), 3000);
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (searchQuery.trim() === '') return;
        const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
        try {
            const res = await axios.get(`http://localhost:5000/api/friends/search?name=${searchQuery}`, config);
            setSearchResults(res.data);
        } catch (err) {
            console.error('Search failed', err);
            showNotification('Search failed. Please try again.', 'error');
        }
    };

    const sendRequest = async (id) => {
        const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
        try {
            await axios.post(`http://localhost:5000/api/friends/send-request/${id}`, {}, config);
            showNotification('Friend request sent!', 'success');
            setSentRequests(prev => [...prev, id]);
        } catch (err) {
            showNotification(err.response?.data?.msg || 'Could not send request.', 'error');
        }
    };

    const acceptRequest = async (id) => {
        const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
        try {
            await axios.post(`http://localhost:5000/api/friends/accept-request/${id}`, {}, config);
            showNotification('Friend request accepted!', 'success');
            fetchFriendsAndRequests();
        } catch (err) {
            showNotification('Could not accept request.', 'error');
        }
    };

    return (
        <div className="p-4 md:p-8 space-y-8">
            {viewingProfileId && <FriendProfileModal userId={viewingProfileId} onClose={() => setViewingProfileId(null)} />}

            <h1 className="text-3xl font-bold text-gray-800">Community</h1>

            {notification.message && (
                <div className={`p-4 rounded-md text-white ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'} animate-fade-in mb-6`}>
                    {notification.message}
                </div>
            )}

            <Leaderboard onNameClick={setViewingProfileId} />
            <ActivityFeed onNameClick={setViewingProfileId} />

            {requests && requests.length > 0 && (
                <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-700">Friend Requests</h2>
                    <ul className="space-y-3">
                        {requests.map(req => (
                            <li key={req._id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <span className="font-medium text-gray-800">{req.name}</span>
                                <div className="flex gap-3">
                                    <button onClick={() => acceptRequest(req._id)} className="text-sm bg-blue-500 text-white py-1 px-4 rounded-md font-semibold hover:bg-blue-600 transition">Accept</button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold mb-4 text-gray-700">Find Friends</h2>
                <form onSubmit={handleSearch} className="flex gap-4">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by name..."
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                    <button type="submit" className="bg-pink-500 text-white py-2 px-6 rounded-md font-semibold hover:bg-pink-600 transition">
                        Search
                    </button>
                </form>
                <ul className="mt-4 space-y-2">
                    {searchResults.map(user => (
                        <li key={user._id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <span>{user.name}</span>
                            <button 
                                onClick={() => sendRequest(user._id)} 
                                disabled={sentRequests.includes(user._id)}
                                className="text-sm bg-green-500 text-white py-1 px-3 rounded-md font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {sentRequests.includes(user._id) ? 'Request Sent' : 'Add Friend'}
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
            
            {/* --- This is the component that fills the empty space --- */}
            <FriendSuggestions onSendRequest={sendRequest} sentRequests={sentRequests} />

            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold mb-4 text-gray-700">Your Friends</h2>
                <ul className="space-y-2">
                    {friends && friends.length > 0 ? friends.map(friend => (
                        <li key={friend._id} className="p-3 bg-gray-100 rounded-md font-medium text-gray-700">
                            <span onClick={() => setViewingProfileId(friend._id)} className="cursor-pointer hover:underline">{friend.name}</span>
                        </li>
                    )) : (
                        <p className="text-gray-500">You haven't added any friends yet.</p>
                    )}
                </ul>
            </div>
        </div>
    );
}

export default FriendsPage;