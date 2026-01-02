import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ToggleSwitch = ({ label, checked, onChange }) => (
    <label className="flex items-center justify-between cursor-pointer">
        <span className="text-gray-700">{label}</span>
        <div className="relative">
            <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} />
            <div className={`block w-14 h-8 rounded-full transition-colors duration-300 ease-in-out ${checked ? 'bg-pink-500' : 'bg-gray-300'}`}></div>
            <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full shadow-lg transform transition-transform duration-300 ease-in-out ${checked ? 'translate-x-full' : ''}`}></div>
        </div>
    </label>
);

const ChangePasswordForm = () => {
    const [formData, setFormData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const { authToken } = useAuth();
    const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        if (formData.newPassword !== formData.confirmPassword) return setError('New passwords do not match.');
        try {
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            const res = await axios.put('http://localhost:5000/api/users/change-password', formData, config);
            setSuccess(res.data.msg);
            setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            setError(err.response?.data?.msg || 'An error occurred.');
        }
    };
    return (
        <div className="bg-white p-6 rounded-lg shadow-md h-full">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">Change Password</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className="p-3 bg-red-100 text-red-800 rounded-md">{error}</div>}
                {success && <div className="p-3 bg-green-100 text-green-800 rounded-md">{success}</div>}
                <input type="password" name="currentPassword" placeholder="Current Password" value={formData.currentPassword} onChange={onChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg"/>
                <input type="password" name="newPassword" placeholder="New Password" value={formData.newPassword} onChange={onChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg"/>
                <input type="password" name="confirmPassword" placeholder="Confirm New Password" value={formData.confirmPassword} onChange={onChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg"/>
                <button type="submit" className="w-full bg-pink-500 text-white py-2 rounded-md font-semibold">Update Password</button>
            </form>
        </div>
    );
};

const NotificationSettings = () => {
    const { user, authToken, refreshUser } = useAuth();
    const [prefs, setPrefs] = useState({ weeklySummary: false, dailyReminder: false });
    useEffect(() => {
        if (user && user.notificationPreferences) {
            setPrefs(user.notificationPreferences);
        }
    }, [user]);
    const handleToggle = async (prefName) => {
        const newPrefs = { ...prefs, [prefName]: !prefs[prefName] };
        setPrefs(newPrefs);
        try {
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            await axios.put('http://localhost:5000/api/users/notifications', newPrefs, config);
            if (refreshUser) refreshUser();
        } catch (err) {
            console.error("Failed to update notification preferences", err);
            setPrefs(prefs);
        }
    };
    return (
        <div className="bg-white p-6 rounded-lg shadow-md h-full space-y-4">
            <h2 className="text-xl font-semibold text-gray-700">Notifications</h2>
            <ToggleSwitch label="Weekly Summary Email" checked={prefs.weeklySummary} onChange={() => handleToggle('weeklySummary')} />
            <ToggleSwitch label="Daily Logging Reminder" checked={prefs.dailyReminder} onChange={() => handleToggle('dailyReminder')} />
        </div>
    );
};

// --- THIS COMPONENT IS UPDATED ---
const DataManagementSection = () => {
    const { authToken } = useAuth();
    const [processingAction, setProcessingAction] = useState(null); // null, 'email', or 'download'
    const [exportMessage, setExportMessage] = useState({ text: '', type: '' });
    const [isImporting, setIsImporting] = useState(false);
    const [importError, setImportError] = useState('');
    const [importSuccess, setImportSuccess] = useState('');
    const [isResetting, setIsResetting] = useState(false);
    const [resetError, setResetError] = useState('');
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);

    // Handler for emailing data
    const handleEmailExport = async () => {
        setProcessingAction('email');
        setExportMessage({ text: '', type: '' });
        try {
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            const res = await axios.post('http://localhost:5000/api/users/email-data', {}, config);
            setExportMessage({ text: res.data.msg, type: 'success' });
        } catch (err) {
            setExportMessage({ text: 'Failed to send email. Please try again.', type: 'error' });
        } finally {
            setProcessingAction(null);
            setTimeout(() => setExportMessage({ text: '', type: '' }), 5000);
        }
    };

    // Handler for downloading data
    const handleDownloadExport = async () => {
        setProcessingAction('download');
        setExportMessage({ text: '', type: '' });
        try {
            const config = { 
                headers: { 'Authorization': `Bearer ${authToken}` },
                responseType: 'blob' // Important for file downloads
            };
            const res = await axios.get('http://localhost:5000/api/users/export-data', config);
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'FitTrack_Export.csv');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (err) {
             setExportMessage({ text: 'Failed to download data. Please try again.', type: 'error' });
        } finally {
            setProcessingAction(null);
        }
    };


    const handleFileChange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        setImportError(''); setImportSuccess(''); setIsImporting(true);
        const formData = new FormData();
        formData.append('file', file);
        try {
            const config = { headers: { 'Authorization': `Bearer ${authToken}`, 'Content-Type': 'multipart/form-data' }};
            const res = await axios.post('http://localhost:5000/api/users/import-data', formData, config);
            setImportSuccess(res.data.msg);
        } catch (err) {
            setImportError(err.response?.data?.msg || 'Failed to import data.');
        } finally {
            setIsImporting(false);
        }
    };

    const handleResetData = async () => {
        setIsResetting(true); setResetError('');
        try {
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            await axios.delete('http://localhost:5000/api/users/reset-data', config);
            setIsResetModalOpen(false);
        } catch (err) {
            setResetError('Failed to reset data. Please try again.');
        } finally {
            setIsResetting(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md space-y-6 h-full">
            <h2 className="text-xl font-semibold text-gray-700">Data Management</h2>
            {/* Export */}
            <div>
                <h3 className="text-lg font-semibold text-gray-600 mb-2">Export Data</h3>
                {exportMessage.text && (
                    <div className={`p-2 mb-3 rounded-md text-sm ${exportMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {exportMessage.text}
                    </div>
                )}
                <p className="text-sm text-gray-500 mb-3">Get a CSV file of all your logged meals and workouts.</p>
                <div className="flex flex-col sm:flex-row gap-4">
                    <button onClick={handleEmailExport} disabled={!!processingAction} className="flex-1 bg-gray-800 text-white py-2 px-4 rounded-md font-semibold hover:bg-gray-900 transition disabled:opacity-50">
                        {processingAction === 'email' ? 'Sending...' : 'Email My Data'}
                    </button>
                    <button onClick={handleDownloadExport} disabled={!!processingAction} className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md font-semibold hover:bg-gray-300 transition disabled:opacity-50">
                        {processingAction === 'download' ? 'Downloading...' : 'Download CSV'}
                    </button>
                </div>
            </div>
            
            {/* Import */}
            <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-600 mb-2">Import Data</h3>
                {importError && <div className="p-2 mb-2 bg-red-100 text-red-800 rounded-md text-sm">{importError}</div>}
                {importSuccess && <div className="p-2 mb-2 bg-green-100 text-green-800 rounded-md text-sm">{importSuccess}</div>}
                <p className="text-sm text-gray-500 mb-3">Upload a CSV file previously exported from FitTrack.</p>
                <input type="file" accept=".csv" onChange={handleFileChange} disabled={isImporting} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100"/>
                {isImporting && <p className="text-sm text-pink-600 mt-2">Importing, please wait...</p>}
            </div>

            {/* Reset */}
            <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-red-800 mb-2">Reset Account Data</h3>
                <p className="text-sm text-red-700 mb-3">Permanently delete all meals and workouts. This action is irreversible.</p>
                <button onClick={() => setIsResetModalOpen(true)} className="w-full bg-red-100 text-red-800 py-2 px-4 rounded-md font-semibold hover:bg-red-200 transition">
                    Reset My Data
                </button>
                {resetError && <p className="text-sm text-red-600 mt-2">{resetError}</p>}
            </div>

            {isResetModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-2xl text-center">
                        <h3 className="text-xl font-bold mb-4">Reset your data?</h3>
                        <p className="mb-6">All meals and workouts will be deleted forever.</p>
                        <div className="flex justify-center gap-4">
                            <button onClick={() => setIsResetModalOpen(false)} className="bg-gray-200 py-2 px-6 rounded-md">Cancel</button>
                            <button onClick={handleResetData} disabled={isResetting} className="bg-red-600 text-white py-2 px-6 rounded-md disabled:opacity-50">
                                {isResetting ? 'Resetting...' : 'Yes, Reset Data'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const DeleteAccountSection = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { authToken, logout } = useAuth();
    const navigate = useNavigate();
    const handleDeleteAccount = async () => {
        try {
            const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
            await axios.delete('http://localhost:5000/api/users/delete-account', config);
            logout();
            navigate('/login');
        } catch (err) {
            console.error('Failed to delete account:', err);
        }
    };
    
    return (
        <div className="bg-red-50 border border-red-200 p-6 rounded-lg shadow-md h-full">
            <h2 className="text-xl font-semibold text-red-800">Delete Account</h2>
            <p className="mt-2 text-red-700">This action is irreversible. All your data will be permanently deleted.</p>
            <button onClick={() => setIsModalOpen(true)} className="mt-4 bg-red-600 text-white py-2 px-6 rounded-md font-semibold hover:bg-red-700 transition">
                Delete My Account
            </button>
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-2xl text-center">
                        <h3 className="text-xl font-bold mb-4">Are you sure?</h3>
                        <p className="mb-6">This action cannot be undone.</p>
                        <div className="flex justify-center gap-4">
                            <button onClick={() => setIsModalOpen(false)} className="bg-gray-200 py-2 px-6 rounded-md">Cancel</button>
                            <button onClick={handleDeleteAccount} className="bg-red-600 text-white py-2 px-6 rounded-md">Yes, Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

function SettingsPage() {
  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-extrabold text-gray-800 mb-8 animate-fade-in">Settings</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        <div className="space-y-8">
          <ChangePasswordForm />
          <NotificationSettings />
        </div>

        <div className="space-y-8">
          <DataManagementSection /> 
          <DeleteAccountSection />
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;