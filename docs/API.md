# Nyumba House Hunt - API Documentation

## Overview

The Nyumba House Hunt API provides endpoints for managing property listings, user authentication, and rental agreements on the Base Network blockchain.

## Base URL

- **Development**: `http://localhost:3001/api`
- **Production**: `https://api.nyambahunt.com/api`

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### Authentication

#### POST /auth/wallet
Authenticate with a Web3 wallet address.

**Request Body:**
```json
{
  "walletAddress": "0x1234567890123456789012345678901234567890",
  "signature": "0x...",
  "message": "Sign this message to authenticate"
}
```

**Response:**
```json
{
  "message": "Authentication successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "walletAddress": "0x1234567890123456789012345678901234567890",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "landlord",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

#### GET /auth/profile
Get current user profile.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "id": "uuid",
  "walletAddress": "0x1234567890123456789012345678901234567890",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "landlord",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

#### PUT /auth/profile
Update user profile.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "role": "landlord"
}
```

#### POST /auth/refresh
Refresh JWT token.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "message": "Token refreshed successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Listings

#### GET /listings
Get all available listings with optional filters.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)
- `propertyType` (string): Filter by property type
- `minPrice` (number): Minimum price filter
- `maxPrice` (number): Maximum price filter
- `bedrooms` (number): Minimum bedrooms filter
- `bathrooms` (number): Minimum bathrooms filter
- `location` (string): Location search term

**Response:**
```json
{
  "listings": [
    {
      "id": "uuid",
      "title": "Modern 2BR Apartment",
      "description": "Beautiful apartment with city views",
      "price": "1200.00",
      "currency": "USD",
      "address": "123 Main St, City Center",
      "property_type": "apartment",
      "bedrooms": 2,
      "bathrooms": 2,
      "area": 850,
      "amenities": ["WiFi", "Parking", "Gym"],
      "landlord_id": "uuid",
      "landlord_name": "John Doe",
      "landlord_wallet": "0x123...",
      "available": true,
      "blockchain_hash": "0xabc...",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  }
}
```

#### GET /listings/:id
Get a specific listing by ID.

**Response:**
```json
{
  "id": "uuid",
  "title": "Modern 2BR Apartment",
  "description": "Beautiful apartment with city views...",
  "price": "1200.00",
  "currency": "USD",
  "address": "123 Main St, City Center",
  "property_type": "apartment",
  "bedrooms": 2,
  "bathrooms": 2,
  "area": 850,
  "amenities": ["WiFi", "Parking", "Gym", "Pool"],
  "landlord_id": "uuid",
  "landlord_name": "John Doe",
  "landlord_wallet": "0x123...",
  "available": true,
  "blockchain_hash": "0xabc...",
  "created_at": "2024-01-15T10:30:00Z"
}
```

