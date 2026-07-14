import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { useState } from "react";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";

import Dashboard from "./pages/Dashboard";
import Browse from "./pages/Browse";
import Wishlist from "./pages/Wishlist";
import MyBooks from "./pages/MyBooks";
import FineHistory from "./pages/FineHistory";
import Feedback from "./pages/Feedback";
import Rental from "./pages/Rental";
import Receipt from "./pages/Receipt";

import ProtectedLayout from "./components/ProtectedLayout";

import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import ManageBooks from "./admin/ManageBooks";
import ManageUsers from "./admin/ManageUsers";
import ManageBorrows from "./admin/ManageBorrows";
import ManageFines from "./admin/ManageFines";
import AdminNotifications from "./admin/AdminNotifications";
import AdminFeedback from "./admin/AdminFeedback";

const App = () => {
  const isStripeReturn =
    window.location.pathname === "/receipt" &&
    new URLSearchParams(window.location.search).has(
      "session_id"
    );

  const [token, setToken] = useState(() => {
    if (isStripeReturn) {
      return localStorage.getItem("token");
    }

    return null;
  });

  const [user, setUser] = useState(() => {
    if (!isStripeReturn) {
      return null;
    }

    try {
      const savedUser = localStorage.getItem("user");

      return savedUser
        ? JSON.parse(savedUser)
        : null;
    } catch (error) {
      console.error("Invalid stored user:", error);
      return null;
    }
  });

  const handleLogin = (tokenValue, userData) => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    localStorage.setItem("token", tokenValue);
    localStorage.setItem(
      "user",
      JSON.stringify(userData)
    );

    setToken(tokenValue);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.clear();

    setToken(null);
    setUser(null);
  };

  const PrivateRoute = ({ children }) => {
    if (!token || !user) {
      return (
        <Navigate
          to="/login"
          replace
        />
      );
    }

    if (user.role === "admin") {
      return (
        <Navigate
          to="/admin"
          replace
        />
      );
    }

    return children;
  };

  const AdminRoute = ({ children }) => {
    if (!token || !user) {
      return (
        <Navigate
          to="/login"
          replace
        />
      );
    }

    if (user.role !== "admin") {
      return (
        <Navigate
          to="/dashboard"
          replace
        />
      );
    }

    return children;
  };

  const PublicRoute = ({ children }) => {
    if (token && user) {
      return (
        <Navigate
          to={
            user.role === "admin"
              ? "/admin"
              : "/dashboard"
          }
          replace
        />
      );
    }

    return children;
  };

  const withUserLayout = (page) => (
    <PrivateRoute>
      <ProtectedLayout
        user={user}
        logout={logout}
      >
        {page}
      </ProtectedLayout>
    </PrivateRoute>
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login setToken={handleLogin} />
            </PublicRoute>
          }
        />

        <Route
          path="/signup"
          element={
            <PublicRoute>
              <Signup />
            </PublicRoute>
          }
        />

        <Route
          path="/forgot-password"
          element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          }
        />

        <Route
          path="/dashboard"
          element={withUserLayout(
            <Dashboard user={user} />
          )}
        />

        <Route
          path="/browse"
          element={withUserLayout(<Browse />)}
        />

        <Route
          path="/library"
          element={withUserLayout(<Browse />)}
        />

        <Route
          path="/wishlist"
          element={withUserLayout(<Wishlist />)}
        />

        <Route
          path="/my-books"
          element={withUserLayout(<MyBooks />)}
        />

        <Route
          path="/my-fines"
          element={withUserLayout(<FineHistory />)}
        />

        <Route
          path="/feedback"
          element={withUserLayout(<Feedback />)}
        />

        <Route
          path="/rental/:bookId"
          element={withUserLayout(
            <Rental user={user} />
          )}
        />

        <Route
          path="/receipt"
          element={withUserLayout(<Receipt />)}
        />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout
                user={user}
                logout={logout}
              />
            </AdminRoute>
          }
        >
          <Route
            index
            element={<AdminDashboard />}
          />

          <Route
            path="books"
            element={<ManageBooks />}
          />

          <Route
            path="users"
            element={<ManageUsers />}
          />

          <Route
            path="borrows"
            element={<ManageBorrows />}
          />

          <Route
            path="fines"
            element={<ManageFines />}
          />

          <Route
            path="notifications"
            element={<AdminNotifications />}
          />

          <Route
            path="feedback"
            element={<AdminFeedback />}
          />
        </Route>

        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;