
import "./TodayClasses.css";

function TodayClasses({
    attendanceStatus = {},
    onAttendanceChange,
    todayClasses = []
}) {

    // No classes scheduled today
    if (todayClasses.length === 0) {
        return (
            <div className="today-card holiday-today-card">
                <div className="holiday-content">
                    <div className="holiday-icon">
                        🏖️
                    </div>

                    <h2>Holiday</h2>

                    <p>
                        No classes are scheduled for today.
                    </p>

                    <span>
                        Your attendance has not been changed.
                    </span>
                </div>
            </div>
        );
    }

    const markedClasses = todayClasses.filter(
        (item) => attendanceStatus[item.id]
    ).length;

    return (
        <div className="today-card">

            <div className="today-header">

                <div>
                    <h2>Today's Classes</h2>

                    <p>
                        Mark your attendance for today's classes
                    </p>
                </div>

                <span className="class-count">
                    {markedClasses}/{todayClasses.length} Marked
                </span>

            </div>

            <div className="class-list">

                {todayClasses.map((item) => {

                    const status = attendanceStatus[item.id];

                    return (
                        <div
                            className={`class-card ${
                                status ? `class-${status}` : ""
                            }`}
                            key={item.id}
                        >

                            <div className="class-info">

                                <h3>{item.subject}</h3>

                                <p>{item.time}</p>

                            </div>

                            <div className="attendance-area">

                                <div className="attendance-buttons">

                                    <button
                                        type="button"
                                        className={
                                            status === "present"
                                                ? "present selected"
                                                : "present"
                                        }
                                        disabled={
                                            status === "present" ||
                                            status === "absent"
                                        }
                                        onClick={() =>
                                            onAttendanceChange?.(
                                                item.id,
                                                "present"
                                            )
                                        }
                                        aria-label={`Mark ${item.subject} present`}
                                    >
                                        ✓ Present
                                    </button>

                                    <button
                                        type="button"
                                        className={
                                            status === "absent"
                                                ? "absent selected"
                                                : "absent"
                                        }
                                        disabled={
                                            status === "present" ||
                                            status === "absent"
                                        }
                                        onClick={() =>
                                            onAttendanceChange?.(
                                                item.id,
                                                "absent"
                                            )
                                        }
                                        aria-label={`Mark ${item.subject} absent`}
                                    >
                                        ✕ Absent
                                    </button>

                                </div>

                                {status && (
                                    <button
                                        type="button"
                                        className="edit-attendance"
                                        onClick={() =>
                                            onAttendanceChange?.(
                                                item.id,
                                                "edit"
                                            )
                                        }
                                    >
                                        Edit
                                    </button>
                                )}

                            </div>

                        </div>
                    );
                })}

            </div>

        </div>
    );
}

export default TodayClasses;
