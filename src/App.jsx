import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import { LanguageProvider } from './context/LanguageContext';
import { Toaster } from 'react-hot-toast';

// Layout & Protection
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import SymptomAnalyzer from './pages/SymptomAnalyzer';
import ReportAnalysis from './pages/ReportAnalysis';
import FindDoctors from './pages/FindDoctors';
import MyRequests from './pages/MyRequests';
import Settings from './pages/Settings';
import HelpCenter from './pages/HelpCenter';

export default function App() {
  return (
    <UserProvider>
      <LanguageProvider>
        <Router>
        <Routes>
          {/* Public Auth Route */}
          <Route path="/auth" element={<Auth />} />

          {/* Protected Dashboard Shell & Subroutes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="symptoms" element={<SymptomAnalyzer />} />
            <Route path="reports" element={<ReportAnalysis />} />
            <Route path="reports/:id" element={<ReportAnalysis />} />
            <Route path="doctors" element={<FindDoctors />} />
            <Route path="requests" element={<MyRequests />} />
            <Route path="settings" element={<Settings />} />
            <Route path="help" element={<HelpCenter />} />
          </Route>

          {/* Fallback Catch-All */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </LanguageProvider>

      {/* Global Customized Toast styling */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#121E35',
            color: '#EEF2FF',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px',
          },
          success: {
            iconTheme: {
              primary: '#00C9A7',
              secondary: '#000',
            },
          },
          error: {
            iconTheme: {
              primary: '#FF5C5C',
              secondary: '#fff',
            },
          },
        }}
      />
    </UserProvider>
  );
}
