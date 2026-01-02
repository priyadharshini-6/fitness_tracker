import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function WorkoutPlanPage() {
    const [plan, setPlan] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { authToken } = useAuth();

    const handleGeneratePlan = async () => {
        setLoading(true);
        setError('');
        setPlan(null);
        try {
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            const res = await axios.post('http://localhost:5000/api/ai/generate-workout-plan', {}, config);
            setPlan(res.data.weeklyPlan);
        } catch (err) {
            setError('Failed to generate a workout plan. Please try again later.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-4 md:p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">AI Workout Planner</h1>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <p className="text-gray-600 mb-4">Get a personalized 3-day workout plan for the week based on your profile and goals.</p>
                <button onClick={handleGeneratePlan} disabled={loading} className="bg-pink-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-pink-600 disabled:opacity-50">
                    {loading ? 'Generating...' : 'Generate My Plan'}
                </button>
                {error && <p className="text-red-500 mt-4">{error}</p>}
            </div>

            {plan && (
                <div className="mt-8 space-y-6">
                    {plan.map((dayPlan, index) => (
                        <div key={index} className="bg-white p-6 rounded-lg shadow-md animate-fade-in-up">
                            <h2 className="text-2xl font-semibold text-gray-700">{dayPlan.day}: <span className="text-pink-500">{dayPlan.focus}</span></h2>
                            <ul className="mt-4 space-y-3">
                                {dayPlan.exercises.map((exercise, i) => (
                                    <li key={i} className="p-3 bg-gray-50 rounded-md">
                                        <p className="font-semibold text-gray-800">{exercise.name}</p>
                                        <p className="text-sm text-gray-600">Sets: {exercise.sets} | Reps: {exercise.reps} | Rest: {exercise.rest}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default WorkoutPlanPage;