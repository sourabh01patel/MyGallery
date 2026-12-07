import {
  Download,
  Edit3,
  Eye,
  FileText,
  FolderInput,
  Share2,
  Star,
  Trash2,
} from 'lucide-react';
import { formatBytes, formatDate } from '../../utils/format';

export default function FileCard({
  file,
  view = 'grid',
  onPreview,
  onDownload,
  onToggleFavorite,
  onRename,
  onMove,
  onShare,
  onDelete,
}) {
  const isPhoto = file.fileType === 'photo';

  if (view === 'list') {
    return (
      <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition">
        <div
          onClick={() => onPreview?.(file)}
          className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
        >
          {isPhoto ? (
            <img
              src={file.fileUrl}
              alt={file.fileName}
              className="w-10 h-10 rounded-lg object-cover shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
              {file.fileName}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {file.extension?.toUpperCase()} • {formatBytes(file.fileSize)} • {formatDate(file.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <ActionButtons
            file={file}
            onPreview={onPreview}
            onDownload={onDownload}
            onToggleFavorite={onToggleFavorite}
            onRename={onRename}
            onMove={onMove}
            onShare={onShare}
            onDelete={onDelete}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition flex flex-col">
      <div
        onClick={() => onPreview?.(file)}
        className="relative aspect-4/3 bg-slate-100 dark:bg-slate-800 cursor-pointer overflow-hidden flex items-center justify-center"
      >
        {isPhoto ? (
          <img
            src={file.fileUrl}
            alt={file.fileName}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-amber-600 dark:text-amber-400">
            <FileText className="w-10 h-10" />
            <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950">
              {file.extension?.replace('.', '')}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite?.(file);
          }}
          className={`absolute top-2.5 right-2.5 p-1.5 rounded-full backdrop-blur-xs transition ${
            file.isFavorite
              ? 'bg-amber-500 text-white'
              : 'bg-black/40 text-white opacity-0 group-hover:opacity-100'
          }`}
          title={file.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Star className={`w-3.5 h-3.5 ${file.isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-3 flex-1 flex flex-col justify-between gap-2">
        <div>
          <p
            className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate"
            title={file.fileName}
          >
            {file.fileName}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {formatBytes(file.fileSize)} • {formatDate(file.createdAt)}
          </p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
          <ActionButtons
            file={file}
            onPreview={onPreview}
            onDownload={onDownload}
            onToggleFavorite={onToggleFavorite}
            onRename={onRename}
            onMove={onMove}
            onShare={onShare}
            onDelete={onDelete}
          />
        </div>
      </div>
    </div>
  );
}

function ActionButtons({
  file,
  onPreview,
  onDownload,
  onToggleFavorite,
  onRename,
  onMove,
  onShare,
  onDelete,
}) {
  return (
    <>
      <button
        type="button"
        onClick={() => onPreview?.(file)}
        className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
        title="Preview"
      >
        <Eye className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => onDownload?.(file)}
        className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
        title="Download"
      >
        <Download className="w-4 h-4" />
      </button>
      {onToggleFavorite && (
        <button
          type="button"
          onClick={() => onToggleFavorite(file)}
          className={`p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 ${
            file.isFavorite ? 'text-amber-500' : 'text-slate-500 hover:text-amber-500'
          }`}
          title="Favorite"
        >
          <Star className={`w-4 h-4 ${file.isFavorite ? 'fill-current' : ''}`} />
        </button>
      )}
      {onRename && (
        <button
          type="button"
          onClick={() => onRename(file)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
          title="Rename"
        >
          <Edit3 className="w-4 h-4" />
        </button>
      )}
      {onMove && (
        <button
          type="button"
          onClick={() => onMove(file)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
          title="Move to folder"
        >
          <FolderInput className="w-4 h-4" />
        </button>
      )}
      {onShare && (
        <button
          type="button"
          onClick={() => onShare(file)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
          title="Share link"
        >
          <Share2 className="w-4 h-4" />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(file)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
          title="Move to Recycle Bin"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </>
  );
}
