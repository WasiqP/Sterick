import { NavLink, Outlet } from 'react-router-dom';

import { useAuthStore } from '../state/authStore';
import { IconClients, IconDashboard, IconInvoice, IconLogout } from './Icons';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: IconDashboard, end: true },
  { to: '/invoices', label: 'Invoices', icon: IconInvoice },
  { to: '/clients', label: 'Clients', icon: IconClients },
];

function initials(name: string | undefined): string {
  if (!name) return 'S';
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function AppLayout() {
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const displayName = user?.business_name || user?.full_name || 'Account';

  return (
    <div className="app-shell">
      <a href="#main" className="sr-only">
        Skip to content
      </a>

      <aside className="sidebar" aria-label="Primary">
        <NavLink to="/" className="sidebar-brand" end>
          <span className="brand-mark">S</span>
          <span className="brand-word">Sterick</span>
        </NavLink>

        <nav aria-label="Main">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar" aria-hidden>
              {initials(displayName)}
            </div>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">{displayName}</div>
              {user?.email ? <div className="sidebar-user-email">{user.email}</div> : null}
            </div>
          </div>
          <button className="btn btn-ghost btn-sm btn-block" onClick={() => void logout()}>
            <IconLogout size={16} />
            Log out
          </button>
        </div>
      </aside>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header className="mobile-topbar">
          <NavLink to="/" className="sidebar-brand" style={{ padding: 0 }} end>
            <span className="brand-mark">S</span>
            <span className="brand-word">Sterick</span>
          </NavLink>
          <button
            className="btn btn-ghost btn-sm"
            style={{ color: '#fff' }}
            onClick={() => void logout()}
            aria-label="Log out">
            <IconLogout size={16} />
          </button>
        </header>

        <nav className="mobile-nav" aria-label="Main mobile">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                <Icon size={16} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <main id="main" className="main-content">
          <div className="main-inner">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
