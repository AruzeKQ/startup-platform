import React, { useRef, useState } from 'react';
import { dashboardApi } from '../services/dashboardApi';

function formatFileSize(bytes = 0) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(0) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

function getFileIcon(fileType = '', name = '') {
  const lower = `${fileType} ${name}`.toLowerCase();
  if (lower.includes('pdf')) return { icon: '📄', bg: 'bg-blue-50' };
  if (lower.includes('sheet') || lower.includes('excel') || lower.includes('xls')) return { icon: '📊', bg: 'bg-emerald-50' };
  if (lower.includes('image') || lower.includes('png') || lower.includes('jpg')) return { icon: '🖼️', bg: 'bg-purple-50' };
  return { icon: '📁', bg: 'bg-gray-100' };
}

export default function DocumentList({ projectId, documents = [], onRefresh }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !projectId) return;
    try {
      setUploading(true);
      setError('');
      const formData = new FormData();
      formData.append('file', file);
      await dashboardApi.uploadDocument(projectId, formData);
      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(err.message || 'Upload tài liệu thất bại');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteDocument = async (documentId) => {
    try {
      setError('');
      await dashboardApi.deleteDocument(projectId, documentId);
      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(err.message || 'Xóa tài liệu thất bại');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">
          Tài liệu dự án ({documents.length})
        </h3>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileSelected}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          {uploading ? 'Đang tải lên...' : '+ Upload tài liệu'}
        </button>
      </div>

      {error && (
        <div className="mb-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}

      {documents.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-8">Chưa có tài liệu nào được tải lên.</p>
      ) : (
        <div className="space-y-2">
          {documents.map((doc) => {
            const { icon, bg } = getFileIcon(doc.fileType, doc.name);
            return (
              <div
                key={doc._id}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center text-lg`}>
                    {icon}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                    <p className="text-xs text-gray-400">
                      {formatFileSize(doc.fileSize)} • Upload bởi {doc.uploadedBy?.name || 'Thành viên'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {doc.url && (
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      Tải về
                    </a>
                  )}
                  <button
                    onClick={() => handleDeleteDocument(doc._id)}
                    className="text-sm text-red-500 hover:text-red-600 cursor-pointer"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
