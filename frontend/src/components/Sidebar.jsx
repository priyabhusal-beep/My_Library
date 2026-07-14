import { NavLink } from "react-router-dom";
import "../styles/App.css";

const Sidebar = () => {
  const getNavClass = ({ isActive }) =>
    isActive ? "sidebar-link active" : "sidebar-link";

  return (
    <aside className="app-sidebar">
      <div className="side-logo">📚 MyLibrary</div>

      <nav className="side-nav">
        <NavLink
          to="/dashboard"
          end
          className={getNavClass}
        >
          <span>🏠</span>
          Home
        </NavLink>

        <NavLink
          to="/browse"
          end
          className={getNavClass}
        >
          <span>🔍</span>
          Search
        </NavLink>

        <NavLink
          to="/library"
          end
          className={getNavClass}
        >
          <span>📖</span>
          Library
        </NavLink>

        <NavLink
          to="/my-fines"
          end
          className={getNavClass}
        >
          <span>💰</span>
          Fines
        </NavLink>

        <NavLink
          to="/wishlist"
          end
          className={getNavClass}
        >
          <span>❤️</span>
          Wishlist
        </NavLink>

        <NavLink
          to="/my-books"
          end
          className={getNavClass}
        >
          <span>↩️</span>
          Borrowed
        </NavLink>

        <NavLink
          to="/feedback"
          end
          className={getNavClass}
        >
          <span>💬</span>
          Feedback
        </NavLink>
      </nav>

      <div className="side-section">
        <h4>Popular Categories</h4>
        <p>Programming</p>
        <p>Technology</p>
        <p>Science</p>
      </div>

      <div className="side-section">
        <h4>🔥 Trending</h4>
        <p>AI &amp; Machine Learning</p>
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