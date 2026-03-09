const mongoose = require('mongoose');

const notificationLogSchema = new mongoose.Schema({
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true
    },
    phoneNumber: {
        type: String,
        required: true
    },
    packageId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Package',
        required: true
    },
    message: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['sent', 'failed'],
        required: true
    },
    errorMessage: {
        type: String
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('NotificationLog', notificationLogSchema);
