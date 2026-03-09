// Bill Controller - Production-ready with complete CRUD operations
// Logic Added: Multiple services per bill, employee assignment per service, auto-calculated totalAmount
const Bill = require('../models/Bill');
const Service = require('../models/Service');
const Employee = require('../models/Employee');
const Customer = require('../models/Customer');

// @route   GET /api/bills
// @desc    Get all bills (optionally filtered by date)
// @access  Private
exports.getAllBills = async (req, res) => {
  try {
    const { date } = req.query;

    let query = {};

    // Filter by date if provided (format: YYYY-MM-DD)
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);

      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);

      query.billDate = {
        $gte: startDate,
        $lte: endDate
      };
    }

    const bills = await Bill.find(query)
      .populate('items.service', 'name price')
      .populate('items.employee', 'name email')
      .sort({ billDate: -1, createdAt: -1 });
    res.json(bills);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/bills/:id
// @desc    Get bill by ID
// @access  Private
exports.getBillById = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('items.service', 'name price description')
      .populate('items.employee', 'name email phone');

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    res.json(bill);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Bill not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   POST /api/bills
// @desc    Create new bill with multiple services and employee assignments
// @access  Private
exports.createBill = async (req, res) => {
  try {
    const { customerName, phoneNumber, items, discount, paymentMode, billDate, notes, packageId } = req.body;

    // Validation: Customer name required
    if (!customerName || typeof customerName !== 'string' || customerName.trim().length === 0) {
      return res.status(400).json({ message: 'Customer name is required and must be a valid string' });
    }

    // Validation: Phone Number
    if (!phoneNumber) {
      return res.status(400).json({ message: 'Phone number is required' });
    }
    let cleanPhone = phoneNumber.trim();
    if (cleanPhone.startsWith('+91')) cleanPhone = cleanPhone.substring(3);

    if (!/^\d{10,}$/.test(cleanPhone)) {
      return res.status(400).json({ message: 'Phone number must contain at least 10 digits (excluding country code).' });
    }

    let formattedPhone = '+91' + cleanPhone;

    // Validation: Items array required with at least one item
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'At least one service item is required' });
    }

    // Validation: Payment mode required (cash | upi)
    if (!paymentMode || !['cash', 'upi'].includes(paymentMode.toLowerCase())) {
      return res.status(400).json({ message: 'Payment mode must be either "cash" or "upi"' });
    }

    // Validate and prepare items - Logic: Each service can be assigned to different employee
    const billItems = [];
    let subtotal = 0;

    for (const item of items) {
      // Validation: Each item must have service and employee
      if (!item.service || !item.employee) {
        return res.status(400).json({ message: 'Each item must have both service and employee assigned' });
      }

      // Verify service exists
      const service = await Service.findById(item.service);
      if (!service) {
        return res.status(404).json({ message: `Service with ID ${item.service} not found` });
      }

      // Verify employee exists
      const employee = await Employee.findById(item.employee);
      if (!employee) {
        return res.status(404).json({ message: `Employee with ID ${item.employee} not found` });
      }

      // Use custom price if provided, otherwise use service default price
      const price = item.price !== undefined ? item.price : service.price;

      // Validate price is non-negative
      if (price < 0) {
        return res.status(400).json({ message: 'Price cannot be negative' });
      }

      subtotal += price;

      // Build bill items array with service-employee mapping
      billItems.push({
        service: item.service,
        employee: item.employee,
        price: price
      });
    }

    const discountAmount = discount || 0;

    // Validate discount is non-negative
    if (discountAmount < 0) {
      return res.status(400).json({ message: 'Discount cannot be negative' });
    }

    // Auto-calculate totalAmount
    const totalAmount = subtotal - discountAmount;

    if (totalAmount < 0) {
      return res.status(400).json({ message: 'Total amount cannot be negative' });
    }

    // Generate bill number with format BILL-YYYYMMDD-XXXX
    const today = new Date();
    const dateStr = today.getFullYear() +
      String(today.getMonth() + 1).padStart(2, '0') +
      String(today.getDate()).padStart(2, '0');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
    const billNumber = `BILL-${dateStr}-${randomSuffix}`;

    // Create bill with auto-generated billNumber
    const bill = new Bill({
      billNumber,
      customerName: customerName.trim(),
      items: billItems,
      subtotal,
      discount: discountAmount,
      totalAmount,
      paymentMode: paymentMode.toLowerCase(),
      billDate: billDate || new Date(),
      notes: notes ? notes.trim() : undefined,
      packageId: packageId || undefined,
      createdBy: req.user?.role || 'admin',
      createdByName: req.user?.username || 'admin'
    });

    await bill.save();

    // Create or update customer record
    try {
      const customerNameTrimmed = bill.customerName.trim();
      let customer = await Customer.findOne({ phoneNumber: formattedPhone });

      if (!customer) {
        // Create new customer
        customer = new Customer({
          name: customerNameTrimmed,
          phoneNumber: formattedPhone
        });
        await customer.save();
      }
    } catch (customerError) {
      // Log error but don't fail bill creation if customer creation fails
      console.error('Error creating/updating customer:', customerError);
    }

    // Populate service and employee details for response
    const populatedBill = await Bill.findById(bill._id)
      .populate('items.service', 'name price')
      .populate('items.employee', 'name email');

    res.status(201).json({
      success: true,
      message: 'Bill created successfully',
      data: populatedBill
    });
  } catch (error) {
    console.error('Bill creation error:', error);
    // Handle MongoDB validation errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error while creating bill' });
  }
};

