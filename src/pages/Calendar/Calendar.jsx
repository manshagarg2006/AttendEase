
import { useState, useEffect } from "react";
import {
    ChevronLeft,
    ChevronRight,
    CalendarDays,
    Plus,
    Trash2,
    Pencil,
    Check,
    Clock,
    BookOpen,
    ClipboardList,
    Bell,
    ListTodo,
    X
} from "lucide-react";
import "./Calendar.css";

const STORAGE_KEY = "attendEaseEvents";

const EVENT_TYPES = [
    { value: "todo", label: "To-do", icon: ListTodo },
    { value: "exam", label: "Exam", icon: BookOpen },
    { value: "assignment", label: "Assignment", icon: ClipboardList },
    { value: "reminder", label: "Reminder", icon: Bell }
];

function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function Calendar() {
    const today = new Date();

    const [currentDate, setCurrentDate] = useState(
        new Date(today.getFullYear(), today.getMonth(), 1)
    );

    const [selectedDate, setSelectedDate] = useState(today);

    const [events, setEvents] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        title: "",
        type: "todo",
        date: getDateKey(today),
        time: "",
        priority: "medium",
        description: ""
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    }, [events]);

    const monthNames = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const selectedDateKey = getDateKey(selectedDate);

    const selectedEvents = events
        .filter((event) => event.date === selectedDateKey)
        .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

    const upcomingEvents = events
        .filter((event) => event.date >= getDateKey(today) && !event.completed)
        .sort((a, b) =>
            `${a.date} ${a.time || "23:59"}`.localeCompare(
                `${b.date} ${b.time || "23:59"}`
            )
        )
        .slice(0, 5);

    const previousMonth = () => {
        setCurrentDate(new Date(year, month - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(year, month + 1, 1));
    };

    const goToToday = () => {
        const now = new Date();
        setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
        setSelectedDate(now);
    };

    const selectDate = (day) => {
        setSelectedDate(new Date(year, month, day));
    };

    const openAddForm = () => {
        setEditingId(null);
        setFormData({
            title: "",
            type: "todo",
            date: selectedDateKey,
            time: "",
            priority: "medium",
            description: ""
        });
        setShowForm(true);
    };

    const openEditForm = (event) => {
        setEditingId(event.id);
        setFormData({
            title: event.title,
            type: event.type,
            date: event.date,
            time: event.time || "",
            priority: event.priority || "medium",
            description: event.description || ""
        });
        setShowForm(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.title.trim()) return;

        if (editingId) {
            setEvents((current) =>
                current.map((event) =>
                    event.id === editingId
                        ? { ...event, ...formData, title: formData.title.trim() }
                        : event
                )
            );
        } else {
            const newEvent = {
                ...formData,
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                title: formData.title.trim(),
                completed: false
            };

            setEvents((current) => [...current, newEvent]);
        }

        setSelectedDate(new Date(`${formData.date}T12:00:00`));
        setCurrentDate(
            new Date(
                Number(formData.date.slice(0, 4)),
                Number(formData.date.slice(5, 7)) - 1,
                1
            )
        );

        setShowForm(false);
        setEditingId(null);
    };

    const deleteEvent = (id) => {
        if (!window.confirm("Delete this event?")) return;

        setEvents((current) =>
            current.filter((event) => event.id !== id)
        );
    };

    const toggleComplete = (id) => {
        setEvents((current) =>
            current.map((event) =>
                event.id === id
                    ? { ...event, completed: !event.completed }
                    : event
            )
        );
    };

    const getDaysRemaining = (dateString) => {
        const eventDate = new Date(`${dateString}T00:00:00`);
        const todayDate = new Date();
        todayDate.setHours(0, 0, 0, 0);

        return Math.round(
            (eventDate - todayDate) / (1000 * 60 * 60 * 24)
        );
    };

    const getTypeIcon = (type) => {
        const found = EVENT_TYPES.find((item) => item.value === type);
        return found ? found.icon : Bell;
    };

    const calendarDays = [];

    for (let i = 0; i < firstDay; i++) {
        calendarDays.push(
            <div key={`empty-${i}`} className="calendar-day empty" />
        );
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateKey = getDateKey(date);
        const hasEvents = events.some((event) => event.date === dateKey);

        const isToday =
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear();

        const isSelected =
            day === selectedDate.getDate() &&
            month === selectedDate.getMonth() &&
            year === selectedDate.getFullYear();

        calendarDays.push(
            <button
                key={day}
                type="button"
                className={`calendar-day ${isToday ? "today" : ""} ${
                    isSelected ? "selected" : ""
                }`}
                onClick={() => selectDate(day)}
            >
                <span className="day-number">{day}</span>
                {hasEvents && <span className="today-dot event-dot" />}
                {isToday && !hasEvents && <span className="today-dot" />}
            </button>
        );
    }

    return (
        <div className="calendar-page">

            {/* HEADER */}
            <div className="calendar-header">
                <div className="calendar-title-row">
                    <div className="calendar-title-icon">
                        <CalendarDays size={24} />
                    </div>
                    <div>
                        <h1>Calendar & Planner</h1>
                        <p>Organise your tasks, exams and important deadlines.</p>
                    </div>
                </div>

                <button
                    type="button"
                    className="calendar-today-button"
                    onClick={goToToday}
                >
                    Today
                </button>
            </div>

            {/* CALENDAR */}
            <div className="calendar-card">

                <div className="calendar-navigation">
                    <button
                        type="button"
                        className="calendar-nav-button"
                        onClick={previousMonth}
                    >
                        <ChevronLeft size={22} />
                    </button>

                    <h2>{monthNames[month]} {year}</h2>

                    <button
                        type="button"
                        className="calendar-nav-button"
                        onClick={nextMonth}
                    >
                        <ChevronRight size={22} />
                    </button>
                </div>

                <div className="calendar-weekdays">
                    {dayNames.map((day) => (
                        <div key={day} className="calendar-weekday">
                            {day}
                        </div>
                    ))}
                </div>

                <div className="calendar-grid">
                    {calendarDays}
                </div>

            </div>

            {/* SELECTED DATE EVENTS */}
            <div className="selected-date-card">

                <div className="planner-section-header">
                    <div>
                        <h2>
                            {selectedDate.toLocaleDateString("en-US", {
                                weekday: "long",
                                month: "long",
                                day: "numeric",
                                year: "numeric"
                            })}
                        </h2>
                        <p>{selectedEvents.length} event(s) scheduled</p>
                    </div>

                    <button
                        type="button"
                        className="calendar-add-button"
                        onClick={openAddForm}
                    >
                        <Plus size={17} />
                        Add Event
                    </button>
                </div>

                {selectedEvents.length === 0 ? (
                    <div className="calendar-empty-state">
                        <CalendarDays size={30} />
                        <strong>No events planned</strong>
                        <p>Add a task, exam or reminder for this date.</p>
                    </div>
                ) : (
                    <div className="calendar-event-list">
                        {selectedEvents.map((event) => {
                            const Icon = getTypeIcon(event.type);

                            return (
                                <div
                                    className={`calendar-event ${
                                        event.completed ? "completed" : ""
                                    }`}
                                    key={event.id}
                                >
                                    <button
                                        type="button"
                                        className="event-check"
                                        onClick={() => toggleComplete(event.id)}
                                        aria-label="Toggle completion"
                                    >
                                        {event.completed && <Check size={15} />}
                                    </button>

                                    <div className="event-type-icon">
                                        <Icon size={19} />
                                    </div>

                                    <div className="event-details">
                                        <strong>{event.title}</strong>
                                        <span>
                                            {event.type.charAt(0).toUpperCase() +
                                                event.type.slice(1)}
                                            {event.time ? ` · ${event.time}` : ""}
                                            {" · "}
                                            {event.priority} priority
                                        </span>
                                        {event.description && (
                                            <p>{event.description}</p>
                                        )}
                                    </div>

                                    <div className="event-actions">
                                        <button
                                            type="button"
                                            onClick={() => openEditForm(event)}
                                            aria-label="Edit event"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => deleteEvent(event.id)}
                                            aria-label="Delete event"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

            </div>

            {/* UPCOMING EVENTS */}
            <div className="calendar-upcoming-card">
                <div className="planner-section-header">
                    <div>
                        <h2>Upcoming</h2>
                        <p>Your next important tasks and events.</p>
                    </div>
                </div>

                {upcomingEvents.length === 0 ? (
                    <div className="calendar-empty-state">
                        <Clock size={28} />
                        <strong>You're all caught up!</strong>
                        <p>No upcoming events. Enjoy your free time!</p>
                    </div>
                ) : (
                    <div className="upcoming-event-list">
                        {upcomingEvents.map((event) => {
                            const days = getDaysRemaining(event.date);
                            const Icon = getTypeIcon(event.type);

                            return (
                                <div className="upcoming-event" key={event.id}>
                                    <div className="event-type-icon">
                                        <Icon size={19} />
                                    </div>

                                    <div className="event-details">
                                        <strong>{event.title}</strong>
                                        <span>
                                            {event.type} · {event.date}
                                            {event.time ? ` · ${event.time}` : ""}
                                        </span>
                                    </div>

                                    <span className="event-countdown">
                                        {days === 0
                                            ? "Today"
                                            : days === 1
                                            ? "Tomorrow"
                                            : `${days} days left`}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ADD / EDIT EVENT MODAL */}
            {showForm && (
                <div
                    className="calendar-modal-overlay"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) {
                            setShowForm(false);
                        }
                    }}
                >
                    <form
                        className="calendar-event-form"
                        onSubmit={handleSubmit}
                    >
                        <div className="calendar-form-header">
                            <div>
                                <h2>{editingId ? "Edit Event" : "Add New Event"}</h2>
                                <p>Plan something important.</p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                aria-label="Close form"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <label>Event title</label>
                        <input
                            type="text"
                            placeholder="e.g. Java exam preparation"
                            value={formData.title}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    title: e.target.value
                                })
                            }
                            required
                        />

                        <label>Event type</label>
                        <div className="event-type-options">
                            {EVENT_TYPES.map((type) => {
                                const Icon = type.icon;

                                return (
                                    <button
                                        type="button"
                                        key={type.value}
                                        className={
                                            formData.type === type.value
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() =>
                                            setFormData({
                                                ...formData,
                                                type: type.value
                                            })
                                        }
                                    >
                                        <Icon size={17} />
                                        {type.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="calendar-form-row">
                            <div>
                                <label>Date</label>
                                <input
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            date: e.target.value
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div>
                                <label>Time (optional)</label>
                                <input
                                    type="time"
                                    value={formData.time}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            time: e.target.value
                                        })
                                    }
                                />
                            </div>
                        </div>

                        <label>Priority</label>
                        <select
                            value={formData.priority}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    priority: e.target.value
                                })
                            }
                        >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>

                        <label>Description (optional)</label>
                        <textarea
                            rows="3"
                            placeholder="Add any extra details..."
                            value={formData.description}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    description: e.target.value
                                })
                            }
                        />

                        <div className="calendar-form-actions">
                            <button
                                type="button"
                                className="calendar-cancel-button"
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="calendar-save-button"
                            >
                                {editingId ? "Save Changes" : "Add Event"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

        </div>
    );
}

export default Calendar;
