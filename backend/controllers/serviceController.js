const Service = require('../models/Service');

// @route   GET /api/services
// @desc    Get all services
// @access  Private
exports.getAllServices = async (req, res) => {
  try {
    const services = await Service.find()
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });
    res.json(services);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/services/:id
// @desc    Get service by ID
// @access  Private
exports.getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    res.json(service);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Service not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   POST /api/services
// @desc    Create new service
// @access  Private
exports.createService = async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('Request user:', req.user);
    
    const { name, description, price, duration } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Please provide service name' });
    }

    if (price === undefined || price === null) {
      return res.status(400).json({ message: 'Please provide service price' });
    }

    if (typeof price !== 'number' || price < 0) {
      return res.status(400).json({ message: 'Price must be a positive number' });
    }

    // Get admin ID from JWT token (set by auth middleware)
    let createdBy;
    if (req.user.id === 'admin') {
      // For hardcoded admin, use a placeholder ID or skip createdBy
      createdBy = null;
    } else {
      createdBy = req.user.id;
    }

    const serviceData = {
      name: name.trim(),
      description: description?.trim() || '',
      price,
      duration: duration || 30
    };
    
    // Only add createdBy if it exists (not for hardcoded admin)
    if (createdBy) {
      serviceData.createdBy = createdBy;
    }

    const service = new Service(serviceData);

    await service.save();
    
    // Populate createdBy field for response
    const populatedService = await Service.findById(service._id)
      .populate('createdBy', 'username');
    
    res.status(201).json(populatedService);
  } catch (error) {
    console.error('Service creation error:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ 
      message: 'Server error',
      details: process.env.NODE_ENV !== 'production' ? error.message : undefined
    });
  }
};

// @route   PUT /api/services/:id
// @desc    Update service
// @access  Private
exports.updateService = async (req, res) => {
  try {
    const { name, description, price, duration, isActive } = req.body;

    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    if (price !== undefined && price < 0) {
      return res.status(400).json({ message: 'Price cannot be negative' });
    }

    service.name = name || service.name;
    service.description = description !== undefined ? description : service.description;
    service.price = price !== undefined ? price : service.price;
    service.duration = duration !== undefined ? duration : service.duration;
    service.isActive = isActive !== undefined ? isActive : service.isActive;

    await service.save();
    res.json(service);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   DELETE /api/services/:id
// @desc    Delete service
// @access  Private
exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    await service.deleteOne();
    res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
