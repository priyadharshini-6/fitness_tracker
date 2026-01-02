import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSearchParams } from 'react-router-dom';
import LogForm from '../components/LogForm';
import WorkoutForm from '../components/workoutform';
import EditModal from '../components/EditModal';
import WelcomeModal from '../components/WelcomeModal';

const StatCard = ({ title, value, unit, children, delay }) => (
    <div 
        className="bg-white p-6 rounded-xl shadow-md flex-1 animate-fade-in-up"
        style={{ animationDelay: delay }}
    >
        <h3 className="text-sm font-semibold text-gray-500">{title}</h3>
        <p className="text-3xl font-bold text-gray-800 mt-2">
            {value} <span className="text-lg font-normal text-gray-600">{unit}</span>
        </p>
        {children}
    </div>
);

function DashboardPage() {
    const [meals, setMeals] = useState([]);
    const [workouts, setWorkouts] = useState([]);
    const [editingItem, setEditingItem] = useState(null);
    const [aiRecommendation, setAiRecommendation] = useState('');
    const [loading, setLoading] = useState(true);
    const [aiLoading, setAiLoading] = useState(false);
    const { authToken, user } = useAuth();
    
    const [searchParams] = useSearchParams();
    const [showWelcomeModal, setShowWelcomeModal] = useState(false);
    const [commonActivities, setCommonActivities] = useState({ commonMeals: [], commonWorkouts: [] });
    const [prefillMeal, setPrefillMeal] = useState(null);
    const [prefillWorkout, setPrefillWorkout] = useState(null);

    useEffect(() => {
        const isNewUser = searchParams.get('new_user');
        const hasSeenModal = sessionStorage.getItem('hasSeenWelcomeModal');
        if (isNewUser === 'true' && !hasSeenModal) {
            setShowWelcomeModal(true);
            sessionStorage.setItem('hasSeenWelcomeModal', 'true');
        }

        const fetchData = async () => {
            if (authToken) {
                setLoading(true);
                const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
                try {
                    const [mealsRes, workoutsRes, commonActivitiesRes] = await Promise.all([
                        axios.get('http://localhost:5000/api/meals', config),
                        axios.get('http://localhost:5000/api/workouts', config),
                        axios.get('http://localhost:5000/api/users/common-activities', config)
                    ]);
                    setMeals(mealsRes.data);
                    setWorkouts(workoutsRes.data);
                    setCommonActivities(commonActivitiesRes.data);
                } catch (err) {
                    console.error('--- FETCH DATA FAILED ---:', err);
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchData();
    }, [authToken, searchParams]);
  
    const { todaysMeals, todaysWorkouts, caloriesConsumed, caloriesBurned, dailyCalorieTarget, workoutStreak } = useMemo(() => {
        const todayStr = new Date().toISOString().split('T')[0];
        
        const todaysMeals = meals.filter(meal => meal.date && meal.date.split('T')[0] === todayStr);
        const todaysWorkouts = workouts.filter(workout => workout.date && workout.date.split('T')[0] === todayStr);

        const caloriesConsumed = todaysMeals.reduce((sum, meal) => sum + (Number(meal.calories) || 0), 0);
        const caloriesBurned = todaysWorkouts.reduce((sum, workout) => sum + (Number(workout.caloriesBurned) || 0), 0);

        let tdee = 2000;
        if (user) {
            const { weight, height, age, gender, activityLevel } = user;
            if (weight && height && age && gender && activityLevel) {
                let bmr = 0;
                if (gender === 'Male') bmr = 10 * weight + 6.25 * height - 5 * age + 5;
                else if (gender === 'Female') bmr = 10 * weight + 6.25 * height - 5 * age - 161;
                const multipliers = { 'Sedentary': 1.2, 'Lightly Active': 1.375, 'Moderately Active': 1.55, 'Very Active': 1.725 };
                tdee = Math.round(bmr * (multipliers[activityLevel] || 1.2));
            }
        }

        let streak = 0;
        if (workouts.length > 0) {
            const workoutDates = [...new Set(workouts.map(w => w.date.split('T')[0]))].sort().reverse();
            let today = new Date();
            let yesterday = new Date();
            yesterday.setDate(today.getDate() - 1);

            if (workoutDates.includes(today.toISOString().split('T')[0]) || workoutDates.includes(yesterday.toISOString().split('T')[0])) {
                streak = 1;
                let lastDate = new Date(workoutDates[0]);
                for (let i = 1; i < workoutDates.length; i++) {
                    let currentDate = new Date(workoutDates[i]);
                    const diffTime = lastDate - currentDate;
                    const diffDays = diffTime / (1000 * 3600 * 24);
                    if (diffDays === 1) {
                        streak++;
                        lastDate = currentDate;
                    } else if (diffDays > 1) {
                        break;
                    }
                }
            }
        }
        
        return { todaysMeals, todaysWorkouts, caloriesConsumed, caloriesBurned, dailyCalorieTarget: tdee, workoutStreak: streak };
    }, [meals, workouts, user]);

    const netCalories = caloriesConsumed - caloriesBurned;
    const calorieProgress = dailyCalorieTarget > 0 ? (caloriesConsumed / dailyCalorieTarget) * 100 : 0;

    const addMeal = async (mealData) => {
        const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
        try {
            const res = await axios.post('http://localhost:5000/api/meals', mealData, config);
            setMeals(prev => [res.data, ...prev]);
            setPrefillMeal(null);
            // --- THIS IS THE FIX ---
            axios.post('http://localhost:5000/api/records/update', {}, config);
            // --- END OF FIX ---
        } catch (err) { console.error('--- ADD MEAL FAILED ---:', err); }
    };

    const addWorkout = async (workoutData) => {
        const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
        try {
            const res = await axios.post('http://localhost:5000/api/workouts', workoutData, config);
            setWorkouts(prev => [res.data, ...prev]);
            setPrefillWorkout(null);
            // --- THIS IS THE FIX ---
            axios.post('http://localhost:5000/api/records/update', {}, config);
            // --- END OF FIX ---
        } catch (err) { console.error('--- ADD WORKOUT FAILED ---:', err); }
    };
  
    const deleteMeal = async (id) => {
        const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
        try {
            await axios.delete(`http://localhost:5000/api/meals/${id}`, config);
            setMeals(meals.filter(meal => meal._id !== id));
        } catch (err) { console.error('--- DELETE MEAL FAILED ---:', err); }
    };

    const updateMeal = async (updatedMeal) => {
        const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
        try {
            const res = await axios.put(`http://localhost:5000/api/meals/${updatedMeal._id}`, updatedMeal, config);
            setMeals(meals.map(meal => (meal._id === updatedMeal._id ? res.data : meal)));
            setEditingItem(null);
        } catch (err) { console.error('--- UPDATE MEAL FAILED ---:', err); }
    };

    const deleteWorkout = async (id) => {
        const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
        try {
            await axios.delete(`http://localhost:5000/api/workouts/${id}`, config);
            setWorkouts(workouts.filter(workout => workout._id !== id));
        } catch (err) { console.error('--- DELETE WORKOUT FAILED ---:', err); }
    };

    const updateWorkout = async (updatedWorkout) => {
        const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
        try {
            const res = await axios.put(`http://localhost:5000/api/workouts/${updatedWorkout._id}`, updatedWorkout, config);
            setWorkouts(workouts.map(workout => (workout._id === updatedWorkout._id ? res.data : workout)));
            setEditingItem(null);
        } catch (err) { console.error('--- UPDATE WORKOUT FAILED ---:', err); }
    };

    const getAiRecommendation = async () => {
        setAiLoading(true);
        setAiRecommendation('');
        try {
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            const res = await axios.post('http://localhost:5000/api/ai/recommend-meal', { currentCalories: caloriesConsumed }, config);
            setAiRecommendation(res.data.recommendation);
        } catch (err) {
            console.error('--- AI RECOMMENDATION FAILED ---:', err);
            setAiRecommendation('Sorry, I could not get a recommendation at this time.');
        } finally {
            setAiLoading(false);
        }
    };

    if (loading) {
        return <div className="text-center mt-8 text-gray-700">Loading your dashboard...</div>;
    }

    return (
        <div className="max-w-7xl mx-auto">
            <div className="space-y-8">
                {showWelcomeModal && <WelcomeModal onClose={() => setShowWelcomeModal(false)} userName={user?.name} />}
                {editingItem && <EditModal item={editingItem} onSave={'calories' in editingItem ? updateMeal : updateWorkout} onCancel={() => setEditingItem(null)} />}
                
                <h1 className="text-3xl font-bold text-gray-800">Welcome, {user ? user.name : 'User'}!</h1>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard title="Calories Consumed" value={caloriesConsumed} unit={`/ ${dailyCalorieTarget} kcal`} delay="0s">
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mt-3">
                            <div className="bg-gradient-to-r from-green-400 to-blue-500 h-2.5 rounded-full" style={{ width: `${Math.min(calorieProgress, 100)}%` }}></div>
                        </div>
                    </StatCard>
                    <StatCard title="Calories Burned" value={caloriesBurned} unit="kcal" delay="0.1s" />
                    
                    <StatCard title="Workout Streak" value={workoutStreak} unit="days" delay="0.2s">
                        <div className="flex justify-end mt-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${workoutStreak > 0 ? 'text-orange-500' : 'text-gray-300'}`} viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.934l-6.755 12.01a1 1 0 001.664 1.25l6.755-12.01a1 1 0 00-.213-1.455zM9.45 15.82A1 1 0 008.067 15l-3.33-2.001a1 1 0 10-1.07 1.664l3.33 2.001a1 1 0 001.453-.213l3.33-5.001a1 1 0 10-1.453-1.033l-3.33 5z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </StatCard>
                    <StatCard title="Workouts Logged" value={todaysWorkouts.length} unit="today" delay="0.3s" />
                </div>

                {(commonActivities.commonMeals.length > 0 || commonActivities.commonWorkouts.length > 0) && (
                    <div className="bg-white p-6 rounded-xl shadow-md animate-fade-in-up" style={{animationDelay: '0.4s'}}>
                        <h2 className="text-xl font-semibold mb-4 text-gray-700">Quick Log</h2>
                        <div className="flex flex-wrap gap-3">
                            {commonActivities.commonMeals.map(meal => (
                                <button key={`q-meal-${meal.name}`} onClick={() => setPrefillMeal(meal)} className="bg-gray-100 text-gray-800 py-2 px-4 rounded-full font-medium hover:bg-green-100 transition">
                                    + {meal.name}
                                </button>
                            ))}
                             {commonActivities.commonWorkouts.map(workout => (
                                <button key={`q-workout-${workout.name}`} onClick={() => setPrefillWorkout(workout)} className="bg-gray-100 text-gray-800 py-2 px-4 rounded-full font-medium hover:bg-blue-100 transition">
                                    + {workout.name}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-6 rounded-xl shadow-2xl">
                    <h2 className="text-2xl font-bold mb-4 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                        Smart Suggestion
                    </h2>
                    <button onClick={getAiRecommendation} disabled={aiLoading} className="bg-white text-green-600 font-semibold py-2 px-6 rounded-full hover:bg-gray-100 transform hover:scale-105 transition-transform duration-300 shadow-lg flex items-center justify-center disabled:opacity-50 disabled:scale-100">
                        {aiLoading ? ( <div className="w-5 h-5 border-t-2 border-b-2 border-green-600 rounded-full animate-spin"></div>) : ( 'Get Meal Recommendation' )}
                    </button>
                    {aiRecommendation && ( <p className="mt-4 p-4 bg-white/20 rounded-md"><strong>AI Coach:</strong> {aiRecommendation}</p>)}
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h2 className="text-2xl font-semibold mb-4 text-gray-700">Log a Meal</h2>
                        <LogForm onLog={addMeal} prefillData={prefillMeal} />
                        <h3 className="text-xl font-semibold mt-6 mb-2 text-gray-600">Today's Meals</h3>
                        <ul className="space-y-2">
                            {todaysMeals.map(meal => (
                                <li key={meal._id} className="p-3 bg-gray-50 rounded-md flex justify-between items-center">
                                    <span>{meal.name}</span>
                                    <div className="flex items-center gap-4">
                                        <span className="font-medium text-gray-600">{meal.calories} calories</span>
                                        <button onClick={() => setEditingItem(meal)} className="text-blue-500 hover:text-blue-700 text-xs font-bold uppercase">Edit</button>
                                        <button onClick={() => deleteMeal(meal._id)} className="text-red-500 hover:text-red-700 text-xs font-bold uppercase">Delete</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h2 className="text-2xl font-semibold mb-4 text-gray-700">Log a Workout</h2>
                        <WorkoutForm onLog={addWorkout} prefillData={prefillWorkout} />
                        <h3 className="text-xl font-semibold mt-6 mb-2 text-gray-600">Today's Workouts</h3>
                        <ul className="space-y-2">
                            {todaysWorkouts.map(workout => (
                                <li key={workout._id} className="p-3 bg-gray-50 rounded-md flex justify-between items-center">
                                    <span>{workout.name}</span>
                                    <div className="flex items-center gap-4">
                                        <span className="font-medium text-gray-600">{workout.duration}</span>
                                        <button onClick={() => setEditingItem(workout)} className="text-blue-500 hover:text-blue-700 text-xs font-bold uppercase">Edit</button>
                                        <button onClick={() => deleteWorkout(workout._id)} className="text-red-500 hover:text-red-700 text-xs font-bold uppercase">Delete</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DashboardPage;