const { Table } = require('../models');

// GET /api/tables - Lấy danh sách
const getAllTables = async (req, res, next) => {
    try {
        const { available_only } = req.query;
        const where = {};

        if (available_only === 'true') {
            where.is_available = true;
        }

        const tables = await Table.findAll({
            where,
            order: [['table_number', 'ASC']]
        });

        res.json({
            success: true,
            data: tables
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/tables/:id - Lấy theo ID
const getTableById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const table = await Table.findByPk(id);

        if (!table) {
            return res.status(404).json({
                success: false,
                message: 'Table not found'
            });
        }

        res.json({
            success: true,
            data: table
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/tables - Thêm (Admin only)
const createTable = async (req, res, next) => {
    try {
        const { table_number, capacity } = req.body;

        if (!table_number || !capacity) {
            return res.status(400).json({
                success: false,
                message: 'Table number and capacity are required'
            });
        }

        const table = await Table.create({
            table_number,
            capacity,
            is_available: true
        });

        res.status(201).json({
            success: true,
            data: table
        });
    } catch (error) {
        next(error);
    }
};

// PUT /api/tables/:id - Cập nhật (Admin only)
const updateTable = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        const table = await Table.findByPk(id);

        if (!table) {
            return res.status(404).json({
                success: false,
                message: 'Table not found'
            });
        }

        await table.update(updateData);

        res.json({
            success: true,
            data: table
        });
    } catch (error) {
        next(error);
    }
};

// DELETE /api/tables/:id - Xóa (Admin only)
const deleteTable = async (req, res, next) => {
    try {
        const { id } = req.params;

        const table = await Table.findByPk(id);

        if (!table) {
            return res.status(404).json({
                success: false,
                message: 'Table not found'
            });
        }

        await table.destroy();

        res.json({
            success: true,
            message: 'Table deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllTables,
    getTableById,
    createTable,
    updateTable,
    deleteTable
};
