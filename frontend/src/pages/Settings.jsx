import { useState } from "react";

export default function Settings() {
  const [notifications, setNotifications] = useState(true);
  const [compact, setCompact] = useState(false);
  const [message, setMessage] = useState("");

  function saveSettings() {
    localStorage.setItem(
      "nbank-settings",
      JSON.stringify({ notifications, compact }),
    );
    document.documentElement.classList.toggle("compact-mode", compact);
    setMessage("Настройки интерфейса сохранены на этом устройстве.");
  }

  return (
    <div className="page-stack">
      <section className="page-title">
        <div className="eyebrow">ПЕРСОНАЛИЗАЦИЯ</div>
        <h1>Настройки</h1>
        <p className="muted">Настройте интерфейс под себя.</p>
      </section>

      {message && <div className="alert alert-success">{message}</div>}

      <section className="panel settings-list">
        <div className="setting-row">
          <div className="setting-icon">♧</div>
          <div className="setting-copy">
            <strong>Уведомления в интерфейсе</strong>
            <p>Включить отображение информационных сообщений.</p>
          </div>
          <input
            aria-label="Уведомления"
            type="checkbox"
            checked={notifications}
            onChange={(event) => setNotifications(event.target.checked)}
          />
        </div>

        <div className="setting-row">
          <div className="setting-icon">▤</div>
          <div className="setting-copy">
            <strong>Компактный интерфейс</strong>
            <p>Уменьшить расстояния между элементами страницы.</p>
          </div>
          <input
            aria-label="Компактный интерфейс"
            type="checkbox"
            checked={compact}
            onChange={(event) => setCompact(event.target.checked)}
          />
        </div>

        <button className="primary-button settings-save" onClick={saveSettings}>
          Сохранить настройки
        </button>
      </section>

      <section className="panel">
        <h2>Безопасность</h2>
        <p className="muted">
          Доступ к защищённым страницам осуществляется с использованием JWT-токена.
          Не передавайте свой токен другим людям.
        </p>
      </section>
    </div>
  );
}