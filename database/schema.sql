-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_address VARCHAR(42) UNIQUE NOT NULL,
    name VARCHAR(100),
    email VARCHAR(255),
    role VARCHAR(20) DEFAULT 'tenant' CHECK (role IN ('landlord', 'tenant')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Listings table
CREATE TABLE listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    address TEXT NOT NULL,
    -- PostGIS geometry for location
    location GEOMETRY(POINT, 4326),
    property_type VARCHAR(20) NOT NULL CHECK (property_type IN ('apartment', 'house', 'studio', 'townhouse')),
    bedrooms INTEGER NOT NULL CHECK (bedrooms >= 0),
    bathrooms DECIMAL(3,1) NOT NULL CHECK (bathrooms >= 0),
    area INTEGER NOT NULL CHECK (area > 0),
    landlord_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blockchain_hash VARCHAR(66), -- Ethereum transaction hash
    available BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Listing amenities table
CREATE TABLE listing_amenities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    amenity VARCHAR(50) NOT NULL,
    UNIQUE(listing_id, amenity)
);

-- Rental agreements table
CREATE TABLE rental_agreements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    landlord_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    deposit_amount DECIMAL(10,2) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'disputed')),
    smart_contract_address VARCHAR(42) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Images table (for future use with IPFS)
CREATE TABLE listing_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    ipfs_hash VARCHAR(62), -- IPFS CID
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Reviews table (for Phase 2)
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reviewee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(listing_id, reviewer_id)
);

-- Create indexes for performance
CREATE INDEX idx_listings_location ON listings USING GIST (location);
CREATE INDEX idx_listings_landlord_id ON listings (landlord_id);
CREATE INDEX idx_listings_available ON listings (available);
CREATE INDEX idx_listings_price ON listings (price);
CREATE INDEX idx_listings_property_type ON listings (property_type);
CREATE INDEX idx_listings_created_at ON listings (created_at);

CREATE INDEX idx_rental_agreements_tenant_id ON rental_agreements (tenant_id);
CREATE INDEX idx_rental_agreements_landlord_id ON rental_agreements (landlord_id);
CREATE INDEX idx_rental_agreements_status ON rental_agreements (status);

CREATE INDEX idx_users_wallet_address ON users (wallet_address);
CREATE INDEX idx_reviews_listing_id ON reviews (listing_id);
CREATE INDEX idx_reviews_reviewer_id ON reviews (reviewer_id);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_listings_updated_at BEFORE UPDATE ON listings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rental_agreements_updated_at BEFORE UPDATE ON rental_agreements
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for testing
INSERT INTO users (wallet_address, name, email, role) VALUES
('0x1234567890123456789012345678901234567890', 'John Landlord', 'john@example.com', 'landlord'),
('0x0987654321098765432109876543210987654321', 'Jane Tenant', 'jane@example.com', 'tenant');

-- Sample listing
INSERT INTO listings (title, description, price, address, location, property_type, bedrooms, bathrooms, area, landlord_id) VALUES
('Modern Apartment Downtown', 'Beautiful modern apartment with city views', 1200.00, '123 Main St, Nairobi', ST_GeomFromText('POINT(-1.2921 36.8219)', 4326), 'apartment', 2, 2, 850, (SELECT id FROM users WHERE wallet_address = '0x1234567890123456789012345678901234567890'));

-- Sample amenities
INSERT INTO listing_amenities (listing_id, amenity) VALUES
((SELECT id FROM listings LIMIT 1), 'WiFi'),
((SELECT id FROM listings LIMIT 1), 'Parking'),
((SELECT id FROM listings LIMIT 1), 'Gym'),
((SELECT id FROM listings LIMIT 1), 'Security');
