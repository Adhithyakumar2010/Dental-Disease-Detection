import { NavLink } from "react-router-dom";

function Sidebar() {
    return (
        <aside
            className="col-md-3 col-lg-2 bg-light border-end collapse d-md-block min-vh-100 p-0"
            id="sidebarMenu"
        >
            <div className="position-sticky pt-3">
                <ul className="nav nav-pills flex-column px-3">
                    <li className="nav-item mb-2">
                        <NavLink
                            to="/"
                            end
                            className={({ isActive }) =>
                                `nav-link ${isActive ? "active" : "text-dark"}`
                            }
                        >
                            Dashboard
                        </NavLink>
                    </li>
                    <li className="nav-item mb-2">
                        <NavLink
                            to="/patients"
                            className={({ isActive }) =>
                                `nav-link ${isActive ? "active" : "text-dark"}`
                            }
                        >
                            Patients
                        </NavLink>
                    </li>
                    <li className="nav-item mb-2">
                        <NavLink
                            to="/prediction"
                            className={({ isActive }) =>
                                `nav-link ${isActive ? "active" : "text-dark"}`
                            }
                        >
                            Prediction
                        </NavLink>
                    </li>
                    <li className="nav-item mb-2">
                        <NavLink
                            to="/reports"
                            className={({ isActive }) =>
                                `nav-link ${isActive ? "active" : "text-dark"}`
                            }
                        >
                            Reports
                        </NavLink>
                    </li>
                    <li className="nav-item mb-2">
                        <NavLink
                            to="/analytics"
                            className={({ isActive }) =>
                                `nav-link ${isActive ? "active" : "text-dark"}`
                            }
                        >
                            Analytics
                        </NavLink>
                    </li>
                </ul>
            </div>
        </aside>
    );
}

export default Sidebar;
