require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, Customer, MenuItem, Reservation, ReservationItem, Table } = require('../models');

const seedData = async () => {
    try {
        // Sync database (drop and recreate)
        await sequelize.sync({ force: true });
        console.log('✅ Database synced');

        // 1. Seed Customers (5 customers - 1 admin, 4 regular)
        const hashedPassword = await bcrypt.hash('123456', 10);

        const customers = await Customer.bulkCreate([
            {
                email: 'admin@restaurant.com',
                password: hashedPassword,
                full_name: 'Admin Restaurant',
                phone_number: '0901234567',
                address: '123 Admin Street',
                loyalty_points: 1000,
                is_admin: true,
                is_active: true
            },
            {
                email: 'nguyenvana@gmail.com',
                password: hashedPassword,
                full_name: 'Nguyễn Văn A',
                phone_number: '0912345678',
                address: '456 Nguyễn Huệ, Q1, HCM',
                loyalty_points: 500,
                is_admin: false,
                is_active: true
            },
            {
                email: 'tranthib@gmail.com',
                password: hashedPassword,
                full_name: 'Trần Thị B',
                phone_number: '0923456789',
                address: '789 Lê Lợi, Q1, HCM',
                loyalty_points: 300,
                is_admin: false,
                is_active: true
            },
            {
                email: 'levanc@gmail.com',
                password: hashedPassword,
                full_name: 'Lê Văn C',
                phone_number: '0934567890',
                address: '101 Hai Bà Trưng, Q3, HCM',
                loyalty_points: 150,
                is_admin: false,
                is_active: true
            },
            {
                email: 'phamthid@gmail.com',
                password: hashedPassword,
                full_name: 'Phạm Thị D',
                phone_number: '0945678901',
                address: '202 Điện Biên Phủ, Q3, HCM',
                loyalty_points: 200,
                is_admin: false,
                is_active: true
            }
        ]);
        console.log('✅ Seeded 5 customers');

        // 2. Seed Menu Items (20 items)
        const menuItems = await MenuItem.bulkCreate([
            // Appetizer (4 items)
            {
                name: 'Gỏi cuốn tôm thịt',
                description: 'Gỏi cuốn truyền thống với tôm, thịt heo, bún, rau sống',
                category: 'Appetizer',
                price: 45000,
                image_url: 'https://example.com/goicuon.jpg',
                preparation_time: 10,
                is_vegetarian: false,
                is_spicy: false,
                is_available: true,
                rating: 4.5
            },
            {
                name: 'Chả giò chiên',
                description: 'Chả giò giòn rụm với nhân thịt heo, nấm, miến',
                category: 'Appetizer',
                price: 55000,
                image_url: 'https://example.com/chagio.jpg',
                preparation_time: 15,
                is_vegetarian: false,
                is_spicy: false,
                is_available: true,
                rating: 4.3
            },
            {
                name: 'Salad rau trộn',
                description: 'Salad tươi với sốt mè rang',
                category: 'Appetizer',
                price: 35000,
                image_url: 'https://example.com/salad.jpg',
                preparation_time: 5,
                is_vegetarian: true,
                is_spicy: false,
                is_available: true,
                rating: 4.0
            },
            {
                name: 'Đậu hũ chiên giòn',
                description: 'Đậu hũ chiên vàng giòn, ăn kèm tương ớt',
                category: 'Appetizer',
                price: 40000,
                image_url: 'https://example.com/dauhu.jpg',
                preparation_time: 10,
                is_vegetarian: true,
                is_spicy: true,
                is_available: true,
                rating: 4.2
            },
            // Soup (3 items)
            {
                name: 'Súp cua',
                description: 'Súp cua thơm ngon, đậm đà',
                category: 'Soup',
                price: 50000,
                image_url: 'https://example.com/supcua.jpg',
                preparation_time: 15,
                is_vegetarian: false,
                is_spicy: false,
                is_available: true,
                rating: 4.6
            },
            {
                name: 'Súp hải sản',
                description: 'Súp với tôm, mực, nghêu',
                category: 'Soup',
                price: 65000,
                image_url: 'https://example.com/suphaisan.jpg',
                preparation_time: 20,
                is_vegetarian: false,
                is_spicy: false,
                is_available: true,
                rating: 4.4
            },
            {
                name: 'Súp nấm chay',
                description: 'Súp nấm hương, nấm đông cô',
                category: 'Soup',
                price: 40000,
                image_url: 'https://example.com/supnam.jpg',
                preparation_time: 15,
                is_vegetarian: true,
                is_spicy: false,
                is_available: true,
                rating: 4.1
            },
            // Main Course (8 items)
            {
                name: 'Phở bò',
                description: 'Phở bò truyền thống Hà Nội, nước dùng đậm đà',
                category: 'Main Course',
                price: 75000,
                image_url: 'https://example.com/phobo.jpg',
                preparation_time: 15,
                is_vegetarian: false,
                is_spicy: false,
                is_available: true,
                rating: 4.8
            },
            {
                name: 'Bún bò Huế',
                description: 'Bún bò Huế cay nồng đặc trưng',
                category: 'Main Course',
                price: 80000,
                image_url: 'https://example.com/bunbo.jpg',
                preparation_time: 20,
                is_vegetarian: false,
                is_spicy: true,
                is_available: true,
                rating: 4.7
            },
            {
                name: 'Cơm tấm sườn bì chả',
                description: 'Cơm tấm với sườn nướng, bì, chả trứng',
                category: 'Main Course',
                price: 70000,
                image_url: 'https://example.com/comtam.jpg',
                preparation_time: 15,
                is_vegetarian: false,
                is_spicy: false,
                is_available: true,
                rating: 4.6
            },
            {
                name: 'Bò lúc lắc',
                description: 'Bò Úc xào với khoai tây, tiêu đen',
                category: 'Main Course',
                price: 150000,
                image_url: 'https://example.com/boluclac.jpg',
                preparation_time: 20,
                is_vegetarian: false,
                is_spicy: false,
                is_available: true,
                rating: 4.7
            },
            {
                name: 'Cá kho tộ',
                description: 'Cá lóc kho tộ đậm đà, ăn kèm cơm trắng',
                category: 'Main Course',
                price: 120000,
                image_url: 'https://example.com/cakho.jpg',
                preparation_time: 25,
                is_vegetarian: false,
                is_spicy: true,
                is_available: true,
                rating: 4.5
            },
            {
                name: 'Gà nướng muối ớt',
                description: 'Gà nướng muối ớt giòn da, thơm phức',
                category: 'Main Course',
                price: 180000,
                image_url: 'https://example.com/ganuong.jpg',
                preparation_time: 30,
                is_vegetarian: false,
                is_spicy: true,
                is_available: true,
                rating: 4.8
            },
            {
                name: 'Mì xào hải sản',
                description: 'Mì xào với tôm, mực, nghêu',
                category: 'Main Course',
                price: 90000,
                image_url: 'https://example.com/mixao.jpg',
                preparation_time: 15,
                is_vegetarian: false,
                is_spicy: false,
                is_available: true,
                rating: 4.4
            },
            {
                name: 'Cơm chiên dương châu',
                description: 'Cơm chiên với tôm, lạp xưởng, trứng',
                category: 'Main Course',
                price: 65000,
                image_url: 'https://example.com/comchien.jpg',
                preparation_time: 15,
                is_vegetarian: false,
                is_spicy: false,
                is_available: true,
                rating: 4.3
            },
            // Dessert (3 items)
            {
                name: 'Chè thái',
                description: 'Chè thái với các loại trái cây, nước cốt dừa',
                category: 'Dessert',
                price: 35000,
                image_url: 'https://example.com/chethai.jpg',
                preparation_time: 5,
                is_vegetarian: true,
                is_spicy: false,
                is_available: true,
                rating: 4.5
            },
            {
                name: 'Bánh flan',
                description: 'Bánh flan mềm mịn, caramel thơm ngon',
                category: 'Dessert',
                price: 30000,
                image_url: 'https://example.com/banhflan.jpg',
                preparation_time: 5,
                is_vegetarian: true,
                is_spicy: false,
                is_available: true,
                rating: 4.6
            },
            {
                name: 'Kem dừa',
                description: 'Kem dừa mát lạnh, phục vụ trong trái dừa',
                category: 'Dessert',
                price: 45000,
                image_url: 'https://example.com/kemdua.jpg',
                preparation_time: 5,
                is_vegetarian: true,
                is_spicy: false,
                is_available: true,
                rating: 4.7
            },
            // Beverage (2 items)
            {
                name: 'Nước mía',
                description: 'Nước mía tươi nguyên chất',
                category: 'Beverage',
                price: 20000,
                image_url: 'https://example.com/nuocmia.jpg',
                preparation_time: 5,
                is_vegetarian: true,
                is_spicy: false,
                is_available: true,
                rating: 4.4
            },
            {
                name: 'Sinh tố bơ',
                description: 'Sinh tố bơ béo ngậy',
                category: 'Beverage',
                price: 35000,
                image_url: 'https://example.com/sinhtobo.jpg',
                preparation_time: 5,
                is_vegetarian: true,
                is_spicy: false,
                is_available: true,
                rating: 4.6
            }
        ]);
        console.log('✅ Seeded 20 menu items');

        // 3. Seed Tables (8 tables)
        const tables = await Table.bulkCreate([
            { table_number: 'T01', capacity: 2, is_available: true },
            { table_number: 'T02', capacity: 2, is_available: true },
            { table_number: 'T03', capacity: 4, is_available: true },
            { table_number: 'T04', capacity: 4, is_available: true },
            { table_number: 'T05', capacity: 6, is_available: true },
            { table_number: 'T06', capacity: 6, is_available: true },
            { table_number: 'T07', capacity: 8, is_available: true },
            { table_number: 'T08', capacity: 10, is_available: true }
        ]);
        console.log('✅ Seeded 8 tables');

        // 4. Seed Reservations (10 reservations with items)
        const reservations = [];
        for (let i = 0; i < 10; i++) {
            const customerId = (i % 4) + 2; // customers 2-5
            const date = new Date();
            date.setDate(date.getDate() + i);

            const reservation = await Reservation.create({
                customer_id: customerId,
                reservation_number: `RES-${date.toISOString().slice(0, 10).replace(/-/g, '')}-${String(i + 1).padStart(3, '0')}`,
                reservation_date: date,
                number_of_guests: Math.floor(Math.random() * 6) + 2,
                table_number: i < 5 ? tables[i].table_number : null,
                status: i < 3 ? 'completed' : (i < 5 ? 'confirmed' : 'pending'),
                special_requests: i % 2 === 0 ? 'Bàn gần cửa sổ' : null,
                subtotal: 0,
                service_charge: 0,
                discount: 0,
                total: 0,
                payment_method: i < 3 ? 'card' : null,
                payment_status: i < 3 ? 'paid' : 'pending'
            });

            // Add 2-4 items per reservation
            const numItems = Math.floor(Math.random() * 3) + 2;
            let subtotal = 0;

            for (let j = 0; j < numItems; j++) {
                const menuItem = menuItems[Math.floor(Math.random() * menuItems.length)];
                const quantity = Math.floor(Math.random() * 3) + 1;

                await ReservationItem.create({
                    reservation_id: reservation.id,
                    menu_item_id: menuItem.id,
                    quantity,
                    price: menuItem.price
                });

                subtotal += parseFloat(menuItem.price) * quantity;
            }

            const service_charge = subtotal * 0.1;
            const total = subtotal + service_charge;

            await reservation.update({
                subtotal,
                service_charge,
                total
            });

            reservations.push(reservation);
        }
        console.log('✅ Seeded 10 reservations with items');

        console.log('\n🎉 Database seeding completed successfully!');
        console.log('\n📧 Login credentials:');
        console.log('   Admin: admin@restaurant.com / 123456');
        console.log('   User:  nguyenvana@gmail.com / 123456');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

seedData();
