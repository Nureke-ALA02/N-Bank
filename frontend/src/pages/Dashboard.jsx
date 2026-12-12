
import { useNavigate } from "react-router-dom";

const shortcuts = [
  { icon: "↗", title: "Перевод", detail: "Отправить деньги" },
  { icon: "＋", title: "Пополнение", detail: "Пополнить счёт" },
  { icon: "▤", title: "Платежи", detail: "Оплата услуг" },
];

function getStoredUser() {
  try {
    return JSON.parse(sessionStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const firstName = user.firstName || user.name || "Клиент";
  const email = user.email || "Email не указан";

  function logout() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  function showComingSoon(feature) {
    window.alert(`${feature}: подключение к банковскому API ещё не выполнено.`);
  }

  return (
    <main className="bank-app">
      <aside className="sidebar">
        <a className="bank-logo" href="/dashboard" aria-label="N-Bank">
          <span className="logo-mark">N</span>
          <span>N-Bank</span>
        </a>

        <p className="side-label">WORKSPACE</p>

        <nav className="side-nav" aria-label="Основная навигация">
          <a href="/dashboard" className="nav-item active" aria-current="page">
            <span>▦</span>
            Обзор
          </a>
          <button
            className="nav-item"
            onClick={() => showComingSoon("Мои счета")}
          >
            <span>▣</span>
            Мои счета
          </button>
          <button
            className="nav-item"
            onClick={() => showComingSoon("История операций")}
          >
            <span>↕</span>
            Операции
          </button>
          <button
            className="nav-item"
            onClick={() => showComingSoon("Платежи")}
          >
            <span>⌁</span>
            Платежи
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="security-note">
            <span className="security-icon">✓</span>
            <div>
              <strong>Ваш банк рядом</strong>
              <p>Защищённый доступ к аккаунту</p>
            </div>
          </div>

          <button className="profile-mini" onClick={logout}>
            <span className="avatar">
              {firstName.charAt(0).toUpperCase()}
            </span>
            <span className="profile-info">
              <strong>{firstName}</strong>
              <small>Выйти из аккаунта</small>
            </span>
            <span className="profile-arrow">↗</span>
          </button>
        </div>
      </aside>

      <section className="main-panel">
        <header className="dashboard-header">
          <div>
            <p className="breadcrumb">ЛИЧНЫЙ КАБИНЕТ / ОБЗОР</p>
            <h1>Добро пожаловать, {firstName}!</h1>
            <p className="header-description">
              Всё самое важное о ваших финансах — в одном месте.
            </p>
          </div>

          <button className="header-avatar" onClick={logout} title="Выйти">
            {firstName.charAt(0).toUpperCase()}
          </button>
        </header>

        <section className="overview-grid">
          <article className="balance-panel">
            <div className="balance-top">
              <div>
                <p className="balance-label">ОБЩИЙ БАЛАНС</p>
                <span className="balance-subtitle">Ваши средства</span>
              </div>
              <span className="balance-chip">
                <span className="status-dot" />
                N-BANK ACCOUNT
              </span>
            </div>

            <h2 className="balance-amount">— — — —</h2>
            <p className="balance-unavailable">
              Подключите данные счёта, чтобы увидеть текущий баланс.
            </p>

            <div className="balance-divider" />

            <div className="balance-footer">
              <div>
                <span className="balance-footer-label">Владелец счёта</span>
                <strong>{firstName}</strong>
              </div>
              <div className="card-decoration" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            </div>
          </article>

          <article className="account-panel">
            <div className="section-heading">
              <div>
                <p className="panel-kicker">ВАШ ПРОФИЛЬ</p>
                <h2>Аккаунт</h2>
              </div>
              <span className="account-icon">◎</span>
            </div>

            <div className="profile-avatar-large">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <h3 className="account-name">{firstName}</h3>
            <p className="account-email">{email}</p>

            <div className="account-status">
              <span className="status-dot green-dot" />
              Вы вошли в систему
            </div>

            <button
              className="account-action"
              onClick={() => showComingSoon("Настройки профиля")}
            >
              Настройки профиля <span>↗</span>
            </button>
          </article>
        </section>

        <section className="shortcuts-section">
          <div className="section-title-row">
            <div>
              <p className="panel-kicker">БАНКОВСКИЕ СЕРВИСЫ</p>
              <h2>Быстрые действия</h2>
            </div>
            <span className="subtle-caption">Просто. Быстро. Удобно.</span>
          </div>

          <div className="shortcut-grid">
            {shortcuts.map((item) => (
              <button
                className="shortcut-card"
                key={item.title}
                onClick={() => showComingSoon(item.title)}
              >
                <span className="shortcut-icon">{item.icon}</span>
                <span className="shortcut-copy">
                  <strong>{item.title}</strong>
                  <small>{item.detail}</small>
                </span>
                <span className="shortcut-arrow">↗</span>
              </button>
            ))}
          </div>
        </section>

        <section className="transactions-panel">
          <div className="section-title-row">
            <div>
              <p className="panel-kicker">ВАША АКТИВНОСТЬ</p>
              <h2>Последние операции</h2>
            </div>
            <button
              className="text-action"
              onClick={() => showComingSoon("История операций")}
            >
              Все операции <span>→</span>
            </button>
          </div>

          <div className="empty-transactions">
            <span className="empty-icon">↕</span>
            <strong>Здесь появятся ваши операции</strong>
            <p>
              Когда подключим историю транзакций из банковского API,
              вы сможете видеть свои поступления и расходы.
            </p>
          </div>
        </section>

        <footer className="dashboard-footer">
          <span>© 2026 N-Bank</span>
          <span><span className="status-dot green-dot" /> Ваш личный кабинет</span>
        </footer>
      </section>
    </main>
  );
}
