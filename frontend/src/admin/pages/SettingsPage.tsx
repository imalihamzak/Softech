import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { adminApi } from '../lib/api';

export default function SettingsPage() {
  const qc = useQueryClient();
  const [settingsMap, setSettingsMap] = useState<Record<number, string>>({});

  const { data: settings, isLoading } = useQuery({ queryKey: ['admin-settings'], queryFn: async () => { const r = await adminApi.getSettings(); return r.data.data; } });
  const batchMut = useMutation({
    mutationFn: (s: any[]) => adminApi.updateSettings(s),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-settings'] }),
  });

  useEffect(() => {
    if (settings) {
      const map: Record<number, string> = {};
      settings.forEach((s: any) => { map[s.id] = s.value || ''; });
      setSettingsMap(map);
    }
  }, [settings]);

  const handleSaveSettings = () => {
    const updates = Object.entries(settingsMap).map(([id, value]) => ({ id: Number(id), value }));
    batchMut.mutate(updates);
  };

  const grouped = settings ? settings.reduce((acc: Record<string, any[]>, s: any) => {
    const g = s.group || 'general';
    if (!acc[g]) acc[g] = [];
    acc[g].push(s);
    return acc;
  }, {}) : {};

  return (
    <div className="space-y-8">
      <div><h1 className="text-2xl font-bold text-gray-900">Settings</h1><p className="text-gray-500 text-sm mt-1">Manage public site configuration.</p></div>

      {/* Site Settings */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Site Settings</h2>
          <button onClick={handleSaveSettings} disabled={batchMut.isPending} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {batchMut.isPending ? 'Saving...' : 'Save All'}
          </button>
        </div>
        {isLoading ? <div className="text-gray-500">Loading...</div> : (
          <div className="space-y-8">
            {(Object.entries(grouped) as [string, any[]][]).map(([group, items]) => (
              <div key={group}>
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100">{group}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {items.sort((a: any, b: any) => a.sort_order - b.sort_order).map((setting: any) => (
                    <div key={setting.id}>
                      <label className="block text-gray-600 text-sm mb-1">{setting.label}</label>
                      {setting.description && <p className="text-gray-400 text-xs mb-1.5">{setting.description}</p>}
                      {setting.type === 'textarea' ? (
                        <textarea rows={3} value={settingsMap[setting.id] || ''} onChange={e => setSettingsMap(p => ({ ...p, [setting.id]: e.target.value }))} className="input resize-none" />
                      ) : setting.type === 'boolean' ? (
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={settingsMap[setting.id] === '1' || settingsMap[setting.id] === 'true'} onChange={e => setSettingsMap(p => ({ ...p, [setting.id]: e.target.checked ? '1' : '0' }))} className="rounded" />
                          <span className="text-gray-500 text-sm">Enabled</span>
                        </label>
                      ) : (
                        <input type={setting.type === 'number' ? 'number' : 'text'} value={settingsMap[setting.id] || ''} onChange={e => setSettingsMap(p => ({ ...p, [setting.id]: e.target.value }))} className="input" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        {batchMut.isSuccess && <p className="text-green-600 text-sm mt-4">Settings saved successfully!</p>}
      </div>

    </div>
  );
}
