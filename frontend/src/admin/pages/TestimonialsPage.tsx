import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Star } from 'lucide-react';
import { adminApi } from '../lib/api';
import AdminConfirmDialog from '../components/AdminConfirmDialog';
import { adminPath } from '../lib/paths';

export default function TestimonialsPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-testimonials'],
    queryFn: async () => {
      const response = await adminApi.getTestimonials({ pageSize: '100' });
      return response.data.data;
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteTestimonial(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-testimonials'] });
      setPendingDelete(null);
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Testimonials</h1>
          <p className="mt-1 text-sm text-gray-500">Manage client testimonials.</p>
        </div>
        <button onClick={() => navigate(adminPath('/testimonials/new'))} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      {isLoading ? (
        <div className="text-gray-500">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data?.map((item: any) => (
            <div key={item.id} className="card">
              <div className="mb-3 flex items-center gap-1">
                {Array.from({ length: item.rating }).map((_, index) => (
                  <Star key={index} className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <p className="mb-4 line-clamp-3 text-sm italic text-gray-600">"{item.text}"</p>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-gray-900">{item.name}</div>
                  <div className="text-xs text-gray-400">
                    {item.title}
                    {item.company ? `, ${item.company}` : ''}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => navigate(adminPath(`/testimonials/${item.id}/edit`))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setPendingDelete(item)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Testimonial"
        description={pendingDelete ? `Delete the testimonial from ${pendingDelete.name}? This action cannot be undone.` : ''}
        confirmLabel="Delete Testimonial"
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
