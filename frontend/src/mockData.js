// frontend/src/mockData.js

export const mockUserProfile = {
  name: 'Sanjeev Vijesh',
  goal: 'Lose Weight',
  dailyCalorieTarget: 2000,
};

export const mockTodaysMeals = [
  { id: 1, name: 'Oatmeal with Berries', calories: 350, type: 'Breakfast' },
  { id: 2, name: 'Grilled Chicken Salad', calories: 500, type: 'Lunch' },
];

export const mockTodaysWorkouts = [
  { id: 1, name: 'Morning Run', duration: '30 minutes' },
  { id: 2, name: 'Weightlifting', duration: '45 minutes' },
];

// ADD THIS NEW DATA FOR THE CHART
export const mockCalorieHistory = [
  { date: 'Sept 12', calories: 2100 },
  { date: 'Sept 13', calories: 1950 },
  { date: 'Sept 14', calories: 2200 },
  { date: 'Sept 15', calories: 1800 },
  { date: 'Sept 16', calories: 2050 },
  { date: 'Sept 17', calories: 1900 },
  { date: 'Today', calories: 850 }, // from Oatmeal + Chicken Salad
];
