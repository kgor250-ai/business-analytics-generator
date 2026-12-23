import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';

// 18 UI Pages
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { MainDashboard } from './pages/MainDashboard';
import { DatasetUpload } from './pages/DatasetUpload';
import { DataPreview } from './pages/DataPreview';
import { DataCleaningMapping } from './pages/DataCleaningMapping';
import { AnalyticsDashboard } from './pages/AnalyticsDashboard';
import { AiInsights } from './pages/AiInsights';
import { AskYourData } from './pages/AskYourData';
import { Forecasting } from './pages/Forecasting';
import { AnomalyDetection } from './pages/AnomalyDetection';
import { Recommendations } from './pages/Recommendations';
import { Reports } from './pages/Reports';
import { Alerts } from './pages/Alerts';
import { TargetManagement } from './pages/TargetManagement';
import { UserManagement } from './pages/UserManagement';
import { Settings } from './pages/Settings';
import { InsightHistory } from './pages/InsightHistory';

const MainLayout = () => {
  const { activePage, token } = useApp();

  // Auth guard — no valid token means back to login
  if (!token || activePage === 'login') return <Login />;
  if (activePage === 'register') return <Register />;

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <MainDashboard />;
      case 'upload':
        return <DatasetUpload />;
      case 'preview':
        return <DataPreview />;
      case 'cleaning':
        return <DataCleaningMapping />;
      case 'analytics':
        return <AnalyticsDashboard />;
      case 'insights':
        return <AiInsights />;
      case 'chat':
        return <AskYourData />;
      case 'forecasting':
        return <Forecasting />;
      case 'anomalies':
        return <AnomalyDetection />;
      case 'recommendations':
        return <Recommendations />;
      case 'reports':
        return <Reports />;
      case 'alerts':
        return <Alerts />;
      case 'targets':
        return <TargetManagement />;
      case 'users':
        return <UserManagement />;
      case 'settings':
        return <Settings />;
      case 'history':
        return <InsightHistory />;
      default:
        return <MainDashboard />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <TopBar />
        <main className="page-body">
          {renderActivePage()}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
