import AdminModal from './AdminModal';

type AdminConfirmDialogProps = {
  open: boolean;
  title?: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export default function AdminConfirmDialog({
  open,
  title = 'Confirm Action',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isLoading = false,
  onConfirm,
  onClose,
}: AdminConfirmDialogProps) {
  return (
    <AdminModal open={open} title={title} onClose={isLoading ? () => undefined : onClose} maxWidthClassName="max-w-md">
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-gray-600">{description}</p>
        <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
          <button type="button" onClick={onClose} disabled={isLoading} className="btn-secondary disabled:opacity-50">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="inline-flex items-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
          >
            {isLoading ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </AdminModal>
  );
}
