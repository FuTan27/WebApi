require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const errorHandler = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const menuItemRoutes = require('./routes/menuItems');
const tableRoutes = require('./routes/tables');
const reservationRoutes = require('./routes/reservations');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Welcome route
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to Restaurant API',
        student_id: process.env.STUDENT_ID,
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            customers: '/api/customers',
            menuItems: '/api/menu-items',
            tables: '/api/tables',
            reservations: '/api/reservations'
        }
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/menu-items', menuItemRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/reservations', reservationRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found'
    });
});

// Global error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
    try {
        // Test database connection
        await sequelize.authenticate();
        console.log('✅ Database connection established');

        // Sync models (don't use force in production!)
        await sequelize.sync({ alter: true });
        console.log('✅ Database synced');

        app.listen(PORT, () => {
            console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
            console.log(`📚 Student ID: ${process.env.STUDENT_ID}`);
            console.log('\n📝 Available endpoints:');
            console.log('   POST   /api/auth/register');
            console.log('   POST   /api/auth/login');
            console.log('   GET    /api/auth/me');
            console.log('   GET    /api/customers');
            console.log('   GET    /api/customers/:id');
            console.log('   PUT    /api/customers/:id');
            console.log('   GET    /api/customers/:id/reservations');
            console.log('   GET    /api/menu-items');
            console.log('   GET    /api/menu-items/search');
            console.log('   GET    /api/menu-items/:id');
            console.log('   POST   /api/menu-items');
            console.log('   PUT    /api/menu-items/:id');
            console.log('   DELETE /api/menu-items/:id');
            console.log('   GET    /api/tables');
            console.log('   POST   /api/tables');
            console.log('   PUT    /api/tables/:id');
            console.log('   DELETE /api/tables/:id');
            console.log('   POST   /api/reservations');
            console.log('   GET    /api/reservations/:id');
            console.log('   POST   /api/reservations/:id/items');
            console.log('   PUT    /api/reservations/:id/confirm');
            console.log('   POST   /api/reservations/:id/pay');
            console.log('   DELETE /api/reservations/:id');
        });
    } catch (error) {
        console.error('❌ Unable to start server:', error);
        process.exit(1);
    }
};

startServer();
