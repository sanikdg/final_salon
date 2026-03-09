// Report Controller - Production-ready with MongoDB aggregation pipelines
const Bill = require('../models/Bill');
const Employee = require('../models/Employee');

// @route   GET /api/reports/daily
// @desc    Get daily report: total earnings, cash vs UPI breakdown
// @access  Private
exports.getDailyReport = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const matchQuery = {
      billDate: {
        $gte: today,
        $lt: tomorrow
      },
      paymentStatus: 'Paid'
    };

    const dailyReport = await Bill.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: '$totalAmount' },
          totalBills: { $sum: 1 },
          cashTotal: {
            $sum: {
              $cond: [{ $eq: ['$paymentMode', 'cash'] }, '$totalAmount', 0]
            }
          },
          upiTotal: {
            $sum: {
              $cond: [{ $eq: ['$paymentMode', 'upi'] }, '$totalAmount', 0]
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          totalEarnings: 1,
          totalBills: 1,
          cashTotal: 1,
          upiTotal: 1
        }
      }
    ]);

    // If no bills today, return zeros
    const result = dailyReport.length > 0 ? dailyReport[0] : {
      totalEarnings: 0,
      totalBills: 0,
      cashTotal: 0,
      upiTotal: 0
    };

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/reports/today-summary
// @desc    Get today's summary: customers, earnings, cash, UPI
// @access  Private
exports.getTodaySummary = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const matchQuery = {
      billDate: {
        $gte: today,
        $lt: tomorrow
      },
      paymentStatus: 'Paid'
    };

    const todayReport = await Bill.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalCustomers: { $sum: 1 },
          totalEarnings: { $sum: '$totalAmount' },
          cashTotal: {
            $sum: {
              $cond: [{ $eq: ['$paymentMode', 'cash'] }, '$totalAmount', 0]
            }
          },
          upiTotal: {
            $sum: {
              $cond: [{ $eq: ['$paymentMode', 'upi'] }, '$totalAmount', 0]
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          totalCustomers: 1,
          totalEarnings: 1,
          cashTotal: 1,
          upiTotal: 1
        }
      }
    ]);

    // If no bills today, return zeros
    const result = todayReport.length > 0 ? todayReport[0] : {
      totalCustomers: 0,
      totalEarnings: 0,
      cashTotal: 0,
      upiTotal: 0
    };

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/reports/employee-summary
// @desc    Get employee-wise work summary: services performed, total revenue
// @access  Private
exports.getEmployeeSummary = async (req, res) => {
  try {
    const { startDate, endDate, date, employeeId } = req.query;

    let matchQuery = { paymentStatus: 'Paid' };

    // Support both date (single day) and startDate/endDate (range)
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      matchQuery.billDate = {
        $gte: start,
        $lte: end
      };
    } else if (startDate || endDate) {
      matchQuery.billDate = {};
      if (startDate) {
        matchQuery.billDate.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        matchQuery.billDate.$lte = end;
      }
    }

    const pipeline = [
      { $match: matchQuery },
      { $unwind: '$items' }
    ];

    const mongoose = require('mongoose');

    if (employeeId) {
      pipeline.push({
        $match: { 'items.employee': new mongoose.Types.ObjectId(employeeId) }
      });
    }

    // Aggregation pipeline for employee-wise summary
    const employeeSummary = await Bill.aggregate([
      ...pipeline,
      {
        $group: {
          _id: '$items.employee',
          totalServices: { $sum: 1 },
          totalRevenue: { $sum: '$items.price' },
          services: { $addToSet: '$items.service' },
          customers: { $addToSet: '$customerName' }
        }
      },
      {
        $project: {
          _id: 1,
          totalServices: 1,
          totalRevenue: 1,
          serviceCount: { $size: '$services' },
          customerCount: { $size: '$customers' }
        }
      }
    ]);

    // Populate employee details
    const employeeIds = employeeSummary.map(r => r._id);
    const employees = await Employee.find({ _id: { $in: employeeIds } });

    const result = employeeSummary.map(report => {
      const employee = employees.find(emp => emp._id.toString() === report._id.toString());
      return {
        employee: employee ? {
          id: employee._id,
          name: employee.name,
          email: employee.email,
          phone: employee.phone,
          position: employee.position
        } : null,
        totalServices: report.totalServices,
        totalRevenue: report.totalRevenue,
        uniqueServiceTypes: report.serviceCount,
        customerCount: report.customerCount
      };
    });

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/reports/employee/customers
// @desc    Get list of customers served by a specific employee in a date range
// @access  Private
exports.getEmployeeCustomers = async (req, res) => {
  try {
    const { employeeId, startDate, endDate, date } = req.query;

    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }

    let matchQuery = { paymentStatus: 'Paid' };

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      matchQuery.billDate = { $gte: start, $lte: end };
    } else if (startDate || endDate) {
      matchQuery.billDate = {};
      if (startDate) matchQuery.billDate.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        matchQuery.billDate.$lte = end;
      }
    }

    const mongoose = require('mongoose');

    const customers = await Bill.aggregate([
      { $match: matchQuery },
      { $unwind: '$items' },
      { $match: { 'items.employee': new mongoose.Types.ObjectId(employeeId) } },
      {
        $group: {
          _id: '$customerName',
          totalServicesTaken: { $sum: 1 },
          totalAmountPaid: { $sum: '$items.price' }
        }
      },
      {
        $lookup: {
          from: 'customers',
          localField: '_id',
          foreignField: 'name',
          as: 'customerDetails'
        }
      },
      { $unwind: { path: '$customerDetails', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          customerId: { $ifNull: ['$customerDetails._id', '$_id'] },
          customerName: '$_id',
          customerPhone: { $ifNull: ['$customerDetails.phone', '-'] },
          totalServicesTaken: 1,
          totalAmountPaid: 1
        }
      },
      { $sort: { totalAmountPaid: -1 } }
    ]);

    res.json(customers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/reports/employee/customer-details
// @desc    Get detailed services done for a specific customer by an employee
// @access  Private
exports.getEmployeeCustomerDetails = async (req, res) => {
  try {
    const { employeeId, customerName, startDate, endDate, date } = req.query;

    if (!employeeId || !customerName) {
      return res.status(400).json({ message: 'Employee ID and Customer Name are required' });
    }

    let matchQuery = {
      paymentStatus: 'Paid'
    };

    const mongoose = require('mongoose');
    if (customerName && customerName !== 'null' && customerName !== 'undefined') {
      matchQuery.customerName = customerName;
    }

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      matchQuery.billDate = { $gte: start, $lte: end };
    } else if (startDate || endDate) {
      matchQuery.billDate = {};
      if (startDate) matchQuery.billDate.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        matchQuery.billDate.$lte = end;
      }
    }

    const details = await Bill.aggregate([
      { $match: matchQuery },
      { $unwind: '$items' },
      { $match: { 'items.employee': new mongoose.Types.ObjectId(employeeId) } },
      {
        $lookup: {
          from: 'services',
          localField: 'items.service',
          foreignField: '_id',
          as: 'serviceDetails'
        }
      },
      { $unwind: { path: '$serviceDetails', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          date: '$billDate',
          billNumber: '$billNumber',
          paymentMode: '$paymentMode',
          serviceName: { $ifNull: ['$serviceDetails.name', 'Deleted Service'] },
          servicePrice: '$items.price'
        }
      },
      { $sort: { date: -1 } }
    ]);

    res.json(details);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

