const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
    {
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Project',
            required: true,
        },
        applicant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        fullName: {
            type: String,
            trim: true,
            required: true,
            maxlength: 255,
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            required: true,
            maxlength: 255,
        },
        role: {
            type: String,
            trim: true,
            maxlength: 100,
            default: 'none',
        },
        portfolioLink: {
            type: String,
            trim: true,
            default: '',
            maxlength: 1024,
        },
        message: {
            type: String,
            trim: true,
            default: '',
            maxlength: 2000,
        },
        status: {
            type: String,
            enum: ['pending', 'accepted', 'rejected'],
            default: 'pending',
        },
    },
    { timestamps: true }
);

const Application = mongoose.model('Application', applicationSchema);

module.exports = { Application };
