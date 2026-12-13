
import { useState, useEffect } from "react";
import "./Analytics.css";

// Clean LAB suffix to match Dashboard logic
function cleanSubjectName(name) {
    if (!name) return "";

    return name
        .trim()
        .replace(/\s+LAB$/i, "")
        .replace(/\s+LABORATORY$/i, "")
        .trim();
}

// Get subjects from the current timetable
function getSubjectsFromTimetable() {
    try {
        const saved = localStorage.getItem("attendEaseTimetable");

        if (!saved) return [];

        const timetable = JSON.parse(saved);
        const subjectMap = {};

        Object.values(timetable).forEach((day) => {
            Object.values(day || {}).forEach((classData) => {
                if (!classData) return;

                const name = cleanSubjectName(
                    classData.attendanceSubject ||
                    classData.subject ||
                    ""
                );

                if (!name) return;

                if (!subjectMap[name]) {
                    subjectMap[name] = {
                        id: name,
                        name,
                        code: name,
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

// Merge timetable subjects with saved attendance
function loadSubjects() {
    try {
        const timetableSubjects = getSubjectsFromTimetable();

        const saved = localStorage.getItem("attendEaseSubjects");
        const savedSubjects = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(savedSubjects)) {
            return timetableSubjects;
        }

        return timetableSubjects.map((subject) => {
            const savedSubject = savedSubjects.find(
                (item) =>
                    cleanSubjectName(item.name) === subject.name
            );

            if (!savedSubject) return subject;

            return {
                ...subject,
                attended: Number(savedSubject.attended) || 0,
                total: Number(savedSubject.total) || 0
            };
        });
    } catch (error) {
        console.error("Unable to load analytics:", error);
        return getSubjectsFromTimetable();
    }
}

function getPercentage(attended, total) {
    if (!total || total <= 0) return 0;

    return Math.round((attended / total) * 100);
}

function Analytics() {
    const [subjects, setSubjects] = useState(loadSubjects);

    const [minimumAttendance, setMinimumAttendance] = useState(() =>
        Number(localStorage.getItem("attendEaseMinimumAttendance") || 80)
    );

    // Refresh analytics when attendance or timetable changes
    useEffect(() => {
        const refreshAnalytics = () => {
            setSubjects(loadSubjects());

            setMinimumAttendance(
                Number(
                    localStorage.getItem("attendEaseMinimumAttendance") || 80
                )
            );
        };

        window.addEventListener("focus", refreshAnalytics);
        window.addEventListener("storage", refreshAnalytics);
        document.addEventListener("visibilitychange", refreshAnalytics);

        refreshAnalytics();

        return () => {
            window.removeEventListener("focus", refreshAnalytics);
            window.removeEventListener("storage", refreshAnalytics);
            document.removeEventListener("visibilitychange", refreshAnalytics);
        };
    }, []);

    // Attendance is recorded in lecture hours
    const totalAttended = subjects.reduce(
        (sum, subject) => sum + Number(subject.attended || 0),
        0
    );

    const totalClasses = subjects.reduce(
        (sum, subject) => sum + Number(subject.total || 0),
        0
    );

    const overallPercentage = getPercentage(
        totalAttended,
        totalClasses
    );

    const subjectsWithAttendance = subjects.filter(
        (subject) => Number(subject.total) > 0
    );

    const bestSubject = subjectsWithAttendance.reduce(
        (best, subject) => {
            if (!best) return subject;

            return getPercentage(subject.attended, subject.total) >
                getPercentage(best.attended, best.total)
                ? subject
                : best;
        },
        null
    );

    const lowAttendanceSubjects = subjects.filter((subject) => {
        const total = Number(subject.total) || 0;
        const percentage = getPercentage(
            Number(subject.attended) || 0,
            total
        );

        return total > 0 && percentage < minimumAttendance;
    });

    // Same attendance status rules as Dashboard and Subjects
    const getStatus = (percentage) => {
        if (percentage >= minimumAttendance) return "good";
        if (percentage >= minimumAttendance - 5) return "warning";
        return "critical";
    };

    return (
        <div className="analytics-page">

            {/* HEADER */}
            <div className="analytics-header">
                <div>
                    <h1>Analytics</h1>
                    <p>Track and understand your attendance performance.</p>
                </div>
            </div>

            {/* SUMMARY CARDS */}
            <div className="analytics-summary">

                <div className="analytics-summary-card">
                    <div className="analytics-card-icon">📊</div>
                    <div>
                        <span>Overall Attendance</span>
                        <strong>{overallPercentage}%</strong>
                    </div>
                </div>

                <div className="analytics-summary-card">
                    <div className="analytics-card-icon">✓</div>
                    <div>
                        <span>Lecture Hours Attended</span>
                        <strong>{totalAttended}</strong>
                    </div>
                </div>

                <div className="analytics-summary-card">
                    <div className="analytics-card-icon">📚</div>
                    <div>
                        <span>Total Lecture Hours</span>
                        <strong>{totalClasses}</strong>
                    </div>
                </div>

                <div className="analytics-summary-card">
                    <div className="analytics-card-icon">🏆</div>
                    <div>
                        <span>Best Subject</span>
                        <strong>{bestSubject ? bestSubject.code : "—"}</strong>
                    </div>
                </div>

            </div>

            {/* MAIN CONTENT */}
            <div className="analytics-content">

                {/* SUBJECT PERFORMANCE */}
                <div className="analytics-panel">

                    <div className="analytics-panel-header">
                        <h2>Subject Performance</h2>
                        <p>Attendance percentage for each subject</p>
                    </div>

                    <div className="analytics-subject-list">

                        {subjects.length === 0 ? (
                            <p>
                                No subjects found. Add subjects to your
                                timetable to see your analytics.
                            </p>
                        ) : (
                            subjects.map((subject) => {
                                const attended = Number(subject.attended) || 0;
                                const total = Number(subject.total) || 0;
                                const hasData = total > 0;
                                const percentage = getPercentage(attended, total);
                                const status = getStatus(percentage);

                                return (
                                    <div
                                        className="analytics-subject"
                                        key={subject.id}
                                    >
                                        <div className="analytics-subject-top">
                                            <div>
                                                <strong>{subject.code}</strong>
                                                <span>
                                                    {hasData
                                                        ? `${attended} / ${total} lecture hours`
                                                        : "No attendance recorded yet"}
                                                </span>
                                            </div>

                                            <b>
                                                {hasData ? `${percentage}%` : "—"}
                                            </b>
                                        </div>

                                        <div className="analytics-progress">
                                            <div
                                                className={`analytics-progress-fill ${
                                                    hasData && status === "critical"
                                                        ? "low"
                                                        : ""
                                                }`}
                                                style={{
                                                    width: `${percentage}%`
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })
                        )}

                    </div>
                </div>

                {/* BAR CHART */}
                <div className="analytics-panel">

                    <div className="analytics-panel-header">
                        <h2>Attendance Comparison</h2>
                        <p>Compare attendance across subjects</p>
                    </div>

                    <div className="analytics-chart">

                        {subjects.length === 0 ? (
                            <p>
                                Add subjects to your timetable to see the
                                attendance comparison.
                            </p>
                        ) : (
                            subjects.map((subject) => {
                                const attended = Number(subject.attended) || 0;
                                const total = Number(subject.total) || 0;
                                const hasData = total > 0;
                                const percentage = getPercentage(attended, total);
                                const status = getStatus(percentage);

                                return (
                                    <div
                                        className="chart-column"
                                        key={subject.id}
                                    >
                                        <div className="chart-value">
                                            {hasData ? `${percentage}%` : "—"}
                                        </div>

                                        <div className="chart-bar-container">
                                            {hasData && (
                                                <div
                                                    className={
                                                        status === "critical"
                                                            ? "chart-bar low"
                                                            : "chart-bar"
                                                    }
                                                    style={{
                                                        height: `${Math.max(
                                                            percentage,
                                                            2
                                                        )}%`
                                                    }}
                                                />
                                            )}
                                        </div>

                                        <span>{subject.code}</span>
                                    </div>
                                );
                            })
                        )}

                    </div>
                </div>

            </div>

            {/* ATTENTION NEEDED */}
            <div className="analytics-bottom">

                <div className="analytics-attention-panel">

                    <div className="analytics-panel-header">
                        <h2>Attention Needed</h2>
                        <p>
                            Subjects below {minimumAttendance}% attendance
                        </p>
                    </div>

                    {lowAttendanceSubjects.length === 0 ? (

                        <div className="analytics-success">
                            <span>✓</span>
                            <div>
                                <strong>Everything looks good!</strong>
                                <p>
                                    No subject is currently below{" "}
                                    {minimumAttendance}%.
                                </p>
                            </div>
                        </div>

                    ) : (

                        <div className="analytics-warning-list">
                            {lowAttendanceSubjects.map((subject) => {
                                const percentage = getPercentage(
                                    Number(subject.attended) || 0,
                                    Number(subject.total) || 0
                                );

                                const status = getStatus(percentage);

                                return (
                                    <div
                                        className="analytics-warning-item"
                                        key={subject.id}
                                    >
                                        <div>
                                            <strong>{subject.code}</strong>
                                            <span>
                                                {status === "critical"
                                                    ? "Critical attendance"
                                                    : "Attendance needs attention"}
                                            </span>
                                        </div>

                                        <b>{percentage}%</b>
                                    </div>
                                );
                            })}
                        </div>

                    )}

                </div>
            </div>

        </div>
    );
}

export default Analytics;
