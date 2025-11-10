import { useState } from 'react';
import { useCarePlannerAuth } from '../../contexts/CarePlannerAuth';
import {
  LogOut,
  Users,
  UserPlus,
  Calendar,
  Pill,
  FileText,
  AlertTriangle,
  ClipboardCheck,
  FolderOpen,
  Bell,
  LayoutDashboard,
  Menu,
  X,
  Heart
} from 'lucide-react';
import { ManagerDashboard } from './ManagerDashboard';
import { ServiceUsersModule } from './ServiceUsersModule';
import { StaffModule } from './StaffModule';
import { RotaModule } from './RotaModule';
import { MARModule } from './MARModule';
import { DailyNotesModule } from './DailyNotesModule';
import { IncidentsModule } from './IncidentsModule';
import { ComplianceModule } from './ComplianceModule';
import { DocumentsModule } from './DocumentsModule';

type View = 'dashboard' | 'service-users' | 'staff' | 'rota' | 'mar' | 'daily-notes' | 'incidents' | 'compliance' | 'documents';

export function MainDashboard() {
  const { staff, signOut, isManager } = useCarePlannerAuth();
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount] = useState(3);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const navItems = [
    { id: 'dashboard' as View, label: 'Dashboard', icon: LayoutDashboard, roles: ['all'] },
    { id: 'service-users' as View, label: 'Service Users', icon: Users, roles: ['all'] },
    { id: 'staff' as View, label: 'Staff', icon: UserPlus, roles: ['admin', 'manager'] },
    { id: 'rota' as View, label: 'Rota', icon: Calendar, roles: ['all'] },
    { id: 'mar' as View, label: 'MAR Charts', icon: Pill, roles: ['all'] },
    { id: 'daily-notes' as View, label: 'Daily Notes', icon: FileText, roles: ['all'] },
    { id: 'incidents' as View, label: 'Incidents', icon: AlertTriangle, roles: ['all'] },
    { id: 'compliance' as View, label: 'Compliance', icon: ClipboardCheck, roles: ['admin', 'manager'] },
    { id: 'documents' as View, label: 'Documents', icon: FolderOpen, roles: ['all'] },
  ];

  const filteredNavItems = navItems.filter(item =>
    item.roles.includes('all') || item.roles.includes(staff?.role || '')
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg flex items-center justify-center shadow-md">
                <Heart className="w-6 h-6 text-white" fill="white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">CarePlanner+</h1>
                <p className="text-xs text-teal-600 font-medium">Arid Foundation</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button className="relative p-2 text-gray-600 hover:bg-teal-50 rounded-lg transition">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              <div className="hidden lg:flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{staff?.full_name}</p>
                  <p className="text-xs text-teal-600 capitalize">{staff?.role?.replace('_', ' ')}</p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 px-4 py-3 bg-white">
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-200">
              <div>
                <p className="text-sm font-semibold text-gray-900">{staff?.full_name}</p>
                <p className="text-xs text-teal-600 capitalize">{staff?.role?.replace('_', ' ')}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </nav>

      <div className="flex flex-col lg:flex-row max-w-full">
        <aside className="lg:w-64 bg-white border-r border-gray-200 lg:min-h-screen shadow-sm">
          <nav className="p-4 space-y-1">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentView(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                    isActive
                      ? 'bg-gradient-to-r from-teal-50 to-teal-100 text-teal-700 font-semibold border border-teal-200'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-4 lg:p-8 max-w-full overflow-hidden">
          {currentView === 'dashboard' && <ManagerDashboard />}
          {currentView === 'service-users' && <ServiceUsersModule />}
          {currentView === 'staff' && <StaffModule />}
          {currentView === 'rota' && <RotaModule />}
          {currentView === 'mar' && <MARModule />}
          {currentView === 'daily-notes' && <DailyNotesModule />}
          {currentView === 'incidents' && <IncidentsModule />}
          {currentView === 'compliance' && <ComplianceModule />}
          {currentView === 'documents' && <DocumentsModule />}
        </main>
      </div>
    </div>
  );
}
