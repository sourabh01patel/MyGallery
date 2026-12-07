import { useCallback, useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import api from '../api/axios';
import FileCard from '../components/files/FileCard';
import FileModals from '../components/files/FileModals';
import EmptyState from '../components/common/EmptyState';
import { useFileActions } from '../hooks/useFileActions';

export default function RecentPage({ refreshTrigger }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  const [previewFile, setPreviewFile] = useState(null);
  const [shareFile, setShareFile] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [moveTarget, setMoveTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchRecent = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/files', {
        params: { sortBy: 'createdAt', order: 'desc', limit: 24 },
      });
      setFiles(data.files || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecent();
  }, [fetchRecent, refreshTrigger]);

  const actions = useFileActions(fetchRecent);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Recent Uploads</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Your latest photos and documents
        </p>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : files.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No recent files"
          description="Uploaded files will appear here in chronological order."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {files.map((file) => (
            <FileCard
              key={file._id}
              file={file}
              onPreview={setPreviewFile}
              onDownload={actions.downloadFile}
              onToggleFavorite={actions.toggleFavorite}
              onRename={setRenameTarget}
              onMove={setMoveTarget}
              onShare={setShareFile}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <FileModals
        previewFile={previewFile}
        setPreviewFile={setPreviewFile}
        shareFile={shareFile}
        setShareFile={setShareFile}
        renameTarget={renameTarget}
        setRenameTarget={setRenameTarget}
        moveTarget={moveTarget}
        setMoveTarget={setMoveTarget}
        deleteTarget={deleteTarget}
        setDeleteTarget={setDeleteTarget}
        actions={actions}
      />
    </div>
  );
}
