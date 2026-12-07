import { useCallback, useEffect, useState } from 'react';
import { FileText, LayoutGrid, List, Search, UploadCloud } from 'lucide-react';
import api from '../api/axios';
import FileCard from '../components/files/FileCard';
import FileModals from '../components/files/FileModals';
import EmptyState from '../components/common/EmptyState';
import { useFileActions } from '../hooks/useFileActions';

const DOC_EXTENSIONS = ['', '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.txt'];

export default function DocumentsPage({ onOpenUpload, refreshTrigger }) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  const [search, setSearch] = useState('');
  const [extension, setExtension] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1 });

  const [previewFile, setPreviewFile] = useState(null);
  const [shareFile, setShareFile] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [moveTarget, setMoveTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/files', {
        params: {
          fileType: 'document',
          search: search || undefined,
          extension: extension || undefined,
          page,
          limit: 12,
        },
      });
      setDocs(data.files);
      setPagination(data.pagination);
    } finally {
      setLoading(false);
    }
  }, [search, extension, page]);

  useEffect(() => {
    fetchDocs();
  }, [fetchDocs, refreshTrigger]);

  const actions = useFileActions(fetchDocs);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Documents</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            PDF, DOC, DOCX, XLS, XLSX &amp; TXT files
          </p>
        </div>
        <button
          onClick={onOpenUpload}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
        >
          <UploadCloud className="w-4 h-4" />
          Upload Documents
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search documents..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={extension}
          onChange={(e) => {
            setPage(1);
            setExtension(e.target.value);
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm"
        >
          {DOC_EXTENSIONS.map((ext) => (
            <option key={ext || 'all'} value={ext}>
              {ext ? ext.toUpperCase().replace('.', '') : 'All Formats'}
            </option>
          ))}
        </select>

        <div className="flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
          <button
            onClick={() => setView('list')}
            className={`p-1.5 rounded-lg ${view === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}
            title="List view"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('grid')}
            className={`p-1.5 rounded-lg ${view === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}
            title="Grid view"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : docs.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No documents found"
          description="Upload PDFs, Word docs, spreadsheets, or text files."
          action={
            <button
              onClick={onOpenUpload}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium"
            >
              Upload Documents
            </button>
          }
        />
      ) : (
        <>
          <div
            className={
              view === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'
                : 'space-y-2.5'
            }
          >
            {docs.map((doc) => (
              <FileCard
                key={doc._id}
                file={doc}
                view={view}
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

          {pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-3 py-1.5 text-sm text-slate-500">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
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
