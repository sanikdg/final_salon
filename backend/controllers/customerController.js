const Customer = require('../models/Customer');

// @route   GET /api/customers
// @desc    Get all customers
// @access  Private
exports.getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json(customers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/customers/:id
// @desc    Get customer by ID
// @access  Private
exports.getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.json(customer);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   POST /api/customers
// @desc    Create new customer
// @access  Private
exports.createCustomer = async (req, res) => {
  try {
    const { name, email, phoneNumber, address, dateOfBirth, gender, notes } = req.body;

    if (!name || !phoneNumber) {
      return res.status(400).json({ message: 'Please provide name and phone number' });
    }

    let cleanPhone = phoneNumber.trim();
    if (cleanPhone.startsWith('+91')) cleanPhone = cleanPhone.substring(3);

    if (!/^\d{10,}$/.test(cleanPhone)) {
      return res.status(400).json({ message: 'Phone number must contain at least 10 digits (excluding country code).' });
    }

    let formattedPhone = '+91' + cleanPhone;

    const existingCustomer = await Customer.findOne({ phoneNumber: formattedPhone });
    if (existingCustomer) {
      return res.status(400).json({ message: 'Customer with this phone number already exists.' });
    }

    const customer = new Customer({
      name,
      email,
      phoneNumber: formattedPhone,
      address,
      dateOfBirth,
      gender,
      notes
    });

    await customer.save();
    res.status(201).json(customer);
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Customer with this phone number already exists.' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   PUT /api/customers/:id
// @desc    Update customer
// @access  Private
exports.updateCustomer = async (req, res) => {
  try {
    const { name, email, phoneNumber, address, dateOfBirth, gender, notes } = req.body;

    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    if (phoneNumber) {
      let cleanPhone = phoneNumber.trim();
      if (cleanPhone.startsWith('+91')) cleanPhone = cleanPhone.substring(3);

      if (!/^\d{10,}$/.test(cleanPhone)) {
        return res.status(400).json({ message: 'Phone number must contain at least 10 digits (excluding country code).' });
      }

      let formattedPhone = '+91' + cleanPhone;

      // Check duplicate only if it changed
      if (customer.phoneNumber !== formattedPhone) {
        const existingCustomer = await Customer.findOne({ phoneNumber: formattedPhone });
        if (existingCustomer) {
          return res.status(400).json({ message: 'Customer with this phone number already exists.' });
        }
      }
      customer.phoneNumber = formattedPhone;
    }

    customer.name = name || customer.name;
    customer.email = email !== undefined ? email : customer.email;
    customer.address = address !== undefined ? address : customer.address;
    customer.dateOfBirth = dateOfBirth !== undefined ? dateOfBirth : customer.dateOfBirth;
    customer.gender = gender !== undefined ? gender : customer.gender;
    customer.notes = notes !== undefined ? notes : customer.notes;

    await customer.save();
    res.json(customer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   DELETE /api/customers/:id
// @desc    Delete customer
// @access  Private
exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    await customer.deleteOne();
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
