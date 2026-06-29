import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const ProtectedLayout = ({ user, logout, children }) => {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-area">
        <Topbar user={user} logout={logout} />
        <section className="page-body">{children}</section>
      </main>
    </div>
  );
};

export default ProtectedLayout;