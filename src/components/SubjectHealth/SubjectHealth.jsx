
import "./SubjectHealth.css";

function SubjectHealth({ subjects = [] }) {

    const minimumAttendance = Number(
        localStorage.getItem("attendEaseMinimumAttendance") || 80
    );

    const getPercentage = (attended, total) => {
        if (!total || total <= 0) {
            return 0;
        }

        return Number(((attended / total) * 100).toFixed(1));
    };

    const getStatus = (percentage, total) => {

        if (total <= 0) {
            return {
                text: "No attendance recorded",
                className: "neutral"
            };
        }

        if (percentage >= minimumAttendance) {
            return {
                text: "Good attendance",
                className: "safe"
            };
        }

        if (percentage >= minimumAttendance-5) {
            return {
                text: "Attendance needs attention",
                className: "warning"
            };
        }

        return {
            text: "Critical",
            className: "critical"
        };
    };

    return (
        <div className="subject-health">

            <div className="subject-health-header">
                <div>
                    <h2>Subject Health</h2>
                    <p>
                        Track your attendance subject by subject
                        (Minimum required: {minimumAttendance}%)
                    </p>
                </div>
            </div>

            <div className="subject-list">

                {subjects.length === 0 ? (

                    <div className="empty-subjects">
                        No subjects found in your timetable.
                        Add subjects to your timetable to get started.
                    </div>

                ) : (

                    subjects.map((subject) => {

                        const percentage = getPercentage(
                            subject.attended,
                            subject.total
                        );

                        const status = getStatus(
                            percentage,
                            subject.total
                        );

                        return (
                            <div
                                className="subject-card"
                                key={subject.id ?? subject.name}
                            >

                                <div className="subject-top">
                                    <h3>{subject.name}</h3>
                                    <strong>{percentage}%</strong>
                                </div>

                                <div className="progress-background">
                                    <div
                                        className={`progress-fill ${status.className}`}
                                        style={{
                                            width: `${Math.min(
                                                Math.max(percentage, 0),
                                                100
                                            )}%`
                                        }}
                                    />
                                </div>

                                <div className="subject-bottom">

                                    <span>
                                        {subject.attended || 0} / {subject.total || 0} Lecture Hours
                                    </span>

                                    <span className={`subject-status ${status.className}`}>
                                        <span className="status-dot">●</span>
                                        {status.text}
                                    </span>

                                </div>

                            </div>
                        );
                    })

                )}

            </div>
        </div>
    );
}

export default SubjectHealth;
