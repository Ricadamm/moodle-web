// ── API base URL ──────────────────────────────────────────────
// In production the frontend (Azure Static Web Apps) talks directly
// to the backend Container App URL stored in a window global.
// Locally the nginx proxy forwards /api/* to localhost:3000,
// so we keep BASE as "/api/v1" and it works in both cases.
//
// To set the production URL, add this to your index.html <head>:
//   <script>window.BACKEND_URL = "https://your-container-app.azurecontainerapps.io";</script>
// Or set it via Azure Static Web Apps environment variables.

const BASE = (window.BACKEND_URL ? window.BACKEND_URL : "") + "/api/v1";

function getToken() { return localStorage.getItem("token"); }

async function request(method, path, body, isForm = false) {
  const headers = {};
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;
  if (!isForm) headers["Content-Type"] = "application/json";

  const opts = { method, headers };
  if (body) opts.body = isForm ? body : JSON.stringify(body);

  const res = await fetch(BASE + path, opts);
  if (res.status === 401) { localStorage.clear(); location.href = "/index.html"; }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

const api = {
  auth: {
    login: (email, password) => request("POST", "/auth/login", { email, password }),
    me: () => request("GET", "/auth/me"),
  },
  courses: {
    list: () => request("GET", "/courses"),
    get: (id) => request("GET", "/courses/" + id),
  },
  assignments: {
    list: () => request("GET", "/assignments"),
    get: (id) => request("GET", "/assignments/" + id),
    submit: (id, formData) => request("POST", "/assignments/" + id + "/submit", formData, true),
    grade: (assignmentId, studentId, grade, feedback) =>
      request("PATCH", `/assignments/${assignmentId}/submissions/${studentId}/grade`, { grade, feedback }),
  },
  notifications: {
    list: () => request("GET", "/notifications"),
    unreadCount: () => request("GET", "/notifications/unread-count"),
    create: (course_id, title, body) => request("POST", "/notifications", { course_id, title, body }),
    markRead: (id) => request("PATCH", "/notifications/" + id + "/read"),
  },
};

window.api = api;
