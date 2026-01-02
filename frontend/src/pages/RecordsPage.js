import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const RecordCard = ({ icon, title, value, unit, date, delay }) => {
    if (!value) return null; // Don't render the card if there's no record value yet

    return (
        <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in-up flex items-start space-x-4" style={{ animationDelay: delay }}>
            <div className="text-3xl">{icon}</div>
            <div>
                <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
                <p className="text-2xl font-bold text-pink-500">{value} <span className="text-lg font-normal text-gray-500">{unit}</span></p>
                <p className="text-sm text-gray-400 mt-1">Achieved on: {new Date(date).toLocaleDateString()}</p>
            </div>
        </div>
    );
};

function RecordsPage() {
    const [records, setRecords] = useState({});
    const [loading, setLoading] = useState(true);
    const { authToken } = useAuth();

    useEffect(() => {
        const fetchRecords = async () => {
            if (authToken) {
                setLoading(true);
                const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
                try {
                    const res = await axios.get('http://localhost:5000/api/records', config);
                    // Convert the array of records into an object map for easy access
                    const recordsMap = res.data.reduce((acc, record) => {
                        acc[record.recordType] = record;
                        return acc;
                    }, {});
                    setRecords(recordsMap);
                } catch (error) {
                    console.error("Failed to fetch records", error);
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchRecords();
    }, [authToken]);

    return (
        <div className="max-w-7xl mx-auto p-4 space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">Your Personal Records</h1>

            {loading ? (
                <p>Loading records...</p>
            ) : Object.keys(records).length === 0 ? (
                <div className="text-center text-gray-500 bg-white p-8 rounded-lg shadow">
                    <h3 className="text-xl font-semibold">No Records Yet!</h3>
                    <p>Log your meals and workouts to start setting new personal bests.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* --- NEW RECORDS ADDED HERE --- */}
                    <RecordCard icon="🗓️" title="Longest Workout Streak" value={records.longest_workout_streak?.value} unit={records.longest_workout_streak?.unit} date={records.longest_workout_streak?.dateAchieved} delay="0s" />
                    <RecordCard icon="🏅" title="Most Workouts in a Day" value={records.most_workouts_in_a_day?.value} unit={records.most_workouts_in_a_day?.unit} date={records.most_workouts_in_a_day?.dateAchieved} delay="0.1s" />
                    <RecordCard icon="🍕" title="Highest Calorie Day" value={records.highest_calorie_day?.value} unit={records.highest_calorie_day?.unit} date={records.highest_calorie_day?.dateAchieved} delay="0.2s" />
                    
                    {/* --- EXISTING RECORDS --- */}
                    <RecordCard icon="🏃‍♂️" title="Longest Workout" value={records.longest_workout?.value} unit={records.longest_workout?.unit} date={records.longest_workout?.dateAchieved} delay="0.3s" />
                    <RecordCard icon="🔥" title="Most Calories Burned (Day)" value={records.most_calories_burned_day?.value} unit={records.most_calories_burned_day?.unit} date={records.most_calories_burned_day?.dateAchieved} delay="0.4s" />
                    <RecordCard icon="🍔" title="Highest Calorie Meal" value={records.highest_calorie_meal?.value} unit={records.highest_calorie_meal?.unit} date={records.highest_calorie_meal?.dateAchieved} delay="0.5s" />
                    <RecordCard icon="🏋️‍♂️" title="Most Reps (Bench Press)" value={records.most_reps_bench_press?.value} unit={records.most_reps_bench_press?.unit} date={records.most_reps_bench_press?.dateAchieved} delay="0.6s" />
                </div>
            )}
        </div>
    );
}

export default RecordsPage;