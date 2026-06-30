import { useEffect, useState } from "react";
import { userAPI } from "../api/api";
import "./Profile.css";

const DEFAULT_PROFILE = "http://localhost:5000/uploads/power.png";

const getProfileUrl = (img) => {
  if (!img) return DEFAULT_PROFILE;
  if (img.startsWith("http")) return img;
  if (img.startsWith("/uploads")) return `http://localhost:5000${img}`;
  return img;
};

const Profile = ({ user, logout, onClose }) => {
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState({});
  const [imageFile, setImageFile] = useState(null);

  const fetchProfile = async () => {
    try {
      const res = await userAPI.getProfile();
      setProfile(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
    } catch (error) {
      console.error("Profile fetch error:", error);
      setProfile(user || {});
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);

    const preview = URL.createObjectURL(file);
    setProfile({ ...profile, profile_image: preview });
  };

  const saveProfile = async () => {
    try {
      const formData = new FormData();

      formData.append("full_name", profile.full_name || "");
      formData.append("phone", profile.phone || "");
      formData.append("address", profile.address || "");
      formData.append("city", profile.city || "");

      if (imageFile) {
        formData.append("profile_image", imageFile);
      }

      const res = await userAPI.updateProfile(formData);

      setProfile(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setEditMode(false);
      setImageFile(null);
    } catch (error) {
      alert(error.response?.data?.error || "Profile update failed.");
    }
  };

  return (
    <div className="profile-drawer-overlay" onClick={onClose}>
      <aside className="profile-drawer" onClick={(e) => e.stopPropagation()}>
        {!editMode ? (
          <>
            <div className="profile-drawer-top">
              <button type="button" onClick={onClose}>←</button>
              <h3>My Profile</h3>
              <button type="button">⚙️</button>
            </div>

            <div className="profile-main-info">
              <img
                className="profile-avatar-img"
                src={getProfileUrl(profile.profile_image)}
                alt="Profile"
                onError={(e) => (e.currentTarget.src = DEFAULT_PROFILE)}
              />

              <h2>{profile.full_name || "User"}</h2>
              <p>{profile.email || "No email"}</p>

              <button type="button" onClick={() => setEditMode(true)}>
                Edit Profile
              </button>
            </div>

            <div className="profile-info-card">
              <div><span>Full Name</span><strong>{profile.full_name || "N/A"}</strong></div>
              <div><span>Email Address</span><strong>{profile.email || "N/A"}</strong></div>
              <div><span>Phone Number</span><strong>{profile.phone || "N/A"}</strong></div>
              <div><span>Address</span><strong>{profile.address || "N/A"}</strong></div>
              <div><span>City</span><strong>{profile.city || "N/A"}</strong></div>
            </div>

            <button className="profile-logout" type="button" onClick={logout}>
              ↩ Log out
            </button>
          </>
        ) : (
          <>
            <div className="profile-drawer-top">
              <button type="button" onClick={() => setEditMode(false)}>←</button>
              <h3>Edit Profile</h3>
              <button type="button" onClick={saveProfile}>✓</button>
            </div>

            <div className="edit-photo-section">
              <label className="profile-upload">
                <img
                  src={getProfileUrl(profile.profile_image)}
                  alt="Profile"
                  onError={(e) => (e.currentTarget.src = DEFAULT_PROFILE)}
                />
                <input type="file" accept="image/*" onChange={handleImageChange} />
              </label>
              <p>Change Photo</p>
            </div>

            <div className="profile-edit-form">
              <label>Name</label>
              <input name="full_name" value={profile.full_name || ""} onChange={handleChange} />

              <label>Email address</label>
              <input name="email" value={profile.email || ""} disabled />

              <label>Phone number</label>
              <input name="phone" value={profile.phone || ""} onChange={handleChange} />

              <label>Address</label>
              <input name="address" value={profile.address || ""} onChange={handleChange} />

              <label>City</label>
              <input name="city" value={profile.city || ""} onChange={handleChange} />

              <button type="button" onClick={saveProfile}>
                Save Changes
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};

export default Profile;