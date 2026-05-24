import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Container } from '@mui/material';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import DataUpload from './components/DataUpload';
import TimeSeriesAnalysis from './components/TimeSeriesAnalysis';
import ModelTraining from './components/ModelTraining';
import Forecasting from './components/Forecasting';
import ModelComparison from './components/ModelComparison';
import Reports from './components/Reports';

function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  return (
    <div className="App">
      {isAuthenticated && <Navbar />}
      <Container maxWidth="xl">
        <Routes>
          <Route 
            path="/login" 
            element={<Login onLogin={() => setIsAuthenticated(true)} />} 
          />
          <Route 
            path="/dashboard" 
            element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/upload" 
            element={isAuthenticated ? <DataUpload /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/analysis" 
            element={isAuthenticated ? <TimeSeriesAnalysis /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/training" 
            element={isAuthenticated ? <ModelTraining /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/forecasting" 
            element={isAuthenticated ? <Forecasting /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/comparison" 
            element={isAuthenticated ? <ModelComparison /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/reports" 
            element={isAuthenticated ? <Reports /> : <Navigate to="/login" />} 
          />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </Container>
    </div>
  );
}

export default App;
