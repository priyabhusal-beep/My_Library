import { useEffect, useState } from "react";
import { feedbackAPI } from "../api/api";
import "../styles/feedback.css";

const initialForm = {
  category: "complaint",
  subject: "",
  message: "",
};

const Feedback = () => {
  const [form, setForm] = useState(initialForm);
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchMyFeedback = async () => {
    try {
      setHistoryLoading(true);
      setError("");

      const response = await feedbackAPI.getMy();

      setFeedbackList(response.data?.feedback || []);
    } catch (requestError) {
      console.error("Feedback history error:", requestError);

      setError(
        requestError.response?.data?.error ||
          requestError.response?.data?.message ||
          "Could not load your feedback history."
      );

      setFeedbackList([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchMyFeedback();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.subject.trim() || !form.message.trim()) {
      setError("Please enter a subject and message.");
      return;
    }

    try {
      setLoading(true);

      await feedbackAPI.submit({
        category: form.category,
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      setSuccess("Your feedback was submitted successfully.");

      setForm(initialForm);

      await fetchMyFeedback();
    } catch (requestError) {
      console.error("Feedback submission error:", requestError);

      setError(
        requestError.response?.data?.error ||
          requestError.response?.data?.message ||
          "Could not submit feedback."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatCategory = (category) => {
    if (!category) {
      return "Other";
    }

    return category
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Unknown date";
    }

    return new Date(dateValue).toLocaleString();
  };

  return (
    <div className="feedback-page">
      <div className="feedback-header">
        <h1>Feedback &amp; Support</h1>

        <p>
          Report a problem or suggest an improvement for MyLibrary.
        </p>
      </div>

      <div className="feedback-layout">
        <section className="feedback-form-card">
          <h2>Submit Feedback</h2>

          {error && (
            <div className="feedback-message error">
              {error}
            </div>
          )}

          {success && (
            <div className="feedback-message success">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label htmlFor="feedback-category">
              Category
            </label>

            <select
              id="feedback-category"
              name="category"
              value={form.category}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="complaint">Complaint</option>
              <option value="suggestion">Suggestion</option>
              <option value="feature_request">
                Feature Request
              </option>
              <option value="book_request">Book Request</option>
              <option value="payment_issue">Payment Issue</option>
              <option value="account_issue">Account Issue</option>
              <option value="technical_issue">
                Technical Issue
              </option>
              <option value="other">Other</option>
            </select>

            <label htmlFor="feedback-subject">
              Subject
            </label>

            <input
              id="feedback-subject"
              name="subject"
              type="text"
              placeholder="Briefly describe your issue"
              value={form.subject}
              onChange={handleChange}
              maxLength={255}
              disabled={loading}
              required
            />

            <label htmlFor="feedback-message">
              Message
            </label>

            <textarea
              id="feedback-message"
              name="message"
              placeholder="Explain the problem or improvement you would like..."
              value={form.message}
              onChange={handleChange}
              maxLength={1500}
              disabled={loading}
              required
            />

            <div className="feedback-form-footer">
              <small>
                {form.message.length}/1500
              </small>

              <button
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Submitting..."
                  : "Submit Feedback"}
              </button>
            </div>
          </form>
        </section>

        <section className="feedback-history-card">
          <div className="feedback-history-heading">
            <div>
              <h2>My Feedback History</h2>
              <p>
                View the feedback you previously submitted.
              </p>
            </div>

            <span className="feedback-count">
              {feedbackList.length}
            </span>
          </div>

          {historyLoading ? (
            <div className="feedback-history-loading">
              Loading feedback...
            </div>
          ) : feedbackList.length === 0 ? (
            <div className="feedback-empty">
              <span>💬</span>
              <h3>No feedback submitted</h3>
              <p>
                Your submitted complaints and suggestions will
                appear here.
              </p>
            </div>
          ) : (
            <div className="feedback-history-list">
              {feedbackList.map((item) => (
                <article
                  className="feedback-history-item"
                  key={item.feedback_id}
                >
                  <div className="feedback-history-top">
                    <span className="feedback-category">
                      {formatCategory(item.category)}
                    </span>

                    <small>
                      {formatDate(item.created_at)}
                    </small>
                  </div>

                  <h3>{item.subject}</h3>

                  <div className="feedback-history-message">
                    {item.message}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Feedback;