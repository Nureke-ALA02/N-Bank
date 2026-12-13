
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api";

function getStoredUser() {
  try {
    return JSON.parse(sessionStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

function formatMoney(value) {
  return new Intl.NumberFormat("ru-KZ", {
    style: "currency",
    currency: "KZT",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));
}

function formatDate(value) {
  if (!value) return "Дата не указана";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Дата не указана";
  }

  return new Intl.DateTimeFormat("ru-KZ", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getTransactionInfo(type) {
  const normalizedType = String(type || "").toUpperCase();

  if (normalizedType === "DEPOSIT") {
    return {
      title: "Пополнение счёта",
      sign: "+",
      className: "transaction-positive",
    };
  }

  if (normalizedType === "WITHDRAW") {
    return {
      title: "Снятие средств",
      sign: "−",
      className: "transaction-negative",
    };
  }

  return {
    title: type || "Операция",
    sign: "",
    className: "",
  };
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getStoredUser();

  const firstName = user.firstName || user.name || "Клиент";
  const email = user.email || "Email не указан";

  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [operationLoading, setOperationLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const accountData = await apiRequest("/accounts/my");

      setAccount(accountData);

      const transactionData = await apiRequest(
        `/accounts/${accountData.id}/transactions`
      );

      setTransactions(
        Array.isArray(transactionData) ? transactionData : []
      );
    } catch (err) {
      setError(
        err.message || "Не удалось загрузить данные счёта."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Первичная загрузка без синхронного изменения состояния в effect.
  useEffect(() => {
    let cancelled = false;

    async function initializeDashboard() {
      try {
        const accountData = await apiRequest("/accounts/my");

        if (cancelled) return;
        setAccount(accountData);

        const transactionData = await apiRequest(
          `/accounts/${accountData.id}/transactions`
        );

        if (cancelled) return;

        setTransactions(
          Array.isArray(transactionData) ? transactionData : []
        );
      } catch (err) {
        if (!cancelled) {
          setError(
            err.message || "Не удалось загрузить данные счёта."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    initializeDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  function logout() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  async function handleMoneyOperation(operation) {
    if (!account) {
      setError("Сначала загрузите банковский счёт.");
      return;
    }

    const isDeposit = operation === "deposit";

    const input = window.prompt(
      isDeposit
        ? "Введите сумму пополнения в тенге:"
        : "Введите сумму для снятия в тенге:"
    );

    if (input === null) return;

    const amount = Number(input.trim().replace(",", "."));

    if (!Number.isFinite(amount) || amount <= 0) {
      window.alert("Введите корректную сумму больше нуля.");
      return;
    }

    setOperationLoading(true);
    setError("");
    setNotice("");

    try {
      const path =
        `/accounts/${account.id}/${operation}` +
        `?amount=${encodeURIComponent(amount)}`;

      await apiRequest(path, {
        method: "POST",
      });

      setNotice(
        isDeposit
          ? "Счёт успешно пополнен."
          : "Средства успешно сняты."
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err.message || "Не удалось выполнить операцию."
      );
    } finally {
      setOperationLoading(false);
    }
  }

  function showUnavailable(feature) {
    window.alert(
      `Раздел «${feature}» пока не подключён к backend.`
    );
  }

  return (
    <main className="bank-app">
      <aside className="sidebar">
        <a
          className="bank-logo"
          href="/dashboard"
          aria-label="N-Bank"
        >
          <span className="logo-mark">N</span>
          <span>N-Bank</span>
        </a>

        <p className="side-label">ЛИЧНЫЙ КАБИНЕТ</p>

        <nav className="side-nav" aria-label="Основная навигация">
          <a
            href="#overview"
            className="nav-item active"
            aria-current="page"
          >
            <span>▦</span>
            Обзор
          </a>

          <a className="nav-item" href="#account">
            <span>▣</span>
            Мой счёт
          </a>

          <a className="nav-item" href="#transactions">
            <span>↕</span>
            История операций
          </a>

          <button
            className="nav-item"
            onClick={() => showUnavailable("Платежи")}
          >
            <span>▤</span>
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

      <section className="main-panel" id="overview">
        <header className="dashboard-header">
          <div>
            <p className="breadcrumb">
              ЛИЧНЫЙ КАБИНЕТ / ОБЗОР
            </p>

            <h1>Добро пожаловать, {firstName}!</h1>

            <p className="header-description">
              Всё самое важное о ваших финансах — в одном месте.
            </p>
          </div>

          <button
            className="header-avatar"
            onClick={logout}
            title="Выйти из аккаунта"
            aria-label="Выйти из аккаунта"
          >
            {firstName.charAt(0).toUpperCase()}
          </button>
        </header>

        {error && (
          <div
            className="dashboard-message error-message"
            role="alert"
          >
            <strong>Не удалось выполнить запрос</strong>
            <p>{error}</p>
            <button onClick={loadDashboard}>
              Повторить
            </button>
          </div>
        )}

        {notice && (
          <div
            className="dashboard-message success-message"
            role="status"
          >
            {notice}
            <button onClick={() => setNotice("")}>
              Закрыть
            </button>
          </div>
        )}

        <section className="overview-grid">
          <article className="balance-panel" id="account">
            <div className="balance-top">
              <div>
                <p className="balance-label">ОБЩИЙ БАЛАНС</p>
                <span className="balance-subtitle">
                  Ваши средства
                </span>
              </div>

              <span className="balance-chip">
                <span className="status-dot" />
                N-BANK ACCOUNT
              </span>
            </div>

            <h2 className="balance-amount">
              {loading
                ? "Загрузка..."
                : account
                  ? formatMoney(account.balance)
                  : "—"}
            </h2>

            <p className="balance-unavailable">
              {loading
                ? "Загружаем данные вашего счёта..."
                : account
                  ? `Номер счёта: ${account.id}`
                  : "Не удалось загрузить счёт. Попробуйте ещё раз."}
            </p>

            <div className="balance-divider" />

            <div className="balance-footer">
              <div>
                <span className="balance-footer-label">
                  Владелец счёта
                </span>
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
              onClick={() => showUnavailable("Настройки профиля")}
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

            <span className="subtle-caption">
              Просто. Быстро. Удобно.
            </span>
          </div>

          <div className="shortcut-grid">
            <button
              className="shortcut-card"
              disabled={loading || operationLoading || !account}
              onClick={() => handleMoneyOperation("deposit")}
            >
              <span className="shortcut-icon">＋</span>
              <span className="shortcut-copy">
                <strong>Пополнение</strong>
                <small>Пополнить счёт</small>
              </span>
              <span className="shortcut-arrow">↗</span>
            </button>

            <button
              className="shortcut-card"
              disabled={loading || operationLoading || !account}
              onClick={() => handleMoneyOperation("withdraw")}
            >
              <span className="shortcut-icon">−</span>
              <span className="shortcut-copy">
                <strong>Снятие средств</strong>
                <small>Снять деньги со счёта</small>
              </span>
              <span className="shortcut-arrow">↗</span>
            </button>

            <button
              className="shortcut-card"
              onClick={() => showUnavailable("Переводы")}
            >
              <span className="shortcut-icon">↗</span>
              <span className="shortcut-copy">
                <strong>Перевод</strong>
                <small>Перевести деньги</small>
              </span>
              <span className="shortcut-arrow">↗</span>
            </button>
          </div>

          {operationLoading && (
            <p role="status">Выполняем операцию...</p>
          )}
        </section>

        <section className="transactions-panel" id="transactions">
          <div className="section-title-row">
            <div>
              <p className="panel-kicker">ВАША АКТИВНОСТЬ</p>
              <h2>Последние операции</h2>
            </div>

            <button
              className="text-action"
              onClick={loadDashboard}
              disabled={loading || operationLoading}
            >
              Обновить <span>↻</span>
            </button>
          </div>

          {loading ? (
            <div className="empty-transactions">
              <p>Загружаем историю операций...</p>
            </div>
          ) : transactions.length === 0 ? (
            <div className="empty-transactions">
              <span className="empty-icon">↕</span>
              <strong>Операций пока нет</strong>
              <p>
                Здесь будут отображаться ваши пополнения и снятия
                средств после выполнения первой операции.
              </p>
            </div>
          ) : (
            <div className="transaction-list">
              {transactions.map((transaction) => {
                const info = getTransactionInfo(transaction.type);

                return (
                  <article
                    className="transaction-item"
                    key={transaction.id}
                  >
                    <div className="transaction-icon">
                      {info.sign || "•"}
                    </div>

                    <div className="transaction-details">
                      <strong>{info.title}</strong>
                      <small>{formatDate(transaction.createdAt)}</small>
                    </div>

                    <strong className={info.className}>
                      {info.sign}
                      {formatMoney(transaction.amount)}
                    </strong>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          <span>
            <span className="status-dot green-dot" />
            Ваш личный кабинет N-Bank
          </span>
        </footer>
      </section>
    </main>
  );
}
