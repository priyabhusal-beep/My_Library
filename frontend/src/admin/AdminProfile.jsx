import { useEffect, useState } from "react";
import "./AdminProfile.css";

const DEFAULT_ADMIN_IMAGE = "http://localhost:5000/uploads/power.png";

const AdminProfile = ({ onClose }) => {
  const [adminImage, setAdminImage] = useState(DEFAULT_ADMIN_IMAGE);

  useEffect(() => {
    const savedImage = localStorage.getItem("admin_profile_image");
    if (savedImage) setAdminImage(savedImage);
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      localStorage.setItem("admin_profile_image", reader.result);
      setAdminImage(reader.result);
    };

    reader.readAsDataURL(file);
  };

  return (
    <div className="admin-profile-overlay" onClick={onClose}>
      <aside className="admin-profile-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="admin-profile-top">
          <button type="button" onClick={onClose}>←</button>
          <h3>Admin Profile</h3>
          <span></span>
        </div>

        <div className="admin-profile-center">
          <label className="admin-profile-image">
            <img src={adminImage} alt="Admin Profile" />
            <input type="file" accept="image/*" onChange={handleImageChange} />
          </label>

          <p className="change-admin-photo">Change Photo</p>

          <h2>Admin</h2>
          <p>admin@mylibrary.com</p>
        </div>

        <div className="admin-profile-info">
          <div>
            <span>Full Name</span>
            <strong>Admin</strong>
          </div>

          <div>
            <span>Email Address</span>
            <strong>admin@mylibrary.com</strong>
          </div>

          <div>
            <span>Role</span>
            <strong>Admin</strong>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default AdminProfile;