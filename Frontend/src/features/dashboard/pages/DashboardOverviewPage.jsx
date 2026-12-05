import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatsCard from '../components/StatsCard';
import ProjectTable from '../components/ProjectTable';
import RecentActivity from '../components/RecentActivity';
import { dashboardApi } from '../services/dashboardApi';

export default function DashboardOverviewPage() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [projectsRes, tasksRes] = await Promise.all([
          dashboardApi.getMyProjects(),
          dashboardApi.getMyTasks().catch(() => ({ tasks: [] })),
        ]);

        if (!isMounted) return;
        const projectList = Array.isArray(projectsRes) ? projectsRes : projectsRes?.projects || [];
        const taskList = Array.isArray(tasksRes) ? tasksRes : tasksRes?.tasks || [];

        setProjects(projectList);
        setTasks(taskList);
      } catch (err) {
        if (!isMounted) return;
        setError(err.message || 'Không thể tải dữ liệu dashboard');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDashboardData();
    return () => {
      isMounted = false;
    };
  }, []);

  const totalProjects = projects.length;
  const recruitingCount = projects.filter((p) => (p.status || 'recruiting') === 'recruiting').length;
  const recruitingPercent = totalProjects > 0 ? ((recruitingCount / totalProjects) * 100).toFixed(1) : '0';
  const activeTasksCount = tasks.filter((t) => t.status !== 'Finished').length;
  const finishedTasksCount = tasks.filter((t) => t.status === 'Finished').length;
  const recentProjects = projects.slice(0, 5);

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Tổng quan Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Chào mừng trở lại! Đây là tình hình dự án của bạn.</p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatsCard
          icon="📁"
          label="Tổng Dự Án"
          value={loading ? '...' : totalProjects}
          trend={`${recentProjects.length} dự án gần đây`}
          trendType="up"
          bgColor="bg-indigo-50"
        />
        <StatsCard
          icon="🟢"
          label="Đang Tuyển"
          value={loading ? '...' : recruitingCount}
          trend={`${recruitingPercent}% tổng dự án`}
          trendType="neutral"
          bgColor="bg-emerald-50"
        />
        <StatsCard
          icon="📋"
          label="Tổng Tasks"
          value={loading ? '...' : tasks.length}
          trend={`${finishedTasksCount} đã hoàn thành`}
          trendType="up"
          bgColor="bg-blue-50"
        />
        <StatsCard
          icon="✅"
          label="Tasks Đang Chạy"
          value={loading ? '...' : activeTasksCount}
          trend={`${tasks.filter((t) => t.priority === 'High' && t.status !== 'Finished').length} ưu tiên cao`}
          trendType="neutral"
          bgColor="bg-amber-50"
        />
      </div>

      {/* Two-column layout: Project Table + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects (2/3 width) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">Dự Án Gần Đây</h2>
            <Link
              to="/dashboard/projects"
              className="text-sm text-indigo-600 font-medium hover:text-indigo-700"
            >
              Xem tất cả →
            </Link>
          </div>
          {loading ? (
            <div className="p-8 text-center text-sm text-gray-500">Đang tải dự án...</div>
          ) : (
            <ProjectTable projects={recentProjects} compact={true} />
          )}
        </div>

        {/* Recent Activity (1/3 width) */}
        <div className="lg:col-span-1">
          <RecentActivity tasks={tasks} projects={projects} />
        </div>
      </div>
    </div>
  );
}
