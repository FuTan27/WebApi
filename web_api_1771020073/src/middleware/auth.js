const jwt = require('jsonwebtoken');
const { Customer } = require('../models');

// Middleware xác thực JWT token
const auth = async (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        const token = authHeader.replace('Bearer ', '');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const customer = await Customer.findByPk(decoded.id);

        if (!customer || !customer.is_active) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token or user not found.'
            });
        }

        req.user = customer;
        req.token = token;
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Invalid token.'
        });
    }
};

// Middleware kiểm tra quyền Admin
const adminAuth = async (req, res, next) => {
    try {
        if (!req.user.is_admin) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin only.'
            });
        }
        next();
    } catch (error) {
        res.status(403).json({
            success: false,
            message: 'Access denied.'
        });
    }
};

module.exports = { auth, adminAuth };
