import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// --- THIS COMPONENT IS UPDATED FOR A BETTER HOVER EFFECT ---
const FeatureCard = ({ icon, title, description, delay }) => (
    <div
        className="bg-white p-6 rounded-xl shadow-md transform hover:-translate-y-2 hover:shadow-xl transition-all duration-300 animate-fade-in-up group"
        style={{ animationDelay: delay }}
    >
        <div className="flex justify-center items-center h-16 w-16 rounded-full bg-gradient-to-br from-pink-100 to-purple-200 mx-auto transition-all duration-300 group-hover:from-pink-500 group-hover:to-purple-600">
            {/* The icon now scales up and changes color on hover */}
            {React.cloneElement(icon, {
                className: `${icon.props.className} group-hover:text-white group-hover:scale-110 transition-all duration-300`
            })}
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mt-4 text-center">{title}</h3>
        <p className="text-gray-600 mt-2 text-center text-sm">{description}</p>
    </div>
);

// Main HomePage Component
function HomePage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { user } = useAuth();

    const handleGetStarted = () => {
        const isNewUser = searchParams.get('new_user') === 'true';
        navigate(isNewUser ? '/dashboard?new_user=true' : '/dashboard');
    };

    return (
        <div className="min-h-full flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-green-50 to-blue-100">
            <div className="max-w-4xl w-full text-center animate-fade-in">
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-800">
                    Welcome back, <span className="logo-gradient-text">{user ? user.name : 'User'}</span>!
                </h1>
                <p className="mt-4 text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
                    Your journey to a healthier you starts now. Track, analyze, and achieve your fitness goals with your personal AI coach.
                </p>

                <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <FeatureCard
                        delay="0.1s"
                        icon={
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        }
                        title="Log Everything"
                        description="Track meals and workouts with AI-powered calorie estimation."
                    />
                    <FeatureCard
                        delay="0.2s"
                        icon={
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" />
                            </svg>
                        }
                        title="Analyze Progress"
                        description="Visualize your journey with detailed charts and analytics."
                    />
                    <FeatureCard
                        delay="0.3s"
                        icon={
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                            </svg>
                        }
                        title="Set Goals"
                        description="Define your weight goals and monitor your progress towards them."
                    />
                    <FeatureCard
                        delay="0.4s"
                        icon={
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-pink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        }
                        title="Join Community"
                        description="Connect with friends, compete on leaderboards, and stay motivated."
                    />
                </div>

                <div className="mt-12">
                    <button
                        onClick={handleGetStarted}
                        className="bg-gradient-to-r from-green-500 to-blue-600 text-white font-bold py-4 px-10 rounded-full text-xl hover:opacity-90 transition-transform transform hover:scale-105 shadow-lg"
                    >
                        Let's Get Started
                    </button>
                </div>
            </div>
        </div>
    );
}

export default HomePage;