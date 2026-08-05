import { NavLink, useNavigate } from "react-router-dom";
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
import { useDoctor } from "../ui/DoctorContext";

function Sidebar({ collapsed, onToggleCollapse }) {
    const { currentDoctor, isAuthenticated, logout } = useDoctor();
    const navigate = useNavigate();

    // CLINIC / PUBLIC UNAUTHENTICATED MENU (ONLY 4 ITEMS)
    const clinicMenuItems = [
        { path: "/", label: "Dashboard", icon: FiGrid },
        { path: "/analytics", label: "Analytics", icon: FiBarChart2 },
        { path: "/settings", label: "Settings", icon: FiSettings },
        { path: "/help", label: "Help & Support", icon: FiHelpCircle },
    ];

    // AUTHENTICATED DOCTOR MENU (ONLY 4 REGULAR ITEMS + LOGOUT)
    const doctorMenuItems = [
        { path: "/patients", label: "Patients", icon: FiUsers },
        { path: "/prediction", label: "New Prediction", icon: FiCpu },
        { path: "/history", label: "Prediction History", icon: FiClock },
        { path: "/reports", label: "Clinical Reports", icon: FiFileText },
    ];

    const activeMenuItems = isAuthenticated && currentDoctor ? doctorMenuItems : clinicMenuItems;

    const handleLogout = async () => {
        await logout();
        navigate("/");
    };

    const getInitials = (name) => {
        if (!name) return "DR";
        const parts = name.replace(/^Dr\.\s*/i, "").split(" ");
        if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        return name.slice(0, 2).toUpperCase();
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
                {!collapsed && (
                    <div className="sidebar-menu-section">
                        {isAuthenticated && currentDoctor ? "Doctor Navigation" : "Clinic Navigation"}
                    </div>
                )}

                {activeMenuItems.map((item) => {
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

                {/* Render Logout button ONLY when Doctor is authenticated */}
                {isAuthenticated && currentDoctor && (
                    <button
                        onClick={handleLogout}
                        className="sidebar-nav-item border-0 bg-transparent text-start w-100 text-danger mt-2"
                        title={collapsed ? "Logout" : ""}
                    >
                        <FiLogOut className="sidebar-icon text-danger" />
                        {!collapsed && <span className="text-danger">Logout</span>}
                    </button>
                )}
            </div>

            {/* Render Bottom Doctor Profile ONLY when Doctor is authenticated */}
            {isAuthenticated && currentDoctor && (
                <div className="sidebar-footer">
                    <div className="sidebar-doctor-profile">
                        <div className="sidebar-doctor-avatar">
                            {getInitials(currentDoctor.full_name)}
                        </div>
                        {!collapsed && (
                            <div className="sidebar-doctor-info">
                                <span className="sidebar-doctor-name">
                                    {currentDoctor.full_name}
                                </span>
                                <span className="sidebar-doctor-role">
                                    {currentDoctor.role}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </aside>
    );
}

export default Sidebar;
