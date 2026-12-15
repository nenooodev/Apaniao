import { useState } from 'react';
import BottomNav from '../../components/BottomNav.jsx';
import SessionBadge from '../../components/SessionBadge.jsx';
import { useAuthStore } from '../../store/authStore.js';
import QuickAddSheet from './QuickAddSheet.jsx';
import {
  DEFROST_ALERT,
  TODAY_MEAL,
  findStatus
} from './homeData.js';
import { useDashboard } from './useDashboard.js';
import './Home.css';

const dateFormatter = new Intl.DateTimeFormat('es-ES', {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
});

function formatToday() {
  const text = dateFormatter.format(new Date());
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function servingsLabel(servings) {
  return `${servings} ${servings === 1 ? 'ración' : 'raciones'}`;
}

export default function HomeDashboard() {
  const { alertDone, completeAlert, upcoming, addTupper } = useDashboard();
  const [sheetOpen, setSheetOpen] = useState(false);
  const user = useAuthStore((state) => state.user);

  return (
    <div className="home-page">
      <main className="home-main">
        <header className="home-header">
          <div className="home-header__text">
            <p className="home-header__date">{formatToday()}</p>
            <h1 className="home-header__title">
              Hola, {user?.nombre ?? 'Lucía'}
            </h1>
            <p className="home-header__subtitle">
              ¡Tienes la comida solucionada!
            </p>
            <SessionBadge />
          </div>

          <button
            className="home-add"
            type="button"
            onClick={() => setSheetOpen(true)}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              add_circle
            </span>
            <span>Añadir</span>
          </button>
        </header>

        <section className="home-section" aria-labelledby="hoy-heading">
          <div className="home-section__head">
            <h2 id="hoy-heading" className="home-section__title">
              Para hoy
            </h2>
            <span className="home-section__hint">Hoy toca algo rico</span>
          </div>

          <article className="home-today">
            <div className="home-today__top">
              <img
                className="home-today__image"
                src={TODAY_MEAL.image}
                alt={TODAY_MEAL.imageAlt}
              />
              <div className="home-today__info">
                <span className="home-badge home-badge--ready" role="status">
                  <span
                    className="material-symbols-outlined"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>{TODAY_MEAL.statusLabel}</span>
                </span>
                <h3 className="home-today__name">{TODAY_MEAL.name}</h3>
                <p className="home-today__meta">
                  {TODAY_MEAL.slot} · {TODAY_MEAL.time} ·{' '}
                  {servingsLabel(TODAY_MEAL.servings)}
                </p>
              </div>
            </div>

            <div className="home-today__note">
              <span
                className="material-symbols-outlined"
                aria-hidden="true"
              >
                favorite
              </span>
              <p>{TODAY_MEAL.note}</p>
            </div>
          </article>
        </section>

        <section className="home-section" aria-labelledby="avisos-heading">
          <div className="home-section__head home-section__head--center">
            <h2 id="avisos-heading" className="home-section__title">
              Avisos de descongelación
            </h2>
            <span className="home-count" role="status">
              {alertDone ? '0' : '1'}
            </span>
          </div>

          <article
            className={`home-alert${alertDone ? ' home-alert--done' : ''}`}
          >
            <div className="home-alert__top">
              <img
                className="home-alert__image"
                src={DEFROST_ALERT.image}
                alt={DEFROST_ALERT.imageAlt}
              />
              <div className="home-alert__info">
                <h3 className="home-alert__title">
                  {alertDone
                    ? 'Pollo pasado a la nevera'
                    : DEFROST_ALERT.title}
                </h3>
                <p className="home-alert__text">
                  {alertDone
                    ? 'Ya está en la nevera. Mañana toca cocinarlo.'
                    : DEFROST_ALERT.text}
                </p>
              </div>
            </div>

            <footer className="home-alert__footer">
              <span className="home-alert__when">{DEFROST_ALERT.when}</span>
              <button
                className="home-alert__button"
                type="button"
                onClick={completeAlert}
                disabled={alertDone}
              >
                <span
                  className="material-symbols-outlined"
                  aria-hidden="true"
                >
                  {alertDone ? 'check_circle' : 'done'}
                </span>
                <span>{alertDone ? 'Pasado a nevera' : 'Ya lo saqué'}</span>
              </button>
            </footer>
          </article>
        </section>

        <section className="home-section" aria-labelledby="proximos-heading">
          <div className="home-section__head">
            <h2 id="proximos-heading" className="home-section__title">
              Próximos tuppers
            </h2>
            <span className="home-section__link" aria-disabled="true">
              Ver todos
            </span>
          </div>

          <div className="home-upcoming">
            {upcoming.map((tupper) => {
              const status = findStatus(tupper.status);

              return (
                <article className="home-tupper" key={tupper.id}>
                  <div className="home-tupper__info">
                    <h3 className="home-tupper__name">{tupper.name}</h3>
                    <p className="home-tupper__meta">
                      {tupper.when} · {servingsLabel(tupper.servings)}
                    </p>
                  </div>

                  <div className="home-tupper__side">
                    <span
                      className={`home-badge home-badge--${tupper.status}`}
                      role="status"
                    >
                      <span
                        className="material-symbols-outlined"
                        aria-hidden="true"
                      >
                        {status.icon}
                      </span>
                      <span>{status.label}</span>
                    </span>
                    <span
                      className="material-symbols-outlined home-tupper__chevron"
                      aria-hidden="true"
                    >
                      chevron_right
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      {sheetOpen && (
        <QuickAddSheet
          onClose={() => setSheetOpen(false)}
          onAdd={addTupper}
        />
      )}

      <BottomNav active="inicio" />
    </div>
  );
}
