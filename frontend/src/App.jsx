import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

// Layout
import Navbar from './components/Navbar';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Tenant
import Search from './pages/tenant/Search';
import TenantDashboard from './pages/tenant/Dashboard';
import PropertyDetail from './pages/tenant/PropertyDetail';
import MyBookings from './pages/tenant/MyBookings';
import TenantChat from './pages/tenant/Chat';

// Owner
import OwnerDashboard from './pages/owner/Dashboard';
import OwnerProperties from './pages/owner/Properties';
import AddProperty from './pages/owner/AddProperty';
import RoomManager from './pages/owner/RoomManager';
import OwnerBookings from './pages/owner/BookingRequests';
import OwnerChat from './pages/owner/Chat';

// Admin
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminProperties from './pages/admin/Properties';

// Auth Guards
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="page loading"><div className="spinner"></div></div>;
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to={`/${user.role}`} />;
  return children;
};

// Layout Wrapper
const Layout = ({ children }) => (
  <>
    <Navbar />
    {children}
  </>
);

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Layout><LandingPage /></Layout>} />
      <Route path="/login" element={<Layout><Login /></Layout>} />
      <Route path="/register" element={<Layout><Register /></Layout>} />
      
      {/* Public/Tenant */}
      <Route path="/search" element={<Layout><Search /></Layout>} />
      <Route path="/property/:id" element={<Layout><PropertyDetail /></Layout>} />
      
      {/* Tenant Protected */}
      <Route path="/tenant" element={<ProtectedRoute allowedRoles={['tenant']}><Layout><TenantDashboard /></Layout></ProtectedRoute>} />
      <Route path="/my-bookings" element={<ProtectedRoute allowedRoles={['tenant']}><Layout><MyBookings /></Layout></ProtectedRoute>} />
      <Route path="/chat" element={<ProtectedRoute allowedRoles={['tenant']}><Layout><TenantChat /></Layout></ProtectedRoute>} />

      {/* Owner Protected */}
      <Route path="/owner" element={<ProtectedRoute allowedRoles={['owner']}><Layout><OwnerDashboard /></Layout></ProtectedRoute>} />
      <Route path="/owner/properties" element={<ProtectedRoute allowedRoles={['owner']}><Layout><OwnerProperties /></Layout></ProtectedRoute>} />
      <Route path="/owner/properties/add" element={<ProtectedRoute allowedRoles={['owner']}><Layout><AddProperty /></Layout></ProtectedRoute>} />
      <Route path="/owner/properties/:id/rooms" element={<ProtectedRoute allowedRoles={['owner']}><Layout><RoomManager /></Layout></ProtectedRoute>} />
      <Route path="/owner/bookings" element={<ProtectedRoute allowedRoles={['owner']}><Layout><OwnerBookings /></Layout></ProtectedRoute>} />
      <Route path="/owner/chat" element={<ProtectedRoute allowedRoles={['owner']}><Layout><OwnerChat /></Layout></ProtectedRoute>} />

      {/* Admin Protected */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><Layout><AdminDashboard /></Layout></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><Layout><AdminUsers /></Layout></ProtectedRoute>} />
      <Route path="/admin/properties" element={<ProtectedRoute allowedRoles={['admin']}><Layout><AdminProperties /></Layout></ProtectedRoute>} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{
          style: {
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)'
          }
        }} />
      </Router>
    </AuthProvider>
  );
}

export default App;
