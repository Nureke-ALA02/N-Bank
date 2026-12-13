import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api.js";

const money = (value) =>
  new Intl.NumberFormat("ru-KZ", {
    style: "currency",
    currency: "KZT",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export default function Accounts() {
  const [account, setAccount] = useState(null);
  const [amount, setAmount] = useState("");
  const [operation, setOperation] = useState("deposit");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAccount = useCallback(async () => {
    try {
      setError("");
      setAccount(await apiRequest("/accounts/my"));
    } catch (err) {
      setError(err.message || "Не удалось загрузить счёт.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccount();
  }, [loadAccount]);

  async function submitOperation(event) {
    event.preventDefault();
    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      setError("Введите сумму больше нуля.");
      return;
    }

    if (!account?.id) {
      setError("Счёт ещё не загружен.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const result = await apiRequest(
        `/accounts/${account.id}/${operation}?amount=${encodeURIComponent(value)}`,
        { method: "POST" },
      );

      setMessage(typeof result === "string" ? result : "Операция выполнена.");
      setAmount("");
      await loadAccount();
    } catch (err) {
      setError(err.message || "Операция не выполнена.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-stack">
      <section className="page-title">
        <div className="eyebrow">ФИНАНСОВЫЕ ПРОДУКТЫ</div>
        <h1>Мои счета</h1>
        <p className="muted">Проверяйте баланс и управляйте средствами.</p>
      </section>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <section className="account-feature">
        <div className="account-feature-top">
          <div className="account-feature-logo">N</div>
          <span className="status-pill">● Активный счёт</span>
        </div>
        <span className="balance-label">ДОСТУПНЫЙ БАЛАНС</span>
        <h2>{loading ? "Загрузка…" : money(account?.balance)}</h2>
        <div className="account-number">
          <span>Номер счёта</span>
          <strong>{account?.id ? `NB-${String(account.id).padStart(8, "0")}` : "—"}</strong>
        </div>
      </section>

      <div className="two-column-grid">
        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Операция со счётом</h2>
              <p className="muted">Выберите действие и укажите сумму.</p>
            </div>
          </div>

          <div className="segmented">
            <button
              type="button"
              className={operation === "deposit" ? "selected" : ""}
              onClick={() => setOperation("deposit")}
            >
              ＋ Пополнить
            </button>
            <button
              type="button"
              className={operation === "withdraw" ? "selected" : ""}
              onClick={() => setOperation("withdraw")}
            >
              ↗ Снять
            </button>
          </div>

          <form className="form-stack" onSubmit={submitOperation}>
            <label htmlFor="amount">Сумма, ₸</label>
            <input
              id="amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Например, 10000"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
            <button className="primary-button" disabled={busy || loading}>
              {busy ? "Обработка…" : operation === "deposit" ? "Пополнить счёт" : "Снять средства"}
            </button>
          </form>

          <p className="small-note">
            Запрос будет отправлен на ваш авторизованный банковский счёт.
          </p>
        </section>

        <section className="panel benefits-panel">
          <div className="benefit-mark">✦</div>
          <h2>Банкинг без лишнего</h2>
          <p className="muted">
            Баланс и операции доступны в личном кабинете. Все запросы выполняются через ваш backend.
          </p>
          <div className="benefit-line"><span>✓</span> Персональный счёт</div>
          <div className="benefit-line"><span>✓</span> История операций</div>
          <div className="benefit-line"><span>✓</span> Защита с помощью авторизации</div>
        </section>
      </div>
    </div>
  );
}