import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Building2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardList, FileText, LayoutDashboard, LogOut, Menu, Network, Settings2, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { initials } from '../lib/format';

const navigation = [
  { label: 'Workspace', items: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/jobs', label: 'Jobs', icon: BriefcaseBusiness },
    { to: '/applications', label: 'Applications', icon: ClipboardList },
    { to: '/candidates', label: 'Candidates', icon: Users },
  ]},
  { label: 'Operations', items: [
    { to: '/preboarding', label: 'Preboarding', icon: FileText },
    { to: '/integrations', label: 'Integrations', icon: Network },
  ]},
];

export function AppLayout() {
  const { profile, memberships, activeCompanyId, selectCompany, signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [companyMenu, setCompanyMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const currentTitle = navigation.flatMap(group => group.items).find(item => location.pathname.startsWith(item.to))?.label || 'Workspace';
  const currentCompany = memberships.find(item => item.company_id === activeCompanyId)?.company.name || profile?.company.name || 'Select company';
  const role = profile?.membership.role || memberships.find(item => item.company_id === activeCompanyId)?.role || 'member';

  const handleSignOut = async () => { await signOut(); navigate('/login'); };
  return <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
    {mobileOpen && <button className="mobile-overlay" onClick={() => setMobileOpen(false)} aria-label="Close navigation"/>}
    <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="brand-row"><div className="brand-mark">S</div>{!collapsed && <div className="brand-name">segra<span>.</span><small>RECRUITMENT</small></div>}<button className="collapse-button" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar">{collapsed ? <ChevronRight size={16}/> : <ChevronLeft size={16}/>}</button><button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19}/></button></div>
      <div className="company-switcher-wrap"><button className="company-switcher" onClick={() => setCompanyMenu(!companyMenu)}><div className="company-avatar"><Building2 size={17}/></div>{!collapsed && <><span><b>{currentCompany}</b><small>Workspace</small></span><ChevronDown size={15}/></>}</button>{companyMenu && <div className="company-menu">{memberships.map(m => <button key={m.company_id} onClick={async () => { await selectCompany(m.company_id); setCompanyMenu(false); navigate('/dashboard'); }}><span className="company-avatar mini"><Building2 size={14}/></span><span>{m.company.name}<small>{m.role}</small></span>{m.company_id === activeCompanyId && <span className="active-dot"/>}</button>)}</div>}</div>
      <nav className="side-nav">{navigation.map(group => <div className="nav-group" key={group.label}><span className="nav-label">{!collapsed ? group.label : '—'}</span>{group.items.map(item => { const Icon = item.icon; return <NavLink key={item.to} to={item.to} title={collapsed ? item.label : undefined} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)}><Icon size={18}/>{!collapsed && <span>{item.label}</span>}</NavLink>; })}</div>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><CircleHelp size={18}/>{!collapsed && <div><b>Need a hand?</b><small>Explore the API docs</small><a href={`${import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:5000/api'}/docs`} target="_blank" rel="noreferrer">Open documentation ↗</a></div>}</div><button className="nav-link settings-link" onClick={() => navigate('/integrations')}><Settings2 size={18}/>{!collapsed && <span>System settings</span>}</button></div>
    </aside>
    <main className="main-shell"><header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button><span className="topbar-context">Workspace <span>/</span> <b>{currentTitle}</b></span></div><div className="topbar-right"><span className="environment-pill"><i/> Live workspace</span><div className="user-menu"><div className="user-avatar">{initials(profile?.user.email)}</div><div className="user-meta"><b>{profile?.user.email?.split('@')[0] || 'HR User'}</b><small>{role}</small></div><button className="icon-button" onClick={handleSignOut} title="Sign out"><LogOut size={17}/></button></div></div></header><div className="content-area"><Outlet/></div><footer className="app-footer"><span>© {new Date().getFullYear()} Segra Recruitment</span><span>Recruitment workspace <i/> Secure environment</span></footer></main>
  </div>;
}
