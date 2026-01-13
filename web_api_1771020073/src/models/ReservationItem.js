const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReservationItem = sequelize.define('ReservationItem', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    reservation_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'reservations',
            key: 'id'
        }
    },
    menu_item_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'menu_items',
            key: 'id'
        }
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    price: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        comment: 'Giá tại thời điểm đặt'
    }
}, {
    tableName: 'reservation_items',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
});

module.exports = ReservationItem;
