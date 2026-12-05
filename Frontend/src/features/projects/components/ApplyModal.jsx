import React, { useContext, useEffect, useState } from 'react';
import { userContext } from '../../../contexts/authContext';
import { projectApi } from '../services/projectApi';

export default function ApplyModal({ isOpen, onClose, project }) {
  const { user } = useContext(userContext);

  const availableRoles = Array.isArray(project?.tags)
    ? project.tags.filter((tag) => tag && tag !== 'None')
    : [];

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('none');
  const [portfolioLink, setPortfolioLink] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      const firstRole = Array.isArray(project?.tags)
        ? project.tags.find((tag) => tag && tag !== 'None') || 'none'
        : 'none';
      setFullName(user?.name || '');
      setEmail(user?.email || '');
      setPortfolioLink(user?.portfolioLink || '');
      setRole(firstRole);
      setMessage('');
      setSubmitted(false);
      setError('');
    }
  }, [isOpen, user, project?._id, project?.tags]);

  if (!isOpen || !project) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError('');
      await projectApi.applyProject(project._id, {
        fullName,
        email,
        role,
        portfolioLink,
        message,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Không thể gửi hồ sơ. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
        >
          ✕
        </button>

        {submitted ? (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl mx-auto mb-3">
              ✓
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Gửi hồ sơ thành công!</h2>
            <p className="text-sm text-gray-500 mb-6">
              Hồ sơ của bạn đã được gửi tới <strong>{project.companyName}</strong> cho dự án{' '}
              <span className="text-indigo-600 font-medium">{project.projectName}</span>.
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors text-sm cursor-pointer"
            >
              Đóng
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Ứng tuyển vị trí</h2>
            <p className="text-sm text-indigo-600 font-medium mb-5">
              {project.projectName} • {project.companyName}
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email liên hệ</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vị trí / Kỹ năng ứng tuyển
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white"
                >
                  {availableRoles.length > 0 ? (
                    availableRoles.map((skill) => (
                      <option key={skill} value={skill}>
                        {skill}
                      </option>
                    ))
                  ) : (
                    <option value="none">Ứng viên tự do / Khác</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link Portfolio / GitHub / CV</label>
                <input
                  type="text"
                  value={portfolioLink}
                  onChange={(e) => setPortfolioLink(e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Lời nhắn giới thiệu</label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Giới thiệu ngắn về kinh nghiệm và lý do bạn muốn tham gia..."
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors text-sm cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors text-sm cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Đang gửi...' : 'Gửi hồ sơ'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
