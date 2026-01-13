const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MenuItem = sequelize.define('MenuItem', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    category: {
        type: DataTypes.ENUM('Appetizer', 'Main Course', 'Dessert', 'Beverage', 'Soup'),
        allowNull: false
    },
    price: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false
    },
    image_url: {
        type: DataTypes.STRING(500),
        allowNull: true
    },
    preparation_time: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'Thời gian chế biến (phút)'
    },
    is_vegetarian: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    is_spicy: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    is_available: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    rating: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0.0
    }
}, {
    tableName: 'menu_items',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = MenuItem;
