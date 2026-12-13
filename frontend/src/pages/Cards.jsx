import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api.js";

export default function Cards() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCards = useCallback(async () => {
    try {
      setError("");
      const result = await apiRequest("/cards/my");
      setCards(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(err.message || "Не удалось загрузить карты.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  async function createCard() {
    setCreating(true);
    setError("");
    setMessage("");

    try {
      await apiRequest("/cards", { method: "POST" });
      setMessage("Новая карта создана.");
      await loadCards();
    } catch (err) {
      setError(err.message || "Не удалось создать карту.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="page-stack">
      <section className="page-title page-title-actions">
        <div>
          <div className="eyebrow">БАНКОВСКИЕ ПРОДУКТЫ</div>
          <h1>Мои карты</h1>
          <p className="muted">Ваши карты и управление ими.</p>
        </div>
        <button className="primary-button compact-button" onClick={createCard} disabled={creating}>
          {creating ? "Создание…" : "+ Выпустить карту"}
        </button>
      </section>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {loading ? (
        <section className="panel empty-state">Загружаем карты…</section>
      ) : cards.length === 0 ? (
        <section className="panel empty-state">
          <div className="empty-icon">▣</div>
          <h2>У вас пока нет карт</h2>
          <p>Выпустите первую карту, чтобы она появилась в этом разделе.</p>
          <button className="primary-button" onClick={createCard} disabled={creating}>
            {creating ? "Создание…" : "Выпустить первую карту"}
          </button>
        </section>
      ) : (
        <div className="cards-grid">
          {cards.map((card, index) => (
            <article className={`bank-card bank-card-${index % 3}`} key={card.id}>
              <div className="bank-card-top">
                <span className="bank-card-brand">N-Bank<span>.</span></span>
                <span className="bank-card-chip">▦</span>
              </div>
              <div className="bank-card-number">{card.maskedNumber || "•••• •••• •••• ••••"}</div>
              <div className="bank-card-bottom">
                <div>
                  <span>ВЛАДЕЛЕЦ КАРТЫ</span>
                  <strong>{card.cardholder || "N-Bank Client"}</strong>
                </div>
                <div>
                  <span>СТАТУС</span>
                  <strong>{card.status || "Активна"}</strong>
                </div>
              </div>
              <div className="card-watermark">N</div>
            </article>
          ))}
        </div>
      )}

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Информация о картах</h2>
            <p className="muted">Сведения, полученные от банковского сервера.</p>
          </div>
          <button className="secondary-button" onClick={loadCards} disabled={loading}>
            ↻ Обновить
          </button>
        </div>

        {cards.map((card) => (
          <div className="transaction-row" key={card.id}>
            <div className="transaction-icon">▣</div>
            <div className="transaction-description">
              <strong>{card.maskedNumber}</strong>
              <span>{card.cardholder} · {card.status}</span>
            </div>
            <span className="muted">
              {card.createdAt
                ? new Date(card.createdAt).toLocaleDateString("ru-RU")
                : "—"}
            </span>
          </div>
        ))}
      </section>

      <p className="small-note">
        Для демонстрационного проекта отображаются только маскированные номера карт.
      </p>
    </div>
  );
}