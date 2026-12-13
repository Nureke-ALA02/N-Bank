import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, saveSession } from "../api.js";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      saveSession(data, email.trim());
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Не удалось войти. Проверьте данные.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-promo">
        <Link to="/login" className="brand auth-brand">
          <span className="brand-mark">N</span>
          <span>N-Bank<span className="brand-dot">.</span></span>
        </Link>

        <div className="promo-content">
          <span className="promo-tag">БАНКИНГ НОВОГО ПОКОЛЕНИЯ</span>
          <h1>Ваши деньги.<br />Ваши правила.</h1>
          <p>Управляйте своими финансами просто, удобно и безопасно.</p>
          <div className="promo-stats">
            <div><strong>24/7</strong><span>Доступ к счёту</span></div>
            <div><strong>100%</strong><span>Контроль финансов</span></div>
          </div>
        </div>

        <div className="promo-footer">© 2026 N-Bank. Ваш финансовый мир.</div>
        <div className="promo-circle circle-one" />
        <div className="promo-circle circle-two" />
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand brand">
            <span className="brand-mark">N</span>
            <span>N-Bank<span className="brand-dot">.</span></span>
          </div>

          <span className="eyebrow">С ВОЗВРАЩЕНИЕМ</span>
          <h2>Войти в аккаунт</h2>
          <p className="muted auth-subtitle">Введите данные для доступа к личному кабинету.</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form className="form-stack" onSubmit={handleSubmit}>
            <label htmlFor="login-email">Электронная почта</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <div className="label-row">
              <label htmlFor="login-password">Пароль</label>
            </div>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Введите пароль"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <button className="primary-button auth-submit" disabled={loading}>
              {loading ? "Входим…" : "Войти в аккаунт"} <span>→</span>
            </button>
          </form>

          <p className="auth-switch">
            Ещё нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
          </p>

          <p className="auth-security">⌑ Ваши данные защищены авторизацией.</p>
        </div>
      </section>
    </main>
  );
}