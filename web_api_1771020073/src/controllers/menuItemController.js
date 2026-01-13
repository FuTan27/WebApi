const { Op } = require('sequelize');
const { MenuItem, ReservationItem, Reservation } = require('../models');

// GET /api/menu-items - Lấy danh sách với filter và pagination
const getAllMenuItems = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            search,
            category,
            vegetarian_only,
            spicy_only,
            available_only
        } = req.query;

        const offset = (page - 1) * limit;
        const where = {};

        // Search trong name và description
        if (search) {
            where[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { description: { [Op.like]: `%${search}%` } }
            ];
        }

        // Filter theo category
        if (category) {
            where.category = category;
        }

        // Filter món chay
        if (vegetarian_only === 'true') {
            where.is_vegetarian = true;
        }

        // Filter món cay
        if (spicy_only === 'true') {
            where.is_spicy = true;
        }

        // Filter món còn available
        if (available_only === 'true') {
            where.is_available = true;
        }

        const { count, rows: menuItems } = await MenuItem.findAndCountAll({
            where,
            order: [['name', 'ASC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        res.json({
            success: true,
            data: menuItems,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: count,
                totalPages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/menu-items/search - Tìm kiếm
const searchMenuItems = async (req, res, next) => {
    try {
        const { q } = req.query;

        if (!q) {
            return res.status(400).json({
                success: false,
                message: 'Search query is required'
            });
        }

        const menuItems = await MenuItem.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.like]: `%${q}%` } },
                    { description: { [Op.like]: `%${q}%` } }
                ],
                is_available: true
            },
            order: [['name', 'ASC']]
        });

        res.json({
            success: true,
            data: menuItems
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/menu-items/:id - Lấy theo ID
const getMenuItemById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const menuItem = await MenuItem.findByPk(id);

        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found'
            });
        }

        res.json({
            success: true,
            data: menuItem
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/menu-items - Thêm (Admin only)
const createMenuItem = async (req, res, next) => {
    try {
        const {
            name,
            description,
            category,
            price,
            image_url,
            preparation_time,
            is_vegetarian,
            is_spicy
        } = req.body;

        // Validate required fields
        if (!name || !category || !price) {
            return res.status(400).json({
                success: false,
                message: 'Name, category and price are required'
            });
        }

        const menuItem = await MenuItem.create({
            name,
            description,
            category,
            price,
            image_url,
            preparation_time,
            is_vegetarian: is_vegetarian || false,
            is_spicy: is_spicy || false,
            is_available: true,
            rating: 0
        });

        res.status(201).json({
            success: true,
            data: menuItem
        });
    } catch (error) {
        next(error);
    }
};

// PUT /api/menu-items/:id - Cập nhật (Admin only)
const updateMenuItem = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        const menuItem = await MenuItem.findByPk(id);

        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found'
            });
        }

        await menuItem.update(updateData);

        res.json({
            success: true,
            data: menuItem
        });
    } catch (error) {
        next(error);
    }
};

// DELETE /api/menu-items/:id - Xóa (Admin only)
const deleteMenuItem = async (req, res, next) => {
    try {
        const { id } = req.params;

        const menuItem = await MenuItem.findByPk(id);

        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found'
            });
        }

        // Kiểm tra có trong reservation_items không (reservation chưa completed)
        const hasActiveReservations = await ReservationItem.findOne({
            where: { menu_item_id: id },
            include: [{
                model: Reservation,
                as: 'reservation',
                where: {
                    status: { [Op.notIn]: ['completed', 'cancelled'] }
                }
            }]
        });

        if (hasActiveReservations) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete menu item that is in active reservations'
            });
        }

        await menuItem.destroy();

        res.json({
            success: true,
            message: 'Menu item deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllMenuItems,
    searchMenuItems,
    getMenuItemById,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem
};
