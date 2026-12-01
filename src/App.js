import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import MainLayout from "./layouts/MainLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import AdminLayout from "./layouts/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import Home from "./pages/Home";
import Properties from "./pages/Properties";
import PropertyDetails from "./pages/PropertyDetails";
import Agents from "./pages/Agents";
import AgentProfile from "./pages/AgentProfile";
import PostProperty from "./pages/PostProperty";
import Messages from "./pages/Messages";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Faqs from "./pages/Faqs";
import { Terms, Privacy } from "./pages/Legal";
import Placeholder from "./pages/Placeholder";
import Overview from "./pages/dashboard/Overview";
import SavedProperties from "./pages/dashboard/SavedProperties";
import ViewingRequests from "./pages/dashboard/ViewingRequests";
import MyListings from "./pages/dashboard/MyListings";
import Profile from "./pages/dashboard/Profile";
import Settings from "./pages/dashboard/Settings";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProperties from "./pages/admin/AdminProperties";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminAgents from "./pages/admin/AdminAgents";
import AdminReports from "./pages/admin/AdminReports";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import { AdminViewings, AdminMessages, AdminSettings } from "./pages/admin/AdminOversight";

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/properties" element={<Properties />} />
              <Route path="/properties/:id" element={<PropertyDetails />} />
              <Route path="/agents" element={<Agents />} />
              <Route path="/agents/:id" element={<AgentProfile />} />
              <Route
                path="/post-property"
                element={
                  <ProtectedRoute>
                    <PostProperty />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/messages"
                element={
                  <ProtectedRoute>
                    <Messages />
                  </ProtectedRoute>
                }
              />
              <Route path="/buy" element={<Navigate to="/properties?listing=buy" replace />} />
              <Route path="/rent" element={<Navigate to="/properties?listing=rent" replace />} />
              <Route path="/stands" element={<Navigate to="/properties?category=stands" replace />} />

              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/faqs" element={<Faqs />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Overview />} />
                <Route path="saved" element={<SavedProperties />} />
                <Route path="messages" element={<Navigate to="/messages" replace />} />
                <Route path="viewings" element={<ViewingRequests />} />
                <Route path="listings" element={<MyListings />} />
                <Route path="profile" element={<Profile />} />
                <Route path="settings" element={<Settings />} />
              </Route>

              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="properties" element={<AdminProperties key="all" title="Properties" initialFilter="all" />} />
                <Route path="listings" element={<AdminProperties key="pending" title="Pending Listings" initialFilter="pending" />} />
                <Route path="users" element={<AdminUsers key="all" title="Users" initialRole="all" />} />
                <Route path="owners" element={<AdminUsers key="owners" title="Property Owners" initialRole="owner" />} />
                <Route path="developers" element={<AdminUsers key="developers" title="Developers" initialRole="developer" />} />
                <Route path="agents" element={<AdminAgents />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="messages" element={<AdminMessages />} />
                <Route path="viewings" element={<AdminViewings />} />
                <Route path="analytics" element={<AdminAnalytics />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>

              <Route path="*" element={<Placeholder title="Page not found" />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
