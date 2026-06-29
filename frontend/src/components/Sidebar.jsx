import { NavLink } from "react-router-dom";
import "../styles/App.css";

const Sidebar = () => {
  return (
    <aside className="app-sidebar">
      <div className="side-logo">📚 MyLibrary</div>

      <nav className="side-nav">
        <NavLink to="/dashboard">🏠 Home</NavLink>
        <NavLink to="/browse">🔍 Search</NavLink>
        <NavLink to="/browse">📖 Library</NavLink>
        <NavLink to="/wishlist">❤️ Wishlist</NavLink>
        <NavLink to="/my-books">↩️ Borrowed</NavLink>
      </nav>

      <div className="side-section">
        <h4>Popular Categories</h4>
        <p>Programming</p>
        <p>Technology</p>
        <p>Science</p>
      </div>

      <div className="side-section">
        <h4>🔥 Trending</h4>
        <p>AI & Machine Learning</p>
        <p>Web Development</p>
      </div>

      <div className="side-section recent">
        <h4>Recently Viewed</h4>
        <p>📘 Deep Work</p>
        <p>📙 Zero to One</p>
      </div>
    </aside>
  );
};

export default Sidebar;