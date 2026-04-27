import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { adminPath } from '../lib/paths';
import {
  LayoutDashboard, Briefcase, FolderKanban, FileText, Users, Star,
  MessageSquare, UserCheck, Settings, LogOut, Menu, X, UserRound,
} from 'lucide-react';
import logoSrc from '../assets/softech-logo-round.png';

const navItems = [
  { to: adminPath('/'), icon: LayoutDashboard, label: 'Dashboard' },
  { to: adminPath('/services'), icon: Briefcase, label: 'Services' },
  { to: adminPath('/projects'), icon: FolderKanban, label: 'Projects' },
  { to: adminPath('/blogs'), icon: FileText, label: 'Blogs' },
  { to: adminPath('/team'), icon: Users, label: 'Team' },
  { to: adminPath('/testimonials'), icon: Star, label: 'Testimonials' },
  { to: adminPath('/contacts'), icon: MessageSquare, label: 'Contacts' },
  { to: adminPath('/applications'), icon: UserCheck, label: 'Applications' },
  { to: adminPath('/career-positions'), icon: Briefcase, label: 'Open Positions' },
  { to: adminPath('/profile'), icon: UserRound, label: 'Profile' },
  { to: adminPath('/settings'), icon: Settings, label: 'Settings' },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate(adminPath('/login')); };

  return (
    <div className="min-h-screen bg-gray-50 lg:h-screen lg:overflow-hidden">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 px-6 h-16 border-b border-gray-200 shrink-0">
            <div className="w-10 h-10 flex items-center justify-center rounded-full border border-accent-100 bg-white p-1">
              <img src={logoSrc} alt="Softech logo" className="h-full w-full object-contain" />
            </div>
            <span className="text-lg font-bold text-gray-900">Softech <span className="text-accent">Inc</span></span>
          </div>
          <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === adminPath('/')}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-accent-50 text-accent-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                  }`
                }
              >
                <item.icon className="w-4.5 h-4.5" />
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="p-4 border-t border-gray-200 shrink-0 bg-white">
            <NavLink
              to={adminPath('/profile')}
              onClick={() => setSidebarOpen(false)}
              className="mb-3 flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-gray-100"
            >
              <div className="w-8 h-8 rounded-full bg-accent-50 flex items-center justify-center text-accent-800 text-sm font-bold overflow-hidden">
                {user?.profile_image ? (
                  <img src={user.profile_image} alt={user.name || 'Admin'} className="h-full w-full object-cover" />
                ) : (
                  user?.name?.charAt(0) || 'A'
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">{user?.name}</div>
                <div className="text-xs text-gray-400 truncate">{user?.email}</div>
              </div>
            </NavLink>
            <button onClick={handleLogout} className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="min-w-0 lg:ml-64 lg:h-screen lg:overflow-y-auto">
        <header className="sticky top-0 z-20 h-16 bg-white/80 backdrop-blur-xl border-b border-gray-200 flex items-center px-4 lg:px-8">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100 mr-3">
            {sidebarOpen ? <X className="w-5 h-5 text-gray-600" /> : <Menu className="w-5 h-5 text-gray-600" />}
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Softech Inc Admin</h1>
        </header>
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
