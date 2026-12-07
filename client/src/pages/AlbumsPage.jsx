import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, BookImage, Plus, Search, Trash2, X } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import FilePreviewModal from '../components/files/FilePreviewModal';
import { useFileActions } from '../hooks/useFileActions';

export default function AlbumsPage() {
  const { showToast } = useToast();
  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [addPhotoModal, setAddPhotoModal] = useState(false);
  const [availablePhotos, setAvailablePhotos] = useState([]);
  const [selectedPhotoIds, setSelectedPhotoIds] = useState([]);
  const [previewFile, setPreviewFile] = useState(null);

  const actions = useFileActions();

  const fetchAlbums = useCallback(async () => {
    const { data } = await api.get('/albums', {
      params: { search: search || undefined },
    });
    setAlbums(data.albums);
  }, [search]);

  const openAlbum = async (albumId) => {
    const { data } = await api.get(`/albums/${albumId}`);
    setSelectedAlbum(data.album);
  };

  useEffect(() => {
    fetchAlbums();
  }, [fetchAlbums]);

  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await api.post('/albums', { name: newName.trim() });
      showToast('Album created', 'success');
      setNewName('');
      setShowCreate(false);
      fetchAlbums();
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not create album', 'error');
    }
  };

  const handleDeleteAlbum = async () => {
    try {
      await api.delete(`/albums/${deleteTarget._id}`);
      showToast('Album deleted', 'info');
      setDeleteTarget(null);
      if (selectedAlbum?._id === deleteTarget._id) setSelectedAlbum(null);
      fetchAlbums();
    } catch (error) {
      showToast(error.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const openAddPhotos = async () => {
    const { data } = await api.get('/files', { params: { fileType: 'photo', limit: 50 } });
    setAvailablePhotos(data.files || []);
    setSelectedPhotoIds([]);
    setAddPhotoModal(true);
  };

  const handleAddPhotos = async () => {
    if (selectedPhotoIds.length === 0) return;
    try {
      const { data } = await api.post(`/albums/${selectedAlbum._id}/photos`, {
        photoIds: selectedPhotoIds,
      });
      setSelectedAlbum(data.album);
      setAddPhotoModal(false);
      showToast('Photos added to album', 'success');
      fetchAlbums();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to add photos', 'error');
    }
  };

  const handleRemovePhoto = async (photoId) => {
    try {
      const { data } = await api.delete(`/albums/${selectedAlbum._id}/photos/${photoId}`);
      setSelectedAlbum(data.album);
      showToast('Photo removed from album', 'info');
      fetchAlbums();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to remove photo', 'error');
    }
  };

  if (selectedAlbum) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedAlbum(null)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-bold">{selectedAlbum.name}</h1>
              <p className="text-sm text-slate-500">
                {selectedAlbum.photos?.length || 0} photo(s)
              </p>
            </div>
          </div>

          <button
            onClick={openAddPhotos}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Photos
          </button>
        </div>

        {selectedAlbum.photos?.length === 0 ? (
          <EmptyState
            icon={BookImage}
            title="Album is empty"
            description="Add photos from your MyVault gallery to this album."
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {selectedAlbum.photos.map((photo) => (
              <div
                key={photo._id}
                className="group relative aspect-4/3 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800"
              >
                <img
                  src={photo.fileUrl}
                  alt={photo.fileName}
                  onClick={() => setPreviewFile(photo)}
                  className="w-full h-full object-cover cursor-pointer"
                />
                <button
                  onClick={() => handleRemovePhoto(photo._id)}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition"
                  title="Remove from album"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {addPhotoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold">Select Photos to Add</h3>
                <button onClick={() => setAddPhotoModal(false)}>
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-80 overflow-y-auto">
                {availablePhotos.map((photo) => {
                  const checked = selectedPhotoIds.includes(photo._id);
                  return (
                    <button
                      type="button"
                      key={photo._id}
                      onClick={() =>
                        setSelectedPhotoIds((prev) =>
                          checked ? prev.filter((id) => id !== photo._id) : [...prev, photo._id]
                        )
                      }
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 ${
                        checked ? 'border-indigo-600 ring-2 ring-indigo-500/40' : 'border-transparent'
                      }`}
                    >
                      <img src={photo.fileUrl} alt={photo.fileName} className="w-full h-full object-cover" />
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex justify-end gap-3">
                <button
                  onClick={() => setAddPhotoModal(false)}
                  className="px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddPhotos}
                  disabled={selectedPhotoIds.length === 0}
                  className="px-4 py-2 text-sm font-medium rounded-xl bg-indigo-600 text-white disabled:opacity-50"
                >
                  Add ({selectedPhotoIds.length})
                </button>
              </div>
            </div>
          </div>
        )}

        <FilePreviewModal
          file={previewFile}
          onClose={() => setPreviewFile(null)}
          onDownload={actions.downloadFile}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Photo Albums</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Organize your memories into curated collections
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          New Album
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search albums..."
          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm outline-none focus:border-indigo-500"
        />
      </div>

      {albums.length === 0 ? (
        <EmptyState
          icon={BookImage}
          title="No albums yet"
          description="Create an album to group related photos together."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {albums.map((album) => {
            const cover = album.photos?.[0]?.fileUrl;
            return (
              <div
                key={album._id}
                onClick={() => openAlbum(album._id)}
                className="cursor-pointer group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-indigo-400 transition"
              >
                <div className="aspect-16/10 bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                  {cover ? (
                    <img src={cover} alt={album.name} className="w-full h-full object-cover" />
                  ) : (
                    <BookImage className="w-10 h-10 text-slate-400" />
                  )}
                </div>
                <div className="p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-sm">{album.name}</h3>
                    <p className="text-xs text-slate-500">{album.photos?.length || 0} photo(s)</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTarget(album);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500"
                    title="Delete album"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateAlbum}
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4"
          >
            <h3 className="text-base font-semibold">Create New Album</h3>
            <input
              type="text"
              required
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Summer Trip 2026"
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Album?"
        message={`Delete "${deleteTarget?.name}"? Your photos will remain safe in your Photos library.`}
        confirmLabel="Delete Album"
        danger
        onConfirm={handleDeleteAlbum}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
