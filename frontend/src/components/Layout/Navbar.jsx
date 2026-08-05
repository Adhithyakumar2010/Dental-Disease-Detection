import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiSearch, FiBell, FiMoon, FiSun, FiChevronDown, FiUser, FiLogOut, FiMenu, FiLogIn } from "react-icons/fi";
import { useToast } from "../ui/ToastContext";
import { useDoctor } from "../ui/DoctorContext";

function Navbar({ collapsed, onToggleSidebar }) {
    const { addToast } = useToast();
    const { currentDoctor, isAuthenticated, logout } = useDoctor();
    const navigate = useNavigate();

    const [profileOpen, setProfileOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(false);

    const toggleTheme = () => {
        setDarkMode((prev) => !prev);
        addToast(`Switched to ${!darkMode ? "Dark" : "Light"} Mode visual preview.`, "info");
    };

    const getInitials = (name) => {
        if (!name) return "DR";
        const parts = name.replace(/^Dr\.\s*/i, "").split(" ");
        if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        return name.slice(0, 2).toUpperCase();
    };

    const handleLogout = async () => {
        setProfileOpen(false);
        await logout();
        navigate("/");
    };

    return (
        <header className={`app-navbar ${collapsed ? "sidebar-collapsed" : ""}`}>
            {/* Left: Sidebar Toggle */}
            <div className="navbar-left">
                <button
                    onClick={onToggleSidebar}
                    className="navbar-toggle-btn"
                    title="Toggle Sidebar"
                >
                    <FiMenu />
                </button>
            </div>

            {/* Center: Global Search Bar */}
            <div className="navbar-center">
                <div className="navbar-search">
                    <FiSearch className="navbar-search-icon" />
                    <input
                        type="text"
                        placeholder="Search patients, predictions, reports..."
                    />
                </div>
            </div>

            {/* Right: Actions & Conditional Doctor Profile */}
            <div className="navbar-right">
                {/* Render Doctor Login button ONLY when unauthenticated */}
                {(!isAuthenticated || !currentDoctor) && (
                    <Link
                        to="/doctor/login"
                        className="btn btn-sm btn-primary rounded-3 px-3 py-1.5 fw-bold d-flex align-items-center gap-1.5 shadow-sm"
                        title="Sign into Individual Doctor Portal"
                    >
                        <FiLogIn /> Doctor Login
                    </Link>
                )}

                {/* GPU Status Badge */}
                <div className="gpu-badge" title="AI Acceleration Status">
                    <span className="gpu-pulse-dot"></span>
                    <span>GPU Active (RTX 4090)</span>
                </div>

                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="nav-icon-btn"
                    title="Toggle Theme"
                >
                    {darkMode ? <FiSun /> : <FiMoon />}
                </button>

                {/* Notification Icon */}
                <button
                    onClick={() => addToast("You have 3 unread clinical alerts.", "info")}
                    className="nav-icon-btn"
                    title="Notifications"
                >
                    <FiBell />
                    <span className="nav-badge-dot" />
                </button>

                {/* Render Doctor Profile Dropdown ONLY when Authenticated */}
                {isAuthenticated && currentDoctor && (
                    <div className="position-relative">
                        <button
                            onClick={() => setProfileOpen((prev) => !prev)}
                            className="profile-dropdown-btn"
                        >
                            <div className="doctor-avatar">
                                {getInitials(currentDoctor.full_name)}
                            </div>
                            <div className="doctor-info d-none d-md-block">
                                <div className="doctor-name">{currentDoctor.full_name}</div>
                                <div className="doctor-role">{currentDoctor.role}</div>
                            </div>
                            <FiChevronDown className="text-muted ms-1" />
                        </button>

                        {profileOpen && (
                            <div
                                className="position-absolute end-0 mt-2 bg-white rounded-3 shadow-lg border p-2 z-3"
                                style={{ width: "230px" }}
                            >
                                <div className="px-3 py-2 border-bottom mb-1">
                                    <div className="fw-bold text-dark small">{currentDoctor.full_name}</div>
                                    <div className="text-muted" style={{ fontSize: "11px" }}>{currentDoctor.email}</div>
                                    <div className="text-primary fw-semibold" style={{ fontSize: "10px" }}>ID: #{currentDoctor.doctor_id}</div>
                                </div>
                                <button
                                    onClick={() => {
                                        setProfileOpen(false);
                                        navigate("/doctor/dashboard");
                                    }}
                                    className="w-100 text-start px-3 py-2 btn btn-sm btn-light text-primary fw-semibold mb-1 d-flex align-items-center gap-2"
                                >
                                    <FiUser /> Doctor Portal Dashboard
                                </button>
                                <button
                                    onClick={() => {
                                        setProfileOpen(false);
                                        navigate("/doctor/settings");
                                    }}
                                    className="w-100 text-start px-3 py-2 btn btn-sm btn-light text-dark fw-semibold mb-1 d-flex align-items-center gap-2"
                                >
                                    <FiUser /> Profile Settings
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className="w-100 text-start px-3 py-2 btn btn-sm btn-light text-danger fw-semibold d-flex align-items-center gap-2"
                                >
                                    <FiLogOut /> Logout
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </header>
    );
}

export default Navbar;
