import { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatBytes, formatDate } from '../utils/format';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';

export default function TrashPage() {
  const { refreshProfile } = useAuth();
  const { showToast } = useToast();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [permDeleteTarget, setPermDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTrash = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/trash');
      setFiles(data.files || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrash();
  }, [fetchTrash]);

  const handleRestore = async (file) => {
    try {
      await api.patch(`/files/${file._id}/restore`);
      showToast(`"${file.fileName}" restored`, 'success');
      fetchTrash();
    } catch (error) {
      showToast(error.response?.data?.message || 'Restore failed', 'error');
    }
  };

  const handlePermanentDelete = async () => {
    if (!permDeleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/files/${permDeleteTarget._id}/permanent`);
      showToast('File permanently deleted and storage reclaimed', 'info');
      setPermDeleteTarget(null);
      await refreshProfile();
      fetchTrash();
    } catch (error) {
      showToast(error.response?.data?.message || 'Permanent delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Recycle Bin</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Restore deleted items or remove them permanently to free storage
        </p>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : files.length === 0 ? (
        <EmptyState
          icon={Trash2}
          title="Recycle Bin is empty"
          description="Deleted photos and documents will appear here until permanently removed."
        />
      ) : (
        <div className="space-y-2.5">
          {files.map((file) => (
            <div
              key={file._id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{file.fileName}</p>
                <p className="text-xs text-slate-500">
                  {file.fileType} • {formatBytes(file.fileSize)} • Deleted {formatDate(file.deletedAt)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleRestore(file)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore
                </button>
                <button
                  onClick={() => setPermDeleteTarget(file)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Forever
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(permDeleteTarget)}
        title="Permanently Delete File?"
        message={`"${permDeleteTarget?.fileName}" will be permanently erased from cloud storage and cannot be recovered.`}
        confirmLabel="Delete Forever"
        danger
        loading={deleting}
        onConfirm={handlePermanentDelete}
        onCancel={() => setPermDeleteTarget(null)}
      />
    </div>
  );
}
