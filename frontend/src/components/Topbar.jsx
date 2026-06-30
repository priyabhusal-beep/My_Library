import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Profile from "./Profile";
import { userAPI } from "../api/api";

const DEFAULT_PROFILE = "http://localhost:5000/uploads/power.png";

const getProfileUrl = (img) => {
  if (!img) return DEFAULT_PROFILE;
  if (img.startsWith("http")) return img;
  if (img.startsWith("/uploads")) return `http://localhost:5000${img}`;
  return img;
};

const Topbar = ({ user, logout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [showProfile, setShowProfile] = useState(false);
  const [profile, setProfile] = useState(user || {});

  const fetchProfile = async () => {
    try {
      const res = await userAPI.getProfile();
      setProfile(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
    } catch (error) {
      const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
      setProfile({ ...user, ...savedUser });
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user, showProfile]);

  const params = new URLSearchParams(location.search);
  const searchValue = params.get("search") || "";
  const genreValue = params.get("genre") || "All Genres";

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(location.search);

    if (!value || value === "All Genres") next.delete(key);
    else next.set(key, value);

    navigate(`/browse?${next.toString()}`);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <header className="topbar">
        <input
          className="top-search"
          value={searchValue}
          placeholder="Search books, authors, genres..."
          onChange={(e) => updateFilter("search", e.target.value)}
        />

        <select
          className="genre-select"
          value={genreValue}
          onChange={(e) => updateFilter("genre", e.target.value)}
        >
          <option>All Genres</option>
          <option>Novel</option>
          <option>Adventure</option>
          <option>Self Growth</option>
          <option>Romantic</option>
          <option>Mystery</option>
          <option>Sci-Fi</option>
          <option>Academic</option>
          <option>Programming</option>
          <option>Technology</option>
          <option>Science</option>
        </select>

        <button className="bell-btn" type="button">
          🔔
        </button>

        <button
          className="profile-icon-btn"
          type="button"
          onClick={() => setShowProfile(true)}
        >
          <span className="profile-icon-inner">
            <img
              src={getProfileUrl(profile?.profile_image)}
              alt="Profile"
              onError={(e) => {
                e.currentTarget.src = DEFAULT_PROFILE;
              }}
            />
          </span>
        </button>
      </header>

      {showProfile && (
        <Profile
          user={profile}
          logout={handleLogout}
          onClose={() => {
            setShowProfile(false);
            fetchProfile();
          }}
        />
      )}
    </>
  );
};

export default Topbar;