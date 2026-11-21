
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "./Layout.css";

const Layout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const navigation = [
        { name: "Dashboard", path: "/dashboard", icon: "📊" },
        { name: "Products", path: "/products", icon: "📦" },
        { name: "Categories", path: "/categories", icon: "🗂️" },
        { name: "Sellers", path: "/sellers", icon: "🏢" },
        { name: "Transactions", path: "/transactions", icon: "🔄" }
    ];

    return (
        <div className="app-layout">

            <aside className="sidebar">
                <div className="sidebar-brand">
                    <h2>StockFlow</h2>
                    <p>Inventory Management</p>
                </div>

                <nav className="sidebar-nav">
                    <p className="nav-heading">MENU</p>

                    {navigation.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                isActive ? "nav-link active" : "nav-link"
                            }
                        >
                            <span>{item.icon}</span>
                            {item.name}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-user">
                    <div className="user-info">
                        <strong>{user?.email || "User"}</strong>
                        <span>{user?.role || "STAFF"}</span>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <Outlet />
            </main>

        </div>
    );
};

export default Layout;
