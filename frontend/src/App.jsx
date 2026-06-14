import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';

import MainLayout from './components/MainLayout.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import CitizenDashboard from './pages/CitizenDashboard.jsx';
import ResponderDashboard from './pages/ResponderDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import EmergencyForm from './pages/EmergencyForm.jsx';
import EmergencyDetails from './pages/EmergencyDetails.jsx';
import NotFound from './pages/NotFound.jsx';

const Spinner = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-50">
    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent" />
  </div>
);


const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (user) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'responder') return <Navigate to="/responder" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
   
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'responder') return <Navigate to="/responder" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

function App() {
  return (
    <Routes>
     
      <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        
        <Route
          path="/dashboard"
          element={<ProtectedRoute roles={['citizen']}><CitizenDashboard /></ProtectedRoute>}
        />

        
        <Route
          path="/emergency/new"
          element={<ProtectedRoute roles={['citizen', 'admin']}><EmergencyForm /></ProtectedRoute>}
        />

        
        <Route
          path="/emergency/:id"
          element={<ProtectedRoute><EmergencyDetails /></ProtectedRoute>}
        />

        
        <Route
          path="/responder"
          element={<ProtectedRoute roles={['responder']}><ResponderDashboard /></ProtectedRoute>}
        />

        
        <Route
          path="/admin"
          element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>}
        />
      </Route>

      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
