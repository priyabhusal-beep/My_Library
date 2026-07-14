import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Profile from "./Profile";
import { userAPI, notificationAPI } from "../api/api";

const DEFAULT_PROFILE =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">
      <rect width="200" height="200" rx="100" fill="#f3e4e8"/>
      <circle cx="100" cy="72" r="35" fill="#b84a57"/>
      <path
        d="M38 172c7-38 30-57 62-57s55 19 62 57"
        fill="#b84a57"
      />
    </svg>
  `);

const getProfileUrl = (image) => {
  if (!image) {
    return DEFAULT_PROFILE;
  }

  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("blob:") ||
    image.startsWith("data:")
  ) {
    return image;
  }

  if (image.startsWith("/uploads/")) {
    return `http://localhost:5000${image}`;
  }

  if (image.startsWith("uploads/")) {
    return `http://localhost:5000/${image}`;
  }

  return DEFAULT_PROFILE;
};

const getNotificationIcon = (type) => {
  if (type === "due_reminder") return "⏰";
  if (type === "fine") return "💰";
  if (type === "book_update") return "📚";

  return "📢";
};

const Topbar = ({ user, logout }) => {
  const navigate = useNavigate();

  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [profile, setProfile] = useState(user || {});
  const [notifications, setNotifications] = useState([]);

  const fetchProfile = async () => {
    try {
      const response = await userAPI.getProfile();
      const currentUser = response.data?.user;

      if (!currentUser) {
        throw new Error("Profile data was not returned.");
      }

      setProfile(currentUser);

      // Replace the currently stored user instead of merging with old data.
      localStorage.setItem("user", JSON.stringify(currentUser));
    } catch (error) {
      console.error("Profile fetch error:", error);

      // Use the user received from App.jsx only.
      // Do not load an older account from localStorage here.
      setProfile(user || {});
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await notificationAPI.getMy();

      setNotifications(response.data?.notifications || []);
    } catch (error) {
      console.error("Notification error:", error);
      setNotifications([]);
    }
  };

  useEffect(() => {
    if (user) {
      setProfile(user);
      fetchProfile();
      fetchNotifications();
    } else {
      setProfile({});
      setNotifications([]);
    }
  }, [user]);

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  const markAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(
        (notification) => !notification.is_read
      );

      await Promise.all(
        unreadNotifications.map((notification) =>
          notificationAPI.markRead(notification.notification_id)
        )
      );

      await fetchNotifications();
    } catch (error) {
      console.error("Mark notifications read error:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.clear();

    setProfile({});
    setNotifications([]);
    setShowProfile(false);
    setShowNotifications(false);

    logout();
    navigate("/login", { replace: true });
  };

  const handleProfileClose = async () => {
    setShowProfile(false);
    await fetchProfile();
  };

  return (
    <>
      <header className="topbar clean-topbar">
        <input
          className="top-search"
          type="search"
          placeholder="Search resources..."
          onChange={(event) => {
            const searchValue = event.target.value.trim();

            navigate(
              searchValue
                ? `/browse?search=${encodeURIComponent(searchValue)}`
                : "/browse"
            );
          }}
        />

        <div className="notification-wrap">
          <button
            className="user-bell-btn"
            type="button"
            aria-label="Open notifications"
            onClick={() => {
              setShowNotifications((previous) => !previous);
              setShowProfile(false);
            }}
          >
            🔔

            {unreadCount > 0 && <span>{unreadCount}</span>}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <div className="notification-header">
                <h3>🔔 Notifications</h3>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="mark-read-btn"
                    onClick={markAllAsRead}
                  >
                    Mark all
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="empty-notification">
                  <div className="empty-icon">🔔</div>
                  <p>No notifications yet</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.notification_id}
                    className={`notification-card ${
                      notification.is_read ? "" : "unread"
                    }`}
                  >
                    <div className="notification-icon">
                      {getNotificationIcon(notification.type)}
                    </div>

                    <div className="notification-content">
                      <strong>{notification.title}</strong>
                      <p>{notification.message}</p>

                      <small>
                        {notification.created_at
                          ? new Date(
                              notification.created_at
                            ).toLocaleString()
                          : ""}
                      </small>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <button
          className="profile-icon-btn"
          type="button"
          aria-label="Open profile"
          onClick={() => {
            setShowProfile(true);
            setShowNotifications(false);
          }}
        >
          <span className="profile-icon-inner">
            <img
              src={getProfileUrl(profile?.profile_image)}
              alt={`${profile?.full_name || "User"} profile`}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = DEFAULT_PROFILE;
              }}
            />
          </span>
        </button>
      </header>

      {showProfile && (
        <Profile
          user={profile}
          logout={handleLogout}
          onClose={handleProfileClose}
          onProfileUpdated={(updatedUser) => {
            setProfile(updatedUser);
            localStorage.setItem("user", JSON.stringify(updatedUser));
          }}
        />
      )}
    </>
  );
};

export default Topbar;