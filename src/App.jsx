import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Layout
import MainLayout from './layouts/MainLayout';

// Pages
import Overview from './pages/Overview';
import Transactions from './pages/Transactions';
import RealTimeDashboard from './pages/RealTimeDashboard';
import PipelineMonitoring from './pages/PipelineMonitoring';
import ModelInsights from './pages/ModelInsights';
import AlertsInvestigation from './pages/AlertsInvestigation';
import FraudCaseInvestigation from './pages/FraudCaseInvestigation';
import SystemMetrics from './pages/SystemMetrics';
import FraudNetworkInvestigation from './pages/FraudNetworkInvestigation';
import UserIntelligence from './pages/UserIntelligence';
import Login from './pages/Login';

import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <Login onLogin={() => setIsAuthenticated(true)} />
          } 
        />
        
        <Route 
          path="/" 
          element={
            isAuthenticated ? <MainLayout /> : <Navigate to="/login" replace />
          }
        >
          <Route index element={<Overview />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="realtime" element={<RealTimeDashboard />} />
          <Route path="pipeline" element={<PipelineMonitoring />} />
          <Route path="insights" element={<ModelInsights />} />
          <Route path="investigate" element={<AlertsInvestigation />} />
          <Route path="case/:id" element={<FraudCaseInvestigation />} />
          <Route path="metrics" element={<SystemMetrics />} />
          <Route path="network" element={<FraudNetworkInvestigation />} />
          <Route path="accounts" element={<UserIntelligence />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
