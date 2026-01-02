import { BrowserRouter as Router, Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import React, { useState, useRef, useEffect } from 'react';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import AnalyticsPage from './pages/AnalyticsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import FriendsPage from './pages/FriendsPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import GoalsPage from './pages/GoalsPage';
import RecordsPage from './pages/RecordsPage';
import AboutPage from './pages/AboutPage';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import Chatbot from './components/Chatbot';
import Avatar from './components/Avatar';
import Footer from './components/Footer';
import ProfileDropdown from './components/ProfileDropdown';
import './App.css';

function AppContent() {
  const { authToken, logout, user, loading } = useAuth();
  const navigate = useNavigate();
  const [isFriendsModalOpen, setIsFriendsModalOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef(null);

  const handleOpenModal = () => setIsFriendsModalOpen(true);
  const handleCloseModal = () => setIsFriendsModalOpen(false);
  
  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsProfileDropdownOpen(false);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileDropdownRef]);


  return (
    <div className="min-h-screen font-sans flex flex-col bg-gray-50">
      <nav className="bg-white/70 backdrop-blur-md shadow-lg sticky top-0 z-10">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <NavLink to="/" className="font-bold text-xl logo-gradient-text cursor-pointer">FitTrack</NavLink>
              <div className="hidden md:flex items-center ml-10 space-x-4">
                {authToken && (
                  <>
                    <NavLink to="/dashboard" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>Dashboard</NavLink>
                    <NavLink to="/goals" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>Goals</NavLink>
                    <NavLink to="/analytics" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>Analytics</NavLink>
                    <NavLink to="/records" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>Records</NavLink>
                    <NavLink to="/history" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>History</NavLink>
                    <NavLink to="/profile" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>Profile</NavLink>
                    <NavLink to="/settings" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>Settings</NavLink>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center">
              {loading ? null : !authToken ? (
                <div>
                  <NavLink to="/login" className="text-gray-800 px-3 py-2 rounded-md text-sm font-medium">Login</NavLink>
                  <NavLink to="/register" className="ml-4 bg-pink-500 text-white px-3 py-2 rounded-md text-sm font-medium">Register</NavLink>
                </div>
              ) : (
                <div className="relative flex items-center gap-4" ref={profileDropdownRef}>
                  <button 
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="flex items-center gap-3 hover:bg-gray-100 p-2 rounded-lg transition focus:outline-none"
                    aria-label="Open profile menu"
                  >
                    <span className="hidden sm:block text-gray-800 font-medium">{user ? user.name : 'User'}</span>
                    <Avatar name={user ? user.name : ''} avatarUrl={user?.avatar} />
                  </button>
                  {isProfileDropdownOpen && <ProfileDropdown user={user} onLogout={handleLogout} />}
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="py-6 sm:px-6 lg:px-8 flex-grow">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/goals" element={<ProtectedRoute><GoalsPage /></ProtectedRoute>} />
          <Route path="/records" element={<ProtectedRoute><RecordsPage /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/about" element={<ProtectedRoute><AboutPage /></ProtectedRoute>} />
        </Routes>
      </main>
      {authToken && (
        <>
          <button onClick={handleOpenModal} className="fixed bottom-8 right-8 bg-pink-500 text-white rounded-full p-4 shadow-lg hover:bg-pink-600 transition transform hover:scale-110 focus:outline-none z-20" aria-label="Open Community Page">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" /></svg>
          </button>
          <Chatbot />
          {isFriendsModalOpen && (
            // --- THIS DIV NOW USES THE NEW ANIMATION CLASS ---
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-30 animate-pop-in-br">
              <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl h-full max-h-[90vh] overflow-hidden flex flex-col">
                <div className="p-4 border-b flex justify-between items-center">
                  <h2 className="text-2xl font-bold">Community</h2>
                  <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-800">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
                <div className="overflow-y-auto flex-grow">
                  <FriendsPage />
                </div>
              </div>
            </div>
          )}
        </>
      )}
      {authToken && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;