import api from '../api/axios';
import { useToast } from '../context/ToastContext';

/**
 * Shared file operations used across Dashboard, Photos, Documents, Folders, Favorites, and Recent.
 */
export function useFileActions(onRefresh) {
  const { showToast } = useToast();

  const downloadFile = async (file) => {
    try {
      const response = await api.get(`/files/${file._id}/download`, {
        responseType: 'blob',
      });
      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', file.fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      showToast(error.response?.data?.message || 'Download failed', 'error');
    }
  };

  const toggleFavorite = async (file) => {
    try {
      const { data } = await api.patch(`/files/${file._id}/favorite`);
      showToast(data.message, 'success');
      onRefresh?.();
    } catch (error) {
      showToast(error.response?.data?.message || 'Could not update favorite', 'error');
    }
  };

  const renameFile = async (file, newName) => {
    try {
      await api.put(`/files/${file._id}`, { fileName: newName });
      showToast('File renamed', 'success');
      onRefresh?.();
    } catch (error) {
      showToast(error.response?.data?.message || 'Rename failed', 'error');
    }
  };

  const moveFile = async (file, folderId) => {
    try {
      await api.put(`/files/${file._id}`, { folderId: folderId || null });
      showToast('File moved', 'success');
      onRefresh?.();
    } catch (error) {
      showToast(error.response?.data?.message || 'Move failed', 'error');
    }
  };

  const softDeleteFile = async (file) => {
    try {
      await api.delete(`/files/${file._id}`);
      showToast('Moved to Recycle Bin', 'info');
      onRefresh?.();
    } catch (error) {
      showToast(error.response?.data?.message || 'Delete failed', 'error');
    }
  };

  return {
    downloadFile,
    toggleFavorite,
    renameFile,
    moveFile,
    softDeleteFile,
  };
}
