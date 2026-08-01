import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { store } from './store';
import { useTranslation } from 'react-i18next';
import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';
import JournalEntries from './pages/gl/JournalEntries';
import ChartOfAccounts from './pages/gl/ChartOfAccounts';
import TrialBalance from './pages/gl/TrialBalance';
import Funds from './pages/funds/Funds';
import Donors from './pages/funds/Donors';
import Budgets from './pages/budget/Budgets';
import Procurement from './pages/procurement/Procurement';
import Inventory from './pages/inventory/Inventory';
import Employees from './pages/hr/Employees';
import Payroll from './pages/payroll/Payroll';
import Assets from './pages/assets/Assets';
import Reports from './pages/reports/Reports';
import Settings from './pages/settings/Settings';
import Layout from './components/common/Layout';
import PrivateRoute from './components/common/PrivateRoute';
import './i18n';
import './styles/global.css';

const AppContent: React.FC = () => {
  const { i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

  return (
    <ConfigProvider
      direction={isRTL ? 'rtl' : 'ltr'}
      theme={{
        token: {
          colorPrimary: '#1890ff',
          colorSuccess: '#52c41a',
          colorWarning: '#faad14',
          colorError: '#ff4d4f',
          colorInfo: '#1890ff',
          borderRadius: 6,
          fontFamily: isRTL ? 'Cairo, sans-serif' : 'Inter, sans-serif',
        },
      }}
    >
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="gl/entries" element={<JournalEntries />} />
          <Route path="gl/accounts" element={<ChartOfAccounts />} />
          <Route path="gl/trial-balance" element={<TrialBalance />} />
          <Route path="funds" element={<Funds />} />
          <Route path="funds/donors" element={<Donors />} />
          <Route path="budgets" element={<Budgets />} />
          <Route path="procurement" element={<Procurement />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="hr/employees" element={<Employees />} />
          <Route path="payroll" element={<Payroll />} />
          <Route path="assets" element={<Assets />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </ConfigProvider>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </Provider>
  );
};

export default App;
