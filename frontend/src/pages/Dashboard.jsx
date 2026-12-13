import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api.js";

const money = (value) =>
  new Intl.NumberFormat("ru-KZ", {
    style: "currency",
    currency: "KZT",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const date = (value) =>
  value
    ? new Date(value).toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

export default function Dashboard() {
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setError("");
        const result = await apiRequest("/accounts/my");
        setAccount(result);

        const history = await apiRequest(
          `/accounts/${result.id}/transactions`,
        );
        setTransactions(Array.isArray(history) ? history.slice(0, 5) : []);
      } catch (err) {
        setError(err.message || "Не удалось загрузить данные.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  return (
    <div className="page-stack">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">ВАШИ ФИНАНСЫ</div>
          <h1>Всё под контролем.</h1>
          <p className="muted">Управляйте деньгами легко и удобно.</p>
        </div>
        <span className="secure-pill"><span /> Защищённое соединение</span>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      <section className="balance-card">
        <div className="balance-card-top">
          <div>
            <span className="balance-label">ОБЩИЙ БАЛАНС</span>
            <h2>{loading ? "Загрузка…" : money(account?.balance)}</h2>
          </div>
          <div className="balance-symbol">₸</div>
        </div>

        <div className="balance-card-bottom">
          <div>
            <span className="balance-label">МОЙ СЧЁТ</span>
            <strong>{account?.id ? `NB •••• ${String(account.id).padStart(4, "0")}` : "Загрузка счёта"}</strong>
          </div>
          <Link to="/accounts" className="light-link">Детали счёта ↗</Link>
        </div>
        <div className="balance-decoration decoration-one" />
        <div className="balance-decoration decoration-two" />
      </section>

      <section>
        <div className="section-heading">
          <div>
            <h2>Быстрые действия</h2>
            <p className="muted">Самое нужное — в одном месте</p>
          </div>
        </div>

        <div className="quick-grid">
          <Link to="/accounts" className="quick-card">
            <span className="quick-icon green-icon">＋</span>
            <strong>Пополнить счёт</strong>
            <span>Добавить средства ↗</span>
          </Link>
          <Link to="/accounts" className="quick-card">
            <span className="quick-icon purple-icon">↗</span>
            <strong>Снять деньги</strong>
            <span>Управление балансом ↗</span>
          </Link>
          <Link to="/cards" className="quick-card">
            <span className="quick-icon orange-icon">▣</span>
            <strong>Мои карты</strong>
            <span>Управление картами ↗</span>
          </Link>
          <Link to="/transactions" className="quick-card">
            <span className="quick-icon blue-icon">↕</span>
            <strong>История операций</strong>
            <span>Все движения средств ↗</span>
          </Link>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Последние операции</h2>
            <p className="muted">Недавние движения по счёту</p>
          </div>
          <Link to="/transactions" className="text-link">Все операции ↗</Link>
        </div>

        {loading ? (
          <div className="empty-state">Загружаем операции…</div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">↕</div>
            <strong>Операций пока нет</strong>
            <p>Когда вы пополните счёт или снимете деньги, история появится здесь.</p>
          </div>
        ) : (
          <div className="transaction-list">
            {transactions.map((item) => {
              const positive = /deposit|Пополн|внесен/i.test(item.type || "");
              return (
                <div className="transaction-row" key={item.id}>
                  <div className={`transaction-icon ${positive ? "positive" : ""}`}>
                    {positive ? "↓" : "↑"}
                  </div>
                  <div className="transaction-description">
                    <strong>{item.type || "Операция по счёту"}</strong>
                    <span>{date(item.createdAt)}</span>
                  </div>
                  <strong className={positive ? "amount-positive" : ""}>
                    {positive ? "+" : "−"}{money(item.amount)}
                  </strong>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}