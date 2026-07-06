import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Browse from "./pages/Browse";
import Wishlist from "./pages/Wishlist";
import MyBooks from "./pages/MyBooks";
import Rental from "./pages/Rental";
import Receipt from "./pages/Receipt";
import ProtectedLayout from "./components/ProtectedLayout";

import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import ManageBooks from "./admin/ManageBooks";
import ManageUsers from "./admin/ManageUsers";
import ManageBorrows from "./admin/ManageBorrows";
import ManageFines from "./admin/ManageFines";
import Reports from "./admin/Reports";
import AdminNotifications from "./admin/AdminNotifications";
const App = () => {
  const [token, setToken] = useState(localStorage.getItem("token"));

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const handleLogin = (tokenValue, userData) => {
    localStorage.setItem("token", tokenValue);
    localStorage.setItem("user", JSON.stringify(userData));
    setToken(tokenValue);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  const PrivateRoute = ({ children }) => {
    return token ? children : <Navigate to="/login" replace />;
  };

  const AdminRoute = ({ children }) => {
    return token && user?.role === "admin" ? children : <Navigate to="/login" replace />;
  };

  const withUserLayout = (page) => (
    <PrivateRoute>
      <ProtectedLayout user={user} logout={logout}>
        {page}
      </ProtectedLayout>
    </PrivateRoute>
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            token ? (
              <Navigate to={user?.role === "admin" ? "/admin" : "/dashboard"} replace />
            ) : (
              <Login setToken={handleLogin} />
            )
          }
        />

        <Route
          path="/signup"
          element={
            token ? (
              <Navigate to={user?.role === "admin" ? "/admin" : "/dashboard"} replace />
            ) : (
              <Signup />
            )
          }
        />

        <Route path="/dashboard" element={withUserLayout(<Dashboard />)} />
        <Route path="/browse" element={withUserLayout(<Browse />)} />
        <Route path="/library" element={withUserLayout(<Browse />)} />
        <Route path="/wishlist" element={withUserLayout(<Wishlist />)} />
        <Route path="/my-books" element={withUserLayout(<MyBooks />)} />
        <Route path="/rental/:bookId" element={withUserLayout(<Rental user={user} />)} />
        <Route path="/receipt" element={withUserLayout(<Receipt />)} />
         <Route path="/admin/notifications" element={<AdminNotifications />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout logout={logout} />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="books" element={<ManageBooks />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="borrows" element={<ManageBorrows />} />
          <Route path="fines" element={<ManageFines />} />
          <Route path="reports" element={<Reports />} />
        </Route>

        <Route
          path="/"
          element={
            <Navigate
              to={token ? (user?.role === "admin" ? "/admin" : "/dashboard") : "/login"}
              replace
            />
          }
        />

        <Route
          path="*"
          element={
            <Navigate
              to={token ? (user?.role === "admin" ? "/admin" : "/dashboard") : "/login"}
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
};



export default App;