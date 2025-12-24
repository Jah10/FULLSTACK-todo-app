import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Shield, Users } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Navigation() {
  const { hasRole } = useAuth();
  const location = useLocation();

  const links = [
    { to: '/dashboard', label: 'My Dashboard', icon: Home, roles: ['user', 'manager', 'admin'] },
    { to: '/manager', label: 'Manager Dashboard', icon: Users, roles: ['manager', 'admin'] },
    { to: '/admin', label: 'Admin Dashboard', icon: Shield, roles: ['admin'] },
  ];

  const visibleLinks = links.filter((link) =>
    link.roles.some((role) => hasRole(role))
  );

  return (
    <nav className="bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-8">
          {visibleLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'flex items-center gap-2 py-4 px-3 text-sm font-medium border-b-2 transition-colors',
                  isActive
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}