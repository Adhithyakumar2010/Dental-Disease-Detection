import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./layout/Sidebar";
import Navbar from "./layout/Navbar";
import { ToastProvider } from "./ui/ToastContext";

function Layout() {
    const [collapsed, setCollapsed] = useState(false);

    const toggleSidebar = () => {
        setCollapsed((prev) => !prev);
    };

    return (
        <ToastProvider>
            <div id="app-container">
                <Sidebar collapsed={collapsed} onToggleCollapse={toggleSidebar} />
                <div id="main-wrapper" className={collapsed ? "sidebar-collapsed" : ""}>
                    <Navbar collapsed={collapsed} onToggleSidebar={toggleSidebar} />
                    <main id="content-area">
                        <div className="container-fluid p-0">
                            <Outlet />
                        </div>
                    </main>
                </div>
            </div>
        </ToastProvider>
    );
}

export default Layout;
