import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

// --- THIS IS THE FIX: Accept prefillData prop ---
function LogForm({ onLog, prefillData }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [calories, setCalories] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { authToken } = useAuth();

  // --- THIS IS THE FIX: Use useEffect to watch for prefillData ---
  useEffect(() => {
    if (prefillData) {
      setName(prefillData.name);
      // Clear old data and focus the quantity field for a smooth experience
      setQuantity('');
      setCalories(null);
      setError('');
    }
  }, [prefillData]); // This effect runs whenever prefillData changes

  const handleEstimateCalories = async () => {
    if (!name || !quantity) {
      setError('Please enter both a meal and a quantity.');
      return;
    }

    setIsLoading(true);
    setError('');
    setCalories(null);

    try {
      const config = { headers: { Authorization: `Bearer ${authToken}` } };
      const res = await axios.post(
        'http://localhost:5000/api/ai/estimate-calories',
        { mealName: name, quantity },
        config
      );
      setCalories(res.data.calories);
    } catch (err) {
      setError('Could not estimate calories. Please try again.');
      console.error(
        'Calorie Estimation Error:',
        err.response ? err.response.data : err
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || calories === null) {
      setError('Please estimate calories before logging.');
      return;
    }

    onLog({ name, calories: parseInt(calories, 10) });

    // Reset form
    setName('');
    setQuantity('');
    setCalories(null);
    setError('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <input
          type="text"
          placeholder="e.g., Idly"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full sm:w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <input
          type="number"
          placeholder="e.g., 2"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
          className="w-full sm:w-1/4 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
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

      {calories !== null && (
        <div className="p-4 bg-green-100 rounded-lg text-center animate-fade-in mt-4">
          <p className="font-semibold text-gray-800">
            Estimated Calories:{' '}
            <span className="text-2xl text-green-600">{calories}</span>
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={calories === null}
        className="w-full bg-gray-800 text-white py-3 px-6 rounded-lg font-semibold hover:bg-gray-900 transition shadow-md transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Log Item
      </button>
    </form>
  );
}

export default LogForm;
