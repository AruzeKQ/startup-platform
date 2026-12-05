import React, { useState } from 'react';
import { dashboardApi } from '../services/dashboardApi';

const AVATAR_COLORS = ['bg-blue-400', 'bg-pink-400', 'bg-amber-400', 'bg-emerald-400', 'bg-purple-400'];

const ROLE_BADGES = {
  FE: { label: 'Frontend', className: 'bg-blue-50 text-blue-700' },
  BE: { label: 'Backend', className: 'bg-emerald-50 text-emerald-700' },
  none: { label: 'Chưa phân', className: 'bg-gray-100 text-gray-600' },
};

export default function MemberTable({ projectId, members = [], isOwner = false, onRefresh }) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [userIdInput, setUserIdInput] = useState('');
  const [roleInput, setRoleInput] = useState('none');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!userIdInput.trim() || !projectId) return;
    try {
      setSubmitting(true);
      setError('');
      await dashboardApi.addMember(projectId, userIdInput.trim(), roleInput);
      setUserIdInput('');
      setRoleInput('none');
      setIsAddModalOpen(false);
      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(err.message || 'Không thể thêm thành viên');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      setError('');
      await dashboardApi.updateMemberRole(projectId, userId, newRole);
      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(err.message || 'Không thể cập nhật vai trò');
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      setError('');
      await dashboardApi.removeMember(projectId, userId);
      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(err.message || 'Không thể xóa thành viên');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">
          Danh sách thành viên ({members.length})
        </h3>
        {isOwner && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-1 cursor-pointer"
          >
            + Thêm thành viên
          </button>
        )}
      </div>

      {error && (
        <div className="mb-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}

      {members.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-8">Chưa có thành viên nào trong dự án.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left text-xs font-medium text-gray-500 uppercase py-2.5">Thành viên</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase py-2.5">Email</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase py-2.5">Role</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase py-2.5">Ngày tham gia</th>
                {isOwner && (
                  <th className="text-center text-xs font-medium text-gray-500 uppercase py-2.5">Hành động</th>
                )}
              </tr>
            </thead>
            <tbody>
              {members.map((member, idx) => {
                const userObj = member.user || {};
                const initial = (userObj.name || 'U').charAt(0).toUpperCase();
                const joinedDate = member.joinedAt
                  ? new Date(member.joinedAt).toLocaleDateString('vi-VN')
                  : '—';

                return (
                  <tr key={member._id} className="border-b border-gray-50">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full ${AVATAR_COLORS[idx % AVATAR_COLORS.length]} text-white text-sm flex items-center justify-center font-medium`}>
                          {initial}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{userObj.name || 'Không rõ'}</span>
                      </div>
                    </td>
                    <td className="py-3 text-sm text-gray-500">{userObj.email || '—'}</td>
                    <td className="py-3">
                      {isOwner ? (
                        <select
                          value={member.role || 'none'}
                          onChange={(e) => handleChangeRole(userObj._id, e.target.value)}
                          className="text-xs px-2 py-1 rounded-md font-medium border border-gray-200 bg-white text-gray-700 outline-none cursor-pointer"
                        >
                          <option value="none">Chưa phân</option>
                          <option value="FE">Frontend</option>
                          <option value="BE">Backend</option>
                        </select>
                      ) : (
                        <span className={`text-xs px-2 py-1 rounded-md font-medium ${(ROLE_BADGES[member.role] || ROLE_BADGES.none).className}`}>
                          {(ROLE_BADGES[member.role] || ROLE_BADGES.none).label}
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-sm text-gray-500">{joinedDate}</td>
                    {isOwner && (
                      <td className="py-3 text-center">
                        <button
                          onClick={() => handleRemoveMember(userObj._id)}
                          title="Xóa thành viên"
                          className="text-sm text-gray-400 hover:text-red-500 cursor-pointer transition-colors"
                        >
                          ✕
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

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl relative">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
            >
              ✕
            </button>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Thêm thành viên vào dự án</h2>
            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">User ID</label>
                <input
                  type="text"
                  required
                  value={userIdInput}
                  onChange={(e) => setUserIdInput(e.target.value)}
                  placeholder="Nhập MongoDB User ID..."
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vai trò</label>
                <select
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="none">Chưa phân</option>
                  <option value="FE">Frontend</option>
                  <option value="BE">Backend</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Đang thêm...' : 'Thêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
