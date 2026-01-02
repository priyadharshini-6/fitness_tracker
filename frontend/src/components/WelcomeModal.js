import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function WelcomeModal({ onClose, userName }) {
  // --- THIS IS NEW ---
  const navigate = useNavigate();

  const handleGetStarted = () => {
    onClose(); // Close the modal first
    navigate('/profile'); // Then navigate to the profile page
  };
  // --- END ---

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fade-in p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full text-center transform transition-all animate-fade-in-up">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">Welcome, {userName || 'User'}!</h2>
        <p className="text-gray-600 text-lg mb-6">
          We're so excited to have you on board. Your fitness journey starts now!
        </p>
        <p className="text-gray-600 text-lg mb-8">
          For the best experience, start by filling out your <Link to="/profile" className="font-semibold text-pink-500 hover:text-pink-600">Profile</Link> to get personalized AI recommendations.
        </p>
        <button
          // --- THIS IS THE FIX ---
          onClick={handleGetStarted}
          // --- END OF FIX ---
          className="bg-gradient-to-r from-green-500 to-blue-600 text-white font-bold py-3 px-8 rounded-full text-lg hover:opacity-90 transition-transform transform hover:scale-105 shadow-lg"
        >
          Let's Get Started
        </button>
      </div>
    </div>
  );
}

export default WelcomeModal;

