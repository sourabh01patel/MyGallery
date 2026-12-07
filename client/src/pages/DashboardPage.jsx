import { useCallback, useEffect, useState } from 'react';
import { FileText, Files, HardDrive, Image, Star, UploadCloud } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatBytes } from '../utils/format';
import FileCard from '../components/files/FileCard';
import FileModals from '../components/files/FileModals';
import { useFileActions } from '../hooks/useFileActions';

export default function DashboardPage({ onOpenUpload, refreshTrigger }) {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const [previewFile, setPreviewFile] = useState(null);
  const [shareFile, setShareFile] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [moveTarget, setMoveTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    try {
      const { data } = await api.get('/storage/analytics');
      setAnalytics(data.analytics);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics, refreshTrigger]);

  const actions = useFileActions(fetchAnalytics);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const usedPct = analytics?.storageQuota
    ? Math.min(100, Math.round((analytics.storageUsed / analytics.storageQuota) * 100))
    : 0;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-linear-to-r from-indigo-600 to-violet-600 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {user?.name}</h1>
          <p className="text-indigo-100 text-sm mt-1">
            Your private cloud vault is synced and ready.
          </p>
        </div>
        <button
          onClick={onOpenUpload}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-700 font-semibold text-sm hover:bg-indigo-50 shrink-0"
        >
          <UploadCloud className="w-4 h-4" />
          Upload Files
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Files} label="Total Files" value={analytics?.totalFiles ?? 0} color="indigo" />
        <StatCard icon={Image} label="Total Photos" value={analytics?.totalPhotos ?? 0} color="emerald" />
        <StatCard icon={FileText} label="Total Documents" value={analytics?.totalDocuments ?? 0} color="amber" />
        <StatCard
          icon={HardDrive}
          label="Available Storage"
          value={formatBytes(analytics?.availableStorage ?? 0)}
          sub={`${formatBytes(analytics?.storageUsed ?? 0)} used`}
          color="violet"
        />
      </div>

      {/* Storage Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold">Storage Usage</h2>
            <span className="text-xs font-medium text-slate-500">
              {formatBytes(analytics?.storageUsed)} / {formatBytes(analytics?.storageQuota)} ({usedPct}%)
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
            <div
              className="bg-emerald-500 h-full"
              style={{
                width: `${analytics?.storageQuota ? (analytics.photosBytes / analytics.storageQuota) * 100 : 0}%`,
              }}
              title="Photos"
            />
            <div
              className="bg-amber-500 h-full"
              style={{
                width: `${analytics?.storageQuota ? (analytics.documentsBytes / analytics.storageQuota) * 100 : 0}%`,
              }}
              title="Documents"
            />
          </div>
          <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Photos ({formatBytes(analytics?.photosBytes)})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              Documents ({formatBytes(analytics?.documentsBytes)})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              Trash ({analytics?.trashCount ?? 0} items • {formatBytes(analytics?.trashBytes)})
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <h2 className="text-base font-semibold mb-3">By File Format</h2>
          {analytics?.extensionBreakdown?.length > 0 ? (
            <div className="space-y-2.5">
              {analytics.extensionBreakdown.slice(0, 5).map((item) => (
                <div key={item.extension} className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                    {item.extension.replace('.', '')}
                  </span>
                  <span className="text-slate-500">{item.count} file(s)</span>
                  <span className="font-medium">{formatBytes(item.totalBytes)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">Upload files to see format analytics.</p>
          )}
        </div>
      </div>

      {/* Recent Uploads */}
      <section>
        <h2 className="text-lg font-semibold mb-3">Recent Uploads</h2>
        {analytics?.recentFiles?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {analytics.recentFiles.map((file) => (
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
        ) : (
          <p className="text-sm text-slate-500">No files uploaded yet.</p>
        )}
      </section>

      {/* Favorites Preview */}
      {analytics?.favoriteFiles?.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Star className="w-4 h-4 text-amber-500 fill-current" />
            <h2 className="text-lg font-semibold">Favorites</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {analytics.favoriteFiles.map((file) => (
              <FileCard
                key={file._id}
                file={file}
                view="list"
                onPreview={setPreviewFile}
                onDownload={actions.downloadFile}
                onToggleFavorite={actions.toggleFavorite}
                onRename={setRenameTarget}
                onShare={setShareFile}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        </section>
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

function StatCard({ icon: Icon, label, value, sub, color }) {
  const colorMap = {
    indigo: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400',
    emerald: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
    amber: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
    violet: 'bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400',
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${colorMap[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
        {sub && <p className="text-xs text-slate-400">{sub}</p>}
      </div>
    </div>
  );
}
