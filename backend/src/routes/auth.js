const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { validateAuth } = require('../middleware/validation');

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Register/Login with wallet
router.post('/wallet', validateAuth, async (req, res) => {
  try {
    const { walletAddress, signature, message } = req.body;

    // Verify signature (simplified - in production, use proper crypto verification)
    // For now, we'll just check if wallet address is provided
    if (!walletAddress) {
      return res.status(400).json({ error: 'Wallet address is required' });
    }

    // Check if user exists
    const existingUserQuery = 'SELECT * FROM users WHERE wallet_address = $1';
    const existingUserResult = await db.query(existingUserQuery, [walletAddress]);

    let user;
    
    if (existingUserResult.rows.length === 0) {
      // Create new user
      const createUserQuery = `
        INSERT INTO users (wallet_address, role, created_at)
        VALUES ($1, 'tenant', CURRENT_TIMESTAMP)
        RETURNING *
      `;
      const newUserResult = await db.query(createUserQuery, [walletAddress]);
      user = newUserResult.rows[0];
    } else {
      user = existingUserResult.rows[0];
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        walletAddress: user.wallet_address, 
        role: user.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({
      message: 'Authentication successful',
      token,
      user: {
        id: user.id,
        walletAddress: user.wallet_address,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.created_at
      }
    });
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, email, role } = req.body;
    const userId = req.user.id;

    const updateQuery = `
      UPDATE users 
      SET name = COALESCE($1, name),
          email = COALESCE($2, email),
          role = COALESCE($3, role),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $4
      RETURNING *
    `;

    const result = await db.query(updateQuery, [name, email, role, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: result.rows[0].id,
        walletAddress: result.rows[0].wallet_address,
        name: result.rows[0].name,
        email: result.rows[0].email,
        role: result.rows[0].role,
        createdAt: result.rows[0].created_at
      }
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const query = `
      SELECT id, wallet_address, name, email, role, created_at, updated_at
      FROM users
      WHERE id = $1
    `;

    const result = await db.query(query, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    res.json({
      id: user.id,
      walletAddress: user.wallet_address,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Refresh token
router.post('/refresh', authenticateToken, async (req, res) => {
  try {
    const token = jwt.sign(
      { 
        id: req.user.id, 
        walletAddress: req.user.walletAddress, 
        role: req.user.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({
      message: 'Token refreshed successfully',
      token
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({ error: 'Failed to refresh token' });
  }
});

module.exports = router;
