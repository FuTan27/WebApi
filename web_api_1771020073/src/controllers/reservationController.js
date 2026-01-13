const { Op } = require('sequelize');
const { sequelize, Reservation, ReservationItem, MenuItem, Table, Customer } = require('../models');

// Tạo reservation number
const generateReservationNumber = () => {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `RES-${dateStr}-${random}`;
};

// POST /api/reservations - Đặt bàn
const createReservation = async (req, res, next) => {
    try {
        const { reservation_date, number_of_guests, special_requests } = req.body;

        if (!reservation_date || !number_of_guests) {
            return res.status(400).json({
                success: false,
                message: 'Reservation date and number of guests are required'
            });
        }

        const reservation = await Reservation.create({
            customer_id: req.user.id,
            reservation_number: generateReservationNumber(),
            reservation_date,
            number_of_guests,
            special_requests,
            status: 'pending',
            subtotal: 0,
            service_charge: 0,
            discount: 0,
            total: 0,
            payment_status: 'pending'
        });

        res.status(201).json({
            success: true,
            data: reservation
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/reservations/:id - Lấy theo ID
const getReservationById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const reservation = await Reservation.findByPk(id, {
            include: [
                {
                    model: ReservationItem,
                    as: 'items',
                    include: [{
                        model: MenuItem,
                        as: 'menu_item',
                        attributes: ['id', 'name', 'price', 'image_url', 'category']
                    }]
                },
                {
                    model: Customer,
                    as: 'customer',
                    attributes: ['id', 'full_name', 'email', 'phone_number']
                }
            ]
        });

        if (!reservation) {
            return res.status(404).json({
                success: false,
                message: 'Reservation not found'
            });
        }

        // Kiểm tra quyền
        if (!req.user.is_admin && reservation.customer_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        res.json({
            success: true,
            data: reservation
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/reservations/:id/items - Thêm món vào đơn
const addItemToReservation = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { menu_item_id, quantity } = req.body;

        if (!menu_item_id || !quantity) {
            return res.status(400).json({
                success: false,
                message: 'Menu item ID and quantity are required'
            });
        }

        const reservation = await Reservation.findByPk(id);

        if (!reservation) {
            return res.status(404).json({
                success: false,
                message: 'Reservation not found'
            });
        }

        // Kiểm tra quyền
        if (!req.user.is_admin && reservation.customer_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Kiểm tra menu item
        const menuItem = await MenuItem.findByPk(menu_item_id);

        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: 'Menu item not found'
            });
        }

        if (!menuItem.is_available) {
            return res.status(400).json({
                success: false,
                message: 'Menu item is not available'
            });
        }

        // Tạo reservation item
        const reservationItem = await ReservationItem.create({
            reservation_id: id,
            menu_item_id,
            quantity,
            price: menuItem.price
        });

        // Tính lại subtotal, service_charge, total
        const allItems = await ReservationItem.findAll({
            where: { reservation_id: id }
        });

        const subtotal = allItems.reduce((sum, item) => {
            return sum + (parseFloat(item.price) * item.quantity);
        }, 0);

        const service_charge = subtotal * 0.1; // 10%
        const total = subtotal + service_charge - parseFloat(reservation.discount);

        await reservation.update({
            subtotal,
            service_charge,
            total
        });

        res.status(201).json({
            success: true,
            data: {
                item: reservationItem,
                reservation: {
                    subtotal,
                    service_charge,
                    discount: reservation.discount,
                    total
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

// PUT /api/reservations/:id/confirm - Xác nhận đặt bàn (Admin only)
const confirmReservation = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { table_number } = req.body;

        if (!table_number) {
            return res.status(400).json({
                success: false,
                message: 'Table number is required'
            });
        }

        const reservation = await Reservation.findByPk(id);

        if (!reservation) {
            return res.status(404).json({
                success: false,
                message: 'Reservation not found'
            });
        }

        // Kiểm tra table
        const table = await Table.findOne({ where: { table_number } });

        if (!table) {
            return res.status(404).json({
                success: false,
                message: 'Table not found'
            });
        }

        if (!table.is_available) {
            return res.status(400).json({
                success: false,
                message: 'Table is not available'
            });
        }

        if (table.capacity < reservation.number_of_guests) {
            return res.status(400).json({
                success: false,
                message: `Table capacity (${table.capacity}) is not enough for ${reservation.number_of_guests} guests`
            });
        }

        // Cập nhật reservation và table
        await reservation.update({
            table_number,
            status: 'confirmed'
        });

        await table.update({ is_available: false });

        res.json({
            success: true,
            data: reservation
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/reservations/:id/pay - Thanh toán
const payReservation = async (req, res, next) => {
    const t = await sequelize.transaction();

    try {
        const { id } = req.params;
        const { payment_method, use_loyalty_points, loyalty_points_to_use } = req.body;

        const reservation = await Reservation.findByPk(id, { transaction: t });

        if (!reservation) {
            await t.rollback();
            return res.status(404).json({
                success: false,
                message: 'Reservation not found'
            });
        }

        // Kiểm tra quyền
        if (!req.user.is_admin && reservation.customer_id !== req.user.id) {
            await t.rollback();
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Validate status = "seated"
        if (reservation.status !== 'seated') {
            await t.rollback();
            return res.status(400).json({
                success: false,
                message: 'Reservation must be in "seated" status to pay'
            });
        }

        const customer = await Customer.findByPk(reservation.customer_id, { transaction: t });
        let discount = 0;
        let pointsUsed = 0;

        // Tính discount từ loyalty_points
        if (use_loyalty_points && loyalty_points_to_use > 0) {
            const maxPointsAllowed = customer.loyalty_points;
            pointsUsed = Math.min(loyalty_points_to_use, maxPointsAllowed);

            // 1 point = 1000đ
            discount = pointsUsed * 1000;

            // Tối đa 50% total
            const maxDiscount = parseFloat(reservation.subtotal) * 0.5;
            if (discount > maxDiscount) {
                discount = maxDiscount;
                pointsUsed = Math.floor(discount / 1000);
            }
        }

        const total = parseFloat(reservation.subtotal) + parseFloat(reservation.service_charge) - discount;

        // Cộng loyalty_points cho customer (1% total)
        const loyaltyPointsToAdd = Math.floor(total * 0.01);
        const newLoyaltyPoints = customer.loyalty_points - pointsUsed + loyaltyPointsToAdd;

        // Cập nhật reservation
        await reservation.update({
            discount,
            total,
            payment_method,
            payment_status: 'paid',
            status: 'completed'
        }, { transaction: t });

        // Cập nhật customer loyalty points
        await customer.update({
            loyalty_points: newLoyaltyPoints
        }, { transaction: t });

        // Set table.is_available = true
        if (reservation.table_number) {
            await Table.update(
                { is_available: true },
                { where: { table_number: reservation.table_number }, transaction: t }
            );
        }

        await t.commit();

        res.json({
            success: true,
            data: {
                reservation: await Reservation.findByPk(id),
                loyalty_points_used: pointsUsed,
                loyalty_points_earned: loyaltyPointsToAdd,
                new_loyalty_points: newLoyaltyPoints
            }
        });
    } catch (error) {
        await t.rollback();
        next(error);
    }
};

// DELETE /api/reservations/:id - Hủy đặt bàn
const cancelReservation = async (req, res, next) => {
    try {
        const { id } = req.params;

        const reservation = await Reservation.findByPk(id);

        if (!reservation) {
            return res.status(404).json({
                success: false,
                message: 'Reservation not found'
            });
        }

        // Customer có thể hủy (status = "pending" hoặc "confirmed")
        // Admin có thể hủy bất kỳ
        if (!req.user.is_admin) {
            if (reservation.customer_id !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied'
                });
            }

            if (!['pending', 'confirmed'].includes(reservation.status)) {
                return res.status(400).json({
                    success: false,
                    message: 'Can only cancel pending or confirmed reservations'
                });
            }
        }

        // Nếu đã confirm: set table.is_available = true
        if (reservation.status === 'confirmed' && reservation.table_number) {
            await Table.update(
                { is_available: true },
                { where: { table_number: reservation.table_number } }
            );
        }

        await reservation.update({ status: 'cancelled' });

        res.json({
            success: true,
            message: 'Reservation cancelled successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createReservation,
    getReservationById,
    addItemToReservation,
    confirmReservation,
    payReservation,
    cancelReservation
};
