import { useCallback, useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import api from '../api/axios';
import FileCard from '../components/files/FileCard';
import FileModals from '../components/files/FileModals';
import EmptyState from '../components/common/EmptyState';
import { useFileActions } from '../hooks/useFileActions';

export default function FavoritesPage({ refreshTrigger }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  const [previewFile, setPreviewFile] = useState(null);
  const [shareFile, setShareFile] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [moveTarget, setMoveTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchFavorites = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/favorites');
      setFiles(data.files || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites, refreshTrigger]);

  const actions = useFileActions(fetchFavorites);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Favorites</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Your starred photos and important documents
        </p>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : files.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No favorites yet"
          description="Click the star icon on any photo or document to pin it here."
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
