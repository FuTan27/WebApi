const sequelize = require('../config/database');
const Customer = require('./Customer');
const MenuItem = require('./MenuItem');
const Reservation = require('./Reservation');
const ReservationItem = require('./ReservationItem');
const Table = require('./Table');

// Define associations

// Customer - Reservation (One to Many)
Customer.hasMany(Reservation, {
    foreignKey: 'customer_id',
    as: 'reservations'
});
Reservation.belongsTo(Customer, {
    foreignKey: 'customer_id',
    as: 'customer'
});

// Reservation - ReservationItem (One to Many with CASCADE)
Reservation.hasMany(ReservationItem, {
    foreignKey: 'reservation_id',
    as: 'items',
    onDelete: 'CASCADE'
});
ReservationItem.belongsTo(Reservation, {
    foreignKey: 'reservation_id',
    as: 'reservation'
});

// MenuItem - ReservationItem (One to Many)
MenuItem.hasMany(ReservationItem, {
    foreignKey: 'menu_item_id',
    as: 'reservation_items'
});
ReservationItem.belongsTo(MenuItem, {
    foreignKey: 'menu_item_id',
    as: 'menu_item'
});

module.exports = {
    sequelize,
    Customer,
    MenuItem,
    Reservation,
    ReservationItem,
    Table
};
