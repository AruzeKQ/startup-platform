import React from 'react';

export default function ProjectFilter({
  search = '',
  location = '',
  onSearchChange,
  onLocationChange,
  onSubmit,
  onReset,
  hasActiveFilter = false,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-8 flex flex-col md:flex-row gap-4"
    >
      <div className="flex-1">
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder="Nhập tên dự án, công ty, kỹ năng (React, Node.js, AI)..."
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <select
          value={location}
          onChange={(e) => onLocationChange?.(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 bg-white outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">Tất cả địa điểm</option>
          <option value="hanoi">Hà Nội</option>
          <option value="hcm">TP. Hồ Chí Minh</option>
          <option value="da-nang">Đà Nẵng</option>
          <option value="remote">Remote</option>
        </select>
        <button
          type="submit"
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm transition-colors cursor-pointer"
        >
          Tìm kiếm
        </button>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={onReset}
            className="px-4 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-600 font-medium rounded-lg text-sm transition-colors cursor-pointer"
          >
            Xóa lọc
          </button>
        )}
      </div>
    </form>
  );
}