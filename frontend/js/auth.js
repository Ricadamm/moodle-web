function requireAuth() {
  const token = localStorage.getItem("token");
  if (!token) { location.href = "/index.html"; return null; }
  return JSON.parse(atob(token.split(".")[1]));
}

function logout() {
  localStorage.clear();
  location.href = "/index.html";
}

async function initShell() {
  const user = requireAuth();
  if (!user) return;

  document.getElementById("user-name").textContent = user.name;
  document.getElementById("user-role").textContent = user.role;

  // Bell badge
  if (user.role === "student") {
    try {
      const { count } = await api.notifications.unreadCount();
      const badge = document.getElementById("bell-badge");
      if (count > 0) { badge.textContent = count; badge.classList.add("show"); }
    } catch {}
  }

  // Mark active nav link
  const links = document.querySelectorAll(".sidebar nav a");
  links.forEach(a => { if (a.href === location.href) a.classList.add("active"); });

  return user;
}

window.requireAuth = requireAuth;
window.logout = logout;
window.initShell = initShell;
