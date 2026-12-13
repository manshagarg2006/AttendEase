
import { useState } from "react";

import DashboardHeader from "./DashboardHeader/DashboardHeader";
import SubjectHealth from "../../components/SubjectHealth/SubjectHealth";
import TodayClasses from "../../components/TodayClasses/TodayClasses";
import AttentionCard from "../../components/AttentionCard/AttentionCard";
import PlannerCard from "../../components/PlannerCard/PlannerCard";

import "./Dashboard.css";

/* ==========================================
   GET TODAY'S DAY NAME
========================================== */

function getTodayName() {
    return new Date().toLocaleDateString("en-US", {
        weekday: "long"
    });
}

/* ==========================================
   GET TODAY'S DATE KEY
========================================== */

function getTodayKey() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

/* ==========================================
   GET TODAY'S CLASSES
========================================== */

function getTodayClasses() {
    const saved = localStorage.getItem("attendEaseTimetable");

    if (!saved) return [];

    try {
        const timetable = JSON.parse(saved);
        const today = getTodayName();
        const todayData = timetable[today] || {};

        const times = {
            "1": "09:00 AM - 11:00 AM",
            "2": "11:00 AM - 01:00 PM",
            "3": "02:00 PM - 04:00 PM"
        };

        return Object.entries(todayData)
            .map(([slotId, data]) => {
                if (!data) return null;

                return {
                    id: `${today}_${slotId}`,
                    subject: data.subject || "",
                    type: data.type || "lecture",
                    attendanceSubject:
                        data.attendanceSubject || data.subject || "",
                    time: times[slotId] || ""
                };
            })
            .filter(Boolean)
            .sort(
                (a, b) =>
                    Number(a.id.split("_")[1]) -
                    Number(b.id.split("_")[1])
            );
    } catch (error) {
        console.error("Unable to read timetable:", error);
        return [];
    }
}

/* ==========================================
   CLEAN SUBJECT NAME
========================================== */

function cleanSubjectName(name) {
    if (!name) return "";

    return name
        .trim()
        .replace(/\s+LAB$/i, "")
        .replace(/\s+LABORATORY$/i, "")
        .trim();
}

/* ==========================================
   GET SUBJECTS FROM TIMETABLE
========================================== */

function getSubjectsFromTimetable() {
    const saved = localStorage.getItem("attendEaseTimetable");

    if (!saved) return [];

    try {
        const timetable = JSON.parse(saved);
        const subjectMap = {};

        Object.values(timetable).forEach((day) => {
            Object.values(day || {}).forEach((classData) => {
                if (!classData) return;

                let attendanceSubject =
                    classData.attendanceSubject ||
                    classData.subject ||
                    "";

                attendanceSubject = cleanSubjectName(attendanceSubject);

                if (!attendanceSubject) return;

                if (!subjectMap[attendanceSubject]) {
                    subjectMap[attendanceSubject] = {
                        id: Object.keys(subjectMap).length + 1,
                        name: attendanceSubject,
                        attended: 0,
                        total: 0
                    };
                }
            });
        });

        return Object.values(subjectMap);
    } catch (error) {
        console.error("Unable to read timetable:", error);
        return [];
    }
}

/* ==========================================
   UPCOMING EVENTS / NOTICE BOARD
========================================== */

