const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Create rental agreement
router.post('/', async (req, res) => {
  try {
    const {
      listingId,
      tenantId,
      landlordId,
      depositAmount,
      startDate,
      endDate,
      smartContractAddress
    } = req.body;

    const query = `
      INSERT INTO rental_agreements (
        listing_id, tenant_id, landlord_id, deposit_amount,
        start_date, end_date, smart_contract_address, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
      RETURNING *
    `;

    const result = await db.query(query, [
      listingId, tenantId, landlordId, depositAmount,
      startDate, endDate, smartContractAddress
    ]);

    res.status(201).json({
      message: 'Rental agreement created successfully',
      agreement: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating rental agreement:', error);
    res.status(500).json({ error: 'Failed to create rental agreement' });
  }
});

// Get rental agreement by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT ra.*, 
             l.title as listing_title,
             l.address as listing_address,
             lt.name as tenant_name,
             lt.wallet_address as tenant_wallet,
             ll.name as landlord_name,
             ll.wallet_address as landlord_wallet
      FROM rental_agreements ra
      JOIN listings l ON ra.listing_id = l.id
      JOIN users lt ON ra.tenant_id = lt.id
      JOIN users ll ON ra.landlord_id = ll.id
      WHERE ra.id = $1
    `;
    
    const result = await db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Rental agreement not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching rental agreement:', error);
    res.status(500).json({ error: 'Failed to fetch rental agreement' });
  }
});

// Update rental agreement status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'active', 'completed', 'disputed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const query = `
      UPDATE rental_agreements 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const result = await db.query(query, [status, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Rental agreement not found' });
    }

    res.json({
      message: 'Rental agreement status updated successfully',
      agreement: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating rental agreement:', error);
    res.status(500).json({ error: 'Failed to update rental agreement' });
  }
});

// Get all rental agreements
router.get('/', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    let query = `
      SELECT ra.*, 
             l.title as listing_title,
             lt.name as tenant_name,
             ll.name as landlord_name
      FROM rental_agreements ra
      JOIN listings l ON ra.listing_id = l.id
      JOIN users lt ON ra.tenant_id = lt.id
      JOIN users ll ON ra.landlord_id = ll.id
    `;
    
    const params = [];
    let paramIndex = 1;

    if (status) {
      query += ` WHERE ra.status = $${paramIndex++}`;
      params.push(status);
    }

    query += ` ORDER BY ra.created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    params.push(parseInt(limit), offset);

    const result = await db.query(query, params);

    res.json({
      agreements: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching rental agreements:', error);
    res.status(500).json({ error: 'Failed to fetch rental agreements' });
  }
});

module.exports = router;
