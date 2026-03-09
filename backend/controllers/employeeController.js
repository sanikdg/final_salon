const Employee = require('../models/Employee');

// @route   GET /api/employees
// @desc    Get all employees
// @access  Private
exports.getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });
    res.json(employees);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/employees/:id
// @desc    Get employee by ID
// @access  Private
exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json(employee);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   POST /api/employees
// @desc    Create new employee
// @access  Private
exports.createEmployee = async (req, res) => {
  try {
    const { name, email, phone, address, position, role, salary } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Please provide employee name' });
    }

    if (!role || !role.trim()) {
      return res.status(400).json({ message: 'Please provide employee role' });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({ message: 'Please provide employee email' });
    }

    if (!phone || !phone.trim()) {
      return res.status(400).json({ message: 'Please provide employee phone' });
    }

    // Check for existing employee with same email
    const existingEmployee = await Employee.findOne({ email: email.toLowerCase().trim() });

    if (existingEmployee) {
      return res.status(400).json({ message: 'Employee with this email already exists' });
    }

    // Get admin ID from JWT token (set by auth middleware)
    let createdBy;
    if (req.user.id !== 'admin') {
      createdBy = req.user.id;
    }

    const employeeData = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      address: address?.trim() || '',
      position: position?.trim() || '',
      role: role.trim(),
      salary: salary || 0
    };

    if (createdBy) {
      employeeData.createdBy = createdBy;
    }

    const employee = new Employee(employeeData);

    await employee.save();

    // Populate createdBy field for response
    const populatedEmployee = await Employee.findById(employee._id)
      .populate('createdBy', 'username');

    res.status(201).json(populatedEmployee);
  } catch (error) {
    console.error('Employee creation error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Employee with this email already exists' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   PUT /api/employees/:id
// @desc    Update employee
// @access  Private
exports.updateEmployee = async (req, res) => {
  try {
    const { name, email, phone, address, position, salary, isActive } = req.body;

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    if (email && email !== employee.email) {
      const existingEmployee = await Employee.findOne({ email });
      if (existingEmployee) {
        return res.status(400).json({ message: 'Employee with this email already exists' });
      }
    }

    employee.name = name || employee.name;
    employee.email = email || employee.email;
    employee.phone = phone || employee.phone;
    employee.address = address !== undefined ? address : employee.address;
    employee.position = position !== undefined ? position : employee.position;
    employee.role = role !== undefined ? role : employee.role;
    employee.salary = salary !== undefined ? salary : employee.salary;
    employee.isActive = isActive !== undefined ? isActive : employee.isActive;

    await employee.save();
    res.json(employee);
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Employee with this email already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   DELETE /api/employees/:id
// @desc    Delete employee
// @access  Private
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    await employee.deleteOne();
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
