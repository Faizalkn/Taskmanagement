
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import ThemeToggle from "../components/ThemeToggle";
import useTheme from "../context/useTheme";

function Home() {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const [profile, setProfile] = useState(null);
  const [taskName, setTaskName] = useState("");
  const [description, setDescription] = useState("");
  const [taskStatus, setTaskStatus] = useState("Pending");
  const [taskCategory, setTaskCategory] = useState("Daily Routine");
  const [tasks, setTasks] = useState([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [isSavingTask, setIsSavingTask] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskError, setTaskError] = useState("");
  const [taskNotice, setTaskNotice] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedTaskView, setSelectedTaskView] = useState("My Tasks");
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);

  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  const [selectedColor, setSelectedColor] = useState("mint");
  const [repeatEnabled, setRepeatEnabled] = useState(false);
  const [selectedRepeat, setSelectedRepeat] = useState("Daily");
  const [selectedDays, setSelectedDays] = useState([]);
  const profileImageUrl = profile?.profileImage
    ? new URL(profile.profileImage, API.defaults.baseURL).href
    : "";

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const startingDay = (new Date(year, month, 1).getDay() + 6) % 7;

  const calendarDays = Array.from(
    { length: 42 },
    (_, index) => new Date(year, month, index - startingDay + 1),
  );

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const categories = ["Daily Routine", "General"];
  const repeatViews = ["Weekly", "Monthly"];

  const colors = [
    "mint",
    "purple",
    "pink",
    "powder",
    "yellow",
    "green",
    "cyan",
    "blue",
    "violet",
    "rose",
    "red",
    "white",
  ];

  const previousMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const isSameDate = (date1, date2) =>
    date1.toDateString() === date2.toDateString();

  const toggleDay = (day) => {
    setSelectedDays((previous) =>
      previous.includes(day)
        ? previous.filter((item) => item !== day)
        : [...previous, day],
    );
  };

  useEffect(() => {
    let isMounted = true;

    const fetchTasks = async () => {
      try {
        const response = await API.get("/tasks");
        const tasks = Array.isArray(response.data)
          ? response.data
          : response.data.tasks || [];
        if (isMounted) {
          setTasks(tasks);
          setTaskError("");
        }
      } catch (error) {
        if (isMounted) {
          setTaskError(
            error.response?.data?.message || "Could not load your tasks. Please try again.",
          );
        }
      } finally {
        if (isMounted) setIsLoadingTasks(false);
      }
    };

    fetchTasks();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    API.get("/profile")
      .then((response) => {
        if (isMounted) setProfile(response.data.user);
      })
      .catch((error) => {
        console.error("Could not load profile summary:", error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTaskError("");
    setTaskNotice("");
    setIsSavingTask(true);
    try {
      const taskData = {
        title: taskName.trim(),
        description: description.trim(),
        status: taskStatus,
        dueDate: selectedDate,
        color: selectedColor,
        category: taskCategory,
        repeat: repeatEnabled ? selectedRepeat : "None",
      };
      const response = editingTaskId
        ? await API.put(`/tasks/${editingTaskId}`, taskData)
        : await API.post("/tasks", taskData);
      const savedTask = response.data.task;

      if (editingTaskId) {
        setTasks((currentTasks) =>
          currentTasks.map((task) =>
            task._id === editingTaskId ? savedTask : task,
          ),
        );
        setTaskNotice("Task updated.");
      } else {
        setTasks((currentTasks) => [savedTask, ...currentTasks]);
        setTaskNotice("Task created.");
      }

      resetForm();
      setIsTaskFormOpen(false);
    } catch (error) {
      setTaskError(error.response?.data?.message || "Could not save this task.");
    } finally {
      setIsSavingTask(false);
    }
  };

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

  const startEditingTask = (task) => {
    setIsTaskFormOpen(true);
    setEditingTaskId(task._id);
    setTaskName(task.title || "");
    setDescription(task.description || "");
    setTaskStatus(task.status || "Pending");
    setTaskCategory(
      categories.find(
        (category) =>
          category.toLowerCase() === (task.category || "").trim().toLowerCase(),
      ) || task.category || "General",
    );
    setSelectedDate(task.dueDate ? new Date(task.dueDate) : new Date());
    setSelectedColor(colors.includes(task.color) ? task.color : "mint");
    setRepeatEnabled(Boolean(task.repeat && task.repeat !== "None"));
    setSelectedRepeat(task.repeat && task.repeat !== "None" ? task.repeat : "Daily");
    setTaskError("");
    setTaskNotice("");
    document.querySelector(".task-workspace")?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteTask = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    setTaskError("");
    setTaskNotice("");
    try {
      await API.delete(`/tasks/${task._id}`);
      setTasks((currentTasks) =>
        currentTasks.filter((currentTask) => currentTask._id !== task._id),
      );
      if (editingTaskId === task._id) resetForm();
      setTaskNotice("Task deleted.");
    } catch (error) {
      setTaskError(error.response?.data?.message || "Could not delete this task.");
    }
  };

  const changeTaskStatus = async (task, status) => {
    setTaskError("");
    setTaskNotice("");
    try {
      const response = await API.put(`/tasks/${task._id}`, {
        title: task.title,
        description: task.description,
        status,
        color: task.color,
        category: task.category,
        dueDate: task.dueDate,
        repeat: task.repeat || "None",
      });
      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask._id === task._id ? response.data.task : currentTask,
        ),
      );
      setTaskNotice("Task status updated.");
    } catch (error) {
      setTaskError(error.response?.data?.message || "Could not update task status.");
    }
  };

  const getLocalDateValue = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const normalizeCategory = (category) => (category || "").trim().toLowerCase();

  const visibleTasks = tasks.filter((task) => {
    const matchesSearch = `${task.title} ${task.description || ""}`
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    const matchesStatus = statusFilter === "All" || task.status === statusFilter;
    const matchesToday =
      selectedTaskView !== "Today" ||
      (task.dueDate && isSameDate(new Date(task.dueDate), new Date()));
    const matchesCategory =
      selectedTaskView !== "Daily Routine" ||
      normalizeCategory(task.category) === normalizeCategory(selectedTaskView);
    const matchesRepeat =
      !repeatViews.includes(selectedTaskView) ||
      normalizeCategory(task.repeat) === normalizeCategory(selectedTaskView);
    return matchesSearch && matchesStatus && matchesToday && matchesCategory && matchesRepeat;
  });

  const todayTaskCount = tasks.filter(
    (task) => task.dueDate && isSameDate(new Date(task.dueDate), new Date()),
  ).length;

  const categoryTaskCount = (category) =>
    tasks.filter(
      (task) => normalizeCategory(task.category) === normalizeCategory(category),
    ).length;

  const repeatTaskCount = (repeat) =>
    tasks.filter(
      (task) => normalizeCategory(task.repeat) === normalizeCategory(repeat),
    ).length;

  const openTaskView = (view) => {
    setSelectedTaskView(view);
    setIsTaskFormOpen(false);
    setTaskError("");
    setTaskNotice("");
  };

  const openNewTaskForm = () => {
    setSelectedTaskView("My Tasks");
    setIsTaskFormOpen(true);
    resetForm();
    document.querySelector(".task-workspace")?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = async () => {
    try {
      await API.post("/logout");
    } catch (error) {
      console.error("Logout API failed:", error);
    } finally {
      localStorage.removeItem("accessToken");
      navigate("/login", { replace: true });
    }
  };

  return (
    <main className={`task-page ${isDarkMode ? "dark-mode" : ""}`}>
      <section className="task-window">
        {/* Sidebar */}
        <aside className="task-sidebar">
          <div className="listify-brand">
            <span className="listify-mark">
              <svg viewBox="0 0 24 24" fill="white" aria-hidden="true">
                <path d="M5 5h5l2 2h7v12H5z" />
              </svg>
            </span>
            <strong>Listify</strong>
          </div>

          <button
            type="button"
            className="new-task-nav-button sidebar-new-task-button"
            onClick={openNewTaskForm}
          >
            + New Task
          </button>

          <button
            type="button"
            className={`sidebar-row sidebar-nav-item sidebar-my-tasks ${selectedTaskView === "My Tasks" ? "active" : ""}`}
            onClick={() => openTaskView("My Tasks")}
            aria-pressed={selectedTaskView === "My Tasks"}
          >
            <span>My Tasks</span>
            <b>{tasks.length}</b>
          </button>

          {/* Calendar */}
          <div className="mini-calendar">
            <div className="calendar-header">
              <button type="button" onClick={previousMonth}>
                ‹
              </button>

              <strong>
                {currentMonth.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </strong>

              <button type="button" onClick={nextMonth}>
                ›
              </button>
            </div>

            <div className="calendar-weekdays">
              {weekdays.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>

            <div className="calendar-grid">
              {calendarDays.map((date, index) => (
                <button
                  type="button"
                  key={index}
                  className={`
                    calendar-day
                    ${date.getMonth() !== month ? "outside-month" : ""}
                    ${isSameDate(date, selectedDate) ? "selected-day" : ""}
                    ${isSameDate(date, new Date()) ? "today-day" : ""}
                  `}
                  onClick={() => {
                    setSelectedDate(date);
                    setCurrentMonth(
                      new Date(date.getFullYear(), date.getMonth(), 1),
                    );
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
              type="button"
              className={`sidebar-row sidebar-nav-item ${selectedTaskView === "Today" ? "active" : ""}`}
              onClick={() => openTaskView("Today")}
              aria-pressed={selectedTaskView === "Today"}
            >
              <span>Today</span>
              <b>{todayTaskCount}</b>
            </button>
          </div>

          <div className="sidebar-section sidebar-lists">
            <h3>Lists</h3>
            <button
              type="button"
              className={`sidebar-row sidebar-nav-item ${selectedTaskView === "Daily Routine" ? "active" : ""}`}
              onClick={() => openTaskView("Daily Routine")}
              aria-pressed={selectedTaskView === "Daily Routine"}
            >
              <span>Daily Routine</span>
              <b>{categoryTaskCount("Daily Routine")}</b>
            </button>
            {repeatViews.map((repeat) => (
              <button
                type="button"
                className={`sidebar-row sidebar-nav-item ${selectedTaskView === repeat ? "active" : ""}`}
                key={repeat}
                onClick={() => openTaskView(repeat)}
                aria-pressed={selectedTaskView === repeat}
              >
                <span>{repeat}</span>
                <b>{repeatTaskCount(repeat)}</b>
              </button>
            ))}
          </div>
        </aside>

        {/* Workspace */}
        <div className="task-workspace">
          <header className="task-topbar">
            <h1>
              {selectedTaskView}
            </h1>

            <div className="topbar-actions">
              <ThemeToggle className="icon-button" />
              <button
                type="button"
                className="profile-avatar profile-avatar-button"
                onClick={() => navigate("/profile")}
                aria-label="Open profile settings"
              >
                {profileImageUrl ? (
                  <img src={profileImageUrl} alt="" />
                ) : (
                  profile?.name?.trim().charAt(0).toUpperCase() || "U"
                )}
              </button>

              <button
                type="button"
                className="logout-button"
                onClick={handleLogout}
              >
                <span aria-hidden="true">↪</span>
                Logout
              </button>
            </div>
          </header>

          {isTaskFormOpen && (
          <form className="new-task-form" onSubmit={handleSubmit}>
            {taskError && <p className="task-feedback task-feedback-error" role="alert">{taskError}</p>}
            {taskNotice && <p className="task-feedback task-feedback-success" role="status">{taskNotice}</p>}
            <input
              className="task-name-input"
              type="text"
              value={taskName}
              onChange={(event) => setTaskName(event.target.value)}
              placeholder="Name your new task"
              required
            />

            <textarea
              className="task-description-input"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe your new task"
              rows="2"
            />

            <div className="task-fields-row">
              <label className="task-field">
                <span>Due date</span>
                <input
                  type="date"
                  value={getLocalDateValue(selectedDate)}
                  onChange={(event) => {
                    if (event.target.value) {
                      const [dateYear, dateMonth, dateDay] = event.target.value.split("-").map(Number);
                      setSelectedDate(new Date(dateYear, dateMonth - 1, dateDay));
                    }
                  }}
                  required
                />
              </label>
              <label className="task-field">
                <span>Status</span>
                <select value={taskStatus} onChange={(event) => setTaskStatus(event.target.value)}>
                  {["Pending", "In Progress", "Completed"].map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </label>
            </div>

            {/* Card Color */}
            <section className="task-form-section color-section">
              <h2>Card Color</h2>

              <div className="color-picker">
                {colors.map((color) => (
                  <button
                    type="button"
                    key={color}
                    className={`color-dot ${color} ${
                      selectedColor === color ? "chosen" : ""
                    }`}
                    aria-label={`${color} card color`}
                    onClick={() => setSelectedColor(color)}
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
                    className={`toggle-switch ${
                      repeatEnabled ? "toggle-on" : ""
                    }`}
                    aria-pressed={repeatEnabled}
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
                    onChange={(event) => setTaskCategory(event.target.value)}
                  >
                    {[...new Set([...categories, taskCategory])].map((category) => (
                      <option key={category} value={category}>{category}</option>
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
                            className={
                              selectedRepeat === repeat ? "choice-active" : ""
                            }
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
                        className={
                          selectedDays.includes(day) ? "choice-active" : ""
                        }
                        onClick={() => toggleDay(day)}
                      >
                        {day}
                      </button>
                    ))}
                  </div>

                  <div className="repeat-footer">
                    <span>{selectedRepeat}</span>
                    <span>
                      {selectedDays.length
                        ? selectedDays.join(", ")
                        : "Select repeat days"}
                    </span>
                  </div>
                </>
              )}
            </section>

            <button type="submit" className="submit-task" disabled={isSavingTask}>
              {isSavingTask ? "Saving..." : editingTaskId ? "Save Changes" : "Create Task"}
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

          <section className="tasks-dashboard" aria-labelledby="tasks-heading">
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
                    onChange={(event) => setSearchQuery(event.target.value)}
                  />
                </label>
                <label className="task-status-filter">
                  <span className="visually-hidden">Filter by status</span>
                  <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                    {["All", "Pending", "In Progress", "Completed"].map((status) => (
                      <option key={status} value={status}>{status === "All" ? "All statuses" : status}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {isLoadingTasks ? (
              <p className="tasks-empty-state">Loading your tasks...</p>
            ) : visibleTasks.length ? (
              <div className="task-list">
                {visibleTasks.map((task) => (
                  <article
                    className="task-card"
                    key={task._id}
                    style={{ "--task-accent": colors.includes(task.color) ? `var(--task-${task.color})` : "#8fe3c6" }}
                  >
                    <div className="task-card-main">
                      <div className="task-card-title-row">
                        <span className="task-card-color" aria-hidden="true" />
                        <h3>{task.title}</h3>
                      </div>
                      {task.description && <p className="task-card-description">{task.description}</p>}
                      <div className="task-card-meta">
                        <span>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}</span>
                        {task.repeat && task.repeat !== "None" && <span>Repeats {task.repeat.toLowerCase()}</span>}
                      </div>
                    </div>
                    <div className="task-card-actions">
                      <label className={`task-status-pill ${task.status?.toLowerCase().replace(" ", "-") || "pending"}`}>
                        <span className="visually-hidden">Task status</span>
                        <select value={task.status || "Pending"} onChange={(event) => changeTaskStatus(task, event.target.value)}>
                          {["Pending", "In Progress", "Completed"].map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </label>
                      <button type="button" className="task-action-button" onClick={() => startEditingTask(task)}>Edit</button>
                      <button type="button" className="task-action-button task-delete-button" onClick={() => deleteTask(task)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="tasks-empty-state">
                {tasks.length ? "No tasks match your search or status filter." : "No tasks yet. Create your first task above."}
              </p>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}

export default Home;
