
import { useState } from "react";
import {
    CalendarDays,
    ArrowLeft,
    CheckCircle2,
    AlertTriangle
} from "lucide-react";

import "./PlannerCard.css";

function PlannerCard({ subjects = [] }) {

    const [plannerOpen, setPlannerOpen] = useState(false);
    const [selectedSubjects, setSelectedSubjects] = useState([]);

    // Use the minimum attendance requirement from Settings
    const savedMinimum = Number(
        localStorage.getItem("attendEaseMinimumAttendance")
    );

    const minimumAttendance =
        Number.isFinite(savedMinimum) &&
        savedMinimum > 0 &&
        savedMinimum <= 100
            ? savedMinimum
            : 80;

    // Identify subjects using their unique IDs
    const getSubjectKey = (subject) =>
        subject.id ?? subject.name;

    // Select or deselect a subject
    const toggleSubject = (subjectKey) => {

        setSelectedSubjects((current) => {

            if (current.includes(subjectKey)) {
                return current.filter(
                    (key) => key !== subjectKey
                );
            }

            return [...current, subjectKey];
        });
    };

    // Calculate attendance after missing one class
    const getLeaveResult = (subject) => {

        const attended = Number(subject.attended) || 0;
        const total = Number(subject.total) || 0;

        // Each missed class adds 2 lecture hours
        const futureTotal = total + 2;

        const futurePercentage =
            (attended / futureTotal) * 100;

        return {
            currentPercentage:
                total > 0
                    ? (attended / total) * 100
                    : 0,

            futurePercentage
        };
    };

    // Determine whether taking leave is safe
    const getStatus = (percentage) => {

        if (percentage >= minimumAttendance) {
            return "safe";
        }

        if (percentage >= minimumAttendance - 5) {
            return "warning";
        }

        return "danger";
    };

    const selectedSubjectList = subjects.filter(
        (subject) =>
            selectedSubjects.includes(getSubjectKey(subject))
    );

    if (plannerOpen) {

        return (
            <div className="planner-card planner-open">

                <button
                    type="button"
                    className="planner-back"
                    onClick={() => setPlannerOpen(false)}
                >
                    <ArrowLeft size={18} />
                    Back
                </button>

                <div className="planner-title">

                    <div className="planner-icon">
                        <CalendarDays size={24} />
                    </div>

                    <div>
                        <h2>Leave Planner</h2>

                        <p>
                            Select the classes you are considering missing.
                        </p>
                    </div>

                </div>

                <div className="planner-subjects">

                    {subjects.length === 0 ? (

                        <div className="planner-empty">
                            <CalendarDays size={20} />

                            <span>
                                No subjects available. Add subjects to your timetable first.
                            </span>
                        </div>

                    ) : (

                        subjects.map((subject) => {

                            const subjectKey = getSubjectKey(subject);

                            const selected =
                                selectedSubjects.includes(subjectKey);

                            const attended =
                                Number(subject.attended) || 0;

                            const total =
                                Number(subject.total) || 0;

                            const currentPercentage =
                                total > 0
                                    ? (attended / total) * 100
                                    : 0;

                            return (
                                <label
                                    className={
                                        selected
                                            ? "planner-subject selected"
                                            : "planner-subject"
                                    }
                                    key={subjectKey}
                                >

                                    <input
                                        type="checkbox"
                                        checked={selected}
                                        onChange={() =>
                                            toggleSubject(subjectKey)
                                        }
                                    />

                                    <div>
                                        <strong>{subject.name}</strong>

                                        <span>
                                            Current attendance:{" "}
                                            {currentPercentage.toFixed(1)}%
                                        </span>
                                    </div>

                                </label>
                            );
                        })

                    )}

                </div>

                {selectedSubjects.length > 0 && (

                    <div className="planner-results">

                        <h3>Leave Analysis</h3>

                        <p className="planner-result-subtitle">
                            Estimated attendance after missing one class per selected subject.
                        </p>

                        {selectedSubjectList.map((subject) => {

                            const result = getLeaveResult(subject);

                            const status = getStatus(
                                result.futurePercentage
                            );

                            return (
                                <div
                                    className={`planner-result ${status}`}
                                    key={getSubjectKey(subject)}
                                >

                                    <div className="result-info">

                                        <strong>{subject.name}</strong>

                                        <span>
                                            After leave:{" "}
                                            {result.futurePercentage.toFixed(1)}%
                                        </span>

                                    </div>

                                    <div className="result-status">

                                        {status === "safe" && (
                                            <>
                                                <CheckCircle2 size={17} />
                                                Meets {minimumAttendance}% requirement
                                            </>
                                        )}

                                        {status === "warning" && (
                                            <>
                                                <AlertTriangle size={17} />
                                                Close to attendance limit
                                            </>
                                        )}

                                        {status === "danger" && (
                                            <>
                                                <AlertTriangle size={17} />
                                                Below {minimumAttendance}% requirement
                                            </>
                                        )}

                                    </div>

                                </div>
                            );
                        })}

                    </div>

                )}

                {selectedSubjects.length === 0 && subjects.length > 0 && (

                    <div className="planner-empty">
                        <CalendarDays size={20} />

                        <span>
                            Select at least one subject to see your leave analysis.
                        </span>
                    </div>

                )}

                <p className="planner-disclaimer">
                    This is an estimate based on one missed class (2 lecture hours).
                    Your actual attendance may change with future classes.
                </p>

            </div>
        );
    }

    return (
        <div className="planner-card">

            <div className="planner-main-content">

                <div className="planner-icon">
                    <CalendarDays size={26} />
                </div>

                <div className="planner-content">

                    <h2>Leave Planner</h2>

                    <p>
                        Planning to take a leave? Check how it could
                        affect your attendance before deciding.
                    </p>

                </div>

            </div>

            <button
                type="button"
                className="planner-button"
                onClick={() => setPlannerOpen(true)}
            >
                Open Planner
                <span>→</span>
            </button>

        </div>
    );
}

export default PlannerCard;
