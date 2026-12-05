import React, { useEffect, useState } from 'react';
import { projectApi } from '../services/projectApi';
// Import chuẩn theo cấu trúc thư mục từ components cùng feature
import ProjectCard from '../components/ProjectCard';
import ApplyModal from '../components/ApplyModal';
import ProjectFilter from '../components/ProjectFilter';

export default function ProjectListPage() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ q: '', location: '' });

  useEffect(() => {
    let isCancelled = false;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await projectApi.getProject(appliedFilters);
        if (!isCancelled) {
          setProjects(Array.isArray(response) ? response : []);
        }
      } catch (err) {
        if (!isCancelled) {
          setError('Không thể tải danh sách dự án. Vui lòng thử lại sau.');
          console.log("Đã xảy ra lỗi khi lấy data về", err);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();
    return () => {
      isCancelled = true;
    };
  }, [appliedFilters]);

  const handleOpenApplyModal = (project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  const handleSearchSubmit = () => {
    setAppliedFilters((prev) => ({
      ...prev,
      q: searchInput.trim(),
    }));
  };

  const handleLocationChange = (newLocation) => {
    setAppliedFilters({
      q: searchInput.trim(),
      location: newLocation,
    });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setAppliedFilters({ q: '', location: '' });
  };

  const hasActiveFilter = Boolean(searchInput.trim() || appliedFilters.q || appliedFilters.location);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Tìm Dự Án & Cơ Hội Nổi Bật</h1>
          <p className="mt-3 text-gray-500">Kết nối trực tiếp với các Startup tiềm năng.</p>
        </div>

        {/* Component Filter đã được tách ra */}
        <ProjectFilter
          search={searchInput}
          location={appliedFilters.location}
          onSearchChange={setSearchInput}
          onLocationChange={handleLocationChange}
          onSubmit={handleSearchSubmit}
          onReset={handleResetFilters}
          hasActiveFilter={hasActiveFilter}
        />

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 text-center">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-gray-500 text-sm">
            Đang tải danh sách dự án...
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
            <p className="text-gray-600 font-medium">Không tìm thấy dự án nào phù hợp.</p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-medium rounded-lg text-sm transition-colors cursor-pointer"
              >
                Xem tất cả dự án
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onApply={handleOpenApplyModal}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal Component */}
      <ApplyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        project={selectedProject}
      />
    </div>
  );
}