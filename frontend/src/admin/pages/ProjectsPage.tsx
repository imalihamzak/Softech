import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { adminApi } from '../lib/api';
import AdminConfirmDialog from '../components/AdminConfirmDialog';
import { adminPath } from '../lib/paths';
import { normalizeProjectMedia } from '../../lib/project-media';

export default function ProjectsPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState<any>(null);

  const { data, isLoading } = useQuery({ queryKey: ['admin-projects'], queryFn: async () => { const r = await adminApi.getProjects({ pageSize: '100' }); return r.data.data; } });
  const deleteMut = useMutation({ mutationFn: (id: number) => adminApi.deleteProject(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-projects'] }); setPendingDelete(null); } });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-900">Projects</h1><p className="text-gray-500 text-sm mt-1">Manage your portfolio projects.</p></div>
        <button onClick={() => navigate(adminPath('/projects/new'))} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> Add Project</button>
      </div>

      {isLoading ? <div className="text-gray-500">Loading...</div> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 text-gray-500">
              <th className="text-left py-3 px-4 font-medium">Project</th>
              <th className="text-left py-3 px-4 font-medium">Category</th>
              <th className="text-left py-3 px-4 font-medium">Status</th>
              <th className="text-left py-3 px-4 font-medium">Media</th>
              <th className="text-left py-3 px-4 font-medium">Featured</th>
              <th className="text-right py-3 px-4 font-medium">Actions</th>
            </tr></thead>
            <tbody>
              {data?.map((item: any) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-20 overflow-hidden rounded-xl border border-gray-200 bg-gray-100 shrink-0">
                        {item.main_image ? (
                          <img src={item.main_image} alt={item.title} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[11px] font-medium uppercase tracking-[0.16em] text-gray-400">
                            No Cover
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-gray-900 font-medium">{item.title}</div>
                        <div className="mt-1 line-clamp-2 max-w-md text-xs text-gray-500">{item.short_description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-500">{item.category}</td>
                  <td className="py-3 px-4"><span className={`badge ${item.status === 'completed' ? 'badge-success' : item.status === 'ongoing' ? 'badge-info' : 'badge-warning'}`}>{item.status}</span></td>
                  <td className="py-3 px-4 text-gray-500">
                    {(() => {
                      const media = normalizeProjectMedia(item.images, item.main_image);
                      const imageCount = media.filter((entry) => entry.type === 'image').length;
                      const videoCount = media.filter((entry) => entry.type === 'video').length;
                      return `${imageCount} image${imageCount === 1 ? '' : 's'}${videoCount ? `, ${videoCount} video${videoCount === 1 ? '' : 's'}` : ''}`;
                    })()}
                  </td>
                  <td className="py-3 px-4 text-gray-500">{item.is_featured ? 'Yes' : 'No'}</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button onClick={() => navigate(adminPath(`/projects/${item.id}/edit`))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => setPendingDelete(item)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <AdminConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Project"
        description={pendingDelete ? `Delete the project "${pendingDelete.title}"? This action cannot be undone.` : ''}
        confirmLabel="Delete Project"
        isLoading={deleteMut.isPending}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteMut.mutate(pendingDelete.id);
        }}
      />
    </div>
  );
}
