import { useEffect, useState } from "react";
import { adminAPI, notificationAPI } from "../api/api";

const AdminNotifications = () => {
  const [students, setStudents] = useState([]);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    message: "",
    type: "general",
    user_id: "",
  });

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const res = await adminAPI.getUsers();
      setStudents(res.data.users || res.data || []);
    } catch (err) {
      console.error("Load students error:", err);
      setError("Unable to load students.");
    }
  };

  const sendNotification = async (e) => {
    e.preventDefault();

    setSuccess("");
    setError("");

    if (!form.title.trim() || !form.message.trim()) {
      setError("Please enter title and message.");
      return;
    }

    try {
      await notificationAPI.send({
        title: form.title,
        message: form.message,
        type: form.type,
        user_id: form.user_id || null,
      });

      setSuccess("✅ Notification sent successfully.");

      setForm({
        title: "",
        message: "",
        type: "general",
        user_id: "",
      });
    } catch (err) {
      console.error("Notification error:", err);

      setError(
        err.response?.data?.error ||
          "Failed to send notification."
      );
    }
  };

  return (
    <div className="admin-page">
      <h1>Send Notification</h1>
      <p>Send notices and reminders to students.</p>

      <section className="admin-card">

        {success && (
          <div className="feedback-message success">
            {success}
          </div>
        )}

        {error && (
          <div className="feedback-message error">
            {error}
          </div>
        )}

        <form
          className="notification-form"
          onSubmit={sendNotification}
        >
          <label>
            Notification Title

            <input
              type="text"
              placeholder="Book Return Reminder"
              value={form.title}
              onChange={(e) =>
                setForm({
                  ...form,
                  title: e.target.value,
                })
              }
            />
          </label>

          <label>
            Message

            <textarea
              placeholder="Please return your borrowed book before the due date."
              value={form.message}
              onChange={(e) =>
                setForm({
                  ...form,
                  message: e.target.value,
                })
              }
            />
          </label>

          <label>
            Type

            <select
              value={form.type}
              onChange={(e) =>
                setForm({
                  ...form,
                  type: e.target.value,
                })
              }
            >
              <option value="general">
                General
              </option>

              <option value="due_reminder">
                Due Reminder
              </option>

              <option value="fine">
                Fine Notice
              </option>

              <option value="book_update">
                Book Update
              </option>
            </select>
          </label>

          <label>
            Send To

            <select
              value={form.user_id}
              onChange={(e) =>
                setForm({
                  ...form,
                  user_id: e.target.value,
                })
              }
            >
              <option value="">
                All Students
              </option>

              {students.map((student) => (
                <option
                  key={student.user_id}
                  value={student.user_id}
                >
                  {student.full_name} - {student.email}
                </option>
              ))}
            </select>
          </label>

          <button type="submit">
            Send Notification
          </button>
        </form>
      </section>
    </div>
  );
};

export default AdminNotifications;