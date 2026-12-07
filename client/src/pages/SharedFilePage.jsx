import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download, FileText, HardDrive } from 'lucide-react';
import api from '../api/axios';
import { formatBytes, formatDate } from '../utils/format';

export default function SharedFilePage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/share/${token}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Link is invalid or expired.'))
      .finally(() => setLoading(false));
  }, [token]);

  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
            <HardDrive className="w-4 h-4" />
          </div>
          <span className="font-bold text-lg">MyVault Shared File</span>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center">
            <p className="text-red-500 font-medium">{error}</p>
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h1 className="text-lg font-semibold">{data.file.fileName}</h1>
                <p className="text-xs text-slate-500">
                  {formatBytes(data.file.fileSize)} • Shared on {formatDate(data.file.createdAt)} •{' '}
                  {data.permission === 'download' ? 'View & Download' : 'View Only'}
                </p>
              </div>
              {data.permission === 'download' && (
                <a
                  href={`${apiBase}/share/${token}/download`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
              )}
            </div>

            <div className="p-6 flex justify-center bg-slate-100 dark:bg-slate-950/60">
              {data.file.fileType === 'photo' ? (
                <img
                  src={data.file.fileUrl}
                  alt={data.file.fileName}
                  className="max-h-[70vh] rounded-xl object-contain"
                />
              ) : data.file.extension === '.pdf' ? (
                <iframe
                  src={data.file.fileUrl}
                  title={data.file.fileName}
                  className="w-full h-[70vh] rounded-xl bg-white"
                />
              ) : (
                <div className="py-12 text-center">
                  <FileText className="w-12 h-12 mx-auto text-amber-500 mb-3" />
                  <p className="text-sm text-slate-500">
                    Preview unavailable for {data.file.extension} files.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
