import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';

const MetricDisplay = ({ label, value, unit, icon, colorClass }) => (
    <div className={`p-6 rounded-lg text-white ${colorClass}`}>
        <div className="flex items-center">
            <div className="mr-4 opacity-80">{icon}</div>
            <div>
                <h3 className="text-md font-semibold">{label}</h3>
                <p className="text-3xl font-bold mt-1">
                    {value} <span className="text-xl font-normal">{unit}</span>
                </p>
            </div>
        </div>
    </div>
);

function ProfilePage() {
    const { user, authToken, refreshUser } = useAuth();
    const [activeTab, setActiveTab] = useState('details');
    const [formData, setFormData] = useState({
        name: '', weight: '', height: '', age: '', gender: '', activityLevel: '', goal: '',
    });
    const [message, setMessage] = useState({ text: '', type: '' });
    const [selectedFile, setSelectedFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false); // State for removal loading

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                weight: user.weight || '',
                height: user.height || '',
                age: user.age || '',
                gender: user.gender || '',
                activityLevel: user.activityLevel || '',
                goal: user.goal || '',
            });
        }
    }, [user]);

    const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const { bmr, tdee } = useMemo(() => {
        const w = parseFloat(formData.weight);
        const h = parseFloat(formData.height);
        const a = parseFloat(formData.age);
        const g = formData.gender;
        const al = formData.activityLevel;
        if (!w || !h || !a || !g) return { bmr: 'N/A', tdee: 'N/A' };
        let calculatedBmr = (g === 'Male')
            ? (10 * w + 6.25 * h - 5 * a + 5)
            : (10 * w + 6.25 * h - 5 * a - 161);
        const activityMultipliers = {
            'Sedentary': 1.2, 'Lightly Active': 1.375, 'Moderately Active': 1.55, 'Very Active': 1.725, 'Extremely Active': 1.9
        };
        const multiplier = activityMultipliers[al] || 1;
        return { bmr: Math.round(calculatedBmr), tdee: Math.round(calculatedBmr * multiplier) };
    }, [formData]);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setMessage({ text: '', type: '' });
        try {
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            await axios.put('http://localhost:5000/api/users/profile', formData, config);
            setMessage({ text: 'Profile updated successfully!', type: 'success' });
            refreshUser();
            setTimeout(() => setMessage({ text: '', type: '' }), 3000);
        } catch (err) {
            setMessage({ text: err.response?.data?.msg || 'Failed to update profile.', type: 'error' });
        }
    };
    
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setSelectedFile(file);
            handleAvatarUpload(file);
        }
    };

    const handleAvatarUpload = async (fileToUpload) => {
        setIsUploading(true);
        setMessage({ text: '', type: '' });
        const uploadFormData = new FormData();
        uploadFormData.append('avatar', fileToUpload);

        try {
            const config = { headers: { 'Authorization': `Bearer ${authToken}`, 'Content-Type': 'multipart/form-data' }};
            await axios.post('http://localhost:5000/api/users/upload-avatar', uploadFormData, config);
            setMessage({ text: 'Profile picture updated!', type: 'success' });
            refreshUser();
            setSelectedFile(null);
            document.getElementById('avatar-upload-input').value = '';
        } catch (err) {
            setMessage({ text: err.response?.data?.msg || 'Failed to upload profile picture.', type: 'error' });
        } finally {
            setIsUploading(false);
        }
    };

    // --- NEW HANDLER TO REMOVE AVATAR ---
    const handleAvatarRemove = async () => {
        setIsRemoving(true);
        setMessage({ text: '', type: '' });
        try {
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            await axios.delete('http://localhost:5000/api/users/avatar', config);
            setMessage({ text: 'Profile picture removed.', type: 'success' });
            refreshUser();
        } catch (err) {
            setMessage({ text: 'Failed to remove picture. Please try again.', type: 'error' });
        } finally {
            setIsRemoving(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8 animate-fade-in">
            {message.text && (
                <div className={`p-3 mb-4 rounded-md text-center text-white ${message.type === 'success' ? 'bg-green-500' : 'bg-red-500'} animate-fade-in`}>
                    {message.text}
                </div>
            )}
            
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="p-8">
                    <div className="flex flex-col items-center">
                        <div className="relative group">
                            <Avatar name={user?.name} avatarUrl={user?.avatar} size="xl" />
                            <label htmlFor="avatar-upload-input" className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 flex items-center justify-center rounded-full cursor-pointer transition-opacity duration-300">
                                {isUploading ? (
                                    <div className="w-8 h-8 border-4 border-t-pink-500 border-white rounded-full animate-spin"></div>
                                ) : (
                                    <svg className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                )}
                                <input id="avatar-upload-input" type="file" accept="image/*" onChange={handleFileChange} className="hidden" disabled={isUploading} />
                            </label>
                        </div>
                        <h1 className="text-3xl font-bold text-gray-800 mt-4">{formData.name}</h1>
                        <p className="text-gray-500">{user?.email}</p>
                        
                        {/* --- REMOVE PICTURE BUTTON ADDED HERE --- */}
                        {user?.avatar && (
                             <button 
                                onClick={handleAvatarRemove} 
                                disabled={isRemoving}
                                className="mt-4 text-xs text-red-500 hover:text-red-700 disabled:opacity-50"
                            >
                                {isRemoving ? 'Removing...' : 'Remove Picture'}
                            </button>
                        )}
                    </div>
                </div>

                <div className="border-b border-gray-200">
                    <div className="flex justify-center -mb-px">
                        <button onClick={() => setActiveTab('details')} className={`py-4 px-6 font-semibold text-sm ${activeTab === 'details' ? 'border-b-2 border-pink-500 text-pink-600' : 'text-gray-500 hover:text-gray-700'}`}>
                            Profile Details
                        </button>
                        <button onClick={() => setActiveTab('metrics')} className={`py-4 px-6 font-semibold text-sm ${activeTab === 'metrics' ? 'border-b-2 border-pink-500 text-pink-600' : 'text-gray-500 hover:text-gray-700'}`}>
                            Health Metrics
                        </button>
                    </div>
                </div>
                
                <div className="p-8">
                    {activeTab === 'details' && (
                        <form onSubmit={handleProfileUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2">Age</label>
                                <input type="number" name="age" value={formData.age} onChange={onChange} className="form-input w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500" />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2">Gender</label>
                                <select name="gender" value={formData.gender} onChange={onChange} className="form-select w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500">
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2">Weight (kg)</label>
                                <input type="number" step="0.1" name="weight" value={formData.weight} onChange={onChange} className="form-input w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500" />
                            </div>
                             <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2">Height (cm)</label>
                                <input type="number" name="height" value={formData.height} onChange={onChange} className="form-input w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-gray-700 text-sm font-bold mb-2">Primary Fitness Goal</label>
                                <input type="text" name="goal" value={formData.goal} onChange={onChange} placeholder="e.g., Run a 5k, improve flexibility" className="form-input w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-gray-700 text-sm font-bold mb-2">Activity Level</label>
                                <select name="activityLevel" value={formData.activityLevel} onChange={onChange} className="form-select w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500">
                                    <option value="">Select Activity Level</option>
                                    <option value="Sedentary">Sedentary (little or no exercise)</option>
                                    <option value="Lightly Active">Lightly Active (light exercise 1-3 days/week)</option>
                                    <option value="Moderately Active">Moderately Active (moderate exercise 3-5 days/week)</option>
                                    <option value="Very Active">Very Active (hard exercise 6-7 days/week)</option>
                                    <option value="Extremely Active">Extremely Active (very hard exercise/physical job)</option>
                                </select>
                            </div>
                            <div className="md:col-span-2 flex justify-end mt-4">
                                <button type="submit" className="bg-pink-500 text-white font-bold py-3 px-6 rounded-full hover:bg-pink-600 transition duration-300 transform hover:scale-105 shadow-lg">
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    )}

                    {activeTab === 'metrics' && (
                         <div className="space-y-6 animate-fade-in">
                            <MetricDisplay
                                label="Basal Metabolic Rate (BMR)"
                                value={bmr}
                                unit="kcal / day"
                                colorClass="bg-gradient-to-br from-green-400 to-blue-500"
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>}
                            />
                            <MetricDisplay
                                label="Target Daily Calories (TDEE)"
                                value={tdee}
                                unit="kcal / day"
                                colorClass="bg-gradient-to-br from-blue-500 to-teal-500"
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.657 7.343A8 8 0 0117.657 18.657z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" /></svg>}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProfilePage;