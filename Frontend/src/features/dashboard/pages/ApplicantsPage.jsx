import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../services/dashboardApi';
import EmptyState from '../components/EmptyState';

const STATUS_BADGES = {
  pending: { label: 'Chờ duyệt', className: 'bg-amber-50 text-amber-700 border border-amber-200' },
  accepted: { label: 'Đã duyệt', className: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  rejected: { label: 'Từ chối', className: 'bg-red-50 text-red-700 border border-red-200' },
};

const ROLE_LABELS = {
  FE: 'Frontend',
  BE: 'Backend',
  none: 'Khác / Chưa phân',
};

export default function ApplicantsPage() {
  const [projects, setProjects] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [projectFilter, setProjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [processingId, setProcessingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      try {
        setLoading(true);
        const [projectsRes, appsRes] = await Promise.all([
          dashboardApi.getMyProjects(),
          dashboardApi.getMyProjectApplications(),
        ]);
        if (!isMounted) return;
        const myProjects = Array.isArray(projectsRes) ? projectsRes : projectsRes?.projects || [];
        setProjects(myProjects);
        setApplications(appsRes?.applications || []);
      } catch (err) {
        if (isMounted) {
          setFeedback({ type: 'error', text: err.message || 'Không thể tải danh sách ứng viên' });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();
    return applications.filter((app) => {
      const projId = typeof app.project === 'object' ? app.project?._id : app.project;
      const projName = typeof app.project === 'object' ? app.project?.projectName || '' : '';
      const matchProject = !projectFilter || String(projId) === String(projectFilter);
      const matchStatus = !statusFilter || app.status === statusFilter;
      const matchSearch =
        !query ||
        (app.fullName || '').toLowerCase().includes(query) ||
        (app.email || '').toLowerCase().includes(query) ||
        projName.toLowerCase().includes(query);
      return matchProject && matchStatus && matchSearch;
    });
  }, [applications, projectFilter, statusFilter, search]);

  const handleUpdateStatus = async (app, status) => {
    try {
      setProcessingId(app._id);
      setFeedback({ type: '', text: '' });
      const res = await dashboardApi.updateApplicationStatus(app._id, status);
      setApplications((prev) =>
        prev.map((item) => (item._id === app._id ? { ...item, status } : item))
      );

      if (status === 'accepted') {
        setFeedback({
          type: 'success',
          text: res.addedToTeam
            ? `Đã duyệt ${app.fullName} và thêm vào danh sách thành viên dự án!`
            : `Đã duyệt hồ sơ của ${app.fullName}.`,
        });
      } else {
        setFeedback({ type: 'success', text: `Đã từ chối hồ sơ của ${app.fullName}.` });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Không thể cập nhật trạng thái hồ sơ' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (appId) => {
    try {
      setProcessingId(appId);
      await dashboardApi.deleteApplication(appId);
      setApplications((prev) => prev.filter((item) => item._id !== appId));
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Không thể xóa hồ sơ' });
    } finally {
      setProcessingId(null);
    }
  };

  const pendingCount = applications.filter((a) => a.status === 'pending').length;
  const acceptedCount = applications.filter((a) => a.status === 'accepted').length;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Ứng Viên Đã Ứng Tuyển</h1>
        <p className="text-sm text-gray-500 mt-1">
          Theo dõi và duyệt hồ sơ ứng viên gửi vào các dự án của bạn ({applications.length} hồ sơ •{' '}
          {pendingCount} chờ duyệt • {acceptedCount} đã duyệt)
        </p>
      </div>

      {feedback.text && (
        <div
          className={`mb-4 p-3 rounded-lg border text-sm ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-5">
        <div className="flex-1 relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, email ứng viên hoặc tên dự án..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
          />
        </div>
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
        >
          <option value="">Tất cả dự án</option>
          {projects.map((proj) => (
            <option key={proj._id} value={proj._id}>
              {proj.projectName}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="pending">Chờ duyệt</option>
          <option value="accepted">Đã duyệt</option>
          <option value="rejected">Từ chối</option>
        </select>
      </div>

      {/* Applicants List */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">Đang tải danh sách ứng viên...</div>
        ) : filteredApplications.length === 0 ? (
          <EmptyState
            icon="👥"
            title="Chưa có ứng viên nào"
            description="Khi ứng viên gửi hồ sơ vào dự án của bạn, thông tin sẽ hiển thị tại đây."
          />
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredApplications.map((app) => {
              const badge = STATUS_BADGES[app.status] || STATUS_BADGES.pending;
              const projId = typeof app.project === 'object' ? app.project?._id : app.project;
              const projName = typeof app.project === 'object' ? app.project?.projectName : 'Dự án';
              const appliedDate = app.createdAt
                ? new Date(app.createdAt).toLocaleString('vi-VN')
                : '—';

              return (
                <div
                  key={app._id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-gray-50/70 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-base font-semibold text-gray-900">{app.fullName}</span>
                      <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${badge.className}`}>
                        {badge.label}
                      </span>
                      <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-medium">
                        {ROLE_LABELS[app.role] || app.role}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600">
                      📧 {app.email} • Dự án:{' '}
                      <Link
                        to={`/dashboard/projects/${projId}`}
                        className="text-indigo-600 font-medium hover:underline"
                      >
                        {projName}
                      </Link>
                    </p>

                    {app.portfolioLink && (
                      <p className="text-xs text-gray-500">
                        🔗 Portfolio:{' '}
                        <a
                          href={app.portfolioLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-600 hover:underline"
                        >
                          {app.portfolioLink}
                        </a>
                      </p>
                    )}

                    {app.message && (
                      <p className="text-sm text-gray-600 bg-gray-50 border border-gray-100 rounded-lg p-2.5 mt-1">
                        “{app.message}”
                      </p>
                    )}

                    <p className="text-xs text-gray-400">Ứng tuyển lúc: {appliedDate}</p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {app.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(app, 'accepted')}
                          disabled={processingId === app._id}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {processingId === app._id ? 'Đang xử lý...' : '✓ Duyệt'}
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(app, 'rejected')}
                          disabled={processingId === app._id}
                          className="px-3.5 py-2 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium rounded-lg transition-colors cursor-pointer"
                        >
                          ✕ Từ chối
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDelete(app._id)}
                      disabled={processingId === app._id}
                      className="px-3 py-2 border border-gray-200 text-gray-500 hover:bg-gray-100 text-xs font-medium rounded-lg transition-colors cursor-pointer"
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
    </div>
  );
}
