import { getSavedUser } from "../api.js";

export default function Profile() {
  const user = getSavedUser();
  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.name ||
    "Клиент N-Bank";

  return (
    <div className="page-stack">
      <section className="page-title">
        <div className="eyebrow">ЛИЧНЫЕ ДАННЫЕ</div>
        <h1>Мой профиль</h1>
        <p className="muted">Информация о вашем аккаунте.</p>
      </section>

      <section className="profile-hero">
        <div className="profile-avatar">{fullName.charAt(0).toUpperCase()}</div>
        <div>
          <h2>{fullName}</h2>
          <p>{user.email || "Электронная почта не указана"}</p>
          <span className="status-pill">● Авторизованный пользователь</span>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Основная информация</h2>
            <p className="muted">Данные из текущей сессии входа.</p>
          </div>
        </div>

        <div className="profile-fields">
          <div className="profile-field">
            <span>Имя</span>
            <strong>{user.firstName || "Не указано"}</strong>
          </div>
          <div className="profile-field">
            <span>Фамилия</span>
            <strong>{user.lastName || "Не указана"}</strong>
          </div>
          <div className="profile-field">
            <span>Электронная почта</span>
            <strong>{user.email || "Не указана"}</strong>
          </div>
          <div className="profile-field">
            <span>Статус аккаунта</span>
            <strong className="amount-positive">Авторизован</strong>
          </div>
        </div>
      </section>

      <div className="alert">
        Редактирование персональных данных можно подключить после добавления соответствующего API в backend.
      </div>
    </div>
  );
}