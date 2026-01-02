import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const HistoryItem = ({ item }) => {
  const isMeal = item.type === 'meal';
  const itemDate = new Date(item.date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });
  return (
    <div className="bg-white p-4 rounded-lg shadow-md flex justify-between items-center animate-fade-in">
      <div>
        <p className="font-bold text-lg text-gray-800">{item.name}</p>
        <p className="text-sm text-gray-500">{itemDate}</p>
      </div>
      <div className="text-right">
        {isMeal ? (
          <p className="text-green-600 font-semibold">{item.calories} calories</p>
        ) : (
          <p className="text-blue-600 font-semibold">{item.duration}</p>
        )}
        <p className="text-xs text-gray-400 capitalize">{item.type}</p>
      </div>
    </div>
  );
};

function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { authToken } = useAuth();

  useEffect(() => {
    const fetchHistory = async () => {
      if (authToken) {
        setLoading(true);
        try {
          const config = { headers: { 'Authorization': `Bearer ${authToken}` } };
          const res = await axios.get('http://localhost:5000/api/history', config);
          setHistory(res.data);
          setFilteredHistory(res.data);
        } catch (err) {
          console.error("Failed to fetch history:", err);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchHistory();
  }, [authToken]);

  useEffect(() => {
    let results = history.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (filterType !== 'all') {
      results = results.filter(item => item.type === filterType);
    }
    
    if (startDate) {
        results = results.filter(item => new Date(item.date) >= new Date(startDate));
    }
    if (endDate) {
        results = results.filter(item => new Date(item.date) <= new Date(endDate));
    }
    setFilteredHistory(results);
  }, [searchTerm, filterType, startDate, endDate, history]);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="p-4 md:p-8 space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">History Logbook</h1>
        
        <div className="p-4 bg-gray-50 rounded-lg space-y-4">
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Type</label>
              <div className="flex space-x-2">
                <button onClick={() => setFilterType('all')} className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold ${filterType === 'all' ? 'bg-pink-500 text-white' : 'bg-white text-gray-700'}`}>All</button>
                <button onClick={() => setFilterType('meal')} className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold ${filterType === 'meal' ? 'bg-pink-500 text-white' : 'bg-white text-gray-700'}`}>Meals</button>
                <button onClick={() => setFilterType('workout')} className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold ${filterType === 'workout' ? 'bg-pink-500 text-white' : 'bg-white text-gray-700'}`}>Workouts</button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg"/>
            </div>
          </div>
        </div>
        
        <div className="space-y-4">
          {loading ? (
            <p className="text-center text-gray-500">Loading history...</p>
          ) : filteredHistory.length > 0 ? (
            filteredHistory.map(item => <HistoryItem key={item._id} item={item} />)
          ) : (
            <div className="text-center text-gray-500 bg-white p-8 rounded-lg shadow">
              <h3 className="text-xl font-semibold">No Records Found</h3>
              <p>Try adjusting your search or filter criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default HistoryPage;
