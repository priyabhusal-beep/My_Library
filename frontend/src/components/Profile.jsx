import { useEffect, useState } from "react";
import "./Profile.css";

const DEFAULT_PROFILE = "http://localhost:5000/uploads/power.png";

const Profile = ({ user, logout, onClose }) => {
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState({});

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
    setProfile({ ...user, ...savedUser });
  }, [user]);

  const getProfileImage = () => {
    return profile?.profile_image || DEFAULT_PROFILE;
  };

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setProfile({
        ...profile,
        profile_image: reader.result,
      });
    };

    reader.readAsDataURL(file);
  };

  const saveProfile = () => {
    localStorage.setItem("user", JSON.stringify(profile));
    setEditMode(false);
  };

  return (
    <div className="profile-drawer-overlay" onClick={onClose}>
      <aside className="profile-drawer" onClick={(e) => e.stopPropagation()}>
        {!editMode ? (
          <>
            <div className="profile-drawer-top">
              <button type="button" onClick={onClose}>
                ←
              </button>

              <h3>My Profile</h3>

              <button type="button">⚙️</button>
            </div>

            <div className="profile-main-info">
              <img
                className="profile-avatar-img"
                src={getProfileImage()}
                alt="Profile"
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_PROFILE;
                }}
              />

              <h2>{profile?.full_name || "User"}</h2>
              <p>{profile?.email || "No email"}</p>

              <button type="button" onClick={() => setEditMode(true)}>
                Edit Profile
              </button>
            </div>

            <div className="profile-info-card">
              <div>
                <span>Full Name</span>
                <strong>{profile?.full_name || "N/A"}</strong>
              </div>

              <div>
                <span>Email Address</span>
                <strong>{profile?.email || "N/A"}</strong>
              </div>

              <div>
                <span>Phone Number</span>
                <strong>{profile?.phone || "N/A"}</strong>
              </div>

              <div>
                <span>Address</span>
                <strong>{profile?.address || "N/A"}</strong>
              </div>

              <div>
                <span>City</span>
                <strong>{profile?.city || "N/A"}</strong>
              </div>
            </div>

            <button className="profile-logout" type="button" onClick={logout}>
              ↩ Log out
            </button>
          </>
        ) : (
          <>
            <div className="profile-drawer-top">
              <button type="button" onClick={() => setEditMode(false)}>
                ←
              </button>

              <h3>Edit Profile</h3>

              <button type="button" onClick={saveProfile}>
                ✓
              </button>
            </div>

            <div className="edit-photo-section">
              <label className="profile-upload">
                <img
                  src={getProfileImage()}
                  alt="Profile"
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_PROFILE;
                  }}
                />

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </label>

              <p>Change Photo</p>
            </div>

            <div className="profile-edit-form">
              <label>Name</label>
              <input
                name="full_name"
                value={profile?.full_name || ""}
                onChange={handleChange}
              />

              <label>Email address</label>
              <input name="email" value={profile?.email || ""} disabled />

              <label>Phone number</label>
              <input
                name="phone"
                value={profile?.phone || ""}
                onChange={handleChange}
              />

              <label>Address</label>
              <input
                name="address"
                value={profile?.address || ""}
                onChange={handleChange}
              />

              <label>City</label>
              <input
                name="city"
                value={profile?.city || ""}
                onChange={handleChange}
              />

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