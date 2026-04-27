import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Briefcase, FolderKanban, FileText, Users, MessageSquare, UserCheck, AlertCircle } from 'lucide-react';
import { adminApi } from '../lib/api';

const iconMap: Record<string, any> = {
  services: Briefcase, projects: FolderKanban, blogs: FileText,
  team_members: Users, contacts: MessageSquare, applications: UserCheck,
};

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => { const res = await adminApi.dashboard(); return res.data.data; },
  });

  if (isLoading) return <div className="flex items-center justify-center py-20"><div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" /></div>;

  const counts = data?.counts || {};
  const alerts = data?.alerts || {};
  const chartData = Object.entries(counts).map(([name, value]) => ({ name: name.replace('_', ' '), value }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of your website content and activity.</p>
      </div>

      {(alerts.unread_contacts > 0 || alerts.unread_applications > 0) && (
        <div className="flex flex-wrap gap-4">
          {alerts.unread_contacts > 0 && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-yellow-50 border border-yellow-200">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <span className="text-yellow-700 text-sm font-medium">{alerts.unread_contacts} unread contact(s)</span>
            </div>
          )}
          {alerts.unread_applications > 0 && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-accent-50 border border-accent-200">
              <AlertCircle className="w-5 h-5 text-accent" />
              <span className="text-accent-800 text-sm font-medium">{alerts.unread_applications} unread application(s)</span>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {Object.entries(counts).map(([key, value]) => {
          const Icon = iconMap[key] || Briefcase;
          return (
            <div key={key} className="card text-center">
              <Icon className="w-6 h-6 text-accent mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">{value as number}</div>
              <div className="text-gray-400 text-xs capitalize mt-1">{key.replace('_', ' ')}</div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Content Overview</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
            <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} textAnchor="end" />
            <YAxis stroke="#9ca3af" fontSize={12} />
            <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', color: '#111' }} />
            <Bar dataKey="value" fill="#3A6B0C" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Contacts</h2>
          {data?.recent_contacts?.length > 0 ? (
            <div className="space-y-3">
              {data.recent_contacts.map((c: any) => (
                <div key={c.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <div className="text-sm text-gray-900 font-medium">{c.first_name} {c.last_name}</div>
                    <div className="text-xs text-gray-400">{c.email}</div>
                  </div>
                  <span className={`badge ${c.status === 'unread' ? 'badge-warning' : c.status === 'replied' ? 'badge-success' : 'badge-info'}`}>{c.status}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-gray-400 text-sm">No recent contacts.</p>}
        </div>
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Applications</h2>
          {data?.recent_applications?.length > 0 ? (
            <div className="space-y-3">
              {data.recent_applications.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <div className="text-sm text-gray-900 font-medium">{a.full_name}</div>
                    <div className="text-xs text-gray-400">{a.position}</div>
                  </div>
                  <span className={`badge ${a.status === 'unread' ? 'badge-warning' : a.status === 'shortlisted' ? 'badge-success' : a.status === 'rejected' ? 'badge-danger' : 'badge-info'}`}>{a.status}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-gray-400 text-sm">No recent applications.</p>}
        </div>
      </div>
    </div>
  );
}
