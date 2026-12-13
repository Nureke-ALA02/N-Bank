import { useEffect, useState } from "react";
import { apiRequest } from "../api.js";

const money = (value) =>
  new Intl.NumberFormat("ru-KZ", {
    style: "currency",
    currency: "KZT",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export default function Transactions() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const account = await apiRequest("/accounts/my");
        const history = await apiRequest(`/accounts/${account.id}/transactions`);
        setItems(Array.isArray(history) ? history : []);
      } catch (err) {
        setError(err.message || "Не удалось получить историю операций.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  return (
    <div className="page-stack">
      <section className="page-title">
        <div className="eyebrow">ДВИЖЕНИЕ СРЕДСТВ</div>
        <h1>История операций</h1>
        <p className="muted">Все операции по вашему счёту в одном месте.</p>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Все операции</h2>
            <p className="muted">Всего записей: {items.length}</p>
          </div>
          <span className="status-pill">Обновление с сервера</span>
        </div>

        {loading ? (
          <div className="empty-state">Загружаем историю…</div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">↕</div>
            <strong>История пока пуста</strong>
            <p>Здесь появятся операции по вашему банковскому счёту.</p>
          </div>
        ) : (
          <div className="transaction-list">
            {items.map((item) => {
              const type = String(item.type || "Операция");
              const positive = /deposit|Пополн|внесен/i.test(type);

              return (
                <div className="transaction-row" key={item.id}>
                  <div className={`transaction-icon ${positive ? "positive" : ""}`}>
                    {positive ? "↓" : "↗"}
                  </div>
                  <div className="transaction-description">
                    <strong>{type}</strong>
                    <span>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString("ru-RU")
                        : "Дата не указана"}
                    </span>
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