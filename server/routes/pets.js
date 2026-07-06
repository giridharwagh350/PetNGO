const express = require('express');
const Pet = require('../models/Pet');
const router = express.Router();

// Get all pets
router.get('/', async (req, res) => {
  try {
    const { type, breed, status, page = 1, limit = 10 } = req.query;
    
    // Build query
    const query = {};
    if (type) query.type = type;
    if (breed) query.breed = breed;
    if (status) query.status = status;

    const pets = await Pet.find(query)
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Pet.countDocuments(query);

    res.json({
      success: true,
      pets,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single pet by ID
router.get('/:id', async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id).populate('postedBy', 'name email');
    
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }

    res.json({
      success: true,
      pet
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
