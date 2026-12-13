
import { useCallback, useEffect, useState } from "react";
import { CreditCard, Plus, RefreshCw } from "lucide-react";
import { apiRequest } from "../api";

export default function Cards() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const loadCards = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/cards/my");
      setCards(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message || "Не удалось загрузить карты."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  async function createCard() {
    setCreating(true);
    setError("");

    try {
      await apiRequest("/cards", {
        method: "POST",
      });

      await loadCards();
    } catch (err) {
      setError(
        err.message || "Не удалось создать карту."
      );
    } finally {
      setCreating(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function initializeCards() {
      try {
        const data = await apiRequest("/cards/my");

        if (cancelled) return;

        setCards(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.message || "Не удалось загрузить карты."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    initializeCards();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="cards-page">
      <div className="cards-heading">
        <div>
          <p>БАНКОВСКИЕ ПРОДУКТЫ</p>
          <h1>Мои карты</h1>
          <span>
            Управляйте своими картами N-Bank
          </span>
        </div>

        <button
          type="button"
          onClick={createCard}
          disabled={creating}
        >
          <Plus size={18} />
          {creating ? "Создаём..." : "Создать карту"}
        </button>
      </div>

      {error && (
        <div role="alert" className="dashboard-message error-message">
          <p>{error}</p>
          <button type="button" onClick={loadCards}>
            Повторить
          </button>
        </div>
      )}

      {loading ? (
        <p>Загружаем карты...</p>
      ) : cards.length === 0 ? (
        <section className="cards-empty">
          <CreditCard size={44} />
          <h2>У вас пока нет карт</h2>
          <p>
            Создайте демонстрационную карту, чтобы она
            появилась здесь.
          </p>

          <button
            type="button"
            onClick={createCard}
            disabled={creating}
          >
            {creating
              ? "Создаём..."
              : "Создать первую карту"}
          </button>
        </section>
      ) : (
        <section className="cards-grid">
          {cards.map((card) => (
            <article className="bank-card" key={card.id}>
              <div className="bank-card-top">
                <strong>N-BANK</strong>
                <CreditCard size={26} />
              </div>

              <span className="bank-card-label">
                DEMO CARD · НЕ ДЛЯ ПЛАТЕЖЕЙ
              </span>

              <h2>{card.maskedNumber || "Номер не указан"}</h2>

              <div className="bank-card-bottom">
                <div>
                  <small>ДЕРЖАТЕЛЬ КАРТЫ</small>
                  <p>{card.cardholder || "Не указан"}</p>
                </div>

                <span>
                  {card.status === "ACTIVE"
                    ? "Активна"
                    : card.status || "Статус не указан"}
                </span>
              </div>
            </article>
          ))}
        </section>
      )}

      <button
        className="cards-refresh"
        type="button"
        onClick={loadCards}
        disabled={loading || creating}
      >
        <RefreshCw size={16} />
        Обновить список
      </button>
    </main>
  );
}
