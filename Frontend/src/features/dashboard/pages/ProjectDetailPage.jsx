import React, { useCallback, useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import ProjectStatusBadge from '../components/ProjectStatusBadge';
import MemberTable from '../components/MemberTable';
import TaskTable from '../components/TaskTable';
import DocumentList from '../components/DocumentList';
import ReviewList from '../components/ReviewList';
import ConfirmModal from '../components/ConfirmModal';
import { dashboardApi } from '../services/dashboardApi';
import { userContext } from '../../../contexts/authContext';

const TABS = [
  { key: 'members', label: '👥 Thành viên' },
  { key: 'tasks', label: '✅ Tasks' },
  { key: 'docs', label: '📄 Tài liệu' },
  { key: 'reviews', label: '⭐ Reviews' },
];

const AVAILABLE_TAGS = [
  'Frontend', 'Backend', 'Fullstack', 'React', 'Node.js',
  'Express.js', 'MongoDB', 'MySQL', 'Flutter', 'Java',
  'Python', 'AI', 'Machine Learning', 'DevOps',
];

function getInitials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'PR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useContext(userContext);

  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    TABS.some((t) => t.key === initialTab) ? initialTab : 'members'
  );

  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(searchParams.get('edit') === '1');
  const [editForm, setEditForm] = useState({
    projectName: '',
    companyName: '',
    location: '',
    salary: '',
    description: '',
    tags: [],
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [projectRes, membersRes, tasksRes, docsRes] = await Promise.all([
        dashboardApi.getProjectDetail(id),
        dashboardApi.getProjectMembers(id).catch(() => ({ members: [] })),
        dashboardApi.getMyTasks().catch(() => ({ tasks: [] })),
        dashboardApi.getProjectDocuments(id).catch(() => ({ documents: [] })),
      ]);

      setProject(projectRes);
      setEditForm({
        projectName: projectRes.projectName || '',
        companyName: projectRes.companyName || '',
        location: projectRes.location || '',
        salary: projectRes.salary || '',
        description: projectRes.description || '',
        tags: Array.isArray(projectRes.tags) ? projectRes.tags : [],
      });

      setMembers(membersRes?.members || []);
      const allTasks = tasksRes?.tasks || [];
      setTasks(
        allTasks.filter((t) => {
          const projId = typeof t.project === 'object' ? t.project?._id : t.project;
          return projId === id;
        })
      );
      setDocuments(docsRes?.documents || []);
    } catch (err) {
      setError(err.message || 'Không thể tải thông tin dự án');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleDeleteProject = async () => {
    try {
      await dashboardApi.deleteProject(id);
      setIsDeleteModalOpen(false);
      navigate('/dashboard/projects');
    } catch (err) {
      setError(err.message || 'Không thể xóa dự án');
      setIsDeleteModalOpen(false);
    }
  };

  const handleToggleTag = (tag) => {
    setEditForm((prev) => {
      const exists = prev.tags.includes(tag);
      return {
        ...prev,
        tags: exists ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
      };
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      setSavingEdit(true);
      setError('');
      const res = await dashboardApi.updateProject(id, editForm);
      setProject(res.project || { ...project, ...editForm });
      setIsEditModalOpen(false);
    } catch (err) {
      setError(err.message || 'Cập nhật dự án thất bại');
    } finally {
      setSavingEdit(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-sm text-gray-500">
        Đang tải thông tin dự án...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
        <p className="text-sm text-red-600 mb-3">{error || 'Không tìm thấy dự án'}</p>
        <Link to="/dashboard/projects" className="text-sm text-indigo-600 font-medium hover:underline">
          ← Quay lại danh sách dự án
        </Link>
      </div>
    );
  }

  const taskCompleted = tasks.filter((t) => t.status === 'Finished').length;
  const completionPercent = tasks.length > 0 ? Math.round((taskCompleted / tasks.length) * 100) : 0;
  const ownerId = typeof project.owner === 'object' ? project.owner?._id : project.owner;
  const isOwner = Boolean(user?._id && ownerId && String(ownerId) === String(user._id));

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">Dashboard</Link>
        <span>›</span>
        <Link to="/dashboard/projects" className="hover:text-indigo-600 transition-colors">Dự án của tôi</Link>
        <span>›</span>
        <span className="text-gray-900 font-medium">{project.projectName}</span>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Project Header Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {project.logoUrl ? (
              <img
                src={project.logoUrl}
                alt={project.projectName}
                className="w-14 h-14 rounded-xl object-cover flex-shrink-0 border border-gray-200"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
                {getInitials(project.projectName)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl font-bold text-gray-900">{project.projectName}</h1>
                <ProjectStatusBadge status={project.status || 'recruiting'} />
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {project.companyName} • {project.location || 'Remote'} • 💰 {project.salary || 'Thỏa thuận'}
              </p>
            </div>
          </div>
          {isOwner && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                ✏️ Chỉnh sửa
              </button>
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="px-4 py-2 rounded-lg border border-red-200 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                🗑️ Xóa
              </button>
            </div>
          )}
        </div>

        {/* Mini Stats */}
        <div className="flex gap-8 mt-5 pt-5 border-t border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{members.length}</p>
            <p className="text-xs text-gray-500">Thành viên</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{tasks.length}</p>
            <p className="text-xs text-gray-500">Tasks</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-indigo-600">{completionPercent}%</p>
            <p className="text-xs text-gray-500">Hoàn thành</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{documents.length}</p>
            <p className="text-xs text-gray-500">Tài liệu</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex border-b border-gray-200 px-5 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.key
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-indigo-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {activeTab === 'members' && (
            <MemberTable projectId={id} members={members} isOwner={isOwner} onRefresh={fetchAll} />
          )}
          {activeTab === 'tasks' && (
            <TaskTable projectId={id} tasks={tasks} members={members} isOwner={isOwner} onRefresh={fetchAll} />
          )}
          {activeTab === 'docs' && (
            <DocumentList projectId={id} documents={documents} onRefresh={fetchAll} />
          )}
          {activeTab === 'reviews' && (
            <ReviewList projectId={id} members={members} />
          )}
        </div>
      </div>

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteProject}
        title="Xóa dự án?"
        message="Bạn có chắc chắn muốn xóa dự án này? Hành động này không thể hoàn tác."
      />

      {/* Edit Project Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
            >
              ✕
            </button>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Chỉnh sửa dự án</h2>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên dự án</label>
                <input
                  type="text"
                  required
                  minLength={5}
                  value={editForm.projectName}
                  onChange={(e) => setEditForm((p) => ({ ...p, projectName: e.target.value }))}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Công ty / Startup</label>
                <input
                  type="text"
                  required
                  value={editForm.companyName}
                  onChange={(e) => setEditForm((p) => ({ ...p, companyName: e.target.value }))}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Vị trí</label>
                  <input
                    type="text"
                    value={editForm.location}
                    onChange={(e) => setEditForm((p) => ({ ...p, location: e.target.value }))}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mức lương</label>
                  <input
                    type="text"
                    value={editForm.salary}
                    onChange={(e) => setEditForm((p) => ({ ...p, salary: e.target.value }))}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tags</label>
                <div className="flex flex-wrap gap-1.5">
                  {AVAILABLE_TAGS.map((tag) => {
                    const active = editForm.tags.includes(tag);
                    return (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => handleToggleTag(tag)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 text-sm cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex-1 px-4 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 text-sm cursor-pointer disabled:opacity-50"
                >
                  {savingEdit ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
