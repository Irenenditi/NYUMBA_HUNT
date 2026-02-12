const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get user by wallet address
router.get('/wallet/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params;
    
    const query = 'SELECT * FROM users WHERE wallet_address = $1';
    const result = await db.query(query, [walletAddress]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching user by wallet:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Get user by ID
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const query = 'SELECT * FROM users WHERE id = $1';
    const result = await db.query(query, [userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update user profile
router.put('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, role } = req.body;
    
    const query = `
      UPDATE users 
      SET name = COALESCE($1, name),
          email = COALESCE($2, email),
          role = COALESCE($3, role),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $4
      RETURNING *
    `;
    
    const result = await db.query(query, [name, email, role, userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
      message: 'User updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Get user's listings
router.get('/:userId/listings', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const query = `
      SELECT l.*, 
             ARRAY_AGG(la.amenity) as amenities,
             u.name as landlord_name,
             u.wallet_address as landlord_wallet
      FROM listings l
      LEFT JOIN listing_amenities la ON l.id = la.listing_id
      JOIN users u ON l.landlord_id = u.id
      WHERE l.landlord_id = $1
      GROUP BY l.id, u.name, u.wallet_address
      ORDER BY l.created_at DESC
    `;
    
    const result = await db.query(query, [userId]);
    
    res.json({ listings: result.rows });
  } catch (error) {
    console.error('Error fetching user listings:', error);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// Get user's rental agreements
router.get('/:userId/rentals', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const query = `
      SELECT ra.*, 
             l.title as listing_title,
             l.address as listing_address,
             lt.name as tenant_name,
             ll.name as landlord_name
      FROM rental_agreements ra
      JOIN listings l ON ra.listing_id = l.id
      JOIN users lt ON ra.tenant_id = lt.id
      JOIN users ll ON ra.landlord_id = ll.id
      WHERE ra.tenant_id = $1 OR ra.landlord_id = $1
      ORDER BY ra.created_at DESC
    `;
    
    const result = await db.query(query, [userId]);
    
    res.json({ rentals: result.rows });
  } catch (error) {
    console.error('Error fetching user rentals:', error);
    res.status(500).json({ error: 'Failed to fetch rentals' });
  }
});

module.exports = router;
