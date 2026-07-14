import { useEffect, useState } from "react";
import { userAPI } from "../api/api";
import "./Profile.css";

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

const Profile = ({
  user,
  logout,
  onClose,
  onProfileUpdated,
}) => {
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState(user || {});
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      setError("");

      const response = await userAPI.getProfile();
      const currentUser = response.data?.user;

      if (!currentUser) {
        throw new Error("Profile information was not returned.");
      }

      setProfile(currentUser);
      localStorage.setItem("user", JSON.stringify(currentUser));
    } catch (fetchError) {
      console.error("Profile fetch error:", fetchError);

      // Only use the current user passed from Topbar.
      // Do not use another account from localStorage.
      setProfile(user || {});
    }
  };

  useEffect(() => {
    setProfile(user || {});
    fetchProfile();
  }, [user]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previousProfile) => ({
      ...previousProfile,
      [name]: value,
    }));

    setError("");
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Profile image must be smaller than 5 MB.");
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const newPreviewUrl = URL.createObjectURL(file);

    setImageFile(file);
    setPreviewUrl(newPreviewUrl);
    setError("");

    setProfile((previousProfile) => ({
      ...previousProfile,
      profile_image: newPreviewUrl,
    }));
  };

  const saveProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const formData = new FormData();

      formData.append("full_name", profile.full_name?.trim() || "");
      formData.append("phone", profile.phone?.trim() || "");
      formData.append("address", profile.address?.trim() || "");
      formData.append("city", profile.city?.trim() || "");

      if (imageFile) {
        formData.append("profile_image", imageFile);
      }

      const response = await userAPI.updateProfile(formData);
      const updatedUser = response.data?.user;

      if (!updatedUser) {
        throw new Error("Updated profile was not returned.");
      }

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      setProfile(updatedUser);
      setImageFile(null);
      setPreviewUrl("");
      setEditMode(false);

      localStorage.setItem("user", JSON.stringify(updatedUser));

      if (onProfileUpdated) {
        onProfileUpdated(updatedUser);
      }
    } catch (saveError) {
      console.error("Profile update error:", saveError);

      setError(
        saveError.response?.data?.error ||
          saveError.response?.data?.message ||
          "Profile update failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const cancelEditing = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl("");
    setImageFile(null);
    setError("");
    setEditMode(false);
    fetchProfile();
  };

  return (
    <div className="profile-drawer-overlay" onClick={onClose}>
      <aside
        className="profile-drawer"
        onClick={(event) => event.stopPropagation()}
      >
        {!editMode ? (
          <>
            <div className="profile-drawer-top">
              <button
                type="button"
                aria-label="Close profile"
                onClick={onClose}
              >
                ←
              </button>

              <h3>My Profile</h3>

              <button type="button" aria-label="Profile settings">
                ⚙️
              </button>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <div className="profile-main-info">
              <img
                className="profile-avatar-img"
                src={getProfileUrl(profile?.profile_image)}
                alt={`${profile?.full_name || "User"} profile`}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = DEFAULT_PROFILE;
                }}
              />

              <h2>{profile?.full_name || "User"}</h2>
              <p>{profile?.email || "No email"}</p>

              <button
                type="button"
                onClick={() => {
                  setError("");
                  setEditMode(true);
                }}
              >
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

            <button
              className="profile-logout"
              type="button"
              onClick={logout}
            >
              ↩ Log out
            </button>
          </>
        ) : (
          <>
            <div className="profile-drawer-top">
              <button
                type="button"
                aria-label="Cancel editing"
                onClick={cancelEditing}
                disabled={loading}
              >
                ←
              </button>

              <h3>Edit Profile</h3>

              <button
                type="button"
                aria-label="Save profile"
                onClick={saveProfile}
                disabled={loading}
              >
                ✓
              </button>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <div className="edit-photo-section">
              <label className="profile-upload">
                <img
                  src={getProfileUrl(profile?.profile_image)}
                  alt={`${profile?.full_name || "User"} profile`}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = DEFAULT_PROFILE;
                  }}
                />

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={loading}
                />
              </label>

              <p>Change Photo</p>
            </div>

            <div className="profile-edit-form">
              <label htmlFor="profile-full-name">Name</label>
              <input
                id="profile-full-name"
                name="full_name"
                value={profile?.full_name || ""}
                onChange={handleChange}
                disabled={loading}
              />

              <label htmlFor="profile-email">Email address</label>
              <input
                id="profile-email"
                name="email"
                value={profile?.email || ""}
                disabled
              />

              <label htmlFor="profile-phone">Phone number</label>
              <input
                id="profile-phone"
                name="phone"
                value={profile?.phone || ""}
                onChange={handleChange}
                disabled={loading}
              />

              <label htmlFor="profile-address">Address</label>
              <input
                id="profile-address"
                name="address"
                value={profile?.address || ""}
                onChange={handleChange}
                disabled={loading}
              />

              <label htmlFor="profile-city">City</label>
              <input
                id="profile-city"
                name="city"
                value={profile?.city || ""}
                onChange={handleChange}
                disabled={loading}
              />

              <button
                type="button"
                onClick={saveProfile}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};

export default Profile;