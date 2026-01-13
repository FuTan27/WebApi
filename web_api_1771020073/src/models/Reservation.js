const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Reservation = sequelize.define('Reservation', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    customer_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'customers',
            key: 'id'
        }
    },
    reservation_number: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
    },
    reservation_date: {
        type: DataTypes.DATE,
        allowNull: false
    },
    number_of_guests: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    table_number: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no_show'),
        defaultValue: 'pending'
    },
    special_requests: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    subtotal: {
        type: DataTypes.DECIMAL(18, 2),
        defaultValue: 0
    },
    service_charge: {
        type: DataTypes.DECIMAL(18, 2),
        defaultValue: 0,
        comment: 'Phí phục vụ (10% subtotal)'
    },
    discount: {
        type: DataTypes.DECIMAL(18, 2),
        defaultValue: 0,
        comment: 'Giảm giá từ loyalty points'
    },
    total: {
        type: DataTypes.DECIMAL(18, 2),
        defaultValue: 0
    },
    payment_method: {
        type: DataTypes.ENUM('cash', 'card', 'online'),
        allowNull: true
    },
    payment_status: {
        type: DataTypes.ENUM('pending', 'paid', 'refunded'),
        defaultValue: 'pending'
    }
}, {
    tableName: 'reservations',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Reservation;
