import React from 'react';

function buildActivities(projects = [], tasks = []) {
  const items = [];

  tasks.slice(0, 4).forEach((task) => {
    const isFinished = task.status === 'Finished';
    items.push({
      id: `task-${task._id}`,
      icon: isFinished ? '✅' : '📝',
      iconBg: isFinished ? 'bg-blue-100' : 'bg-purple-100',
      text: (
        <>
          <strong>{task.asignee?.name || 'Thành viên'}</strong>{' '}
          {isFinished ? 'đã hoàn thành task' : 'được giao task'}{' '}
          <span className="text-indigo-600 font-medium">{task.title}</span>
        </>
      ),
      time: task.project?.projectName || 'Task',
    });
  });

  projects.slice(0, 3).forEach((proj) => {
    items.push({
      id: `proj-${proj._id}`,
      icon: '📁',
      iconBg: 'bg-emerald-100',
      text: (
        <>
          Dự án <span className="text-indigo-600 font-medium">{proj.projectName}</span> đang hoạt động
        </>
      ),
      time: proj.companyName || 'Dự án',
    });
  });

  return items.slice(0, 5);
}

export default function RecentActivity({ projects = [], tasks = [] }) {
  const activities = buildActivities(projects, tasks);

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="p-5 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-900">Hoạt Động Gần Đây</h2>
      </div>
      <div className="p-5 space-y-4">
        {activities.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">Chưa có hoạt động nào.</p>
        ) : (
          activities.map((activity) => (
            <div key={activity.id} className="flex gap-3">
              <div className={`w-8 h-8 rounded-full ${activity.iconBg} flex items-center justify-center text-sm flex-shrink-0`}>
                {activity.icon}
              </div>
              <div>
                <p className="text-sm text-gray-700">{activity.text}</p>
                <p className="text-xs text-gray-400 mt-0.5">{activity.time}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
