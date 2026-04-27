import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { adminApi } from '../lib/api';
import AdminConfirmDialog from '../components/AdminConfirmDialog';
import { adminPath } from '../lib/paths';

function formatDate(value?: string | null) {
  if (!value) {
    return '-';
  }

  const rawValue = String(value).trim();

  if (!rawValue) {
    return '-';
  }

  const normalizedDate = rawValue.match(/^(\d{4}-\d{2}-\d{2})/)?.[1] || '';

  if (!normalizedDate) {
    const parsedRawDate = new Date(rawValue);
    return Number.isNaN(parsedRawDate.getTime()) ? '-' : parsedRawDate.toLocaleDateString();
  }

  const [year, month, day] = normalizedDate.split('-').map(Number);
  const parsedDate = new Date(year, month - 1, day);

  return Number.isNaN(parsedDate.getTime()) ? '-' : parsedDate.toLocaleDateString();
}

export default function CareerPositionsPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-career-positions'],
    queryFn: async () => {
      const response = await adminApi.getCareerPositions({ pageSize: '100' });
      return response.data.data;
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteCareerPosition(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-career-positions'] });
      setPendingDelete(null);
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Open Positions</h1>
          <p className="text-gray-500 text-sm mt-1">Publish and manage the roles shown on the public careers page.</p>
        </div>
        <button onClick={() => navigate(adminPath('/career-positions/new'))} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Position
        </button>
      </div>

      {isLoading ? (
        <div className="text-gray-500">Loading...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                <th className="text-left py-3 px-4 font-medium">Position</th>
                <th className="text-left py-3 px-4 font-medium">Department</th>
                <th className="text-left py-3 px-4 font-medium">Type</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-left py-3 px-4 font-medium">Deadline</th>
                <th className="text-right py-3 px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.map((item: any) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="font-medium text-gray-900">{item.title}</div>
                    <div className="text-xs text-gray-400 mt-1">
                      {item.location_type || 'remote'}{item.location ? ` • ${item.location}` : ''}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-500">{item.department || '-'}</td>
                  <td className="py-3 px-4 text-gray-500 capitalize">{item.employment_type || '-'}</td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-2">
                      <span className={item.is_active ? 'badge badge-success' : 'badge badge-warning'}>
                        {item.is_active ? 'Active' : 'Hidden'}
                      </span>
                      {item.is_featured && <span className="badge badge-info">Featured</span>}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-500">
                    {formatDate(item.application_deadline)}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => navigate(adminPath(`/career-positions/${item.id}/edit`))}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setPendingDelete(item)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Position"
        description={pendingDelete ? `Delete the open position "${pendingDelete.title}"? This action cannot be undone.` : ''}
        confirmLabel="Delete Position"
        isLoading={deleteMut.isPending}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteMut.mutate(pendingDelete.id);
        }}
      />
    </div>
  );
}
