import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api.js";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    iin: "",
    firstName: "",
    lastName: "",
    birthDate: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{12}$/.test(form.iin)) {
      setError("ИИН должен состоять из 12 цифр.");
      return;
    }

    if (form.password.length < 8) {
      setError("Пароль должен содержать не менее 8 символов.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Пароли не совпадают.");
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...payload } = form;
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSuccess("Регистрация прошла успешно. Переходим ко входу…");
      setTimeout(() => navigate("/login", { replace: true }), 1200);
    } catch (err) {
      setError(err.message || "Не удалось зарегистрироваться.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page register-page">
      <section className="auth-promo">
        <Link to="/login" className="brand auth-brand">
          <span className="brand-mark">N</span>
          <span>N-Bank<span className="brand-dot">.</span></span>
        </Link>

        <div className="promo-content">
          <span className="promo-tag">НАЧНИТЕ СЕГОДНЯ</span>
          <h1>Финансы,<br />которые работают<br />на вас.</h1>
          <p>Создайте аккаунт N-Bank и получите удобный инструмент управления своими деньгами.</p>
        </div>

        <div className="promo-footer">© 2026 N-Bank</div>
        <div className="promo-circle circle-one" />
        <div className="promo-circle circle-two" />
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap register-form-wrap">
          <div className="auth-mobile-brand brand">
            <span className="brand-mark">N</span>
            <span>N-Bank<span className="brand-dot">.</span></span>
          </div>

          <span className="eyebrow">НОВЫЙ АККАУНТ</span>
          <h2>Регистрация</h2>
          <p className="muted auth-subtitle">Заполните данные для создания аккаунта.</p>

          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form className="form-stack" onSubmit={handleSubmit}>
            <label htmlFor="reg-iin">ИИН</label>
            <input
              id="reg-iin"
              name="iin"
              inputMode="numeric"
              maxLength={12}
              placeholder="12 цифр"
              value={form.iin}
              onChange={updateField}
              required
            />

            <div className="form-two-columns">
              <div className="form-stack">
                <label htmlFor="reg-first-name">Имя</label>
                <input
                  id="reg-first-name"
                  name="firstName"
                  autoComplete="given-name"
                  placeholder="Ваше имя"
                  value={form.firstName}
                  onChange={updateField}
                  required
                />
              </div>
              <div className="form-stack">
                <label htmlFor="reg-last-name">Фамилия</label>
                <input
                  id="reg-last-name"
                  name="lastName"
                  autoComplete="family-name"
                  placeholder="Ваша фамилия"
                  value={form.lastName}
                  onChange={updateField}
                  required
                />
              </div>
            </div>

            <label htmlFor="reg-birth-date">Дата рождения</label>
            <input
              id="reg-birth-date"
              type="date"
              name="birthDate"
              value={form.birthDate}
              onChange={updateField}
              required
            />

            <label htmlFor="reg-email">Электронная почта</label>
            <input
              id="reg-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={updateField}
              required
            />

            <label htmlFor="reg-password">Пароль</label>
            <input
              id="reg-password"
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="Минимум 8 символов"
              value={form.password}
              onChange={updateField}
              minLength={8}
              required
            />

            <label htmlFor="reg-confirm-password">Повторите пароль</label>
            <input
              id="reg-confirm-password"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Введите пароль ещё раз"
              value={form.confirmPassword}
              onChange={updateField}
              minLength={8}
              required
            />

            <button className="primary-button auth-submit" disabled={loading}>
              {loading ? "Создаём аккаунт…" : "Создать аккаунт"} <span>→</span>
            </button>
          </form>

          <p className="auth-switch">
            Уже есть аккаунт? <Link to="/login">Войти</Link>
          </p>
        </div>
      </section>
    </main>
  );
}