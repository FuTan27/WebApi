const express = require('express');
const router = express.Router();
const {
    getAllTables,
    getTableById,
    createTable,
    updateTable,
    deleteTable
} = require('../controllers/tableController');
const { auth, adminAuth } = require('../middleware/auth');

// GET /api/tables - Public
router.get('/', getAllTables);

// GET /api/tables/:id - Public
router.get('/:id', getTableById);

// POST /api/tables - Admin only
router.post('/', auth, adminAuth, createTable);

// PUT /api/tables/:id - Admin only
router.put('/:id', auth, adminAuth, updateTable);

// DELETE /api/tables/:id - Admin only
router.delete('/:id', auth, adminAuth, deleteTable);

module.exports = router;
