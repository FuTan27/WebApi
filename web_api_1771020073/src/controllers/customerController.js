const { Customer, Reservation, ReservationItem, MenuItem } = require('../models');

// GET /api/customers - Lấy danh sách (Admin only)
const getAllCustomers = async (req, res, next) => {
    try {
        const customers = await Customer.findAll({
            where: { is_active: true },
            attributes: { exclude: ['password'] }
        });

        res.json({
            success: true,
            data: customers
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/customers/:id - Lấy theo ID
const getCustomerById = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Kiểm tra quyền: Admin hoặc chính customer đó
        if (!req.user.is_admin && req.user.id !== parseInt(id)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const customer = await Customer.findByPk(id, {
            attributes: { exclude: ['password'] }
        });

        if (!customer || !customer.is_active) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        res.json({
            success: true,
            data: customer
        });
    } catch (error) {
        next(error);
    }
};

// PUT /api/customers/:id - Cập nhật
const updateCustomer = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { full_name, phone_number, address } = req.body;

        // Kiểm tra quyền: Admin hoặc chính customer đó
        if (!req.user.is_admin && req.user.id !== parseInt(id)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const customer = await Customer.findByPk(id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: 'Customer not found'
            });
        }

        await customer.update({
            full_name: full_name || customer.full_name,
            phone_number: phone_number !== undefined ? phone_number : customer.phone_number,
            address: address !== undefined ? address : customer.address
        });

        res.json({
            success: true,
            data: {
                id: customer.id,
                email: customer.email,
                full_name: customer.full_name,
                phone_number: customer.phone_number,
                address: customer.address,
                loyalty_points: customer.loyalty_points
            }
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/customers/:id/reservations - Lấy đặt bàn của customer
const getCustomerReservations = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 10, status } = req.query;

        // Kiểm tra quyền
        if (!req.user.is_admin && req.user.id !== parseInt(id)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const offset = (page - 1) * limit;
        const where = { customer_id: id };

        if (status) {
            where.status = status;
        }

        const { count, rows: reservations } = await Reservation.findAndCountAll({
            where,
            include: [{
                model: ReservationItem,
                as: 'items',
                include: [{
                    model: MenuItem,
                    as: 'menu_item',
                    attributes: ['id', 'name', 'price', 'image_url']
                }]
            }],
            order: [['created_at', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        res.json({
            success: true,
            data: reservations,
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

module.exports = {
    getAllCustomers,
    getCustomerById,
    updateCustomer,
    getCustomerReservations
};
