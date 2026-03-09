const Package = require('../models/Package');
const Service = require('../models/Service');
const Customer = require('../models/Customer');
const NotificationLog = require('../models/NotificationLog');
const axios = require('axios');

// Helper to send WhatsApp notification
const triggerWhatsAppNotification = async (packageDetails) => {
    const token = process.env.WHATSAPP_API_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (!token || !phoneNumberId) {
        console.log('[WhatsApp API] Credentials missing. Logging failed attempt for package:', packageDetails.name);
    }

    try {
        console.log(`[WhatsApp API] Triggering offer broadcast for: ${packageDetails.name}`);
        const url = `https://graph.facebook.com/v17.0/${phoneNumberId}/messages`;

        // Fetch customers who have a phone number
        const customers = await Customer.find({ phoneNumber: { $exists: true, $ne: '' } });

        for (const customer of customers) {
            let status = 'failed';
            let errorMessage = '';
            let cleanPhone = customer.phoneNumber.replace(/\D/g, '');

            // Format phone number
            if (cleanPhone.length === 10) {
                cleanPhone = '91' + cleanPhone;
            } else if (cleanPhone.startsWith('91') && cleanPhone.length > 10) {
                // already starts with country code, good to go
            } else if (cleanPhone.length < 10) {
                errorMessage = 'Phone number is too short';
            }

            if (errorMessage === '') {
                // If credentials are missing, we just log failed in DB without calling API to not crash
                if (!token || !phoneNumberId) {
                    errorMessage = 'Missing WhatsApp credentials';
                } else {
                    try {
                        const payload = {
                            messaging_product: 'whatsapp',
                            to: cleanPhone,
                            type: 'template',
                            template: {
                                name: 'new_offer_broadcast',
                                language: { code: 'en' },
                                components: [
                                    { type: 'body', parameters: [{ type: 'text', text: packageDetails.name }] }
                                ]
                            }
                        };

                        // Send actual WhatsApp Message via Axios
                        await axios.post(url, payload, {
                            headers: {
                                'Authorization': `Bearer ${token}`,
                                'Content-Type': 'application/json'
                            }
                        });

                        status = 'sent';
                    } catch (apiError) {
                        status = 'failed';
                        errorMessage = apiError.response?.data?.error?.message || apiError.message;
                        console.error(`[WhatsApp API] Failed to send to ${cleanPhone}:`, errorMessage);
                    }
                }
            }

            // Log to Database
            await NotificationLog.create({
                customerId: customer._id,
                phoneNumber: cleanPhone,
                packageId: packageDetails._id,
                message: `Offer: ${packageDetails.name}`,
                status,
                errorMessage: errorMessage || undefined
            });
        }

    } catch (error) {
        console.error('[WhatsApp API] Critical error during notification dispatch:', error);
    }
};

// @route   POST /api/packages
// @desc    Create new package
// @access  Private
exports.createPackage = async (req, res) => {
    try {
        const {
            name, description, services, discountedPrice,
            validityStartDate, validityEndDate, isActive,
            notifyCustomers
        } = req.body;

        // Validate request
        if (!name || !services || services.length === 0 || discountedPrice === undefined) {
            return res.status(400).json({ message: 'Name, services, and discounted price are required' });
        }

        // Check if package name already exists
        const existingPackage = await Package.findOne({ name: name.trim() });
        if (existingPackage) {
            return res.status(400).json({ message: 'A package with this name already exists' });
        }

        // Calculate original price from selected services
        let originalPrice = 0;
        const serviceDocs = await Service.find({ _id: { $in: services } });

        if (serviceDocs.length !== services.length) {
            return res.status(400).json({ message: 'One or more invalid services provided' });
        }

        originalPrice = serviceDocs.reduce((sum, service) => sum + service.price, 0);

        // Create package
        const newPackage = new Package({
            name: name.trim(),
            description: description ? description.trim() : '',
            services,
            originalPrice,
            discountedPrice,
            validityStartDate: validityStartDate || null,
            validityEndDate: validityEndDate || null,
            isActive: isActive !== undefined ? isActive : true
        });

        await newPackage.save();

        // Trigger WhatsApp notification if requested
        if (notifyCustomers) {
            // Don't wait for this to finish, run it asynchronously
            triggerWhatsAppNotification(newPackage).catch(e => console.error('WhatsApp Error:', e));
        }

        res.status(201).json({
            success: true,
            message: 'Package created successfully',
            data: newPackage
        });
    } catch (error) {
        console.error('Error creating package:', error);
        res.status(500).json({ message: 'Server error while creating package' });
    }
};

// @route   GET /api/packages
// @desc    Get all packages
// @access  Private
exports.getAllPackages = async (req, res) => {
    try {
        const packages = await Package.find()
            .populate('services', 'name price')
            .sort({ createdAt: -1 });

        res.json(packages);
    } catch (error) {
        console.error('Error fetching packages:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @route   PUT /api/packages/:id/status
// @desc    Toggle package active status
// @access  Private
exports.toggleStatus = async (req, res) => {
    try {
        const pkg = await Package.findById(req.params.id);
        if (!pkg) {
            return res.status(404).json({ message: 'Package not found' });
        }

        pkg.isActive = !pkg.isActive;
        await pkg.save();

        res.json({ success: true, message: `Package ${pkg.isActive ? 'activated' : 'deactivated'}`, data: pkg });
    } catch (error) {
        console.error('Error toggling package status:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @route   DELETE /api/packages/:id
// @desc    Delete package
// @access  Private
exports.deletePackage = async (req, res) => {
    try {
        const pkg = await Package.findById(req.params.id);
        if (!pkg) {
            return res.status(404).json({ message: 'Package not found' });
        }

        await pkg.deleteOne();
        res.json({ success: true, message: 'Package deleted successfully' });
    } catch (error) {
        console.error('Error deleting package:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