function UpcomingEvents() {
    const [events] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem("attendEaseEvents") || "[]"
            );
        } catch (error) {
            console.error("Unable to load calendar events:", error);
            return [];
        }
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayKey = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    const upcomingEvents = events
        .filter((event) => event.date >= todayKey && !event.completed)
        .sort((a, b) =>
            `${a.date} ${a.time || "23:59"}`.localeCompare(
                `${b.date} ${b.time || "23:59"}`
            )
        )
        .slice(0, 5);

    const getCountdown = (dateString) => {
        const eventDate = new Date(`${dateString}T00:00:00`);

        const difference = Math.round(
            (eventDate - today) / (1000 * 60 * 60 * 24)
        );

        if (difference === 0) return "Today";
        if (difference === 1) return "Tomorrow";

        return `${difference} days left`;
    };

    const eventIcons = {
        exam: "📝",
        assignment: "📚",
        todo: "✓",
        reminder: "🔔"
    };

    return (
        <section className="upcoming-events-card">

            <div className="upcoming-events-header">
                <div>
                    <h2>Notice Board</h2>
                    <p>Your upcoming tasks, exams and reminders.</p>
                </div>

                <a href="/calendar" className="view-calendar-link">
                    View Calendar →
                </a>
            </div>

            {upcomingEvents.length === 0 ? (
                <div className="notice-empty-state">
                    <span className="notice-empty-icon">📅</span>
                    <h3>Nothing coming up!</h3>
                    <p>
                        Add an exam, assignment or reminder to your Calendar.
                    </p>
                    <a href="/calendar">Plan something +</a>
                </div>
            ) : (
                <div className="notice-events-list">
                    {upcomingEvents.map((event) => (
                        <div className="notice-event-item" key={event.id}>

                            <div className={`notice-event-icon ${event.type}`}>
                                {eventIcons[event.type] || "📌"}
                            </div>

                            <div className="notice-event-details">
                                <h3>{event.title}</h3>

                                <p>
                                    {event.type.charAt(0).toUpperCase() +
                                        event.type.slice(1)}
                                    {" · "}
                                    {new Date(
                                        `${event.date}T00:00:00`
                                    ).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "short"
                                    })}
                                    {event.time ? ` · ${event.time}` : ""}
                                </p>
                            </div>

                            <span
                                className={`notice-countdown ${event.priority || "medium"}`}
                            >
                                {getCountdown(event.date)}
                            </span>

                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

/* ==========================================
   DASHBOARD
========================================== */

function Dashboard() {

    /* ==========================================
       SUBJECTS
    ========================================== */

    const [subjects, setSubjects] = useState(() => {
        const timetableSubjects = getSubjectsFromTimetable();

        const saved = localStorage.getItem("attendEaseSubjects");

        if (!saved) return timetableSubjects;

        try {
            const savedSubjects = JSON.parse(saved);

            return timetableSubjects.map((timetableSubject) => {
                const savedSubject = savedSubjects.find(
                    (subject) => subject.name === timetableSubject.name
                );

                if (savedSubject) {
                    return {
                        ...timetableSubject,
                        attended: Number(savedSubject.attended),
                        total: Number(savedSubject.total)
                    };
                }

                return {
                    ...timetableSubject,
                    attended: 0,
                    total: 0
                };
            });
        } catch (error) {
            console.error("Unable to load saved attendance:", error);
            return timetableSubjects;
        }
    });

    /* ==========================================
       TODAY'S CLASSES
    ========================================== */

    const todayClasses = getTodayClasses();

    /* ==========================================
       TODAY'S ATTENDANCE STATUS
    ========================================== */

    const [attendanceStatus, setAttendanceStatus] = useState(() => {
        const saved = localStorage.getItem("attendEaseDailyAttendance");

        if (!saved) return {};

        try {
            const allAttendance = JSON.parse(saved);
            const today = getTodayKey();

            return allAttendance[today] || {};
        } catch (error) {
            console.error("Unable to load today's attendance:", error);
            return {};
        }
    });

    /* ==========================================
       EDIT ATTENDANCE PANEL
    ========================================== */

    const [editingAttendance, setEditingAttendance] = useState(false);
    const [editValues, setEditValues] = useState(subjects);

    /* ==========================================
       OPEN ATTENDANCE EDITOR
    ========================================== */

    const openAttendanceEditor = () => {
        const timetableSubjects = getSubjectsFromTimetable();

        const mergedSubjects = timetableSubjects.map((timetableSubject) => {
            const existing = subjects.find(
                (subject) => subject.name === timetableSubject.name
            );

            if (existing) return existing;

            return timetableSubject;
        });

        setSubjects(mergedSubjects);
        setEditValues(mergedSubjects);
        setEditingAttendance(true);
    };

    /* ==========================================
       EDIT INPUT
    ========================================== */

    const changeEditValue = (id, field, value) => {
        setEditValues((current) =>
            current.map((subject) =>
                subject.id === id
                    ? {
                        ...subject,
                        [field]: value
                    }
                    : subject
            )
        );
    };

    /* ==========================================
       SAVE MANUAL ATTENDANCE
    ========================================== */

    const saveAttendanceEdit = () => {
        const updatedSubjects = editValues.map((subject) => ({
            ...subject,
            attended: Number(subject.attended),
            total: Number(subject.total)
        }));

        for (const subject of updatedSubjects) {
            if (
                subject.attended < 0 ||
                subject.total < 0 ||
                subject.attended > subject.total
            ) {
                alert(
                    `Please enter valid attendance for ${subject.name}.`
                );
                return;
            }
        }

        setSubjects(updatedSubjects);

        localStorage.setItem(
            "attendEaseSubjects",
            JSON.stringify(updatedSubjects)
        );

        setEditingAttendance(false);
    };

    /* ==========================================
       UPDATE ATTENDANCE
    ========================================== */

    const updateAttendance = (classId, status) => {
        const selectedClass = todayClasses.find(
            (item) => item.id === classId
        );

        if (!selectedClass) return;

        const attendanceSubject = cleanSubjectName(
            selectedClass.attendanceSubject
        );

        const previousStatus = attendanceStatus[classId];

        if (!["present", "absent", "edit"].includes(status)) {
            return;
        }

        const saveDailyStatus = (updatedStatus) => {
            let allAttendance = {};

            try {
                allAttendance = JSON.parse(
                    localStorage.getItem("attendEaseDailyAttendance") || "{}"
                );
            } catch (error) {
                console.error("Unable to read daily attendance:", error);
            }

            allAttendance[getTodayKey()] = updatedStatus;

            localStorage.setItem(
                "attendEaseDailyAttendance",
                JSON.stringify(allAttendance)
            );

            setAttendanceStatus(updatedStatus);
        };

        /* EDIT / UNDO PREVIOUS ATTENDANCE */

        if (status === "edit") {
            if (!previousStatus) return;

            const updatedSubjects = subjects.map((subject) => {
                if (subject.name !== attendanceSubject) return subject;

                const attended = Number(subject.attended) || 0;
                const total = Number(subject.total) || 0;

                if (previousStatus === "present") {
                    return {
                        ...subject,
                        attended: Math.max(0, attended - 2),
                        total: Math.max(0, total - 2)
                    };
                }

                if (previousStatus === "absent") {
                    return {
                        ...subject,
                        total: Math.max(0, total - 2)
                    };
                }

                return subject;
            });

            setSubjects(updatedSubjects);

            localStorage.setItem(
                "attendEaseSubjects",
                JSON.stringify(updatedSubjects)
            );

            const updatedStatus = { ...attendanceStatus };
            delete updatedStatus[classId];

            saveDailyStatus(updatedStatus);

            return;
        }

        /* PREVENT DOUBLE MARKING */

        if (previousStatus) return;

        /* UPDATE SUBJECT ATTENDANCE */

        const updatedSubjects = subjects.map((subject) => {
            if (subject.name !== attendanceSubject) return subject;

            const attended = Number(subject.attended) || 0;
            const total = Number(subject.total) || 0;

            if (status === "present") {
                return {
                    ...subject,
                    attended: attended + 2,
                    total: total + 2
                };
            }

            return {
                ...subject,
                total: total + 2
            };
        });

        setSubjects(updatedSubjects);

        localStorage.setItem(
            "attendEaseSubjects",
            JSON.stringify(updatedSubjects)
        );

        /* SAVE DAILY ATTENDANCE STATUS */

        const updatedStatus = {
            ...attendanceStatus,
            [classId]: status
        };

        saveDailyStatus(updatedStatus);
    };

    /* ==========================================
       DASHBOARD UI
    ========================================== */

    return (
        <div className="dashboard-page">

            <DashboardHeader
                onEditAttendance={openAttendanceEditor}
            />

            {/* EDIT ATTENDANCE */}

            {editingAttendance && (
                <div className="attendance-edit-panel">

                    <div className="attendance-edit-header">
                        <div>
                            <h2>Edit Attendance</h2>
                            <p>
                                Enter your current attendance from college.
                            </p>
                        </div>

                        <button
                            className="attendance-close-button"
                            onClick={() => setEditingAttendance(false)}
                        >
                            ×
                        </button>
                    </div>

                    <div className="attendance-edit-list">
                        {editValues.map((subject) => (
                            <div
                                className="attendance-edit-row"
                                key={subject.id}
                            >
                                <span>{subject.name}</span>

                                <div className="attendance-edit-inputs">
                                    <input
                                        type="number"
                                        min="0"
                                        value={subject.attended}
                                        onChange={(event) =>
                                            changeEditValue(
                                                subject.id,
                                                "attended",
                                                event.target.value
                                            )
                                        }
                                    />

                                    <b>/</b>

                                    <input
                                        type="number"
                                        min="0"
                                        value={subject.total}
                                        onChange={(event) =>
                                            changeEditValue(
                                                subject.id,
                                                "total",
                                                event.target.value
                                            )
                                        }
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="attendance-edit-actions">
                        <button
                            className="attendance-cancel-button"
                            onClick={() => setEditingAttendance(false)}
                        >
                            Cancel
                        </button>

                        <button
                            className="attendance-save-button"
                            onClick={saveAttendanceEdit}
                        >
                            Save Changes
                        </button>
                    </div>

                </div>
            )}

            {/* DASHBOARD GRID */}

            <div className="dashboard-grid">

                {/* LEFT SIDE */}

                <div className="dashboard-left">

                    <SubjectHealth subjects={subjects} />

                    <TodayClasses
                        todayClasses={todayClasses}
                        attendanceStatus={attendanceStatus}
                        onAttendanceChange={updateAttendance}
                    />

                </div>

                {/* RIGHT SIDE */}

                <div className="dashboard-right">

                    <AttentionCard subjects={subjects} />

                    <PlannerCard subjects={subjects} />

                    {/* NOTICE BOARD BELOW LEAVE PLANNER */}

                    <UpcomingEvents />

                </div>

            </div>

        </div>
    );
}

export default Dashboard;
