import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const GoalsPage = () => {
    const { user, authToken, refreshUser } = useAuth();
    const [goalType, setGoalType] = useState('Maintain Weight');
    const [targetWeight, setTargetWeight] = useState('');
    const [aiTips, setAiTips] = useState('');
    const [loadingTips, setLoadingTips] = useState(false);
    const [notification, setNotification] = useState('');

    useEffect(() => {
        if (user) {
            setGoalType(user.goalType || 'Maintain Weight');
            setTargetWeight(user.targetWeight || user.weight || '');
        }
    }, [user]);

    const handleSaveGoal = async (e) => {
        e.preventDefault();
        const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
        const payload = {
            goalType,
            targetWeight: Number(targetWeight),
            startingWeight: user && !user.startingWeight ? user.weight : undefined
        };
        try {
            await axios.put('http://localhost:5000/api/users/goals', payload, config);
            await refreshUser(); // Make sure to wait for user data to refresh
            setNotification('Goal updated successfully!');
            setTimeout(() => setNotification(''), 3000);
        } catch (error) {
            console.error("Failed to save goal", error);
        }
    };

    const handleGetTips = async () => {
        setLoadingTips(true);
        setAiTips('');
        const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
        try {
            const res = await axios.post('http://localhost:5000/api/ai/goal-tips', {}, config);
            setAiTips(res.data.tips);
        } catch (error) {
            setAiTips('Sorry, the AI coach could not provide tips at this time.');
        } finally {
            setLoadingTips(false);
        }
    };

    if (!user) {
        return <div className="text-center p-8">Loading...</div>;
    }

    const { startingWeight, weight: currentWeight } = user;
    const goalWeight = user.targetWeight;
    let progress = 0;
    if (startingWeight && goalWeight && currentWeight) {
        const totalJourney = Math.abs(startingWeight - goalWeight);
        const journeyCompleted = Math.abs(startingWeight - currentWeight);
        if (totalJourney > 0) {
            progress = Math.min((journeyCompleted / totalJourney) * 100, 100);
        } else if (startingWeight === goalWeight) {
            progress = 100;
        }
    }

    return (
        <div className="max-w-4xl mx-auto p-4 space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">Your Weight Goal</h1>
            
            <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in-up">
                <h2 className="text-2xl font-semibold mb-4 text-gray-700">Set Your Goal</h2>
                {notification && <div className="bg-green-100 text-green-700 p-3 rounded-md mb-4">{notification}</div>}
                <form onSubmit={handleSaveGoal} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Goal</label>
                            <select value={goalType} onChange={(e) => setGoalType(e.target.value)} className="mt-1 w-full p-2 border border-gray-300 rounded-md">
                                <option>Lose Weight</option>
                                <option>Maintain Weight</option>
                                <option>Gain Weight</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Target Weight (kg)</label>
                            <input type="number" step="0.1" value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} className="mt-1 w-full p-2 border border-gray-300 rounded-md" required />
                        </div>
                    </div>
                    <button type="submit" className="w-full bg-pink-500 text-white py-2 px-4 rounded-md font-semibold hover:bg-pink-600 transition">Save Goal</button>
                </form>
            </div>

            {user.startingWeight && user.targetWeight && (
                <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    <h2 className="text-2xl font-semibold mb-4 text-gray-700">Your Progress</h2>
                    <div className="flex justify-between text-sm font-medium text-gray-600">
                        <span>Start: {startingWeight} kg</span>
                        <span>Current: {currentWeight} kg</span>
                        <span>Goal: {goalWeight} kg</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4 mt-2">
                        <div className="bg-gradient-to-r from-green-400 to-blue-500 h-4 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="text-center mt-2 text-lg font-bold text-gray-800">{progress.toFixed(0)}% Complete</p>
                </div>
            )}

            <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                <h2 className="text-2xl font-semibold mb-4 text-gray-700">AI Goal Coach</h2>
                {/* --- THIS IS THE FIX --- */}
                <button 
                    onClick={handleGetTips} 
                    disabled={loadingTips || !targetWeight} 
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
                >
                    {loadingTips ? 'Thinking...' : 'Get Personalized Tips'}
                </button>
                {/* --- END OF FIX --- */}
                {aiTips && <div className="mt-4 p-4 bg-gray-100 rounded-md whitespace-pre-line">{aiTips}</div>}
            </div>
        </div>
    );
};

export default GoalsPage;