const Joi = require('joi');

// Listing validation schema
const listingSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  description: Joi.string().min(10).max(2000).required(),
  price: Joi.number().positive().required(),
  currency: Joi.string().valid('USD', 'EUR', 'GBP').default('USD'),
  address: Joi.string().min(5).max(500).required(),
  propertyType: Joi.string().valid('apartment', 'house', 'studio', 'townhouse').required(),
  bedrooms: Joi.number().integer().min(0).required(),
  bathrooms: Joi.number().min(0).required(),
  area: Joi.number().positive().required(),
  amenities: Joi.array().items(Joi.string()).optional(),
  images: Joi.array().items(Joi.string()).optional(),
  landlordId: Joi.string().required(),
  blockchainHash: Joi.string().optional()
});

// Authentication validation schema
const authSchema = Joi.object({
  walletAddress: Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/).required(),
  signature: Joi.string().optional(),
  message: Joi.string().optional()
});

// Rental agreement validation schema
const rentalSchema = Joi.object({
  listingId: Joi.string().required(),
  tenantId: Joi.string().required(),
  landlordId: Joi.string().required(),
  depositAmount: Joi.number().positive().required(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().greater(Joi.ref('startDate')).required(),
  smartContractAddress: Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/).required()
});

// User profile validation schema
const userSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  role: Joi.string().valid('landlord', 'tenant').optional()
});

// Validation middleware factory
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property]);
    
    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return res.status(400).json({
        error: 'Validation failed',
        details: errorMessage
      });
    }
    
    req[property] = value;
    next();
  };
};

module.exports = {
  validateListing: validate(listingSchema),
  validateAuth: validate(authSchema),
  validateRental: validate(rentalSchema),
  validateUser: validate(userSchema)
};
