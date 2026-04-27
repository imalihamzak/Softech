import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Eye, Trash2 } from 'lucide-react';
import { adminApi } from '../lib/api';
import AdminModal from '../components/AdminModal';
import AdminConfirmDialog from '../components/AdminConfirmDialog';

export default function ContactsPage() {
  const qc = useQueryClient();
  const [viewing, setViewing] = useState<any>(null);
  const [pendingDelete, setPendingDelete] = useState<any>(null);

  const { data, isLoading } = useQuery({ queryKey: ['admin-contacts'], queryFn: async () => { const r = await adminApi.getContacts({ pageSize: '100' }); return r.data.data; } });
  const statusMut = useMutation({ mutationFn: ({ id, status, notes }: any) => adminApi.updateContactStatus(id, { status, notes }), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-contacts'] }); } });
  const deleteMut = useMutation({ mutationFn: (id: number) => adminApi.deleteContact(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-contacts'] }); setPendingDelete(null); } });

  const statusBadge = (s: string) => s === 'unread' ? 'badge-warning' : s === 'replied' ? 'badge-success' : 'badge-info';

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-900">Contact Messages</h1><p className="text-gray-500 text-sm mt-1">Manage incoming inquiries.</p></div>

      {isLoading ? <div className="text-gray-500">Loading...</div> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 text-gray-500">
              <th className="text-left py-3 px-4 font-medium">Name</th>
              <th className="text-left py-3 px-4 font-medium">Email</th>
              <th className="text-left py-3 px-4 font-medium">Service</th>
              <th className="text-left py-3 px-4 font-medium">Status</th>
              <th className="text-left py-3 px-4 font-medium">Date</th>
              <th className="text-right py-3 px-4 font-medium">Actions</th>
            </tr></thead>
            <tbody>
              {data?.map((item: any) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-900 font-medium">{item.first_name} {item.last_name}</td>
                  <td className="py-3 px-4 text-gray-500">{item.email}</td>
                  <td className="py-3 px-4 text-gray-500">{item.service || '-'}</td>
                  <td className="py-3 px-4"><span className={statusBadge(item.status)}>{item.status}</span></td>
                  <td className="py-3 px-4 text-gray-400 text-xs">{item.created_at ? new Date(item.created_at).toLocaleDateString() : '-'}</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button onClick={() => { setViewing(item); if (item.status === 'unread') statusMut.mutate({ id: item.id, status: 'read' }); }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors"><Eye className="w-4 h-4" /></button>
                    <button onClick={() => setPendingDelete(item)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminModal open={Boolean(viewing)} title="Contact Details" onClose={() => setViewing(null)} maxWidthClassName="max-w-lg">
        {viewing && (
          <div className="space-y-3 text-sm">
            <div><span className="text-gray-400">Name:</span> <span className="text-gray-900 ml-2">{viewing.first_name} {viewing.last_name}</span></div>
            <div><span className="text-gray-400">Email:</span> <span className="text-gray-900 ml-2">{viewing.email}</span></div>
            {viewing.company && <div><span className="text-gray-400">Company:</span> <span className="text-gray-900 ml-2">{viewing.company}</span></div>}
            {viewing.service && <div><span className="text-gray-400">Service:</span> <span className="text-gray-900 ml-2">{viewing.service}</span></div>}
            {viewing.budget && <div><span className="text-gray-400">Budget:</span> <span className="text-gray-900 ml-2">{viewing.budget}</span></div>}
            <div><span className="text-gray-400">Message:</span><p className="mt-1 rounded-lg bg-gray-100 p-3 text-gray-700">{viewing.message}</p></div>
            <div className="flex gap-2 pt-3">
              <button onClick={() => { statusMut.mutate({ id: viewing.id, status: 'read' }); setViewing({ ...viewing, status: 'read' }); }} className={`btn-secondary text-xs ${viewing.status === 'read' ? 'opacity-50' : ''}`}>Mark Read</button>
              <button onClick={() => { statusMut.mutate({ id: viewing.id, status: 'replied' }); setViewing({ ...viewing, status: 'replied' }); }} className={`btn-primary text-xs ${viewing.status === 'replied' ? 'opacity-50' : ''}`}>Mark Replied</button>
            </div>
          </div>
        )}
      </AdminModal>
      <AdminConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Contact"
        description={pendingDelete ? `Delete the message from ${pendingDelete.first_name} ${pendingDelete.last_name}? This action cannot be undone.` : ''}
        confirmLabel="Delete Message"
        isLoading={deleteMut.isPending}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteMut.mutate(pendingDelete.id);
        }}
      />
    </div>
  );
}
