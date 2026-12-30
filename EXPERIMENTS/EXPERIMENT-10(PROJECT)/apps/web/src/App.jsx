import React from 'react';
import { Routes, Route } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import Overview from './pages/Overview';
import Agent from './pages/Agent';
import DataAnalyzer from './pages/DataAnalyzer';
import Files from './pages/Files';
import Analytics from './pages/Analytics';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import ErrorBoundary from './components/ErrorBoundary';
import { DemoProvider } from './context/DemoContext';

export function App() {
  return (
    <ErrorBoundary>
      <DemoProvider>
        <Routes>
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Overview />} />
            <Route path="agent" element={<Agent />} />
            <Route path="data-analyzer" element={<DataAnalyzer />} />
            <Route path="files" element={<Files />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </DemoProvider>
    </ErrorBoundary>
  );
}

export default App;
