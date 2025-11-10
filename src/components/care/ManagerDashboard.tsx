import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase-care';
import {
  Users,
  UserCheck,
  Calendar,
  AlertTriangle,
  Clock,
  TrendingUp,
  FileText,
  Pill
} from 'lucide-react';

type DashboardStats = {
  totalServiceUsers: number;
  activeStaff: number;
  todayShifts: number;
  openIncidents: number;
  pendingMedications: number;
  complianceAlerts: number;
  todayNotes: number;
  expiringDBS: number;
};

export function ManagerDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalServiceUsers: 0,
    activeStaff: 0,
    todayShifts: 0,
    openIncidents: 0,
    pendingMedications: 0,
    complianceAlerts: 0,
    todayNotes: 0,
    expiringDBS: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentShifts, setRecentShifts] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      const [
        serviceUsersResult,
        staffResult,
        shiftsResult,
        incidentsResult,
        marResult,
        complianceResult,
        notesResult,
        dbsResult,
        recentShiftsResult
      ] = await Promise.all([
        supabase.from('residents').select('id', { count: 'exact' }).eq('is_active', true),
        supabase.from('staff').select('id', { count: 'exact' }).eq('is_active', true),
        supabase.from('shifts').select('id', { count: 'exact' }).eq('shift_date', today),
        supabase.from('incidents').select('id', { count: 'exact' }).eq('status', 'open'),
        supabase.from('mar_records').select('id', { count: 'exact' }).eq('status', 'scheduled').gte('scheduled_time', `${today}T00:00:00`).lt('scheduled_time', `${today}T23:59:59`),
        supabase.from('compliance_alerts').select('id', { count: 'exact' }).eq('status', 'open'),
        supabase.from('daily_notes').select('id', { count: 'exact' }).eq('note_date', today),
        supabase.from('staff').select('id', { count: 'exact' }).lte('dbs_expiry', thirtyDaysFromNow),
        supabase.from('shifts').select('*, residents(full_name), staff!shifts_assigned_staff_id_fkey(full_name)').eq('shift_date', today).order('start_time').limit(10)
      ]);

      setStats({
        totalServiceUsers: serviceUsersResult.count || 0,
        activeStaff: staffResult.count || 0,
        todayShifts: shiftsResult.count || 0,
        openIncidents: incidentsResult.count || 0,
        pendingMedications: marResult.count || 0,
        complianceAlerts: complianceResult.count || 0,
        todayNotes: notesResult.count || 0,
        expiringDBS: dbsResult.count || 0,
      });

      setRecentShifts(recentShiftsResult.data || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Service Users', value: stats.totalServiceUsers, icon: Users, color: 'teal', bgColor: 'bg-teal-50', textColor: 'text-teal-600', borderColor: 'border-teal-200' },
    { label: 'Active Staff', value: stats.activeStaff, icon: UserCheck, color: 'blue', bgColor: 'bg-blue-50', textColor: 'text-blue-600', borderColor: 'border-blue-200' },
    { label: "Today's Shifts", value: stats.todayShifts, icon: Calendar, color: 'green', bgColor: 'bg-green-50', textColor: 'text-green-600', borderColor: 'border-green-200' },
    { label: 'Open Incidents', value: stats.openIncidents, icon: AlertTriangle, color: 'red', bgColor: 'bg-red-50', textColor: 'text-red-600', borderColor: 'border-red-200' },
    { label: 'Pending Medications', value: stats.pendingMedications, icon: Pill, color: 'purple', bgColor: 'bg-purple-50', textColor: 'text-purple-600', borderColor: 'border-purple-200' },
    { label: 'Compliance Alerts', value: stats.complianceAlerts, icon: Clock, color: 'orange', bgColor: 'bg-orange-50', textColor: 'text-orange-600', borderColor: 'border-orange-200' },
    { label: "Today's Notes", value: stats.todayNotes, icon: FileText, color: 'cyan', bgColor: 'bg-cyan-50', textColor: 'text-cyan-600', borderColor: 'border-cyan-200' },
    { label: 'Expiring DBS', value: stats.expiringDBS, icon: TrendingUp, color: 'amber', bgColor: 'bg-amber-50', textColor: 'text-amber-600', borderColor: 'border-amber-200' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Dashboard Overview</h2>
        <p className="text-gray-600">Real-time insights into your care operations</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`${card.bgColor} border ${card.borderColor} rounded-xl p-6 transition hover:shadow-md`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-12 h-12 ${card.bgColor} rounded-lg flex items-center justify-center border ${card.borderColor}`}>
                  <Icon className={`w-6 h-6 ${card.textColor}`} />
                </div>
                <span className={`text-3xl font-bold ${card.textColor}`}>{card.value}</span>
              </div>
              <p className="text-sm font-semibold text-gray-700">{card.label}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Today's Shifts</h3>

        {recentShifts.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No shifts scheduled for today</p>
        ) : (
          <div className="space-y-3">
            {recentShifts.map((shift) => (
              <div
                key={shift.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition"
              >
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">
                    {shift.staff?.full_name || 'Unassigned'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {shift.residents?.full_name || 'General shift'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-teal-600">
                    {shift.start_time} - {shift.end_time}
                  </p>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                    shift.status === 'completed' ? 'bg-green-100 text-green-700' :
                    shift.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {shift.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {stats.complianceAlerts > 0 && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
          <div className="flex">
            <AlertTriangle className="w-6 h-6 text-red-600 mr-3" />
            <div>
              <h3 className="text-sm font-bold text-red-800">Compliance Alerts</h3>
              <p className="text-sm text-red-700 mt-1">
                You have {stats.complianceAlerts} open compliance alert{stats.complianceAlerts !== 1 ? 's' : ''} that require attention.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
