'use strict';

const bcrypt = require('bcrypt');
const env = require('../config/env');

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const saltRounds = env.bcryptSaltRounds;

    const [adminHash, ownerHash, userHash] = await Promise.all([
      bcrypt.hash('Admin@1234', saltRounds),
      bcrypt.hash('Owner@1234', saltRounds),
      bcrypt.hash('User@1234', saltRounds),
    ]);

    const users = [
      {
        name: 'Arvind Narayan Deshmukh',
        email: 'admin@storerating.com',
        password_hash: adminHash,
        address: '101 Connaught Place, Block B, New Delhi, Delhi 110001',
        role: 'ADMIN',
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Gopal Narayan Agarwal',
        email: 'owner1@storerating.com',
        password_hash: ownerHash,
        address: 'Shop 14, Main Bazaar Road, Civil Lines, Jaipur, Rajasthan 302006',
        role: 'STORE_OWNER',
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Harsh Vardhan Singh Chauhan',
        email: 'owner2@storerating.com',
        password_hash: ownerHash,
        address: 'Plot 42, MG Road, Indiranagar, Bengaluru, Karnataka 560038',
        role: 'STORE_OWNER',
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Meenakshi Sundaram Iyer',
        email: 'owner3@storerating.com',
        password_hash: ownerHash,
        address: '28 Anna Salai, T. Nagar, Chennai, Tamil Nadu 600017',
        role: 'STORE_OWNER',
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Ananya Chatterjee Verma',
        email: 'user1@storerating.com',
        password_hash: userHash,
        address: 'Flat 304, Shanti Niketan Apartments, Salt Lake, Kolkata, West Bengal 700091',
        role: 'USER',
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Rohan Malhotra Deshpande',
        email: 'user2@storerating.com',
        password_hash: userHash,
        address: 'B-12, Kothrud Enclave, Paud Road, Pune, Maharashtra 411038',
        role: 'USER',
        created_at: now,
        updated_at: now,
      },
    ];

    await queryInterface.bulkInsert('users', users);

    const [insertedUsers] = await queryInterface.sequelize.query(
      `SELECT id, email FROM users WHERE email IN (
        'owner1@storerating.com',
        'owner2@storerating.com',
        'owner3@storerating.com',
        'user1@storerating.com',
        'user2@storerating.com'
      );`,
    );

    const userIdByEmail = Object.fromEntries(insertedUsers.map((u) => [u.email, u.id]));

    const stores = [
      {
        name: 'Gopal Kirana & General Store',
        email: 'contact@gopalkirana.in',
        address: 'Shop 14, Main Bazaar Road, Civil Lines, Jaipur, Rajasthan 302006',
        owner_id: userIdByEmail['owner1@storerating.com'],
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Vardhan Electronics & Appliances',
        email: 'support@vardhanelectronics.in',
        address: 'Plot 42, MG Road, Indiranagar, Bengaluru, Karnataka 560038',
        owner_id: userIdByEmail['owner2@storerating.com'],
        created_at: now,
        updated_at: now,
      },
      {
        name: 'Annapurna Organic & Spice Mart',
        email: 'hello@annapurnamart.in',
        address: '28 Anna Salai, T. Nagar, Chennai, Tamil Nadu 600017',
        owner_id: userIdByEmail['owner3@storerating.com'],
        created_at: now,
        updated_at: now,
      },
    ];

    await queryInterface.bulkInsert('stores', stores);

    const [insertedStores] = await queryInterface.sequelize.query(
      `SELECT id, email FROM stores WHERE email IN (
        'contact@gopalkirana.in',
        'support@vardhanelectronics.in',
        'hello@annapurnamart.in'
      );`,
    );

    const storeIdByEmail = Object.fromEntries(insertedStores.map((s) => [s.email, s.id]));

    const ratings = [
      {
        user_id: userIdByEmail['user1@storerating.com'],
        store_id: storeIdByEmail['contact@gopalkirana.in'],
        rating: 5,
        created_at: now,
        updated_at: now,
      },
      {
        user_id: userIdByEmail['user2@storerating.com'],
        store_id: storeIdByEmail['contact@gopalkirana.in'],
        rating: 4,
        created_at: now,
        updated_at: now,
      },
      {
        user_id: userIdByEmail['user1@storerating.com'],
        store_id: storeIdByEmail['support@vardhanelectronics.in'],
        rating: 4,
        created_at: now,
        updated_at: now,
      },
      {
        user_id: userIdByEmail['user2@storerating.com'],
        store_id: storeIdByEmail['support@vardhanelectronics.in'],
        rating: 3,
        created_at: now,
        updated_at: now,
      },
      {
        user_id: userIdByEmail['user1@storerating.com'],
        store_id: storeIdByEmail['hello@annapurnamart.in'],
        rating: 5,
        created_at: now,
        updated_at: now,
      },
    ];

    await queryInterface.bulkInsert('ratings', ratings);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('ratings', null, {});
    await queryInterface.bulkDelete('stores', null, {});
    await queryInterface.bulkDelete('users', {
      email: [
        'admin@storerating.com',
        'owner1@storerating.com',
        'owner2@storerating.com',
        'owner3@storerating.com',
        'user1@storerating.com',
        'user2@storerating.com',
      ],
    });
  },
};
