import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { adminApi } from '../lib/api';
import AdminConfirmDialog from '../components/AdminConfirmDialog';
import { adminPath } from '../lib/paths';

export default function BlogsPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-blogs'],
    queryFn: async () => {
      const response = await adminApi.getBlogs({ pageSize: '100' });
      return response.data.data;
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteBlog(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-blogs'] });
      setPendingDelete(null);
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Blog Posts</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your blog content.</p>
        </div>
        <button onClick={() => navigate(adminPath('/blogs/new'))} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Post
        </button>
      </div>

      {isLoading ? (
        <div className="text-gray-500">Loading...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                <th className="px-4 py-3 text-left font-medium">Title</th>
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Author</th>
                <th className="px-4 py-3 text-left font-medium">Featured</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.map((item: any) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900 max-w-xs truncate">{item.title}</div>
                    <div className="mt-1 line-clamp-2 max-w-md text-xs text-gray-500">{item.excerpt}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{item.category}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${item.status === 'published' ? 'badge-success' : item.status === 'draft' ? 'badge-warning' : 'badge-danger'}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{item.author}</td>
                  <td className="px-4 py-3 text-gray-500">{item.is_featured ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => navigate(adminPath(`/blogs/${item.id}/edit`))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => setPendingDelete(item)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors">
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
        title="Delete Blog Post"
        description={pendingDelete ? `Delete the blog post "${pendingDelete.title}"? This action cannot be undone.` : ''}
        confirmLabel="Delete Post"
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
