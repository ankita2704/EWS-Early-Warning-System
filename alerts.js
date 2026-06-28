const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({

    customerId: {
        type: String,
        required: true
    },

    transactionId: {
        type: String,
        required: true
    },

    riskScore: {
        type: Number,
        required: true
    },

    riskLevel: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        required: true
    },

    reasons: [{
        type: String
    }],

    status: {
        type: String,
        enum: ['Pending', 'Resolved'],
        default: 'Pending'
    }

}, {
    timestamps: true
});

const Alert = mongoose.model('Alert', alertSchema);

module.exports = Alert;