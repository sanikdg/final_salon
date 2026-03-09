const mongoose = require('mongoose');
const Customer = require('./models/Customer');
const Package = require('./models/Package');
const NotificationLog = require('./models/NotificationLog');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
    const logs = await NotificationLog.find().sort({ createdAt: -1 }).limit(5).populate('customerId');
    console.log(JSON.stringify(logs, null, 2));
    process.exit(0);
}).catch(err => {
    console.error(err);
    process.exit(1);
});
