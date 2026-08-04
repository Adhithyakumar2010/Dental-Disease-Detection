import { NavLink } from "react-router-dom";
import {
    FiGrid,
    FiUsers,
    FiCpu,
    FiClock,
    FiFileText,
    FiBarChart2,
    FiSettings,
    FiHelpCircle,
    FiLogOut,
    FiChevronLeft,
    FiChevronRight,
} from "react-icons/fi";
import { useToast } from "../ui/ToastContext";

function Sidebar({ collapsed, onToggleCollapse }) {
    const { addToast } = useToast();

    const menuItems = [
        { path: "/", label: "Dashboard", icon: FiGrid },
        { path: "/patients", label: "Patients", icon: FiUsers },
        { path: "/prediction", label: "New Prediction", icon: FiCpu },
        { path: "/history", label: "Prediction History", icon: FiClock },
        { path: "/reports", label: "Reports", icon: FiFileText },
        { path: "/analytics", label: "Analytics", icon: FiBarChart2 },
        { path: "/settings", label: "Settings", icon: FiSettings },
        { path: "/help", label: "Help & Support", icon: FiHelpCircle },
    ];

    const handleLogout = () => {
        addToast("Logged out of clinical session.", "info");
    };

    return (
        <aside className={`app-sidebar ${collapsed ? "collapsed" : ""}`}>
            {/* Header / Brand Logo */}
            <div className="sidebar-header">
                <div className="sidebar-brand">
                    <div className="brand-icon">🦷</div>
                    {!collapsed && <span>DentAI SaaS</span>}
                </div>
                <button
                    onClick={onToggleCollapse}
                    className="sidebar-toggle-icon-btn"
                    title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                >
                    {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
                </button>
            </div>

            {/* Scrollable Navigation Menu */}
            <div className="sidebar-menu">
                {!collapsed && <div className="sidebar-menu-section">Clinical Menu</div>}
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `sidebar-nav-item ${isActive ? "active" : ""}`
                            }
                            title={collapsed ? item.label : ""}
                        >
                            <Icon className="sidebar-icon" />
                            {!collapsed && <span>{item.label}</span>}
                        </NavLink>
                    );
                })}

                <button
                    onClick={handleLogout}
                    className="sidebar-nav-item border-0 bg-transparent text-start w-100 text-danger mt-2"
                    title={collapsed ? "Logout" : ""}
                >
                    <FiLogOut className="sidebar-icon text-danger" />
                    {!collapsed && <span className="text-danger">Logout</span>}
                </button>
            </div>

            {/* Fixed Doctor Profile at Bottom */}
            <div className="sidebar-footer">
                <div className="sidebar-doctor-profile">
                    <div className="sidebar-doctor-avatar">SJ</div>
                    {!collapsed && (
                        <div className="sidebar-doctor-info">
                            <span className="sidebar-doctor-name">Dr. Sarah Jenkins</span>
                            <span className="sidebar-doctor-role">Chief Radiologist</span>
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
