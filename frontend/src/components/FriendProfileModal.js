import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const FriendProfileModal = ({ userId, onClose }) => {
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);
    const { authToken } = useAuth();

    useEffect(() => {
        const fetchProfile = async () => {
            if (!userId || !authToken) return;
            setLoading(true);
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            try {
                const res = await axios.get(`http://localhost:5000/api/friends/profile/${userId}`, config);
                setProfileData(res.data);
            } catch (err) {
                console.error("Failed to fetch friend profile", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [userId, authToken]);

    const memberSince = profileData?.profile?.createdAt 
        ? new Date(profileData.profile.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
        : 'N/A';

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-40" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm m-4 p-8 text-center animate-fade-in" onClick={(e) => e.stopPropagation()}>
                {loading ? (
                    <p>Loading Profile...</p>
                ) : !profileData ? (
                    <p>Could not load profile.</p>
                ) : (
                    <>
                        <div className="relative inline-block">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-white text-4xl font-bold mb-4">
                                {profileData.profile.name.charAt(0).toUpperCase()}
                            </div>
                        </div>
                        <h2 className="text-3xl font-bold text-gray-800">{profileData.profile.name}</h2>
                        <p className="text-gray-500 mt-1">Member since {memberSince}</p>

                        <div className="mt-6 border-t pt-6 grid grid-cols-2 gap-4 text-left">
                            <div>
                                <h4 className="font-semibold text-gray-500 text-sm">Fitness Goal</h4>
                                <p className="text-gray-800 text-lg font-medium">{profileData.profile.goal}</p>
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-500 text-sm">Total Workouts</h4>
                                <p className="text-gray-800 text-lg font-medium">{profileData.stats.totalWorkouts}</p>
                            </div>
                             <div>
                                <h4 className="font-semibold text-gray-500 text-sm">Total Meals Logged</h4>
                                <p className="text-gray-800 text-lg font-medium">{profileData.stats.totalMeals}</p>
                            </div>
                        </div>

                        <button onClick={onClose} className="mt-8 w-full bg-gray-200 text-gray-800 py-2 rounded-lg font-semibold hover:bg-gray-300 transition">
                            Close
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default FriendProfileModal;
