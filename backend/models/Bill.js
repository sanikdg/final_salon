const mongoose = require('mongoose');

const billItemSchema = new mongoose.Schema({
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false });

const billSchema = new mongoose.Schema({
  billNumber: {
    type: String,
    unique: true,
    required: true
  },
  customerName: {
    type: String,
    required: true,
    trim: true
  },
  items: [billItemSchema],
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  discount: {
    type: Number,
    default: 0,
    min: 0
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  paymentMode: {
    type: String,
    enum: ['cash', 'upi'],
    required: true,
    lowercase: true
  },
  paymentStatus: {
    type: String,
    enum: ['Paid', 'Pending'],
    default: 'Paid'
  },
  billDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  notes: {
    type: String,
    trim: true
  },
  createdBy: {
    type: String,
    enum: ['admin', 'employee'],
    required: true,
    default: 'admin'
  },
  createdByName: {
    type: String,
    required: true,
    default: 'admin'
  }
}, {
  timestamps: true
});

// Generate bill number before saving with format BILL-YYYYMMDD-XXXX
billSchema.pre('save', async function(next) {
  if (!this.billNumber) {
    const today = new Date();
    const dateStr = today.getFullYear() + 
                    String(today.getMonth() + 1).padStart(2, '0') + 
                    String(today.getDate()).padStart(2, '0');
    
    // Find the highest sequence number for today
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    
    const lastBillToday = await this.constructor.findOne({
      billDate: {
        $gte: todayStart,
        $lt: todayEnd
      }
    }).sort({ billNumber: -1 });
    
    let sequence = 1;
    if (lastBillToday && lastBillToday.billNumber) {
      const lastSequence = parseInt(lastBillToday.billNumber.split('-')[2]);
      sequence = lastSequence + 1;
    }
    
    this.billNumber = `BILL-${dateStr}-${String(sequence).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Bill', billSchema);
