import React, { useState } from 'react';
import { dashboardApi } from '../services/dashboardApi';

const PRIORITY_BADGES = {
  High: { label: 'High', className: 'bg-red-50 text-red-700', dot: '🔴' },
  Medium: { label: 'Medium', className: 'bg-amber-50 text-amber-700', dot: '🟡' },
  Low: { label: 'Low', className: 'bg-emerald-50 text-emerald-700', dot: '🟢' },
};

const AVATAR_COLORS = ['bg-blue-400', 'bg-pink-400', 'bg-amber-400', 'bg-emerald-400'];

export default function TaskTable({ projectId, tasks = [], members = [], isOwner = false, onRefresh }) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'In progress',
    asignee: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!projectId) return;
    try {
      setSubmitting(true);
      setError('');
      await dashboardApi.createTask({
        project: projectId,
        title: form.title,
        description: form.description,
        priority: form.priority,
        status: form.status,
        asignee: form.asignee,
      });
      setForm({ title: '', description: '', priority: 'Medium', status: 'In progress', asignee: '' });
      setIsCreateOpen(false);
      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(err.message || 'Không thể tạo task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (task) => {
    try {
      setError('');
      const nextStatus = task.status === 'Finished' ? 'In progress' : 'Finished';
      await dashboardApi.updateTask(task._id, { status: nextStatus });
      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(err.message || 'Không thể cập nhật trạng thái task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      setError('');
      await dashboardApi.deleteTask(taskId);
      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(err.message || 'Không thể xóa task');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">
          Danh sách tasks ({tasks.length})
        </h3>
        {isOwner && (
          <button
            onClick={() => setIsCreateOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-1 cursor-pointer"
          >
            + Tạo Task
          </button>
        )}
      </div>

      {error && (
        <div className="mb-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}

      {tasks.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-8">Chưa có task nào trong dự án này.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left text-xs font-medium text-gray-500 uppercase py-2.5">Task</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase py-2.5">Assignee</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase py-2.5">Ưu tiên</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase py-2.5">Trạng thái</th>
                {isOwner && (
                  <th className="text-center text-xs font-medium text-gray-500 uppercase py-2.5">Hành động</th>
                )}
              </tr>
            </thead>
            <tbody>
              {tasks.map((task, idx) => {
                const priorityBadge = PRIORITY_BADGES[task.priority] || PRIORITY_BADGES.Medium;
                const assigneeName = task.asignee?.name || 'Chưa gán';
                const initial = assigneeName.charAt(0).toUpperCase();
                const isFinished = task.status === 'Finished';

                return (
                  <tr key={task._id} className="border-b border-gray-50">
                    <td className="py-3">
                      <p className="text-sm font-medium text-gray-900">{task.title}</p>
                      <p className="text-xs text-gray-400">{task.description}</p>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-full ${AVATAR_COLORS[idx % AVATAR_COLORS.length]} text-white text-xs flex items-center justify-center`}>
                          {initial}
                        </div>
                        <span className="text-sm text-gray-600">{assigneeName}</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md ${priorityBadge.className}`}>
                        {priorityBadge.dot} {priorityBadge.label}
                      </span>
                    </td>
                    <td className="py-3">
                      <button
                        onClick={() => handleToggleStatus(task)}
                        title="Nhấn để đổi trạng thái"
                        className={`text-xs font-medium px-2.5 py-1 rounded-full cursor-pointer ${
                          isFinished ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {isFinished ? 'Finished ✓' : 'In progress'}
                      </button>
                    </td>
                    {isOwner && (
                      <td className="py-3 text-center">
                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          title="Xóa task"
                          className="text-sm text-gray-400 hover:text-red-500 cursor-pointer"
                        >
                          🗑️
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl relative">
            <button
              onClick={() => setIsCreateOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
            >
              ✕
            </button>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Tạo Task mới</h2>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Nhập tiêu đề task..."
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Mô tả chi tiết..."
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Giao cho thành viên</label>
                <select
                  required
                  value={form.asignee}
                  onChange={(e) => setForm((p) => ({ ...p, asignee: e.target.value }))}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="">-- Chọn thành viên --</option>
                  {members.map((m) => (
                    <option key={m._id} value={m.user?._id}>
                      {m.user?.name} ({m.role})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Độ ưu tiên</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Đang tạo...' : 'Tạo Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
