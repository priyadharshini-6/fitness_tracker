import React, { useState , useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const StatCard = ({ title, value, unit, children, delay }) => (
    <div 
        className="bg-white p-6 rounded-lg shadow-md animate-fade-in-up"
        style={{ animationDelay: delay }}
    >
        <div className="flex items-center space-x-4">
            <div className="bg-pink-100 p-3 rounded-full">
                {children}
            </div>
            <div>
                <h3 className="text-sm font-semibold text-gray-500">{title}</h3>
                <p className="text-2xl font-bold text-gray-800">
                    {value} <span className="text-lg font-normal text-gray-600">{unit}</span>
                </p>
            </div>
        </div>
    </div>
);

const BMICard = ({ user, delay }) => {
    if (!user || !user.weight || !user.height) {
        return (
            <StatCard title="Your BMI" value="N/A" unit="" delay={delay}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 17l4 4 4-4m-4-5v9" /><path d="M20.88 8.88A7.5 7.5 0 1012 16.36a7.5 7.5 0 008.88-7.48z" /></svg>
            </StatCard>
        );
    }
    const heightInMeters = user.height / 100;
    const bmi = (user.weight / (heightInMeters * heightInMeters)).toFixed(1);
    let category = ''; let color = '';
    if (bmi < 18.5) { category = 'Underweight'; color = 'text-blue-500'; }
    else if (bmi >= 18.5 && bmi <= 24.9) { category = 'Normal'; color = 'text-green-500'; }
    else if (bmi >= 25 && bmi <= 29.9) { category = 'Overweight'; color = 'text-yellow-500'; }
    else { category = 'Obesity'; color = 'text-red-500'; }
    return (
        <StatCard title="Your BMI" value={bmi} unit={<span className={color}>{category}</span>} delay={delay}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 17l4 4 4-4m-4-5v9" /><path d="M20.88 8.88A7.5 7.5 0 1012 16.36a7.5 7.5 0 008.88-7.48z" /></svg>
        </StatCard>
    );
};

function AnalyticsPage() {
    const [calorieChartData, setCalorieChartData] = useState(null);
    const [workoutChartData, setWorkoutChartData] = useState(null);
    const [summaryData, setSummaryData] = useState(null);
    const [aiAnalysis, setAiAnalysis] = useState('');
    const [loading, setLoading] = useState(true);
    const [aiLoading, setAiLoading] = useState(false);
    const { authToken, user } = useAuth();

    useEffect(() => {
        const fetchData = async () => {
            if (authToken) {
                setLoading(true);
                const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
                try {
                    const [calorieRes, summaryRes] = await Promise.all([
                        axios.get('http://localhost:5000/api/analytics/calorie-history', config),
                        axios.get('http://localhost:5000/api/analytics/summary', config)
                    ]);
                    setSummaryData(summaryRes.data);
                    
                    setCalorieChartData({
                        labels: calorieRes.data.map(day => new Date(day._id).toLocaleDateString()),
                        datasets: [{
                            label: 'Daily Calories Consumed',
                            data: calorieRes.data.map(day => day.totalCalories),
                            backgroundColor: 'rgba(75, 192, 192, 0.6)',
                        }],
                    });
                    setWorkoutChartData({
                        labels: summaryRes.data.workoutHistory.map(day => new Date(day._id).toLocaleDateString()),
                        datasets: [{
                            label: 'Workout Duration (minutes)',
                            data: summaryRes.data.workoutHistory.map(day => day.totalDuration),
                            backgroundColor: 'rgba(255, 99, 132, 0.6)',
                        }],
                    });
                } catch (err) {
                    console.error('Error fetching analytics data:', err);
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchData();
    }, [authToken]);
    
    const handleAiAnalysis = async () => {
        setAiLoading(true);
        setAiAnalysis('');
        const config = { headers: { 'Authorization': `Bearer ${authToken}`}};
        try {
            const payload = {
                calorieData: calorieChartData,
                workoutData: workoutChartData,
                userProfile: user
            };
            const res = await axios.post('http://localhost:5000/api/ai/analyze-progress', payload, config);
            setAiAnalysis(res.data.analysis);
        } catch (err) {
            console.error('AI Analysis Error:', err);
            setAiAnalysis('Sorry, the AI coach could not provide an analysis at this time.');
        } finally {
            setAiLoading(false);
        }
    };

    const chartOptions = (title) => ({
        responsive: true,
        plugins: {
            legend: { position: 'top' },
            title: { display: true, text: title },
        },
    });

    return (
        <div className="max-w-7xl mx-auto">
            <div className="p-4 md:p-8 space-y-8">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-gray-800">Your Progress</h1>
                    <Link to="/dashboard" className="bg-white text-gray-800 py-2 px-4 rounded-md font-semibold hover:bg-gray-100 transition duration-300 shadow">
                        Back to Dashboard
                    </Link>
                </div>
                
                {loading ? ( <p>Loading analytics...</p> ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <BMICard user={user} delay="0s" />
                            {summaryData && (
                                <>
                                    <StatCard title="Avg. Daily Calories" value={summaryData.averageDailyCalories} unit="kcal" delay="0.1s" />
                                    <StatCard title="Total Workouts" value={summaryData.totalWorkouts} unit="last 7 days" delay="0.2s" />
                                    <StatCard title="Workout Consistency" value={`${summaryData.workoutConsistency} / 7`} unit="days" delay="0.3s" />
                                </>
                            )}
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                            <h2 className="text-2xl font-semibold mb-4 text-gray-700">AI Weekly Analysis</h2>
                            <button onClick={handleAiAnalysis} disabled={aiLoading || !summaryData} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-2 px-4 rounded disabled:opacity-50">
                                {aiLoading ? 'Analyzing...' : `Analyze My Week`}
                            </button>
                            {aiAnalysis && <p className="mt-4 p-4 bg-gray-100 rounded-md"><strong>AI Coach:</strong> {aiAnalysis}</p>}
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                            <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
                                {calorieChartData ? ( <Bar data={calorieChartData} options={chartOptions('Last 7 Days Calorie Intake')} /> ) : ( <p>No calorie data to display.</p> )}
                            </div>
                            <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                                {workoutChartData && workoutChartData.datasets[0].data.length > 0 ? ( <Bar data={workoutChartData} options={chartOptions('Last 7 Days Workout Duration')} /> ) : ( <p>No workout data to display.</p> )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
export default AnalyticsPage;