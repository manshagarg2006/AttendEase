
import { useState, useEffect } from "react";
import "./Settings.css";

function Settings() {
    const [name, setName] = useState(
        localStorage.getItem("attendEaseName") || ""
    );

    const [rollNumber, setRollNumber] = useState(
        localStorage.getItem("attendEaseRollNumber") || ""
    );

    const [college, setCollege] = useState(
        localStorage.getItem("attendEaseCollege") || ""
    );

    const [department, setDepartment] = useState(
        localStorage.getItem("attendEaseDepartment") || ""
    );

    const [course, setCourse] = useState(
        localStorage.getItem("attendEaseCourse") || ""
    );

    const [minimumAttendance, setMinimumAttendance] = useState(() => {
        const saved = localStorage.getItem("attendEaseMinimumAttendance");
        return saved !== null ? Number(saved) : 75;
    });

    const [lowAttendanceWarning, setLowAttendanceWarning] = useState(
        localStorage.getItem("attendEaseLowWarning") !== "false"
    );

    const [darkMode, setDarkMode] = useState(
        localStorage.getItem("attendEaseDarkMode") === "true"
    );

    useEffect(() => {
        document.body.classList.toggle("dark-mode", darkMode);
    }, [darkMode]);

    const saveSettings = () => {
        if (
            !Number.isFinite(minimumAttendance) ||
            minimumAttendance < 0 ||
            minimumAttendance > 100
        ) {
            alert("Please enter an attendance percentage between 0 and 100.");
            return;
        }

        localStorage.setItem("attendEaseName", name);
        localStorage.setItem("attendEaseRollNumber", rollNumber);
        localStorage.setItem("attendEaseCollege", college);
        localStorage.setItem("attendEaseDepartment", department);
        localStorage.setItem("attendEaseCourse", course);
        localStorage.setItem(
            "attendEaseMinimumAttendance",
            String(minimumAttendance)
        );
        localStorage.setItem(
            "attendEaseLowWarning",
            String(lowAttendanceWarning)
        );
        localStorage.setItem("attendEaseDarkMode", String(darkMode));

        alert("Settings saved successfully!");
    };

    const resetSettings = () => {
        const confirmed = window.confirm(
            "Are you sure you want to reset your settings?"
        );

        if (!confirmed) return;

        const keys = [
            "attendEaseName",
            "attendEaseRollNumber",
            "attendEaseCollege",
            "attendEaseDepartment",
            "attendEaseCourse",
            "attendEaseMinimumAttendance",
            "attendEaseLowWarning",
            "attendEaseDarkMode"
        ];

        keys.forEach((key) => localStorage.removeItem(key));

        setName("");
        setRollNumber("");
        setCollege("");
        setDepartment("");
        setCourse("");
        setMinimumAttendance(75);
        setLowAttendanceWarning(true);
        setDarkMode(false);

        document.body.classList.remove("dark-mode");

        alert("Settings reset successfully!");
    };

    const exportAttendance = () => {
        const savedSubjects = localStorage.getItem("attendEaseSubjects");

        if (!savedSubjects) {
            alert("No attendance data available.");
            return;
        }

        try {
            const subjects = JSON.parse(savedSubjects);

            if (!Array.isArray(subjects) || subjects.length === 0) {
                alert("No attendance data available.");
                return;
            }

            const escapeCSV = (value) =>
                `"${String(value ?? "").replace(/"/g, '""')}"`;

            let csv = "Subject,Lecture Hours Attended,Total Lecture Hours,Attendance Percentage\n";

            subjects.forEach((subject) => {
                const attended = Number(subject.attended) || 0;
                const total = Number(subject.total) || 0;

                const percentage =
                    total > 0
                        ? Math.round((attended / total) * 100)
                        : 0;

                const subjectName =
                    subject.code || subject.name || "Subject";

                csv += [
                    escapeCSV(subjectName),
                    attended,
                    total,
                    `${percentage}%`
                ].join(",") + "\n";
            });

            const blob = new Blob(["\uFEFF" + csv], {
                type: "text/csv;charset=utf-8;"
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "AttendEase_Attendance.csv";
            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Export error:", error);
            alert("Unable to export attendance data.");
        }
    };

    const resetAttendance = () => {
        const confirmed = window.confirm(
            "Are you sure you want to reset all attendance? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            const savedSubjects = localStorage.getItem("attendEaseSubjects");

            if (!savedSubjects) {
                alert("No attendance data found.");
                return;
            }

            const subjects = JSON.parse(savedSubjects);

            if (!Array.isArray(subjects)) {
                alert("Unable to reset attendance data.");
                return;
            }

            const resetSubjects = subjects.map((subject) => ({
                ...subject,
                attended: 0,
                total: 0
            }));

            localStorage.setItem(
                "attendEaseSubjects",
                JSON.stringify(resetSubjects)
            );

            alert("Attendance has been reset successfully!");
            window.location.reload();
        } catch (error) {
            console.error("Reset error:", error);
            alert("Unable to reset attendance.");
        }
    };

    return (
        <div className="settings-page">

            <div className="settings-header">
                <h1>Settings</h1>
                <p>Manage your profile and customize your AttendEase experience.</p>
            </div>

            {/* PROFILE */}

            <div className="settings-card">
                <div className="settings-card-header">
                    <h2>Student Profile</h2>
                    <p>Manage your personal and academic information.</p>
                </div>

                <div className="settings-form">

                    <div className="settings-field">
                        <label>Student Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your name"
                        />
                    </div>

                    <div className="settings-field">
                        <label>Roll Number</label>
                        <input
                            type="text"
                            value={rollNumber}
                            onChange={(e) => setRollNumber(e.target.value)}
                            placeholder="Enter your roll number"
                        />
                    </div>

                    <div className="settings-field">
                        <label>College / University</label>
                        <input
                            type="text"
                            value={college}
                            onChange={(e) => setCollege(e.target.value)}
                            placeholder="Enter your college name"
                        />
                    </div>

                    <div className="settings-field">
                        <label>Department</label>
                        <input
                            type="text"
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            placeholder="e.g. Computer Science"
                        />
                    </div>

                    <div className="settings-field">
                        <label>Course</label>
                        <input
                            type="text"
                            value={course}
                            onChange={(e) => setCourse(e.target.value)}
                            placeholder="e.g. B.Tech"
                        />
                    </div>

                </div>
            </div>

            {/* ATTENDANCE PREFERENCES */}

            <div className="settings-card">
                <div className="settings-card-header">
                    <h2>Attendance Preferences</h2>
                    <p>Set attendance requirements according to your college rules.</p>
                </div>

                <div className="settings-option">
                    <div>
                        <strong>Minimum Attendance Requirement</strong>
                        <span>
                            Set the minimum percentage required by your college.
                        </span>
                    </div>

                    <div className="attendance-input">
                        <input
                            type="number"
                            min="0"
                            max="100"
                            value={minimumAttendance}
                            onChange={(e) =>
                                setMinimumAttendance(
                                    e.target.value === ""
                                        ? ""
                                        : Number(e.target.value)
                                )
                            }
                        />
                        <span>%</span>
                    </div>
                </div>

                <div className="settings-option">
                    <div>
                        <strong>Low Attendance Warning</strong>
                        <span>
                            Show warnings when attendance falls below your requirement.
                        </span>
                    </div>

                    <button
                        type="button"
                        className={
                            lowAttendanceWarning
                                ? "settings-toggle active"
                                : "settings-toggle"
                        }
                        aria-label="Toggle low attendance warning"
                        aria-pressed={lowAttendanceWarning}
                        onClick={() =>
                            setLowAttendanceWarning(!lowAttendanceWarning)
                        }
                    >
                        <span />
                    </button>
                </div>
            </div>

            {/* APPEARANCE */}

            <div className="settings-card">
                <div className="settings-card-header">
                    <h2>Appearance</h2>
                    <p>Customize how AttendEase looks.</p>
                </div>

                <div className="settings-option">
                    <div>
                        <strong>Dark Mode</strong>
                        <span>Switch between light and dark mode.</span>
                    </div>

                    <button
                        type="button"
                        className={
                            darkMode
                                ? "settings-toggle active"
                                : "settings-toggle"
                        }
                        aria-label="Toggle dark mode"
                        aria-pressed={darkMode}
                        onClick={() => setDarkMode(!darkMode)}
                    >
                        <span />
                    </button>
                </div>
            </div>

            {/* DATA MANAGEMENT */}

            <div className="settings-card">
                <div className="settings-card-header">
                    <h2>Data Management</h2>
                    <p>Export or manage your attendance records.</p>
                </div>

                <div className="settings-buttons">
                    <button
                        type="button"
                        className="settings-save"
                        onClick={saveSettings}
                    >
                        Save Settings
                    </button>

                    <button
                        type="button"
                        className="settings-export"
                        onClick={exportAttendance}
                    >
                        Export Attendance
                    </button>

                    <button
                        type="button"
                        className="settings-reset"
                        onClick={resetAttendance}
                    >
                        Reset Attendance
                    </button>
                </div>
            </div>

            {/* RESET SETTINGS */}

            <div className="settings-card">
                <div className="settings-card-header">
                    <h2>Reset Settings</h2>
                    <p>Restore your profile and preferences to their defaults.</p>
                </div>

                <button
                    type="button"
                    className="settings-reset"
                    onClick={resetSettings}
                >
                    Reset Settings
                </button>
            </div>

            {/* ABOUT */}

            <div className="settings-card about-settings">
                <div>
                    <h2>AttendEase</h2>
                    <p>Smart Attendance Management System</p>
                    <span>Version 1.0.0</span>
                </div>
            </div>

        </div>
    );
}

export default Settings;
