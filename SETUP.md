# Setup Instructions for Real Data Integration

## Backend Setup

1. **Install dependencies:**
```bash
cd backend
npm install
```

2. **Set up environment variables:**
```bash
cp .env.example .env
# Edit .env with your database credentials
```

3. **Set up PostgreSQL database:**
```bash
# Create database
createdb nyumba_hunt

# Import schema
psql -d nyumba_hunt -f database/schema.sql
```

4. **Start backend server:**
```bash
npm run dev
```

## Frontend Setup

1. **Install dependencies:**
```bash
cd frontend
npm install
```

2. **Set up environment variables:**
```bash
cp .env.example .env
# Edit .env with your API URL
```

3. **Start frontend:**
```bash
npm start
```

## What's Now Working with Real Data

✅ **Listings Page** - Fetches real listings from database
✅ **Create Listing** - Saves listings to database with validation
✅ **Listing Details** - Shows real listing data from database
✅ **User Profile** - Displays real user data and their listings
✅ **API Integration** - Full CRUD operations for listings
✅ **Error Handling** - Proper error responses and user feedback

## Database Schema

The application now uses a real PostgreSQL database with:
- `users` table for user profiles
- `listings` table for property listings
- `listing_amenities` table for property amenities
- PostGIS extension for location data

## API Endpoints

- `GET /api/listings` - Get all listings with filters
- `GET /api/listings/:id` - Get single listing
- `POST /api/listings` - Create new listing
- `GET /api/users/wallet/:address` - Get user by wallet
- `GET /api/users/:id/listings` - Get user's listings
- `GET /api/users/:id/rentals` - Get user's rental agreements

## Next Steps

1. Implement Web3 wallet connection
2. Add image upload functionality
3. Implement smart contract integration
4. Add search filters on frontend
5. Implement user authentication
