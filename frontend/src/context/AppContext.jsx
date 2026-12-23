import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Auth state
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');

  // Navigation state (18 UI Pages)
  // If no token, start on login page
  const [activePage, setActivePage] = useState(() => {
    return localStorage.getItem('token') ? 'dashboard' : 'login';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Preferences
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [currency, setCurrency] = useState(() => localStorage.getItem('currency') || 'USD'); // USD, INR, EUR
  const [language, setLanguage] = useState(() => localStorage.getItem('language') || 'en'); // en, gu, hi

  // Datasets state
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [currentDataset, setCurrentDataset] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Apply theme to document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Fetch datasets whenever auth token changes
  useEffect(() => {
    if (token) {
      loadDatasets();
    } else {
      setDatasets([]);
      setSelectedDatasetId('');
      setCurrentDataset(null);
      setDashboardData(null);
    }
  }, [token]);

  // Fetch dashboard data when selected dataset changes
  useEffect(() => {
    if (selectedDatasetId) {
      loadDashboard(selectedDatasetId);
    }
  }, [selectedDatasetId]);

  const loadDatasets = async () => {
    try {
      setLoading(true);
      const res = await api.getDatasets();
      if (res.datasets && res.datasets.length > 0) {
        setDatasets(res.datasets);
        if (!selectedDatasetId) {
          setSelectedDatasetId(res.datasets[0].id);
          setCurrentDataset(res.datasets[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load datasets:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadDashboard = async (id) => {
    try {
      setLoading(true);
      const res = await api.getDashboard(id);
      if (res.dataset) {
        setCurrentDataset(res.dataset);
        setDashboardData(res);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loginUser = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', userToken);
    showToast(`Welcome back, ${userData.name}!`);
    setActivePage('dashboard');
  };

  const logoutUser = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setActivePage('login');
    showToast('Logged out successfully', 'info');
  };

  const formatCurrency = (amount) => {
    const val = Number(amount) || 0;
    if (currency === 'INR') {
      return `₹${val.toLocaleString('en-IN')}`;
    } else if (currency === 'EUR') {
      return `€${val.toLocaleString('de-DE')}`;
    }
    return `$${val.toLocaleString('en-US')}`;
  };

  const formatNumber = (num) => {
    return (Number(num) || 0).toLocaleString();
  };

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        loginUser,
        logoutUser,
        activePage,
        setActivePage,
        sidebarCollapsed,
        setSidebarCollapsed,
        theme,
        setTheme,
        currency,
        setCurrency,
        language,
        setLanguage,
        datasets,
        selectedDatasetId,
        setSelectedDatasetId,
        currentDataset,
        dashboardData,
        loadDatasets,
        loadDashboard,
        loading,
        setLoading,
        toast,
        showToast,
        formatCurrency,
        formatNumber
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
