import { Download, FileText, X } from 'lucide-react';
import { formatBytes, formatDate } from '../../utils/format';

export default function FilePreviewModal({ file, onClose, onDownload }) {
  if (!file) return null;

  const isPhoto = file.fileType === 'photo';
  const isPdf = file.extension === '.pdf' || file.mimeType === 'application/pdf';

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/85 backdrop-blur-xs">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-slate-950/80 border-b border-slate-800 text-white">
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-medium truncate">{file.fileName}</h3>
          <p className="text-xs text-slate-400">
            {formatBytes(file.fileSize)} • {formatDate(file.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onDownload && (
            <button
              onClick={() => onDownload(file)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs sm:text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          )}
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-300 hover:bg-slate-800"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
        {isPhoto ? (
          <img
            src={file.fileUrl}
            alt={file.fileName}
            className="max-h-full max-w-full object-contain rounded-lg shadow-2xl"
          />
        ) : isPdf ? (
          <iframe
            src={file.fileUrl}
            title={file.fileName}
            className="w-full max-w-5xl h-[82vh] rounded-xl bg-white"
          />
        ) : (
          <div className="text-center text-slate-200 max-w-md p-8 rounded-2xl bg-slate-900 border border-slate-800">
            <FileText className="w-12 h-12 mx-auto text-amber-400 mb-3" />
            <p className="font-medium text-base mb-1">{file.fileName}</p>
            <p className="text-sm text-slate-400 mb-5">
              Inline browser preview is available for photos and PDFs. Download this file to open it locally.
            </p>
            {onDownload && (
              <button
                onClick={() => onDownload(file)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-medium"
              >
                <Download className="w-4 h-4" />
                Download File
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
