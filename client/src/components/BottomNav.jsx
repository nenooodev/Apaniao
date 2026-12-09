import './BottomNav.css';

const ITEMS = [
  { id: 'inicio', label: 'Inicio', icon: 'home', href: '/' },
  { id: 'tuppers', label: 'Mis tuppers', icon: 'inventory_2' },
  { id: 'planificador', label: 'Planificador', icon: 'calendar_month' },
  { id: 'despensa', label: 'Despensa', icon: 'kitchen' },
  { id: 'compra', label: 'Compra', icon: 'shopping_bag', href: '/lista-compra' }
];

export default function BottomNav({ active }) {
  return (
    <nav className="app-nav" aria-label="Navegación principal">
      <div className="app-nav__grid">
        {ITEMS.map((item) => {
          const isActive = item.id === active;

          if (!item.href) {
            return (
              <span
                key={item.id}
                className="app-nav__item app-nav__item--disabled"
                aria-disabled="true"
              >
                <span className="app-nav__icon" aria-hidden="true">
                  <span className="material-symbols-outlined">{item.icon}</span>
                </span>
                <span>{item.label}</span>
              </span>
            );
          }

          return (
            <a
              key={item.id}
              className={`app-nav__item${isActive ? ' app-nav__item--active' : ''}`}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="app-nav__icon" aria-hidden="true">
                <span className="material-symbols-outlined">{item.icon}</span>
              </span>
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
