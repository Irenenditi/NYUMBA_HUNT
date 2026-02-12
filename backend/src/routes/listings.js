const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { validateListing } = require('../middleware/validation');

// Get all listings with optional filters
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      propertyType, 
      minPrice, 
      maxPrice,
      bedrooms,
      bathrooms,
      location 
    } = req.query;

    let query = `
      SELECT l.*, u.name as landlord_name, u.wallet_address as landlord_wallet
      FROM listings l
      JOIN users u ON l.landlord_id = u.id
      WHERE l.available = true
    `;
    
    const params = [];
    let paramIndex = 1;

    if (propertyType) {
      query += ` AND l.property_type = $${paramIndex++}`;
      params.push(propertyType);
    }

    if (minPrice) {
      query += ` AND l.price >= $${paramIndex++}`;
      params.push(minPrice);
    }

    if (maxPrice) {
      query += ` AND l.price <= $${paramIndex++}`;
      params.push(maxPrice);
    }

    if (bedrooms) {
      query += ` AND l.bedrooms >= $${paramIndex++}`;
      params.push(bedrooms);
    }

    if (bathrooms) {
      query += ` AND l.bathrooms >= $${paramIndex++}`;
      params.push(bathrooms);
    }

    if (location) {
      query += ` AND (l.address ILIKE $${paramIndex++} OR l.description ILIKE $${paramIndex++})`;
      params.push(`%${location}%`, `%${location}%`);
    }

    query += ` ORDER BY l.created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    params.push(parseInt(limit), offset);

    const result = await db.query(query, params);

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(*) as total
      FROM listings l
      WHERE l.available = true
      ${propertyType ? 'AND l.property_type = $1' : ''}
      ${minPrice ? (propertyType ? 'AND l.price >= $2' : 'AND l.price >= $1') : ''}
      ${maxPrice ? (propertyType && minPrice ? 'AND l.price <= $3' : propertyType || minPrice ? 'AND l.price <= $2' : 'AND l.price <= $1') : ''}
    `;

    const countResult = await db.query(countQuery, params.slice(0, -2));
    const total = parseInt(countResult.rows[0].total);

    res.json({
      listings: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching listings:', error);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// Get single listing by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT l.*, u.name as landlord_name, u.wallet_address as landlord_wallet
      FROM listings l
      JOIN users u ON l.landlord_id = u.id
      WHERE l.id = $1
    `;
    
    const result = await db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    // Get amenities for this listing
    const amenitiesQuery = 'SELECT amenity FROM listing_amenities WHERE listing_id = $1';
    const amenitiesResult = await db.query(amenitiesQuery, [id]);
    
    const listing = {
      ...result.rows[0],
      amenities: amenitiesResult.rows.map(row => row.amenity)
    };

    res.json(listing);
  } catch (error) {
    console.error('Error fetching listing:', error);
    res.status(500).json({ error: 'Failed to fetch listing' });
  }
});

// Create new listing
router.post('/', validateListing, async (req, res) => {
  try {
    console.log('Received listing data:', JSON.stringify(req.body, null, 2));
    
    const {
      title,
      description,
      price,
      currency,
      address,
      propertyType,
      bedrooms,
      bathrooms,
      area,
      amenities,
      images,
      landlordId,
      blockchainHash
    } = req.body;

    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');

      // Find or create user by wallet address
      let userResult = await client.query(
        'SELECT id FROM users WHERE wallet_address = $1',
        [landlordId]
      );
      
      let userId;
      if (userResult.rows.length === 0) {
        // Create new user if not found
        const createUserResult = await client.query(
          'INSERT INTO users (wallet_address, name) VALUES ($1, $2) RETURNING id',
          [landlordId, `User ${landlordId.slice(0, 6)}...${landlordId.slice(-4)}`]
        );
        userId = createUserResult.rows[0].id;
      } else {
        userId = userResult.rows[0].id;
      }

      // Extract city and country from address or use defaults
      const addressParts = address.split(',');
      const city = addressParts[addressParts.length - 2]?.trim() || 'Unknown';
      const country = addressParts[addressParts.length - 1]?.trim() || 'Unknown';

      // Insert listing
      const listingQuery = `
        INSERT INTO listings (
          title, description, price, currency, address, city, country, property_type,
          bedrooms, bathrooms, area, images, landlord_id, blockchain_hash
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING *
      `;

      const listingResult = await client.query(listingQuery, [
        title, description, price, currency, address, city, country, propertyType,
        bedrooms, bathrooms, area, images, userId, blockchainHash
      ]);

      const newListing = listingResult.rows[0];

      // Insert amenities
      if (amenities && amenities.length > 0) {
        const amenityValues = amenities.map((amenity, index) => 
          `($1, $${index + 2})`
        ).join(', ');
        
        const amenityQuery = `
          INSERT INTO listing_amenities (listing_id, amenity)
          VALUES ${amenityValues}
        `;
        
        await client.query(amenityQuery, [newListing.id, ...amenities]);
      }

      await client.query('COMMIT');

      res.status(201).json({
        message: 'Listing created successfully',
        listing: newListing
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error creating listing:', error);
    res.status(500).json({ error: 'Failed to create listing' });
  }
});

// Update listing
router.put('/:id', validateListing, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      price,
      currency,
      address,
      propertyType,
      bedrooms,
      bathrooms,
      area,
      amenities,
      available
    } = req.body;

    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');

      // Update listing
      const updateQuery = `
        UPDATE listings SET
          title = COALESCE($1, title),
          description = COALESCE($2, description),
          price = COALESCE($3, price),
          currency = COALESCE($4, currency),
          address = COALESCE($5, address),
          property_type = COALESCE($6, property_type),
          bedrooms = COALESCE($7, bedrooms),
          bathrooms = COALESCE($8, bathrooms),
          area = COALESCE($9, area),
          available = COALESCE($10, available),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $11
        RETURNING *
      `;

      const result = await client.query(updateQuery, [
        title, description, price, currency, address, propertyType,
        bedrooms, bathrooms, area, available, id
      ]);

      if (result.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Listing not found' });
      }

      // Update amenities if provided
      if (amenities) {
        // Delete existing amenities
        await client.query('DELETE FROM listing_amenities WHERE listing_id = $1', [id]);

        // Insert new amenities
        if (amenities.length > 0) {
          const amenityValues = amenities.map((amenity, index) => 
            `($1, $${index + 2})`
          ).join(', ');
          
          const amenityQuery = `
            INSERT INTO listing_amenities (listing_id, amenity)
            VALUES ${amenityValues}
          `;
          
          await client.query(amenityQuery, [id, ...amenities]);
        }
      }

      await client.query('COMMIT');

      res.json({
        message: 'Listing updated successfully',
        listing: result.rows[0]
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error updating listing:', error);
    res.status(500).json({ error: 'Failed to update listing' });
  }
});

// Delete listing
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query('DELETE FROM listings WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    console.error('Error deleting listing:', error);
    res.status(500).json({ error: 'Failed to delete listing' });
  }
});

// Get listings by landlord
router.get('/landlord/:landlordId', async (req, res) => {
  try {
    const { landlordId } = req.params;
    
    const query = `
      SELECT l.*, 
             ARRAY_AGG(la.amenity) as amenities
      FROM listings l
      LEFT JOIN listing_amenities la ON l.id = la.listing_id
      WHERE l.landlord_id = $1
      GROUP BY l.id
      ORDER BY l.created_at DESC
    `;
    
    const result = await db.query(query, [landlordId]);
    
    res.json({ listings: result.rows });
  } catch (error) {
    console.error('Error fetching landlord listings:', error);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

module.exports = router;
