import React, { useEffect, useState } from 'react';
import { dashboardApi } from '../services/dashboardApi';

export default function ReviewList({ projectId, members = [] }) {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [ratingSummary, setRatingSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reviewee, setReviewee] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedUserId && members.length > 0 && members[0].user?._id) {
      setSelectedUserId(members[0].user._id);
    }
  }, [members, selectedUserId]);

  useEffect(() => {
    if (!selectedUserId) return;
    let isMounted = true;
    const fetchUserReviews = async () => {
      try {
        setLoadingSummary(true);
        const res = await dashboardApi.getUserReviews(selectedUserId);
        if (isMounted) setRatingSummary(res);
      } catch {
        if (isMounted) setRatingSummary(null);
      } finally {
        if (isMounted) setLoadingSummary(false);
      }
    };
    fetchUserReviews();
    return () => {
      isMounted = false;
    };
  }, [selectedUserId]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!projectId || !reviewee) return;
    try {
      setSubmitting(true);
      setError('');
      setMessage('');
      await dashboardApi.createReview({
        project: projectId,
        reviewee,
        rating: Number(rating),
        comment,
      });
      setMessage('Đã gửi đánh giá thành công!');
      setComment('');
      setRating(5);
      setIsModalOpen(false);
      if (reviewee === selectedUserId) {
        const res = await dashboardApi.getUserReviews(selectedUserId);
        setRatingSummary(res);
      }
    } catch (err) {
      setError(err.message || 'Không thể gửi đánh giá');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">
          Đánh giá thành viên
        </h3>
        <button
          onClick={() => {
            setError('');
            setMessage('');
            setIsModalOpen(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer"
        >
          + Viết đánh giá
        </button>
      </div>

      {message && (
        <div className="mb-3 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          {message}
        </div>
      )}

      {members.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-8">Chưa có thành viên để xem hoặc đánh giá.</p>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <label className="text-sm font-medium text-gray-700">Xem điểm đánh giá của:</label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {members.map((m) => (
                <option key={m._id} value={m.user?._id}>
                  {m.user?.name} ({m.user?.email})
                </option>
              ))}
            </select>
            <div className="sm:ml-auto text-sm text-gray-700">
              {loadingSummary ? (
                'Đang tải...'
              ) : ratingSummary ? (
                <span className="font-medium">
                  ⭐ {Number(ratingSummary.avgRating || 0).toFixed(1)} / 5 ({ratingSummary.totalReview || 0} lượt đánh giá)
                </span>
              ) : (
                'Chưa có dữ liệu'
              )}
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
            >
              ✕
            </button>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Đánh giá thành viên</h2>

            {error && (
              <div className="mb-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Thành viên</label>
                <select
                  required
                  value={reviewee}
                  onChange={(e) => setReviewee(e.target.value)}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Chọn thành viên --</option>
                  {members.map((m) => (
                    <option key={m._id} value={m.user?._id}>
                      {m.user?.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Số sao (1 - 5)</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{'⭐'.repeat(n)} ({n})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nhận xét</label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Nhập nhận xét của bạn..."
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Đang gửi...' : 'Gửi đánh giá'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
