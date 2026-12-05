const { User, userUpdateValidate } = require('../models/user.js');
const { Project } = require('../models/project.js');
const { Task } = require('../models/task.js');
const { memberList } = require('../models/memberList.js');
const { Document } = require('../models/document.js');
const { Review } = require('../models/review.js');
const { Application } = require('../models/application.js');
const { deleteFromCloudinary } = require('../config/cloudinary.js');
const bcrypt = require('bcrypt');

const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (!user) {
            return res.status(404).send({ message: 'User not found' });
        }
        res.status(200).send(user);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

const updateProfile = async (req, res) => {
    try {
        const result = userUpdateValidate(req.body);
        if (result.error) {
            return res.status(400).send({ message: result.error.details[0].message });
        }
        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                name: req.body.name,
                email: req.body.email,
                portfolioLink: req.body.portfolioLink,
                skills: req.body.skills
            },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).send({ message: 'User not found' });
        }

        res.status(200).send({ message: 'Profile updated successfully', user });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

const changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        if (!oldPassword || !newPassword) {
            return res.status(400).send({ message: 'Old password and new password are required' });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).send({ message: 'User not found' });
        }

        const validPassword = await bcrypt.compare(oldPassword, user.password);
        if (!validPassword) {
            return res.status(400).send({ message: 'Old password is incorrect' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();
        res.status(200).send({ message: 'Password changed successfully' });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

const deleteAccount = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).send({ message: 'User not found' });
        }

        const ownedProjects = await Project.find({ owner: userId }).select('_id');
        const ownedProjectIds = ownedProjects.map((p) => p._id);

        if (ownedProjectIds.length > 0) {
            const docsToDelete = await Document.find({
                $or: [{ project: { $in: ownedProjectIds } }, { uploadedBy: userId }]
            }).select('publicId resourceType');

            await Promise.allSettled(
                docsToDelete
                    .filter((doc) => doc.publicId)
                    .map((doc) => deleteFromCloudinary(doc.publicId, doc.resourceType || 'raw'))
            );

            await Promise.all([
                Document.deleteMany({ $or: [{ project: { $in: ownedProjectIds } }, { uploadedBy: userId }] }),
                Task.deleteMany({ $or: [{ project: { $in: ownedProjectIds } }, { createdBy: userId }] }),
                memberList.deleteMany({ project: { $in: ownedProjectIds } }),
                Review.deleteMany({ project: { $in: ownedProjectIds } }),
                Application.deleteMany({ project: { $in: ownedProjectIds } }),
                Project.deleteMany({ owner: userId }),
            ]);
        }

        await Promise.all([
            memberList.deleteMany({ user: userId }),
            Application.deleteMany({ applicant: userId }),
            Review.deleteMany({ $or: [{ reviewer: userId }, { reviewee: userId }] }),
            Task.updateMany({ asignee: userId }, { $unset: { asignee: '' } }),
            User.findByIdAndDelete(userId),
        ]);

        res.status(200).send({ message: 'Account and related data deleted successfully' });
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
};

module.exports = {
    getMe,
    updateProfile,
    changePassword,
    deleteAccount
};
