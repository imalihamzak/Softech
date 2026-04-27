import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Eye, Trash2, Download } from 'lucide-react';
import { adminApi } from '../lib/api';
import AdminModal from '../components/AdminModal';
import AdminConfirmDialog from '../components/AdminConfirmDialog';

export default function ApplicationsPage() {
  const qc = useQueryClient();
  const [viewing, setViewing] = useState<any>(null);
  const [pendingDelete, setPendingDelete] = useState<any>(null);

  const { data, isLoading } = useQuery({ queryKey: ['admin-applications'], queryFn: async () => { const r = await adminApi.getApplications({ pageSize: '100' }); return r.data.data; } });
  const statusMut = useMutation({ mutationFn: ({ id, status, notes }: any) => adminApi.updateApplicationStatus(id, { status, notes }), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-applications'] }) });
  const deleteMut = useMutation({ mutationFn: (id: number) => adminApi.deleteApplication(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-applications'] }); setPendingDelete(null); } });

  const statusBadge = (s: string) => {
    const map: Record<string, string> = { unread: 'badge-warning', reviewing: 'badge-info', shortlisted: 'badge-success', rejected: 'badge-danger', hired: 'badge-success' };
    return map[s] || 'badge-info';
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-900">Career Applications</h1><p className="text-gray-500 text-sm mt-1">Review and manage job applications.</p></div>

      {isLoading ? <div className="text-gray-500">Loading...</div> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 text-gray-500">
              <th className="text-left py-3 px-4 font-medium">Name</th>
              <th className="text-left py-3 px-4 font-medium">Position</th>
              <th className="text-left py-3 px-4 font-medium">Experience</th>
              <th className="text-left py-3 px-4 font-medium">Status</th>
              <th className="text-left py-3 px-4 font-medium">Date</th>
              <th className="text-right py-3 px-4 font-medium">Actions</th>
            </tr></thead>
            <tbody>
              {data?.map((item: any) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-900 font-medium">{item.full_name}</td>
                  <td className="py-3 px-4 text-gray-500">{item.position}</td>
                  <td className="py-3 px-4 text-gray-500">{item.experience}</td>
                  <td className="py-3 px-4"><span className={statusBadge(item.status)}>{item.status}</span></td>
                  <td className="py-3 px-4 text-gray-400 text-xs">{item.created_at ? new Date(item.created_at).toLocaleDateString() : '-'}</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button onClick={() => { setViewing(item); if (item.status === 'unread') statusMut.mutate({ id: item.id, status: 'reviewing' }); }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors"><Eye className="w-4 h-4" /></button>
                    <button onClick={() => setPendingDelete(item)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminModal open={Boolean(viewing)} title="Application Details" onClose={() => setViewing(null)} maxWidthClassName="max-w-lg">
        {viewing && (
          <div className="space-y-3 text-sm">
            <div><span className="text-gray-400">Name:</span> <span className="text-gray-900 ml-2">{viewing.full_name}</span></div>
            <div><span className="text-gray-400">Email:</span> <span className="text-gray-900 ml-2">{viewing.email}</span></div>
            {viewing.phone && <div><span className="text-gray-400">Phone:</span> <span className="text-gray-900 ml-2">{viewing.phone}</span></div>}
            <div><span className="text-gray-400">Position:</span> <span className="text-gray-900 ml-2">{viewing.position}</span></div>
            <div><span className="text-gray-400">Experience:</span> <span className="text-gray-900 ml-2">{viewing.experience}</span></div>
            {viewing.linkedin && <div><span className="text-gray-400">LinkedIn:</span> <a href={viewing.linkedin} target="_blank" rel="noopener noreferrer" className="text-accent ml-2 hover:underline">{viewing.linkedin}</a></div>}
            {viewing.portfolio && <div><span className="text-gray-400">Portfolio:</span> <a href={viewing.portfolio} target="_blank" rel="noopener noreferrer" className="text-accent ml-2 hover:underline">{viewing.portfolio}</a></div>}
            {viewing.cover_letter && <div><span className="text-gray-400">Cover Letter:</span><p className="mt-1 rounded-lg bg-gray-100 p-3 text-gray-700">{viewing.cover_letter}</p></div>}
            {viewing.resume_path && (
              <a href={`/assets/resumes/${viewing.resume_path.split('/').pop()}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 btn-secondary text-xs">
                <Download className="w-3.5 h-3.5" /> Download Resume ({viewing.resume_original_name})
              </a>
            )}
            <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-3">
              {['reviewing', 'shortlisted', 'rejected', 'hired'].map(s => (
                <button key={s} onClick={() => { statusMut.mutate({ id: viewing.id, status: s }); setViewing({ ...viewing, status: s }); }} className={`text-xs px-3 py-1.5 rounded-lg capitalize transition-colors ${viewing.status === s ? 'bg-accent text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </AdminModal>
      <AdminConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Application"
        description={pendingDelete ? `Delete the application from ${pendingDelete.full_name}? This action cannot be undone.` : ''}
        confirmLabel="Delete Application"
        isLoading={deleteMut.isPending}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteMut.mutate(pendingDelete.id);
        }}
      />
    </div>
  );
}
