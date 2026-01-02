import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

// --- THIS IS THE FIX: Accept prefillData prop ---
function WorkoutForm({ onLog, prefillData }) {
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('');
  const [caloriesBurned, setCaloriesBurned] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { authToken } = useAuth();

  // --- THIS IS THE FIX: Use useEffect to watch for prefillData ---
  useEffect(() => {
    if (prefillData) {
      setName(prefillData.name);
      // Use the previous duration as a default or clear it
      setDuration(prefillData.duration || '');
      setCaloriesBurned(null);
      setError('');
    }
  }, [prefillData]);

  const handleEstimateCalories = async () => {
    if (!name || !duration) {
      setError('Please enter both a workout name and its duration.');
      return;
    }
    setIsLoading(true);
    setError('');
    setCaloriesBurned(null);
    try {
      const config = { headers: { Authorization: `Bearer ${authToken}` } };
      const res = await axios.post(
        'http://localhost:5000/api/ai/estimate-workout-calories',
        { workoutName: name, duration },
        config
      );
      setCaloriesBurned(res.data.caloriesBurned);
    } catch (err) {
      setError('Could not estimate calories. Please try again.');
      console.error("Workout Calorie Estimation Error:", err.response ? err.response.data : err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !duration || caloriesBurned === null) {
      setError('Please estimate calories burned before logging.');
      return;
    }
    onLog({ name, duration, caloriesBurned });
    // Reset form
    setName('');
    setDuration('');
    setCaloriesBurned(null);
    setError('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <input
          type="text"
          placeholder="e.g., Running"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full sm:w-1/2 px-4 py-2 border border-gray-300 rounded-lg"
        />
        <input
          type="text"
          placeholder="e.g., 30 minutes"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          required
          className="w-full sm:w-1/4 px-4 py-2 border border-gray-300 rounded-lg"
        />
        <button
          type="button"
          onClick={handleEstimateCalories}
          disabled={isLoading}
          className="w-full sm:w-auto bg-gradient-to-r from-green-500 to-blue-600 text-white py-2 px-6 rounded-lg font-semibold hover:opacity-90 transition shadow-md disabled:opacity-50 transform hover:scale-105"
        >
          {isLoading ? 'Estimating...' : 'Get Calories'}
        </button>
      </div>
      {caloriesBurned !== null && (
        <div className="p-4 bg-green-100 rounded-lg text-center animate-fade-in mt-4">
          <p className="font-semibold text-gray-800">
            Estimated Calories Burned: <span className="text-2xl text-green-600">{caloriesBurned}</span>
          </p>
        </div>
      )}
      <button
        type="submit"
        disabled={caloriesBurned === null}
        className="w-full bg-gray-800 text-white py-3 px-6 rounded-lg font-semibold hover:bg-gray-900 transition shadow-md transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Log Workout
      </button>
    </form>
  );
}

export default WorkoutForm;
