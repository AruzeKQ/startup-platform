import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProjectTable from '../components/ProjectTable';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import { dashboardApi } from '../services/dashboardApi';
import { userContext } from '../../../contexts/authContext';

const PAGE_SIZE = 6;

export default function MyProjectsPage() {
  const navigate = useNavigate();
  const { user } = useContext(userContext);
  const isStartup = user?.role === 'startup';
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await dashboardApi.getMyProjects();
      const list = Array.isArray(res) ? res : res?.projects || [];
      setProjects(list);
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách dự án');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    let result = projects.filter((p) => {
      const matchesSearch =
        !query ||
        (p.projectName || '').toLowerCase().includes(query) ||
        (p.companyName || '').toLowerCase().includes(query) ||
        (p.location || '').toLowerCase().includes(query);
      const matchesStatus = !statusFilter || (p.status || 'recruiting') === statusFilter;
      return matchesSearch && matchesStatus;
    });

    if (sortBy === 'oldest') {
      result = [...result].reverse();
    } else if (sortBy === 'name') {
      result = [...result].sort((a, b) => (a.projectName || '').localeCompare(b.projectName || ''));
    }

    return result;
  }, [projects, search, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProjects = filteredProjects.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const startIndex = filteredProjects.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, filteredProjects.length);

  const handleRequestDelete = (projectId) => {
    setSelectedProjectId(projectId);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedProjectId || deleting) return;
    try {
      setDeleting(true);
      await dashboardApi.deleteProject(selectedProjectId);
      setProjects((prev) => prev.filter((p) => p._id !== selectedProjectId));
      setIsDeleteModalOpen(false);
      setSelectedProjectId(null);
    } catch (err) {
      setError(err.message || 'Xóa dự án thất bại');
      setIsDeleteModalOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dự Án Của Tôi</h1>
          <p className="text-sm text-gray-500 mt-1">
            {isStartup
              ? 'Quản lý tất cả dự án bạn đã đăng tải'
              : 'Các dự án bạn đã được duyệt tham gia'}
          </p>
        </div>
        {isStartup && (
          <Link
            to="/post-project"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2.5 rounded-lg text-sm transition-colors shadow-sm flex items-center gap-2"
          >
            <span>+</span> Đăng Dự Án Mới
          </Link>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-5">
        <div className="flex-1 relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input
            type="text"
            value={search}
            placeholder="Tìm kiếm dự án..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <select
          value={statusFilter}
          className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="recruiting">Đang tuyển</option>
          <option value="working">Đang làm</option>
          <option value="finished">Hoàn thành</option>
        </select>
        <select
          value={sortBy}
          className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">Mới nhất</option>
          <option value="oldest">Cũ nhất</option>
          <option value="name">Tên A-Z</option>
        </select>
      </div>

      {/* Projects Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">Đang tải danh sách dự án...</div>
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            icon="📁"
            title="Chưa có dự án nào"
            description={
              isStartup
                ? 'Bạn chưa đăng dự án nào hoặc không có dự án phù hợp với bộ lọc.'
                : 'Bạn chưa tham gia dự án nào. Hãy ứng tuyển vào các dự án phù hợp!'
            }
            actionLabel={isStartup ? 'Đăng Dự Án Mới' : 'Tìm Dự Án'}
            onAction={() => navigate(isStartup ? '/post-project' : '/projects')}
          />
        ) : (
          <>
            <ProjectTable
              projects={paginatedProjects}
              compact={false}
              onDelete={handleRequestDelete}
            />

            {/* Pagination */}
            <div className="flex items-center justify-between px-5 py-3 border-t border-gray-200 bg-gray-50">
              <p className="text-sm text-gray-500">
                Hiển thị {startIndex}-{endIndex} / {filteredProjects.length} dự án
              </p>
              <div className="flex gap-1">
                <button
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className={`px-3 py-1.5 text-sm rounded-lg border border-gray-300 bg-white ${
                    safePage <= 1 ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100 cursor-pointer'
                  }`}
                >
                  ←
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const page = idx + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1.5 text-sm rounded-lg font-medium cursor-pointer ${
                        page === safePage
                          ? 'bg-indigo-600 text-white'
                          : 'border border-gray-300 text-gray-700 bg-white hover:bg-gray-100'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className={`px-3 py-1.5 text-sm rounded-lg border border-gray-300 bg-white ${
                    safePage >= totalPages ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100 cursor-pointer'
                  }`}
                >
                  →
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedProjectId(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Xóa dự án?"
        message="Bạn có chắc chắn muốn xóa dự án này? Hành động này không thể hoàn tác."
      />
    </div>
  );
}
