const express = require('express');
const Donation = require('../models/Donation');
const User = require('../models/User');
const router = express.Router();

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token.' });
  }
};

// Create Donation (Initiate Payment)
router.post('/create', authenticateToken, async (req, res) => {
  try {
    const { amount, paymentProvider } = req.body;

    // Validate amount
    if (!amount || amount < 1) {
      return res.status(400).json({ message: 'Invalid donation amount' });
    }

    // Create donation record
    const donation = await Donation.create({
      user: req.user.id,
      amount,
      paymentProvider: paymentProvider || 'razorpay',
      paymentStatus: 'Pending'
    });

    res.status(201).json({
      success: true,
      donation: {
        id: donation._id,
        amount: donation.amount,
        paymentStatus: donation.paymentStatus,
        createdAt: donation.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verify Payment and Update Donation
router.post('/verify', authenticateToken, async (req, res) => {
  try {
    const { donationId, transactionId, paymentDetails } = req.body;

    // Find donation
    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    // Verify user owns this donation
    if (donation.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Update donation with payment details
    donation.transactionId = transactionId;
    donation.paymentDetails = paymentDetails;
    donation.paymentStatus = 'Success';
    
    await donation.save();

    res.json({
      success: true,
      message: 'Payment verified successfully',
      donation: {
        id: donation._id,
        amount: donation.amount,
        paymentStatus: donation.paymentStatus,
        transactionId: donation.transactionId,
        createdAt: donation.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get User's Donation History (Your Main Feature)
router.get('/my-donations', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    // Build query
    const query = { user: req.user.id };
    if (status) {
      query.paymentStatus = status;
    }

    // Get donations with pagination
    const donations = await Donation.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('user', 'name email');

    // Get total count for pagination
    const total = await Donation.countDocuments(query);

    // Calculate statistics
    const stats = await Donation.aggregate([
      { $match: { user: req.user.id, paymentStatus: 'Success' } },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          totalDonations: { $sum: 1 },
          averageDonation: { $avg: '$amount' }
        }
      }
    ]);

    res.json({
      success: true,
      donations: donations.map(donation => ({
        id: donation._id,
        amount: donation.amount,
        paymentStatus: donation.paymentStatus,
        transactionId: donation.transactionId,
        paymentProvider: donation.paymentProvider,
        createdAt: donation.createdAt,
        userName: donation.user.name
      })),
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      },
      statistics: stats[0] || {
        totalAmount: 0,
        totalDonations: 0,
        averageDonation: 0
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Donation Statistics for User Dashboard
router.get('/stats/summary', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get various statistics
    const [
      totalStats,
      recentDonations,
      monthlyStats
    ] = await Promise.all([
      // Overall statistics
      Donation.aggregate([
        { $match: { user: userId, paymentStatus: 'Success' } },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: '$amount' },
            totalDonations: { $sum: 1 },
            averageDonation: { $avg: '$amount' },
            highestDonation: { $max: '$amount' },
            lowestDonation: { $min: '$amount' }
          }
        }
      ]),
      
      // Recent donations (last 5)
      Donation.find({ user: userId, paymentStatus: 'Success' })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('amount createdAt transactionId'),
      
      // Monthly statistics for the last 6 months
      Donation.aggregate([
        {
          $match: {
            user: userId,
            paymentStatus: 'Success',
            createdAt: { $gte: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000) }
          }
        },
        {
          $group: {
            _id: { $month: '$createdAt' },
            totalAmount: { $sum: '$amount' },
            donationsCount: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({
      success: true,
      statistics: totalStats[0] || {
        totalAmount: 0,
        totalDonations: 0,
        averageDonation: 0,
        highestDonation: 0,
        lowestDonation: 0
      },
      recentDonations,
      monthlyStats
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
