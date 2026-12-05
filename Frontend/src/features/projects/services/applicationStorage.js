const STORAGE_KEY = 'startup_platform_applications';

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export const applicationStorage = {
  getAll: () => readAll(),

  getByProjectIds: (projectIds = []) => {
    const idSet = new Set(projectIds.map(String));
    return readAll().filter((app) => idSet.has(String(app.projectId)));
  },

  addApplication: ({
    projectId,
    projectName,
    companyName,
    ownerId,
    applicantId,
    fullName,
    email,
    role = 'none',
    portfolioLink = '',
    message = '',
  }) => {
    const all = readAll();
    const normalizedEmail = (email || '').trim().toLowerCase();

    const duplicate = all.find(
      (item) =>
        String(item.projectId) === String(projectId) &&
        item.status !== 'rejected' &&
        ((applicantId && item.applicantId && String(item.applicantId) === String(applicantId)) ||
          (normalizedEmail && (item.email || '').trim().toLowerCase() === normalizedEmail))
    );

    if (duplicate) {
      throw new Error('Bạn đã ứng tuyển vào dự án này rồi.');
    }

    const newApp = {
      id: `app_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      projectId,
      projectName,
      companyName,
      ownerId: ownerId || null,
      applicantId: applicantId || null,
      fullName: fullName.trim(),
      email: email.trim(),
      role,
      portfolioLink: portfolioLink.trim(),
      message: message.trim(),
      status: 'pending',
      appliedAt: new Date().toISOString(),
    };

    writeAll([newApp, ...all]);
    return newApp;
  },

  updateStatus: (applicationId, status) => {
    const all = readAll();
    const updated = all.map((item) =>
      item.id === applicationId ? { ...item, status, updatedAt: new Date().toISOString() } : item
    );
    writeAll(updated);
    return updated.find((item) => item.id === applicationId) || null;
  },

  remove: (applicationId) => {
    const all = readAll();
    writeAll(all.filter((item) => item.id !== applicationId));
  },
};
