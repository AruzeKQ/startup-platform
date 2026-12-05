const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { Application } = require('../models/application');
const { Project } = require('../models/project');
const { memberList } = require('../models/memberList');

function getOptionalUserId(req) {
    const token = req.header('x-auth-token');
    if (!token) return null;
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return decoded._id || null;
    } catch {
        return null;
    }
}

const applyToProject = async (req, res) => {
    try {
        const { projectId } = req.params;
        if (!mongoose.isValidObjectId(projectId)) {
            return res.status(400).send({ message: 'Invalid project ID' });
        }

        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).send({ message: 'Project not found' });
        }

        const { fullName, email, role, portfolioLink, message } = req.body;
        if (!fullName || !email) {
            return res.status(400).send({ message: 'Full name and email are required' });
        }

        const applicantId = getOptionalUserId(req);
        const normalizedEmail = email.trim().toLowerCase();

        const duplicateQuery = {
            project: project._id,
            status: { $ne: 'rejected' },
            $or: [{ email: normalizedEmail }],
        };
        if (applicantId) {
            duplicateQuery.$or.push({ applicant: applicantId });
        }

        const existing = await Application.findOne(duplicateQuery);
        if (existing) {
            return res.status(400).send({ message: 'Bạn đã ứng tuyển vào dự án này rồi.' });
        }

        const projectSkills = Array.isArray(project.tags)
            ? project.tags.filter((tag) => tag && tag !== 'None')
            : [];

        let safeRole = 'none';
        if (projectSkills.length > 0) {
            if (!role || !projectSkills.includes(role)) {
                return res.status(400).send({
                    message: 'Vui lòng chọn vị trí thuộc kỹ năng yêu cầu của dự án.',
                });
            }
            safeRole = role;
        } else if (['none', 'FE', 'BE'].includes(role)) {
            safeRole = role;
        }

        const application = await Application.create({
            project: project._id,
            applicant: applicantId,
            fullName: fullName.trim(),
            email: normalizedEmail,
            role: safeRole,
            portfolioLink: portfolioLink ? portfolioLink.trim() : '',
            message: message ? message.trim() : '',
        });

        return res.status(201).send({
            message: 'Application submitted successfully',
            application,
        });
    } catch (error) {
        return res.status(500).send({ message: error.message });
    }
};

const getMyProjectApplications = async (req, res) => {
    try {
        const myProjects = await Project.find({ owner: req.user._id }).select('_id');
        const projectIds = myProjects.map((p) => p._id);

        const applications = await Application.find({ project: { $in: projectIds } })
            .populate('project', 'projectName companyName')
            .populate('applicant', 'name email portfolioLink skills')
            .sort({ createdAt: -1 });

        return res.status(200).send({ applications });
    } catch (error) {
        return res.status(500).send({ message: error.message });
    }
};

function mapApplicationRoleToMemberRole(role) {
    if (role === 'FE' || ['Frontend', 'React', 'Flutter'].includes(role)) return 'FE';
    if (role === 'BE' || ['Backend', 'Node.js', 'Express.js', 'MongoDB', 'MySQL', 'Java', 'Python'].includes(role)) return 'BE';
    return 'none';
}

const updateApplicationStatus = async (req, res) => {
    try {
        const { applicationId } = req.params;
        const { status } = req.body;

        if (!['pending', 'accepted', 'rejected'].includes(status)) {
            return res.status(400).send({ message: 'Invalid status' });
        }

        const application = await Application.findById(applicationId);
        if (!application) {
            return res.status(404).send({ message: 'Application not found' });
        }

        const project = await Project.findById(application.project);
        if (!project) {
            return res.status(404).send({ message: 'Project not found' });
        }
        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).send({ message: 'Access denied' });
        }

        application.status = status;
        await application.save();

        let addedToTeam = false;
        if (status === 'accepted' && application.applicant) {
            const existsMember = await memberList.findOne({
                project: project._id,
                user: application.applicant,
            });
            if (!existsMember) {
                await memberList.create({
                    project: project._id,
                    user: application.applicant,
                    role: mapApplicationRoleToMemberRole(application.role),
                });
                addedToTeam = true;
            }
        }

        return res.status(200).send({
            message: 'Application status updated',
            application,
            addedToTeam,
        });
    } catch (error) {
        return res.status(500).send({ message: error.message });
    }
};

const deleteApplication = async (req, res) => {
    try {
        const { applicationId } = req.params;
        const application = await Application.findById(applicationId);
        if (!application) {
            return res.status(404).send({ message: 'Application not found' });
        }

        const project = await Project.findById(application.project);
        if (!project) {
            return res.status(404).send({ message: 'Project not found' });
        }
        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).send({ message: 'Access denied' });
        }

        await application.deleteOne();
        return res.status(200).send({ message: 'Application deleted successfully' });
    } catch (error) {
        return res.status(500).send({ message: error.message });
    }
};

module.exports = {
    applyToProject,
    getMyProjectApplications,
    updateApplicationStatus,
    deleteApplication,
};
