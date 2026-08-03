import { useLocation } from "react-router-dom";

function getPageTitle(pathname) {
    switch (pathname) {
        case "/":
            return "Dashboard";
        case "/patients":
            return "Patients";
        case "/prediction":
            return "Prediction";
        case "/reports":
            return "Reports";
        case "/analytics":
            return "Analytics";
        default:
            return "Page Not Found";
    }
}

function Navbar() {
    const location = useLocation();
    const pageTitle = getPageTitle(location.pathname);

    return (
        <nav className="navbar navbar-expand-md navbar-dark bg-dark fixed-top shadow-sm">
            <div className="container-fluid">
                <button
                    className="navbar-toggler d-md-none me-2"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#sidebarMenu"
                    aria-controls="sidebarMenu"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>
                <span className="navbar-brand fw-bold me-auto">
                    Dental Disease Detection System
                </span>
                <span className="navbar-text text-white fw-semibold">
                    {pageTitle}
                </span>
            </div>
        </nav>
    );
}

export default Navbar;
