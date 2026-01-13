const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Customer } = require('../models');

// POST /api/auth/register
const register = async (req, res, next) => {
    try {
        const { email, password, full_name, phone_number, address } = req.body;

        // Validate required fields
        if (!email || !password || !full_name) {
            return res.status(400).json({
                success: false,
                message: 'Email, password and full_name are required'
            });
        }

        // Check if email exists
        const existingCustomer = await Customer.findOne({ where: { email } });
        if (existingCustomer) {
            return res.status(400).json({
                success: false,
                message: 'Email already exists'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create customer
        const customer = await Customer.create({
            email,
            password: hashedPassword,
            full_name,
            phone_number,
            address,
            loyalty_points: 0,
            is_active: true,
            is_admin: false
        });

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                id: customer.id,
                email: customer.email,
                full_name: customer.full_name
            }
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/auth/login
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        // Find customer
        const customer = await Customer.findOne({
            where: { email, is_active: true }
        });

        if (!customer) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, customer.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: customer.id, email: customer.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        // Response với student_id theo yêu cầu đề thi
        res.json({
            success: true,
            token,
            user: {
                id: customer.id,
                email: customer.email,
                full_name: customer.full_name,
                loyalty_points: customer.loyalty_points,
                is_admin: customer.is_admin
            },
            student_id: process.env.STUDENT_ID // "1771020534"
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
    try {
        const customer = await Customer.findByPk(req.user.id, {
            attributes: { exclude: ['password'] }
        });

        res.json({
            success: true,
            data: customer
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getMe
};
