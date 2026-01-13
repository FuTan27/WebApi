const express = require('express');
const router = express.Router();
const {
    getAllMenuItems,
    searchMenuItems,
    getMenuItemById,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem
} = require('../controllers/menuItemController');
const { auth, adminAuth } = require('../middleware/auth');

// GET /api/menu-items - Public
router.get('/', getAllMenuItems);

// GET /api/menu-items/search - Public
router.get('/search', searchMenuItems);

// GET /api/menu-items/:id - Public
router.get('/:id', getMenuItemById);

// POST /api/menu-items - Admin only
router.post('/', auth, adminAuth, createMenuItem);

// PUT /api/menu-items/:id - Admin only
router.put('/:id', auth, adminAuth, updateMenuItem);

// DELETE /api/menu-items/:id - Admin only
router.delete('/:id', auth, adminAuth, deleteMenuItem);

module.exports = router;
