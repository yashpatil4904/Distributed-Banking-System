import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import './App.css';

function LoginWrapper({ onLogin, isAuthenticated }) {
  const navigate = useNavigate();
  
  return !isAuthenticated ? (
    <Login 
      onLogin={onLogin} 
      onSwitchToRegister={() => navigate('/register')}
    />
  ) : (
    <Navigate to="/dashboard" />
  );
}

function RegisterWrapper({ onRegisterSuccess, isAuthenticated }) {
  const navigate = useNavigate();
  
  return !isAuthenticated ? (
    <Register 
      onSwitchToLogin={() => navigate('/login')}
      onRegisterSuccess={(accountNumber) => {
        // Optionally pre-fill login form
        navigate('/login');
      }}
    />
  ) : (
    <Navigate to="/dashboard" />
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('user');
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route 
            path="/login" 
            element={<LoginWrapper onLogin={handleLogin} isAuthenticated={isAuthenticated} />}
          />
          <Route 
            path="/register" 
            element={<RegisterWrapper isAuthenticated={isAuthenticated} />}
          />
          <Route 
            path="/dashboard" 
            element={
              isAuthenticated ? 
              <Dashboard user={user} onLogout={handleLogout} /> : 
              <Navigate to="/login" />
            } 
          />
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;




