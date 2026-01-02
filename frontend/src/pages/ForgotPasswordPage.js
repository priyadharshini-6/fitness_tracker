// frontend/src/pages/ForgotPasswordPage.js
import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await axios.post('http://localhost:5000/api/users/forgot-password', { email });
      setMessage('If an account with that email exists, a password reset link has been sent. Please check your inbox.');
    } catch (err) {
      setError('An error occurred. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-4 text-center">Forgot Password</h2>
        <p className="text-gray-600 mb-8 text-center">Enter your email address and we'll send you a link to reset your password.</p>
        <form onSubmit={handleSubmit} className="space-y-6">
          {message && <p className="text-green-600 bg-green-50 p-3 rounded-md text-sm">{message}</p>}
          {error && <p className="text-red-500 bg-red-50 p-3 rounded-md text-sm">{error}</p>}
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
          <button
            type="submit"
            className="w-full bg-gray-800 text-white py-3 rounded-lg font-semibold hover:bg-gray-900 transition"
          >
            Send Reset Link
          </button>
          <p className="text-center text-sm text-gray-600">
            Remembered your password? <Link to="/login" className="font-medium text-pink-600 hover:text-pink-500">Log In</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;