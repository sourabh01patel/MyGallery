import { useRef, useState } from 'react';
import { UploadCloud, X, FileText, Image as ImageIcon } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { formatBytes } from '../../utils/format';

export default function UploadDropzone({ open, onClose, folderId = null, onUploaded }) {
  const inputRef = useRef(null);
  const { showToast } = useToast();
  const { refreshProfile } = useAuth();
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  if (!open) return null;

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    setSelectedFiles((prev) => [...prev, ...incoming].slice(0, 10));
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    const formData = new FormData();
    selectedFiles.forEach((f) => formData.append('files', f));
    if (folderId) {
      formData.append('folderId', folderId);
    }

    setUploading(true);
    setProgress(0);
    try {
      const { data } = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });

      if (data.uploaded?.length > 0) {
        showToast(`${data.uploaded.length} file(s) uploaded`, 'success');
      }
      if (data.duplicates?.length > 0) {
        showToast(
          `${data.duplicates.length} duplicate file(s) skipped`,
          'info'
        );
      }

      await refreshProfile();
      setSelectedFiles([]);
      onUploaded?.(data.uploaded || []);
      onClose();
    } catch (error) {
      showToast(error.response?.data?.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Upload to MyVault
          </h2>
          <button
            onClick={onClose}
            disabled={uploading}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            addFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className={`cursor-pointer border-2 border-dashed rounded-2xl p-8 text-center transition ${
            dragActive
              ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
              : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400'
          }`}
        >
          <UploadCloud className="w-10 h-10 mx-auto text-indigo-600 dark:text-indigo-400 mb-3" />
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            Drag & drop photos or documents here, or click to browse
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            JPG, PNG, WEBP, PDF, DOC, DOCX, XLS, XLSX, TXT (max 10 MB each, up to 10 files)
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.xls,.xlsx,.txt"
            onChange={(e) => addFiles(e.target.files)}
          />
        </div>

        {selectedFiles.length > 0 && (
          <div className="mt-4 max-h-44 overflow-y-auto space-y-2">
            {selectedFiles.map((file, idx) => {
              const isImage = file.type.startsWith('image/');
              return (
                <div
                  key={`${file.name}-${idx}`}
                  className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isImage ? (
                      <ImageIcon className="w-4 h-4 text-indigo-500 shrink-0" />
                    ) : (
                      <FileText className="w-4 h-4 text-amber-500 shrink-0" />
                    )}
                    <span className="truncate text-slate-800 dark:text-slate-200">{file.name}</span>
                    <span className="text-xs text-slate-400 shrink-0">{formatBytes(file.size)}</span>
                  </div>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => removeFile(idx)}
                    className="text-slate-400 hover:text-red-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {uploading && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Uploading...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-indigo-600 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={uploading}
            className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading || selectedFiles.length === 0}
            className="px-4 py-2 text-sm font-medium rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : `Upload (${selectedFiles.length})`}
          </button>
        </div>
      </div>
    </div>
  );
}
