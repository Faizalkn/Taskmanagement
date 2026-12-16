
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import ThemeToggle from "../components/ThemeToggle";
import useTheme from "../context/useTheme";

function Home() {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();

  const [tasks, setTasks] = useState([]);
  const [profile, setProfile] = useState(null);

  const [taskName, setTaskName] = useState("");
  const [description, setDescription] = useState("");
  const [taskStatus, setTaskStatus] = useState("Pending");
  const [taskCategory, setTaskCategory] = useState("Daily Routine");

  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [currentMonth, setCurrentMonth] = useState(() => new Date());

  const [selectedColor, setSelectedColor] = useState("mint");
  const [repeatEnabled, setRepeatEnabled] = useState(false);
  const [selectedRepeat, setSelectedRepeat] = useState("Daily");
  const [selectedDays, setSelectedDays] = useState([]);

  const [editingTaskId, setEditingTaskId] = useState(null);
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedTaskView, setSelectedTaskView] = useState("My Tasks");

  const [taskError, setTaskError] = useState("");
  const [taskNotice, setTaskNotice] = useState("");

  const colors = [
    "mint", "purple", "pink", "powder", "yellow", "green",
    "cyan", "blue", "violet", "rose", "red", "white"
  ];

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const repeatViews = ["Weekly", "Monthly"];

  const profileImageUrl = profile?.profileImage
    ? new URL(profile.profileImage, API.defaults.baseURL).href
    : "";

  // Fetch tasks and profile
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [taskResponse, profileResponse] = await Promise.all([
          API.get("/tasks"),
          API.get("/profile")
        ]);

        setTasks(
          Array.isArray(taskResponse.data)
            ? taskResponse.data
            : taskResponse.data.tasks || []
        );

        setProfile(profileResponse.data.user);
      } catch (error) {
        setTaskError(error.response?.data?.message || "Could not load data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Calendar
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const startingDay = (new Date(year, month, 1).getDay() + 6) % 7;

  const calendarDays = Array.from(
    { length: 42 },
    (_, i) => new Date(year, month, i - startingDay + 1)
  );

  const isSameDate = (a, b) =>
    a.toDateString() === b.toDateString();

  const getDateValue = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const changeMonth = (value) => {
    setCurrentMonth(new Date(year, month + value, 1));
  };

  // Reset form
  const resetForm = () => {
    setTaskName("");
    setDescription("");
    setTaskStatus("Pending");
    setTaskCategory("Daily Routine");
    setSelectedDate(new Date());
    setSelectedColor("mint");
    setRepeatEnabled(false);
    setSelectedRepeat("Daily");
    setSelectedDays([]);
    setEditingTaskId(null);
  };

  // Create or update task
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setTaskError("");
    setTaskNotice("");

    const taskData = {
      title: taskName.trim(),
      description: description.trim(),
      status: taskStatus,
      dueDate: selectedDate,
      color: selectedColor,
      category: taskCategory,
      repeat: repeatEnabled ? selectedRepeat : "None"
    };

    try {
      const response = editingTaskId
        ? await API.put(`/tasks/${editingTaskId}`, taskData)
        : await API.post("/tasks", taskData);

      const savedTask = response.data.task;

      setTasks((prev) =>
        editingTaskId
          ? prev.map((task) =>
              task._id === editingTaskId ? savedTask : task
            )
          : [savedTask, ...prev]
      );

      setTaskNotice(editingTaskId ? "Task updated." : "Task created.");
      resetForm();
      setIsTaskFormOpen(false);
    } catch (error) {
      setTaskError(error.response?.data?.message || "Could not save task.");
    } finally {
      setSaving(false);
    }
  };

  // Edit task
  const startEditingTask = (task) => {
    setEditingTaskId(task._id);
    setTaskName(task.title || "");
    setDescription(task.description || "");
    setTaskStatus(task.status || "Pending");
    setTaskCategory(task.category || "General");
    setSelectedDate(task.dueDate ? new Date(task.dueDate) : new Date());
    setSelectedColor(colors.includes(task.color) ? task.color : "mint");
    setRepeatEnabled(Boolean(task.repeat && task.repeat !== "None"));
    setSelectedRepeat(task.repeat || "Daily");
    setIsTaskFormOpen(true);
    setTaskError("");
    setTaskNotice("");
    document.querySelector(".task-workspace")?.scrollTo(0, 0);
  };

  // Delete task
  const deleteTask = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;

    try {
      await API.delete(`/tasks/${task._id}`);

      setTasks((prev) =>
        prev.filter((item) => item._id !== task._id)
      );

      if (editingTaskId === task._id) resetForm();

      setTaskNotice("Task deleted.");
    } catch (error) {
      setTaskError(error.response?.data?.message || "Could not delete task.");
    }
  };

  // Change status
  const changeTaskStatus = async (task, status) => {
    try {
      const response = await API.put(`/tasks/${task._id}`, {
        ...task,
        status
      });

      setTasks((prev) =>
        prev.map((item) =>
          item._id === task._id ? response.data.task : item
        )
      );

      setTaskNotice("Task status updated.");
    } catch (error) {
      setTaskError(error.response?.data?.message || "Could not update status.");
    }
  };

  // Filter tasks
  const visibleTasks = tasks.filter((task) => {
    const search = searchQuery.toLowerCase();

    const matchesSearch =
      (task.title || "").toLowerCase().includes(search) ||
      (task.description || "").toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    const matchesToday =
      selectedTaskView !== "Today" ||
      (task.dueDate && isSameDate(new Date(task.dueDate), new Date()));

    const matchesCategory =
      selectedTaskView !== "Daily Routine" ||
      task.category === "Daily Routine";

    const matchesRepeat =
      !repeatViews.includes(selectedTaskView) ||
      task.repeat === selectedTaskView;

    return matchesSearch && matchesStatus &&
      matchesToday && matchesCategory && matchesRepeat;
  });

  const todayCount = tasks.filter(
    (task) => task.dueDate &&
      isSameDate(new Date(task.dueDate), new Date())
  ).length;

  const categoryCount = (category) =>
    tasks.filter((task) => task.category === category).length;

  const repeatCount = (repeat) =>
    tasks.filter((task) => task.repeat === repeat).length;

  // Navigation
  const openTaskView = (view) => {
    setSelectedTaskView(view);
    setIsTaskFormOpen(false);
    setTaskError("");
    setTaskNotice("");
  };

  const openNewTaskForm = () => {
    resetForm();
    setSelectedTaskView("My Tasks");
    setIsTaskFormOpen(true);
  };

  const toggleDay = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day)
        ? prev.filter((item) => item !== day)
        : [...prev, day]
    );
  };

  // Logout
  const handleLogout = async () => {
    try {
      await API.post("/logout");
    } catch (error) {
      console.error(error);
    }

    localStorage.removeItem("accessToken");
    navigate("/login", { replace: true });
  };

  return (
    <main className={`task-page ${isDarkMode ? "dark-mode" : ""}`}>
      <section className="task-window">

        {/* Sidebar */}
        <aside className="task-sidebar">

          <div className="listify-brand">
            <span className="listify-mark">
              <svg viewBox="0 0 24 24" fill="white">
                <path d="M5 5h5l2 2h7v12H5z" />
              </svg>
            </span>
            <strong>Listify</strong>
          </div>

          <button
            className="new-task-nav-button sidebar-new-task-button"
            onClick={openNewTaskForm}
          >
            + New Task
          </button>

          <button
            className={`sidebar-row sidebar-nav-item sidebar-my-tasks ${selectedTaskView === "My Tasks" ? "active" : ""}`}
            onClick={() => openTaskView("My Tasks")}
          >
            <span>My Tasks</span>
            <b>{tasks.length}</b>
          </button>

          {/* Calendar */}
          <div className="mini-calendar">

            <div className="calendar-header">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => changeMonth(-1)}
              >
                ‹
              </button>
              <strong>
                {currentMonth.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric"
                })}
              </strong>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => changeMonth(1)}
              >
                ›
              </button>
            </div>

            <div className="calendar-weekdays">
              {weekdays.map((day) => <span key={day}>{day}</span>)}
            </div>

            <div className="calendar-grid">
              {calendarDays.map((date, i) => (
                <button
                  key={i}
                  className={`calendar-day ${
                    date.getMonth() !== month ? "outside-month" : ""
                  } ${isSameDate(date, selectedDate) ? "selected-day" : ""}
                  ${isSameDate(date, new Date()) ? "today-day" : ""}`}
                  onClick={() => {
                    setSelectedDate(date);
                    setCurrentMonth(new Date(date.getFullYear(), date.getMonth(), 1));
                  }}
                >
                  {date.getDate()}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <h3>Workspace</h3>
            <button
              className={`sidebar-row sidebar-nav-item ${selectedTaskView === "Today" ? "active" : ""}`}
              onClick={() => openTaskView("Today")}
            >
              <span>Today</span>
              <b>{todayCount}</b>
            </button>
          </div>

          <div className="sidebar-section sidebar-lists">
            <h3>Lists</h3>

            <button
              className={`sidebar-row sidebar-nav-item ${selectedTaskView === "Daily Routine" ? "active" : ""}`}
              onClick={() => openTaskView("Daily Routine")}
            >
              <span>Daily Routine</span>
              <b>{categoryCount("Daily Routine")}</b>
            </button>

            {repeatViews.map((repeat) => (
              <button
                key={repeat}
                className={`sidebar-row sidebar-nav-item ${selectedTaskView === repeat ? "active" : ""}`}
                onClick={() => openTaskView(repeat)}
              >
                <span>{repeat}</span>
                <b>{repeatCount(repeat)}</b>
              </button>
            ))}
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="task-workspace">

          <header className="task-topbar">
            <h1>{selectedTaskView}</h1>

            <div className="topbar-actions">
              <ThemeToggle className="icon-button" />

              <button
                className="profile-avatar profile-avatar-button"
                onClick={() => navigate("/profile")}
              >
                {profileImageUrl
                  ? <img src={profileImageUrl} alt="" />
                  : profile?.name?.charAt(0).toUpperCase() || "U"}
              </button>

              <button className="logout-button" onClick={handleLogout}>
                <span>↪</span> Logout
              </button>
            </div>
          </header>

          {/* Task Form */}
          {isTaskFormOpen && (
            <form className="new-task-form" onSubmit={handleSubmit}>

              {taskError && <p className="task-feedback task-feedback-error">{taskError}</p>}
              {taskNotice && <p className="task-feedback task-feedback-success">{taskNotice}</p>}

              <input
                className="task-name-input"
                placeholder="Name your new task"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                required
              />

              <textarea
                className="task-description-input"
                placeholder="Describe your new task"
                rows="2"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <div className="task-fields-row">
                <label className="task-field">
                  <span>Due date</span>
                  <input
                    type="date"
                    value={getDateValue(selectedDate)}
                    onChange={(e) => {
                      if (e.target.value) {
                        const [y, m, d] = e.target.value.split("-").map(Number);
                        setSelectedDate(new Date(y, m - 1, d));
                      }
                    }}
                    required
                  />
                </label>

                <label className="task-field">
                  <span>Status</span>
                  <select value={taskStatus} onChange={(e) => setTaskStatus(e.target.value)}>
                    {["Pending", "In Progress", "Completed"].map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Colors */}
              <section className="task-form-section color-section">
                <h2>Card Color</h2>

                <div className="color-picker">
                  {colors.map((color) => (
                    <button
                      type="button"
                      key={color}
                      className={`color-dot ${color} ${selectedColor === color ? "chosen" : ""}`}
                      onClick={() => setSelectedColor(color)}
                      aria-label={`${color} card color`}
                    />
                  ))}
                </div>
              </section>

              {/* Repeat */}
              <section className="repeat-section">
                <h2>Repeat</h2>

                <div className="repeat-options">
                  <div className="repeat-toggle">
                    <span>Set a repeating task</span>
                    <button
                      type="button"
                      className={`toggle-switch ${repeatEnabled ? "toggle-on" : ""}`}
                      onClick={() => setRepeatEnabled(!repeatEnabled)}
                    >
                      <span />
                    </button>
                  </div>

                  <div className="repeat-toggle">
                    <label htmlFor="task-category">Task list</label>
                    <select
                      id="task-category"
                      className="category-select"
                      value={taskCategory}
                      onChange={(e) => setTaskCategory(e.target.value)}
                    >
                      {[...new Set(["Daily Routine", "General", taskCategory])].map((category) => (
                        <option key={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {repeatEnabled && (
                  <>
                    <div className="repeat-controls">
                      <div className="repeat-control">
                        <span>Repeat</span>
                        <div className="choice-row">
                          {["Daily", "Weekly", "Monthly"].map((repeat) => (
                            <button
                              type="button"
                              key={repeat}
                              className={selectedRepeat === repeat ? "choice-active" : ""}
                              onClick={() => setSelectedRepeat(repeat)}
                            >
                              {repeat}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="weekday-picker">
                      {weekdays.map((day) => (
                        <button
                          type="button"
                          key={day}
                          className={selectedDays.includes(day) ? "choice-active" : ""}
                          onClick={() => toggleDay(day)}
                        >
                          {day}
                        </button>
                      ))}
                    </div>

                    <div className="repeat-footer">
                      <span>{selectedRepeat}</span>
                      <span>{selectedDays.length ? selectedDays.join(", ") : "Select repeat days"}</span>
                    </div>
                  </>
                )}
              </section>

              <button type="submit" className="submit-task" disabled={saving}>
                {saving ? "Saving..." : editingTaskId ? "Save Changes" : "Create Task"}
              </button>

              {editingTaskId && (
                <button
                  type="button"
                  className="cancel-edit-button"
                  onClick={() => {
                    resetForm();
                    setIsTaskFormOpen(false);
                  }}
                >
                  Cancel edit
                </button>
              )}
            </form>
          )}

          {/* Task Dashboard */}
          <section className="tasks-dashboard">

            <div className="tasks-dashboard-heading">
              <div>
                <p className="tasks-eyebrow">YOUR WORKSPACE</p>
                <h2 id="tasks-heading">
                  {selectedTaskView}
                  <span>{visibleTasks.length}</span>
                </h2>
              </div>

              <div className="task-filters">
                <label className="task-search">
                  <span className="visually-hidden">Search tasks</span>
                  <input
                    type="search"
                    placeholder="Search tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </label>

                <label className="task-status-filter">
                  <span className="visually-hidden">Filter by status</span>
                  <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    {["All", "Pending", "In Progress", "Completed"].map((status) => (
                      <option key={status} value={status}>
                        {status === "All" ? "All statuses" : status}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {loading ? (
              <p className="tasks-empty-state">Loading your tasks...</p>
            ) : visibleTasks.length > 0 ? (

              <div className="task-list">
                {visibleTasks.map((task) => (
                  <article
                    key={task._id}
                    className="task-card"
                    style={{
                      "--task-accent": colors.includes(task.color)
                        ? `var(--task-${task.color})`
                        : "#8fe3c6"
                    }}
                  >
                    <div className="task-card-main">
                      <div className="task-card-title-row">
                        <span className="task-card-color" />
                        <h3>{task.title}</h3>
                      </div>

                      {task.description && (
                        <p className="task-card-description">{task.description}</p>
                      )}

                      <div className="task-card-meta">
                        <span>
                          {task.dueDate
                            ? new Date(task.dueDate).toLocaleDateString()
                            : "No due date"}
                        </span>

                        {task.repeat && task.repeat !== "None" && (
                          <span>Repeats {task.repeat.toLowerCase()}</span>
                        )}
                      </div>
                    </div>

                    <div className="task-card-actions">
                      <label className={`task-status-pill ${task.status?.toLowerCase().replace(" ", "-") || "pending"}`}>
                        <span className="visually-hidden">Task status</span>
                        <select
                          value={task.status || "Pending"}
                          onChange={(e) => changeTaskStatus(task, e.target.value)}
                        >
                          {["Pending", "In Progress", "Completed"].map((status) => (
                            <option key={status}>{status}</option>
                          ))}
                        </select>
                      </label>

                      <button
                        className="task-action-button"
                        onClick={() => startEditingTask(task)}
                      >
                        Edit
                      </button>

                      <button
                        className="task-action-button task-delete-button"
                        onClick={() => deleteTask(task)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>

            ) : (
              <p className="tasks-empty-state">
                {tasks.length
                  ? "No tasks match your search or status filter."
                  : "No tasks yet. Create your first task above."}
              </p>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}

export default Home;