// @route   PUT /api/bills/:id
// @desc    Update bill
// @access  Private
exports.updateBill = async (req, res) => {
  try {
    const { customerName, items, discount, paymentMode, billDate, paymentStatus, notes, packageId } = req.body;

    const bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    // If items are being updated, recalculate totals
    if (items && Array.isArray(items) && items.length > 0) {
      const billItems = [];
      let subtotal = 0;

      for (const item of items) {
        if (!item.service || !item.employee) {
          return res.status(400).json({ message: 'Each item must have service and employee' });
        }

        const service = await Service.findById(item.service);
        if (!service) {
          return res.status(404).json({ message: `Service with ID ${item.service} not found` });
        }

        const employee = await Employee.findById(item.employee);
        if (!employee) {
          return res.status(404).json({ message: `Employee with ID ${item.employee} not found` });
        }

        const price = item.price !== undefined ? item.price : service.price;
        subtotal += price;

        billItems.push({
          service: item.service,
          employee: item.employee,
          price: price
        });
      }

      bill.items = billItems;
      bill.subtotal = subtotal;
    }

    if (customerName) {
      bill.customerName = customerName.trim();
    }

    if (discount !== undefined) {
      bill.discount = discount;
    }

    // Auto-calculate totalAmount
    bill.totalAmount = bill.subtotal - (bill.discount || 0);

    if (bill.totalAmount < 0) {
      return res.status(400).json({ message: 'Total amount cannot be negative' });
    }

    if (paymentMode) {
      if (!['cash', 'upi'].includes(paymentMode.toLowerCase())) {
        return res.status(400).json({ message: 'Invalid paymentMode (must be cash or upi)' });
      }
      bill.paymentMode = paymentMode.toLowerCase();
    }

    if (paymentStatus) {
      if (!['Paid', 'Pending'].includes(paymentStatus)) {
        return res.status(400).json({ message: 'Invalid payment status' });
      }
      bill.paymentStatus = paymentStatus;
    }

    if (billDate) {
      bill.billDate = billDate;
    }

    if (notes !== undefined) {
      bill.notes = notes;
    }

    if (packageId !== undefined) {
      bill.packageId = packageId;
    }

    await bill.save();

    const populatedBill = await Bill.findById(bill._id)
      .populate('items.service', 'name price')
      .populate('items.employee', 'name email');

    res.json(populatedBill);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   DELETE /api/bills/:id
// @desc    Delete bill
// @access  Private
exports.deleteBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    await bill.deleteOne();
    res.json({ message: 'Bill deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
