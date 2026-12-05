const { Project, projectValidate } = require('../models/project');
const { memberList } = require('../models/memberList');
const { uploadToCloudinary } = require('../config/cloudinary');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getAllProjects = async (req, res) => {
    try {
        const { q, location } = req.query;
        const query = {};

        if (typeof q === 'string' && q.trim()) {
            const regex = new RegExp(escapeRegex(q.trim()), 'i');
            query.$or = [
                { projectName: regex },
                { companyName: regex },
                { description: regex },
                { tags: regex },
            ];
        }

        if (typeof location === 'string' && location.trim()) {
            query.location = location.trim();
        }

        const projects = await Project.find(query).populate('owner', 'name email').sort({ _id: -1 });
        const activeProjects = projects.filter((p) => p.owner !== null);
        res.status(200).send(activeProjects);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

const getProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id).populate('owner', 'name email');
        if (!project) {
            return res.status(404).send({ message: 'Project not found' });
        }
        res.status(200).send(project);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

const getMyProjects = async (req, res) => {
    try {
        const memberships = await memberList.find({ user: req.user._id }).select('project');
        const memberProjectIds = memberships.map((m) => m.project);

        const projects = await Project.find({
            $or: [
                { owner: req.user._id },
                { _id: { $in: memberProjectIds } },
            ],
        })
            .populate('owner', 'name email')
            .sort({ _id: -1 });
        res.status(200).send(projects);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

const createProject = async (req, res) => {
    try {
        let logoUrl = req.body.logoUrl;

        if (req.file) {
            const uploaded = await uploadToCloudinary(
                req.file.buffer,
                req.file.originalname,
                'project_logos'
            );
            logoUrl = uploaded.secure_url;
        }

        if (typeof req.body.tags === 'string') {
            try {
                req.body.tags = JSON.parse(req.body.tags);
            } catch (err) {
                return res.status(400).send({ message: 'tags not is not a correct JSON format' });
            }
        }

        const result = projectValidate(req.body);
        if (result.error) {
            return res.status(400).send({ message: result.error.details[0].message });
        }
        const project = new Project({
            projectName: req.body.projectName,
            companyName: req.body.companyName,
            logoUrl: logoUrl,
            location: req.body.location,
            salary: req.body.salary,
            tags: req.body.tags,
            description: req.body.description,
            owner: req.user._id,
            postedAt: req.body.postedAt
        });
        await project.save();
        res.status(201).send({ message: 'Create project successfully', project });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

const updateProject = async (req, res) => {
    try {
        if (typeof req.body.tags === 'string') {
            try {
                req.body.tags = JSON.parse(req.body.tags);
            } catch (err) {
                return res.status(400).send({ message: 'tags not is not a correct JSON format' });
            }
        }

        const result = projectValidate(req.body);
        if (result.error) {
            return res.status(400).send({ message: result.error.details[0].message });
        }
        const findProject = await Project.findById(req.params.id);
        if (!findProject) {
            return res.status(404).send({ message: 'Project not found' });
        }
        if (findProject.owner.toString() !== req.user._id.toString()) {
            return res.status(403).send({ message: 'Access denied' });
        }
        if (req.body.projectName !== undefined) findProject.projectName = req.body.projectName;
        if (req.body.companyName !== undefined) findProject.companyName = req.body.companyName;
        if (req.body.logoUrl !== undefined) findProject.logoUrl = req.body.logoUrl;
        if (req.body.location !== undefined) findProject.location = req.body.location;
        if (req.body.salary !== undefined) findProject.salary = req.body.salary;
        if (req.body.tags !== undefined) findProject.tags = req.body.tags;
        if (req.body.description !== undefined) findProject.description = req.body.description;

        await findProject.save();
        res.status(200).send({ message: 'Project updated successfully', project: findProject });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

const deleteProject = async (req, res) => {
    try {
        const findProject = await Project.findById(req.params.id);
        if (!findProject) {
            return res.status(404).send({ message: 'Project not found' });
        }
        if (findProject.owner.toString() !== req.user._id.toString()) {
            return res.status(403).send({ message: 'Access denied' });
        }
        const deletedProject = await Project.findByIdAndDelete(req.params.id);
        res.status(200).send({ message: 'Project deleted successfully', project: deletedProject });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

// const updateProjectStatus = async (req, res) => {
//     try {
//         const { status } = req.body;
//         if (status !== 'recruiting' && status !== 'working' && status !== 'finished') {
//             return res.status(400).send({ message: 'Invalid status' });
//         }
//         const findProject = await Project.findById(req.params.id);
//         if (!findProject) {
//             return res.status(404).send({ message: 'Project not found' });
//         }
//         if (findProject.owner.toString() !== req.user._id.toString()) {
//             return res.status(403).send({ message: 'Access denied' });
//         }
//         findProject.status = status;
//         await findProject.save();
//         res.status(200).send({ message: 'Status updated successfully', project: findProject });
//     } catch (error) {
//         res.status(500).send({ message: error.message });
//     }
// };

module.exports = {
    getAllProjects,
    getProject,
    getMyProjects,
    updateProject,
    deleteProject,
    createProject,
    // updateProjectStatus
};