#### POST /listings
Create a new listing.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "Modern 2BR Apartment",
  "description": "Beautiful apartment with city views",
  "price": 1200,
  "currency": "USD",
  "address": "123 Main St, City Center",
  "propertyType": "apartment",
  "bedrooms": 2,
  "bathrooms": 2,
  "area": 850,
  "amenities": ["WiFi", "Parking", "Gym"],
  "landlordId": "uuid",
  "blockchainHash": "0xabc..."
}
```

#### PUT /listings/:id
Update a listing.

**Headers:** `Authorization: Bearer <token>`

#### DELETE /listings/:id
Delete a listing.

**Headers:** `Authorization: Bearer <token>`

#### GET /listings/landlord/:landlordId
Get all listings by a specific landlord.

**Response:**
```json
{
  "listings": [
    {
      "id": "uuid",
      "title": "Modern 2BR Apartment",
      "amenities": ["WiFi", "Parking", "Gym"],
      "landlord_name": "John Doe",
      "landlord_wallet": "0x123...",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### Users

#### GET /users/:userId/listings
Get user's listings.

**Response:**
```json
{
  "listings": [
    {
      "id": "uuid",
      "title": "Modern 2BR Apartment",
      "amenities": ["WiFi", "Parking", "Gym"],
      "landlord_name": "John Doe",
      "landlord_wallet": "0x123...",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

#### GET /users/:userId/rentals
Get user's rental agreements.

**Response:**
```json
{
  "rentals": [
    {
      "id": "uuid",
      "listing_id": "uuid",
      "tenant_id": "uuid",
      "landlord_id": "uuid",
      "deposit_amount": "2400.00",
      "start_date": "2024-02-01",
      "end_date": "2024-08-01",
      "status": "active",
      "smart_contract_address": "0x123...",
      "listing_title": "Modern 2BR Apartment",
      "listing_address": "123 Main St, City Center",
      "tenant_name": "Jane Tenant",
      "landlord_name": "John Landlord",
      "created_at": "2024-01-20T10:30:00Z"
    }
  ]
}
```

### Rentals

#### POST /rentals
Create a new rental agreement.

**Request Body:**
```json
{
  "listingId": "uuid",
  "tenantId": "uuid",
  "landlordId": "uuid",
  "depositAmount": 2400,
  "startDate": "2024-02-01",
  "endDate": "2024-08-01",
  "smartContractAddress": "0x123..."
}
```

#### GET /rentals/:id
Get a specific rental agreement.

**Response:**
```json
{
  "id": "uuid",
  "listing_id": "uuid",
  "tenant_id": "uuid",
  "landlord_id": "uuid",
  "deposit_amount": "2400.00",
  "start_date": "2024-02-01",
  "end_date": "2024-08-01",
  "status": "active",
  "smart_contract_address": "0x123...",
  "listing_title": "Modern 2BR Apartment",
  "listing_address": "123 Main St, City Center",
  "tenant_name": "Jane Tenant",
  "tenant_wallet": "0x456...",
  "landlord_name": "John Landlord",
  "landlord_wallet": "0x123...",
  "created_at": "2024-01-20T10:30:00Z"
}
```

#### PUT /rentals/:id/status
Update rental agreement status.

**Request Body:**
```json
{
  "status": "active"
}
```

#### GET /rentals
Get all rental agreements (admin endpoint).

**Query Parameters:**
- `status` (string): Filter by status
- `page` (number): Page number
- `limit` (number): Items per page

**Response:**
```json
{
  "agreements": [
    {
      "id": "uuid",
      "listing_title": "Modern 2BR Apartment",
      "tenant_name": "Jane Tenant",
      "landlord_name": "John Landlord",
      "status": "active",
      "created_at": "2024-01-20T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20
  }
}
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Error message",
  "details": "Additional error details (validation errors)"
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

API endpoints are rate-limited to 100 requests per 15 minutes per IP address.

## Web3 Integration

### Smart Contract Events

The backend listens for smart contract events:

- **ListingCreated**: New property listing
- **ListingUpdated**: Property listing modified
- **AgreementCreated**: New rental agreement
- **DepositPaid**: Security deposit paid
- **AgreementCompleted**: Rental agreement completed

### Blockchain Verification

All listings and rental agreements are verified on the Base Network blockchain using transaction hashes stored in the database.

## SDK/Client Libraries

### JavaScript/TypeScript

```bash
npm install nyambahunt-sdk
```

```typescript
import { NyumbaHuntAPI } from 'nyambahunt-sdk';

const api = new NyumbaHuntAPI({
  baseURL: 'http://localhost:3001/api',
  token: 'your-jwt-token'
});

const listings = await api.listings.getAll({
  propertyType: 'apartment',
  minPrice: 1000,
  maxPrice: 2000
});
```

## Testing

### Postman Collection

A Postman collection is available at `/docs/postman-collection.json`.

### Example cURL Commands

```bash
# Get all listings
curl -X GET "http://localhost:3001/api/listings"

# Create listing (with auth)
curl -X POST "http://localhost:3001/api/listings" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"My Apartment","description":"Nice place","price":1200}'

# Authenticate with wallet
curl -X POST "http://localhost:3001/api/auth/wallet" \
  -H "Content-Type: application/json" \
  -d '{"walletAddress":"0x1234567890123456789012345678901234567890"}'
```

## Changelog

### v1.0.0
- Initial API release
- Authentication endpoints
- Listing management
- Rental agreement management
- User profiles

## Support

For API support:
- Documentation: https://docs.nyambahunt.com
- GitHub Issues: https://github.com/nyambahunt/api/issues
- Email: api-support@nyambahunt.com
