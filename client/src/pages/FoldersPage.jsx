import { useCallback, useEffect, useState } from 'react';
import { ChevronRight, Edit3, Folder, FolderPlus, Home, Search, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import FileCard from '../components/files/FileCard';
import FileModals from '../components/files/FileModals';
import RenameModal from '../components/files/RenameModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { useFileActions } from '../hooks/useFileActions';

export default function FoldersPage({ refreshTrigger }) {
  const { showToast } = useToast();
  const [breadcrumbs, setBreadcrumbs] = useState([]); // [{ _id, name }]
  const currentFolderId = breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1]._id : null;

  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renameFolderTarget, setRenameFolderTarget] = useState(null);
  const [deleteFolderTarget, setDeleteFolderTarget] = useState(null);

  const [previewFile, setPreviewFile] = useState(null);
  const [shareFile, setShareFile] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [moveTarget, setMoveTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchContents = useCallback(async () => {
    const parentParam = currentFolderId || 'root';
    const [foldersRes, filesRes] = await Promise.all([
      api.get('/folders', {
        params: {
          parentId: search ? undefined : parentParam,
          search: search || undefined,
        },
      }),
      api.get('/files', {
        params: {
          folderId: parentParam,
          search: search || undefined,
          limit: 50,
        },
      }),
    ]);
    setFolders(foldersRes.data.folders || []);
    setFiles(filesRes.data.files || []);
  }, [currentFolderId, search]);

  useEffect(() => {
    fetchContents();
  }, [fetchContents, refreshTrigger]);

  const actions = useFileActions(fetchContents);

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    try {
      await api.post('/folders', {
        name: newFolderName.trim(),
        parentId: currentFolderId,
      });
      showToast('Folder created', 'success');
      setNewFolderName('');
      setShowCreate(false);
      fetchContents();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to create folder', 'error');
    }
  };

  const handleRenameFolder = async (name) => {
    try {
      await api.put(`/folders/${renameFolderTarget._id}`, { name });
      showToast('Folder renamed', 'success');
      setRenameFolderTarget(null);
      fetchContents();
    } catch (error) {
      showToast(error.response?.data?.message || 'Rename failed', 'error');
    }
  };

  const handleDeleteFolder = async () => {
    try {
      await api.delete(`/folders/${deleteFolderTarget._id}`);
      showToast('Folder deleted; items moved to parent', 'info');
      setDeleteFolderTarget(null);
      fetchContents();
    } catch (error) {
      showToast(error.response?.data?.message || 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Folders</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Organize photos and documents into nested folders
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
        >
          <FolderPlus className="w-4 h-4" />
          New Folder
        </button>
      </div>

      {/* Breadcrumbs & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 text-sm flex-wrap">
          <button
            onClick={() => setBreadcrumbs([])}
            className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
          >
            <Home className="w-4 h-4" />
            Root
          </button>
          {breadcrumbs.map((crumb, idx) => (
            <div key={crumb._id} className="flex items-center gap-1">
              <ChevronRight className="w-4 h-4 text-slate-400" />
              <button
                onClick={() => setBreadcrumbs(breadcrumbs.slice(0, idx + 1))}
                className="px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
              >
                {crumb.name}
              </button>
            </div>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search folders & files..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Folders Grid */}
      {folders.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {folders.map((folder) => (
            <div
              key={folder._id}
              onClick={() => {
                setSearch('');
                setBreadcrumbs((prev) => [...prev, { _id: folder._id, name: folder.name }]);
              }}
              className="cursor-pointer flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Folder className="w-5 h-5 text-indigo-500 fill-indigo-500/20 shrink-0" />
                <span className="text-sm font-medium truncate">{folder.name}</span>
              </div>
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setRenameFolderTarget(folder)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setDeleteFolderTarget(folder)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Files inside current folder */}
      {files.length > 0 ? (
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
      ) : folders.length === 0 ? (
        <EmptyState
          icon={Folder}
          title="This folder is empty"
          description="Create a subfolder or move files into this folder."
        />
      ) : null}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateFolder}
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4"
          >
            <h3 className="text-base font-semibold">New Folder</h3>
            <input
              type="text"
              required
              autoFocus
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="e.g. Tax Documents"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm outline-none focus:border-indigo-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium rounded-xl bg-indigo-600 text-white"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      <RenameModal
        open={Boolean(renameFolderTarget)}
        initialName={renameFolderTarget?.name || ''}
        title="Rename Folder"
        onSave={handleRenameFolder}
        onClose={() => setRenameFolderTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteFolderTarget)}
        title="Delete Folder?"
        message={`Delete "${deleteFolderTarget?.name}"? Any files inside will be safely moved up to the parent folder.`}
        confirmLabel="Delete Folder"
        danger
        onConfirm={handleDeleteFolder}
        onCancel={() => setDeleteFolderTarget(null)}
      />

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
