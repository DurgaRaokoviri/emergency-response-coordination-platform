import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import {
  Shield, Home, PlusCircle, Activity,
  BarChart2, Users, LogOut, Menu, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';

const NavItem = ({ to, icon: Icon, label, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        isActive
          ? 'bg-blue-600 text-white shadow-sm'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`
    }
  >
    <Icon size={18} />
    {label}
  </NavLink>
);

export default function MainLayout() {
  const { user, logout } = useAuth();
  const { onlineUsers } = useSocket();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  const citizenLinks = [
    { to: '/dashboard', icon: Home, label: 'My Emergencies' },
    { to: '/emergency/new', icon: PlusCircle, label: 'Report Emergency' },
  ];

  const responderLinks = [
    { to: '/responder', icon: Activity, label: 'Emergency Board' },
  ];

  const adminLinks = [
    { to: '/admin', icon: BarChart2, label: 'Dashboard' },
    { to: '/emergency/new', icon: PlusCircle, label: 'New Emergency' },
  ];

  const links =
    user?.role === 'admin' ? adminLinks
    : user?.role === 'responder' ? responderLinks
    : citizenLinks;

  const roleBadgeClass = {
    citizen: 'bg-blue-100 text-blue-700',
    responder: 'bg-green-100 text-green-700',
    admin: 'bg-purple-100 text-purple-700',
  }[user?.role] || 'bg-gray-100 text-gray-700';

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      
      <aside
        className={`fixed lg:static inset-y-0 left-0 w-64 bg-white border-r border-gray-200
          flex flex-col z-30 transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
       
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Shield size={20} className="text-white" />
            </div>
            <div>
              <div className="font-bold text-gray-900 text-sm leading-none">ERCP</div>
              <div className="text-xs text-gray-500 mt-0.5">Response Platform</div>
            </div>
          </div>
          <button
            onClick={closeSidebar}
            className="lg:hidden p-1 text-gray-400 hover:text-gray-600"
          >
            <X size={18} />
          </button>
        </div>

        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavItem key={link.to} {...link} onClick={closeSidebar} />
          ))}
        </nav>

        
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center
              text-white text-sm font-bold flex-shrink-0">
              {user?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-gray-900 truncate">{user?.name}</div>
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium capitalize ${roleBadgeClass}`}>
                {user?.role}
              </span>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600
              hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-500"
          >
            <Menu size={20} />
          </button>

          <div className="flex items-center gap-3 ml-auto">
            
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-500">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span>{onlineUsers.length} online</span>
            </div>

            
            <span className={`hidden sm:inline-flex text-xs px-2 py-1 rounded-full font-medium capitalize ${roleBadgeClass}`}>
              {user?.role}
            </span>
          </div>
        </header>

        
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
