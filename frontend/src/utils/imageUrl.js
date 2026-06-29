const API_URL = "http://localhost:5000";

export const getImageUrl = (path) => {
  if (!path) return `${API_URL}/uploads/alchemist.png`;
  if (path.startsWith("http")) return path;
  return `${API_URL}${path}`;
};

export const FALLBACK_IMAGE = `${API_URL}/uploads/alchemist.png`;