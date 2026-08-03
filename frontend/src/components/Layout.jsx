import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

function Layout() {
    return (
        <div className="d-flex flex-column min-vh-100">
            <Navbar />
            <div className="container-fluid flex-grow-1 pt-5 mt-3">
                <div className="row">
                    <Sidebar />
                    <main className="col-md-9 col-lg-10 px-md-4 py-3">
                        <Outlet />
                    </main>
                </div>
            </div>
        </div>
    );
}

export default Layout;
