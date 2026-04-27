import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { adminApi } from '../lib/api';
import AdminConfirmDialog from '../components/AdminConfirmDialog';
import { adminPath } from '../lib/paths';

export default function TeamPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-team'],
    queryFn: async () => {
      const response = await adminApi.getTeam({ pageSize: '100' });
      return response.data.data;
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteTeamMember(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-team'] });
      setPendingDelete(null);
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Members</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your team directory.</p>
        </div>
        <button onClick={() => navigate(adminPath('/team/new'))} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Member
        </button>
      </div>

      {isLoading ? (
        <div className="text-gray-500">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data?.map((item: any) => (
            <div key={item.id} className="card flex flex-col items-center text-center">
              <div className="mb-3 h-16 w-16 overflow-hidden rounded-full border border-gray-200 bg-gray-100">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xl font-bold text-gray-400">{item.name.charAt(0)}</div>
                )}
              </div>
              <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
              <p className="text-xs text-accent">{item.role}</p>
              <span className={`mt-2 ${item.is_active ? 'badge-success' : 'badge-danger'}`}>{item.is_active ? 'Active' : 'Inactive'}</span>
              <div className="mt-1 text-xs capitalize text-gray-400">{String(item.role_level || 'team').replace('_', ' ')}</div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => navigate(adminPath(`/team/${item.id}/edit`))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors">
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setPendingDelete(item)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Team Member"
        description={pendingDelete ? `Delete ${pendingDelete.name} from the team directory? This action cannot be undone.` : ''}
        confirmLabel="Delete Member"
        isLoading={deleteMut.isPending}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            deleteMut.mutate(pendingDelete.id);
          }
        }}
      />
    </div>
  );
}
