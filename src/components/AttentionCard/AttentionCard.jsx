
import { AlertTriangle, CheckCircle } from "lucide-react";
import "./AttentionCard.css";

function AttentionCard({ subjects = [] }) {

    // Read the minimum attendance requirement
    const savedMinimum = Number(
        localStorage.getItem("attendEaseMinimumAttendance")
    );

    const minimumAttendance =
        Number.isFinite(savedMinimum) &&
        savedMinimum > 0 &&
        savedMinimum <= 100
            ? savedMinimum
            : 80;

    // Find subjects below the required attendance
    const subjectsNeedingAttention = subjects
        .map((subject) => {

            const attended = Number(subject.attended) || 0;
            const total = Number(subject.total) || 0;

            const percentage =
                total > 0
                    ? (attended / total) * 100
                    : 0;

            return {
                ...subject,
                percentage,
                deficit: minimumAttendance - percentage
            };
        })
        .filter(
            (subject) =>
                subject.total > 0 &&
                subject.percentage < minimumAttendance
        )
        .sort(
            (a, b) => a.percentage - b.percentage
        );

    const hasAttention =
        subjectsNeedingAttention.length > 0;

    return (
        <div
            className={
                hasAttention
                    ? "attention-card"
                    : "attention-card attention-good"
            }
        >

            <div className="attention-header">

                <div className="attention-icon">
                    {hasAttention ? (
                        <AlertTriangle size={22} />
                    ) : (
                        <CheckCircle size={22} />
                    )}
                </div>

                <div>
                    <h2>
                        {hasAttention
                            ? "Attention Needed"
                            : "All Good"}
                    </h2>

                    <p>
                        {hasAttention
                            ? `${subjectsNeedingAttention.length} subject(s) below your attendance requirement.`
                            : "All recorded subjects meet your attendance requirement."}
                    </p>
                </div>

            </div>

            {hasAttention && (

                <div className="attention-list">

                    {subjectsNeedingAttention.map((subject) => (

                        <div
                            className="attention-item"
                            key={subject.id ?? subject.name}
                        >

                            <div className="attention-subject-info">

                                <strong>{subject.name}</strong>

                                <span>
                                    {subject.percentage.toFixed(1)}% attendance
                                </span>

                            </div>

                            <span className="attention-warning">
                                {subject.deficit.toFixed(1)}% below target
                            </span>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
}

export default AttentionCard;
