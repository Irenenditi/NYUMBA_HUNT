# Nyumba House Hunt - Deployment Guide

## Overview

This guide covers the deployment of the Nyumba House Hunt platform, including the frontend, backend, database, and smart contracts.

## Prerequisites

- Node.js 18+
- PostgreSQL 14+ with PostGIS extension
- MetaMask or compatible Web3 wallet
- Base Network ETH for gas fees
- Domain name (optional, for production)

## Architecture Components

### 1. Smart Contracts (Base Network)
- **ListingRegistry.sol**: Manages property listings
- **RentalEscrow.sol**: Handles deposit escrow and rental agreements

### 2. Backend API (Node.js/Express)
- RESTful API for listings, users, and rentals
- PostgreSQL database with PostGIS for location data
- JWT-based authentication

### 3. Frontend (React/TypeScript)
- Web3 wallet integration
- Property browsing and management
- Smart contract interactions

## Deployment Steps

### Phase 1: Smart Contract Deployment

1. **Install Hardhat**:
```bash
npm install -g hardhat
```

2. **Set up Hardhat project**:
```bash
mkdir hardhat-project
cd hardhat-project
npx hardhat
```

3. **Configure Base Network**:
```javascript
// hardhat.config.js
module.exports = {
  networks: {
    base: {
      url: "https://mainnet.base.org",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 8453
    },
    baseTestnet: {
      url: "https://sepolia.base.org",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 84532
    }
  }
};
```

4. **Deploy contracts**:
```bash
npx hardhat compile
npx hardhat run scripts/deploy.js --network baseTestnet
```

5. **Verify contracts** (optional):
```bash
npx hardhat verify --network baseTestnet <CONTRACT_ADDRESS>
```

### Phase 2: Database Setup

1. **Install PostgreSQL with PostGIS**:
```bash
# Ubuntu/Debian
sudo apt-get install postgresql postgresql-contrib postgis

# macOS
brew install postgresql postgis

# Windows
# Download and install from official websites
```

2. **Create database**:
```sql
CREATE DATABASE nyumba_hunt;
CREATE USER nyumba_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE nyumba_hunt TO nyumba_user;
```

3. **Enable PostGIS extension**:
```sql
\c nyumba_hunt
CREATE EXTENSION IF NOT EXISTS "postgis";
```

4. **Run schema**:
```bash
psql -d nyumba_hunt -U nyumba_user -f database/schema.sql
```

### Phase 3: Backend Deployment

1. **Install dependencies**:
```bash
cd backend
npm install
```

2. **Configure environment variables**:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Build and start**:
```bash
npm run build
npm start
```

### Phase 4: Frontend Deployment

1. **Install dependencies**:
```bash
cd frontend
npm install
```

2. **Configure environment**:
```bash
REACT_APP_API_URL=http://your-backend-url:3001
REACT_APP_CONTRACT_ADDRESS=your_contract_address
REACT_APP_BASE_NETWORK_ID=8453
```

3. **Build for production**:
```bash
npm run build
```

4. **Deploy to hosting**:
- **Vercel**: `vercel --prod`
- **Netlify**: Drag and drop build folder
- **AWS S3 + CloudFront**: Upload build folder to S3

## Environment Configuration

### Development
```bash
# Frontend (localhost:3000)
cd frontend && npm start

# Backend (localhost:3001)
cd backend && npm run dev
```

### Production
```bash
# Backend
NODE_ENV=production npm start

# Frontend
Serve static files from nginx/Apache
```

## Smart Contract Addresses

After deployment, update these addresses in your configuration:

- **ListingRegistry Contract**: `0x...`
- **RentalEscrow Contract**: `0x...`

## Security Considerations

1. **Private Keys**: Never commit private keys to version control
2. **Environment Variables**: Use secure secret management
3. **Database**: Use SSL connections in production
4. **API**: Implement rate limiting and CORS properly
5. **Smart Contracts**: Audit contracts before mainnet deployment

## Monitoring and Maintenance

### Backend Monitoring
- Use PM2 for process management
- Set up logging with Winston
- Monitor database performance

### Smart Contract Monitoring
- Track contract events
- Monitor gas usage
- Set up alerts for large transactions

### Frontend Monitoring
- Use Sentry for error tracking
- Monitor Web3 connection issues
- Track user interactions

## Scaling Considerations

### Database
- Implement read replicas
- Use connection pooling
- Consider database sharding for high volume

### Backend
- Load balancing with Nginx
- Container orchestration with Kubernetes
- CDN for static assets

### Smart Contracts
- Gas optimization techniques
- Layer 2 solutions if needed
- Upgradeable contract patterns

## Troubleshooting

### Common Issues

1. **MetaMask Connection**:
   - Ensure Base network is added
   - Check wallet permissions
   - Verify network ID (8453)

2. **Database Connection**:
   - Check PostgreSQL service status
   - Verify connection string
   - Ensure PostGIS extension is enabled

3. **Smart Contract Interaction**:
   - Verify contract addresses
   - Check ABI compatibility
   - Ensure sufficient ETH balance

### Logs and Debugging

```bash
# Backend logs
npm run dev  # Development
pm2 logs      # Production

# Frontend debugging
console.log in browser dev tools
React DevTools for component inspection
```

## Support

For deployment issues:
1. Check this documentation first
2. Review error logs
3. Consult the GitHub issues
4. Contact the development team

## Next Steps

After successful deployment:
1. Set up monitoring and alerting
2. Perform security audit
3. Load testing
4. User acceptance testing
5. Gradual rollout to users
