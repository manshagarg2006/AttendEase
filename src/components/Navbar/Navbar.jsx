
import { useLocation } from "react-router-dom";
import { Search, Bell, ChevronDown } from "lucide-react";
import "./Navbar.css";

function Navbar() {
    const location = useLocation();

    const pageTitles = {
        "/": "Dashboard",
        "/timetable": "Timetable",
        "/subjects": "Subjects",
        "/analytics": "Analytics",
        "/calendar": "Calendar",
        "/settings": "Settings",
    };

    const currentPage = pageTitles[location.pathname] || "AttendEase";

    return (
        <header className="navbar">

            <div className="navbar-heading">
                <h2>{currentPage}</h2>
                <p>Welcome back! Here's your academic overview.</p>
            </div>

            <div className="navbar-actions">

                <div className="navbar-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search anything..."
                    />
                    <span className="search-shortcut">⌘ K</span>
                </div>

                <button
                    className="navbar-notification"
                    aria-label="Notifications"
                    type="button"
                >
                    <Bell size={20} />
                    <span className="notification-dot"></span>
                </button>

                <div className="navbar-user">
                    <div className="navbar-avatar">M</div>

                    <div className="navbar-user-info">
                        <strong>Student</strong>
                        <span>My Account</span>
                    </div>

                    <ChevronDown size={16} />
                </div>

            </div>

        </header>
    );
}

export default Navbar;
