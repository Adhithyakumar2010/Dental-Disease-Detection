import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Layout/Sidebar";
import Navbar from "./Layout/Navbar";

function Layout() {
    const [collapsed, setCollapsed] = useState(false);

    const toggleSidebar = () => {
        setCollapsed((prev) => !prev);
    };

    return (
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
    );
}

export default Layout;
