// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract ListingRegistry is Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;
    
    Counters.Counter private _listingIds;
    
    struct Listing {
        uint256 id;
        address landlord;
        string listingHash; // IPFS hash of listing data
        uint256 timestamp;
        bool active;
        string propertyTitle;
        uint256 price;
        string location;
    }
    
    mapping(uint256 => Listing) public listings;
    mapping(address => uint256[]) public landlordListings;
    mapping(string => bool) private hashExists;
    
    event ListingCreated(
        uint256 indexed listingId,
        address indexed landlord,
        string listingHash,
        string propertyTitle,
        uint256 price,
        string location
    );
    
    event ListingUpdated(
        uint256 indexed listingId,
        string listingHash,
        string propertyTitle,
        uint256 price
    );
    
    event ListingDeactivated(uint256 indexed listingId);
    
    event ListingReactivated(uint256 indexed listingId);
    
    modifier onlyLandlord(uint256 _listingId) {
        require(
            listings[_listingId].landlord == msg.sender,
            "Only the landlord can perform this action"
        );
        _;
    }
    
    modifier listingExists(uint256 _listingId) {
        require(_listingId > 0 && _listingId <= _listingIds.current(), "Listing does not exist");
        _;
    }
    
    constructor() {
        // Set the contract deployer as the initial owner
    }
    
    function createListing(
        string memory _listingHash,
        string memory _propertyTitle,
        uint256 _price,
        string memory _location
    ) external nonReentrant returns (uint256) {
        require(bytes(_listingHash).length > 0, "Listing hash cannot be empty");
        require(bytes(_propertyTitle).length > 0, "Property title cannot be empty");
        require(_price > 0, "Price must be greater than 0");
        require(!hashExists[_listingHash], "Listing with this hash already exists");
        
        _listingIds.increment();
        uint256 newListingId = _listingIds.current();
        
        listings[newListingId] = Listing({
            id: newListingId,
            landlord: msg.sender,
            listingHash: _listingHash,
            timestamp: block.timestamp,
            active: true,
            propertyTitle: _propertyTitle,
            price: _price,
            location: _location
        });
        
        landlordListings[msg.sender].push(newListingId);
        hashExists[_listingHash] = true;
        
        emit ListingCreated(newListingId, msg.sender, _listingHash, _propertyTitle, _price, _location);
        
        return newListingId;
    }
    
    function updateListing(
        uint256 _listingId,
        string memory _listingHash,
        string memory _propertyTitle,
        uint256 _price
    ) 
        external 
        nonReentrant 
        listingExists(_listingId)
        onlyLandlord(_listingId) 
    {
        require(bytes(_listingHash).length > 0, "Listing hash cannot be empty");
        require(bytes(_propertyTitle).length > 0, "Property title cannot be empty");
        require(_price > 0, "Price must be greater than 0");
        require(!hashExists[_listingHash] || keccak256(bytes(listings[_listingId].listingHash)) == keccak256(bytes(_listingHash)), "Invalid listing hash");
        
        // Mark old hash as non-existent if it's different
        if (keccak256(bytes(listings[_listingId].listingHash)) != keccak256(bytes(_listingHash))) {
            hashExists[listings[_listingId].listingHash] = false;
            hashExists[_listingHash] = true;
        }
        
        listings[_listingId].listingHash = _listingHash;
        listings[_listingId].propertyTitle = _propertyTitle;
        listings[_listingId].price = _price;
        
        emit ListingUpdated(_listingId, _listingHash, _propertyTitle, _price);
    }
    
    function deactivateListing(uint256 _listingId) 
        external 
        nonReentrant 
        listingExists(_listingId)
        onlyLandlord(_listingId) 
    {
        listings[_listingId].active = false;
        emit ListingDeactivated(_listingId);
    }
    
    function reactivateListing(uint256 _listingId) 
        external 
        nonReentrant 
        listingExists(_listingId)
        onlyLandlord(_listingId) 
    {
        listings[_listingId].active = true;
        emit ListingReactivated(_listingId);
    }
    
    function getListing(uint256 _listingId) 
        external 
        view 
        listingExists(_listingId)
        returns (Listing memory) 
    {
        return listings[_listingId];
    }
    
    function getLandlordListings(address _landlord) 
        external 
        view 
        returns (uint256[] memory) 
    {
        return landlordListings[_landlord];
    }
    
    function getActiveListings(uint256 _offset, uint256 _limit) 
        external 
        view 
        returns (Listing[] memory) 
    {
        uint256 totalListings = _listingIds.current();
        uint256 end = _offset + _limit;
        
        if (end > totalListings) {
            end = totalListings;
        }
        
        uint256 activeCount = 0;
        
        // First pass: count active listings
        for (uint256 i = _offset; i < end; i++) {
            if (listings[i + 1].active) {
                activeCount++;
            }
        }
        
        // Second pass: populate array
        Listing[] memory activeListings = new Listing[](activeCount);
        uint256 index = 0;
        
        for (uint256 i = _offset; i < end; i++) {
            if (listings[i + 1].active) {
                activeListings[index] = listings[i + 1];
                index++;
            }
        }
        
        return activeListings;
    }
    
    function getTotalListings() external view returns (uint256) {
        return _listingIds.current();
    }
    
    function isListingActive(uint256 _listingId) 
        external 
        view 
        listingExists(_listingId)
        returns (bool) 
    {
        return listings[_listingId].active;
    }
    
    function verifyListing(uint256 _listingId, string memory _listingHash) 
        external 
        view 
        listingExists(_listingId)
        returns (bool) 
    {
        return keccak256(bytes(listings[_listingId].listingHash)) == keccak256(bytes(_listingHash));
    }
}
