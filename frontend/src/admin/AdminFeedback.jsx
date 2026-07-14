import { useEffect, useState } from "react";
import { feedbackAPI } from "../api/api";
import "../styles/feedback.css";

const AdminFeedback = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (categoryFilter) {
        params.category = categoryFilter;
      }

      const response = await feedbackAPI.getAllAdmin(params);

      setFeedbackList(response.data?.feedback || []);
    } catch (requestError) {
      console.error("Admin feedback error:", requestError);

      setError(
        requestError.response?.data?.error ||
          requestError.response?.data?.message ||
          "Could not load feedback."
      );

      setFeedbackList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, [categoryFilter]);

  const formatText = (value) => {
    if (!value) return "Other";

    return value
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  return (
    <div className="admin-page admin-feedback-page">
      <div className="admin-feedback-header">
        <div>
          <h1>User Feedback</h1>
          <p>
            View complaints, suggestions, and improvement requests submitted by
            users.
          </p>
        </div>

        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
        >
          <option value="">All categories</option>
          <option value="complaint">Complaints</option>
          <option value="suggestion">Suggestions</option>
          <option value="feature_request">Feature Requests</option>
          <option value="book_request">Book Requests</option>
          <option value="payment_issue">Payment Issues</option>
          <option value="account_issue">Account Issues</option>
          <option value="technical_issue">Technical Issues</option>
          <option value="other">Other</option>
        </select>
      </div>

      {error && <div className="feedback-message error">{error}</div>}

      {loading ? (
        <div className="feedback-admin-empty">Loading feedback...</div>
      ) : feedbackList.length === 0 ? (
        <div className="feedback-admin-empty">
          <div className="empty-icon">💬</div>
          <h3>No feedback found</h3>
          <p>User feedback will appear here after submission.</p>
        </div>
      ) : (
        <div className="admin-feedback-list">
          {feedbackList.map((item) => (
            <article
              className="admin-feedback-card admin-feedback-view-card"
              key={item.feedback_id}
            >
              <div className="admin-feedback-card-header">
                <span className="feedback-category">
                  {formatText(item.category)}
                </span>

                <small>
                  {item.created_at
                    ? new Date(item.created_at).toLocaleString()
                    : "Unknown date"}
                </small>
              </div>

              <h3>{item.subject}</h3>

              <div className="admin-feedback-author">
                <div className="feedback-user-avatar">
                  {(item.full_name || "U").charAt(0).toUpperCase()}
                </div>

                <div>
                  <strong>{item.full_name || "Library User"}</strong>
                  <span>{item.email || "No email available"}</span>
                </div>
              </div>

              <div className="admin-feedback-message">
                {item.message}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminFeedback;