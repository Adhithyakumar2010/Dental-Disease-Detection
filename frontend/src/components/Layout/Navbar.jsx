import { useState } from "react";
import { FiSearch, FiBell, FiMoon, FiSun, FiChevronDown, FiUser, FiLogOut, FiMenu } from "react-icons/fi";
import { useToast } from "../ui/ToastContext";

function Navbar({ collapsed, onToggleSidebar }) {
    const { addToast } = useToast();
    const [profileOpen, setProfileOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(false);

    const toggleTheme = () => {
        setDarkMode((prev) => !prev);
        addToast(`Switched to ${!darkMode ? "Dark" : "Light"} Mode visual preview.`, "info");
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

            {/* Right: GPU Status Badge, Notification Icon, Theme Toggle, Doctor Profile */}
            <div className="navbar-right">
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

                {/* Doctor Profile Dropdown */}
                <div className="position-relative">
                    <button
                        onClick={() => setProfileOpen((prev) => !prev)}
                        className="profile-dropdown-btn"
                    >
                        <div className="doctor-avatar">SJ</div>
                        <div className="doctor-info d-none d-md-block">
                            <div className="doctor-name">Dr. Sarah Jenkins</div>
                            <div className="doctor-role">Chief Radiologist</div>
                        </div>
                        <FiChevronDown className="text-muted ms-1" />
                    </button>

                    {profileOpen && (
                        <div
                            className="position-absolute end-0 mt-2 bg-white rounded-3 shadow-lg border p-2 z-3"
                            style={{ width: "220px" }}
                        >
                            <div className="px-3 py-2 border-bottom mb-1">
                                <div className="fw-bold text-dark small">Dr. Sarah Jenkins, MD</div>
                                <div className="text-muted" style={{ fontSize: "11px" }}>sarah.jenkins@clinic.org</div>
                            </div>
                            <button
                                onClick={() => {
                                    setProfileOpen(false);
                                    addToast("Opened Profile Settings.", "info");
                                }}
                                className="w-100 text-start px-3 py-2 btn btn-sm btn-light text-dark fw-semibold mb-1 d-flex align-items-center gap-2"
                            >
                                <FiUser /> Profile Settings
                            </button>
                            <button
                                onClick={() => {
                                    setProfileOpen(false);
                                    addToast("Logged out of session.", "info");
                                }}
                                className="w-100 text-start px-3 py-2 btn btn-sm btn-light text-danger fw-semibold d-flex align-items-center gap-2"
                            >
                                <FiLogOut /> Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Navbar;
