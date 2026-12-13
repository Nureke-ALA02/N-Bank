import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { getSavedUser, logout } from "../api.js";

const navigation = [
  { to: "/dashboard", icon: "⌂", label: "Главная" },
  { to: "/accounts", icon: "▤", label: "Мои счета" },
  { to: "/cards", icon: "▣", label: "Мои карты" },
  { to: "/transactions", icon: "↕", label: "История операций" },
];

export default function Layout() {
  const navigate = useNavigate();
  const user = getSavedUser();
  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.name ||
    "Клиент N-Bank";

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="bank-app">
      <aside className="sidebar">
        <NavLink to="/dashboard" className="brand">
          <span className="brand-mark">N</span>
          <span>N-Bank<span className="brand-dot">.</span></span>
        </NavLink>

        <div className="sidebar-caption">МЕНЮ</div>

        <nav className="side-nav">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `nav-item${isActive ? " active" : ""}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-caption secondary-caption">АККАУНТ</div>

        <nav className="side-nav">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `nav-item${isActive ? " active" : ""}`
            }
          >
            <span className="nav-icon">♙</span>
            Профиль
          </NavLink>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `nav-item${isActive ? " active" : ""}`
            }
          >
            <span className="nav-icon">⚙</span>
            Настройки
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <div className="support-card">
            <div className="support-icon">✦</div>
            <strong>Мы рядом</strong>
            <p>Нужна помощь? Свяжитесь с нашей поддержкой.</p>
            <a href="mailto:support@n-bank.local">Написать нам ↗</a>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            <span>↪</span> Выйти из аккаунта
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <span className="topbar-label">ЛИЧНЫЙ КАБИНЕТ</span>
            <div className="topbar-title">Добро пожаловать!</div>
          </div>

          <div className="topbar-user">
            <div className="avatar">
              {fullName.charAt(0).toUpperCase()}
            </div>
            <div className="topbar-user-info">
              <strong>{fullName}</strong>
              <span>{user.email || "Ваш профиль"}</span>
            </div>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>

        <footer className="page-footer">
          <span>© 2026 N-Bank</span>
          <span>Ваши финансы — под контролем</span>
        </footer>
      </main>
    </div>
  );
}