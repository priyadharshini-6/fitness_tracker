import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children }) {
  const { authToken, loading } = useAuth();

  // If we are still checking if a user is logged in (e.g., on a page refresh),
  // it's a good practice to show a loading indicator to prevent a flicker.
  if (loading) {
    return <div className="text-center p-8">Loading...</div>;
  }

  // If we're done loading and there is NO authentication token,
  // redirect the user to the /login page.
  if (!authToken) {
    return <Navigate to="/login" />;
  }

  // If we're done loading and there IS a token, allow the user to see the page.
  return children;
}

export default ProtectedRoute;

