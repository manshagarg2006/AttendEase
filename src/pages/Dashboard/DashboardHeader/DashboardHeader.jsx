
import "./DashboardHeader.css";
import { Bell, UserCircle2, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";

function DashboardHeader({ onEditAttendance }) {

    const hour = new Date().getHours();

    const greeting =
        hour < 12
            ? "Good Morning"
            : hour < 17
            ? "Good Afternoon"
            : "Good Evening";

    const today = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    return (
        <div className="dashboard-header">

            <div className="dashboard-welcome">

                <h1>{greeting} 👋</h1>

                <p>
                    Ready to conquer today's lectures?
                </p>

                <div className="dashboard-date">
                    <CalendarDays size={15} />
                    <span>{today}</span>
                </div>

            </div>

            <div className="header-actions">

                <button
                    className="edit-attendance-btn"
                    onClick={onEditAttendance}
                    type="button"
                >
                    Edit Attendance
                </button>

                <button
                    className="header-icon-btn"
                    type="button"
                    aria-label="Notifications"
                >
                    <Bell size={21} />
                </button>

                <Link
                    to="/profile"
                    className="header-icon-btn"
                    aria-label="My Profile"
                >
                    <UserCircle2 size={25} />
                </Link>

            </div>

        </div>
    );
}

export default DashboardHeader;
