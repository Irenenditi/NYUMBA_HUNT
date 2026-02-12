// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract RentalEscrow is Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;
    
    Counters.Counter private _agreementIds;
    
    enum AgreementStatus { Pending, Active, Completed, Disputed, Cancelled }
    
    struct RentalAgreement {
        uint256 id;
        address landlord;
        address tenant;
        uint256 depositAmount;
        uint256 monthlyRent;
        uint256 startDate;
        uint256 endDate;
        AgreementStatus status;
        uint256 createdAt;
        string listingHash; // Reference to the listing
        bool landlordConfirmed;
        bool tenantConfirmed;
    }
    
    mapping(uint256 => RentalAgreement) public agreements;
    mapping(address => uint256[]) public tenantAgreements;
    mapping(address => uint256[]) public landlordAgreements;
    
    event AgreementCreated(
        uint256 indexed agreementId,
        address indexed landlord,
        address indexed tenant,
        uint256 depositAmount,
        uint256 monthlyRent,
        string listingHash
    );
    
    event DepositPaid(uint256 indexed agreementId, address indexed tenant, uint256 amount);
    
    event AgreementActivated(uint256 indexed agreementId);
    
    event AgreementCompleted(uint256 indexed agreementId);
    
    event DepositRefunded(uint256 indexed agreementId, address indexed tenant, uint256 amount);
    
    event DisputeRaised(uint256 indexed agreementId, address indexed raiser, string reason);
    
    event RentReleased(uint256 indexed agreementId, address indexed landlord, uint256 amount);
    
    modifier onlyTenant(uint256 _agreementId) {
        require(
            agreements[_agreementId].tenant == msg.sender,
            "Only the tenant can perform this action"
        );
        _;
    }
    
    modifier onlyLandlord(uint256 _agreementId) {
        require(
            agreements[_agreementId].landlord == msg.sender,
            "Only the landlord can perform this action"
        );
        _;
    }
    
    modifier onlyParticipant(uint256 _agreementId) {
        require(
            msg.sender == agreements[_agreementId].tenant || 
            msg.sender == agreements[_agreementId].landlord,
            "Only agreement participants can perform this action"
        );
        _;
    }
    
    modifier agreementExists(uint256 _agreementId) {
        require(_agreementId > 0 && _agreementId <= _agreementIds.current(), "Agreement does not exist");
        _;
    }
    
    modifier validStatus(uint256 _agreementId, AgreementStatus _requiredStatus) {
        require(agreements[_agreementId].status == _requiredStatus, "Invalid agreement status");
        _;
    }
    
    receive() external payable {}
    
    function createAgreement(
        address _landlord,
        uint256 _depositAmount,
        uint256 _monthlyRent,
        uint256 _startDate,
        uint256 _endDate,
        string memory _listingHash
    ) external nonReentrant returns (uint256) {
        require(_landlord != address(0), "Invalid landlord address");
        require(_landlord != msg.sender, "Tenant cannot be the landlord");
        require(_depositAmount > 0, "Deposit amount must be greater than 0");
        require(_monthlyRent > 0, "Monthly rent must be greater than 0");
        require(_startDate > block.timestamp, "Start date must be in the future");
        require(_endDate > _startDate, "End date must be after start date");
        require(bytes(_listingHash).length > 0, "Listing hash cannot be empty");
        
        _agreementIds.increment();
        uint256 newAgreementId = _agreementIds.current();
        
        agreements[newAgreementId] = RentalAgreement({
            id: newAgreementId,
            landlord: _landlord,
            tenant: msg.sender,
            depositAmount: _depositAmount,
            monthlyRent: _monthlyRent,
            startDate: _startDate,
            endDate: _endDate,
            status: AgreementStatus.Pending,
            createdAt: block.timestamp,
            listingHash: _listingHash,
            landlordConfirmed: false,
            tenantConfirmed: false
        });
        
        tenantAgreements[msg.sender].push(newAgreementId);
        landlordAgreements[_landlord].push(newAgreementId);
        
        emit AgreementCreated(
            newAgreementId,
            _landlord,
            msg.sender,
            _depositAmount,
            _monthlyRent,
            _listingHash
        );
        
        return newAgreementId;
    }
    
    function payDeposit(uint256 _agreementId) 
        external 
        payable 
        nonReentrant 
        agreementExists(_agreementId)
        onlyTenant(_agreementId)
        validStatus(_agreementId, AgreementStatus.Pending)
    {
        require(msg.value >= agreements[_agreementId].depositAmount, "Insufficient deposit amount");
        
        agreements[_agreementId].tenantConfirmed = true;
        
        emit DepositPaid(_agreementId, msg.sender, msg.value);
        
        // Auto-activate if landlord has already confirmed
        if (agreements[_agreementId].landlordConfirmed) {
            _activateAgreement(_agreementId);
        }
    }
    
    function landlordConfirm(uint256 _agreementId) 
        external 
        nonReentrant 
        agreementExists(_agreementId)
        onlyLandlord(_agreementId)
        validStatus(_agreementId, AgreementStatus.Pending)
    {
        agreements[_agreementId].landlordConfirmed = true;
        
        // Auto-activate if tenant has already paid deposit
        if (agreements[_agreementId].tenantConfirmed) {
            _activateAgreement(_agreementId);
        }
    }
    
    function _activateAgreement(uint256 _agreementId) internal {
        agreements[_agreementId].status = AgreementStatus.Active;
        emit AgreementActivated(_agreementId);
    }
    
    function completeAgreement(uint256 _agreementId) 
        external 
        nonReentrant 
        agreementExists(_agreementId)
        onlyParticipant(_agreementId)
        validStatus(_agreementId, AgreementStatus.Active)
    {
        require(block.timestamp >= agreements[_agreementId].endDate, "Agreement period has not ended");
        
        agreements[_agreementId].status = AgreementStatus.Completed;
        
        // Refund deposit to tenant
        uint256 depositAmount = agreements[_agreementId].depositAmount;
        
        (bool success, ) = payable(agreements[_agreementId].tenant).call{value: depositAmount}("");
        require(success, "Failed to refund deposit");
        
        emit DepositRefunded(_agreementId, agreements[_agreementId].tenant, depositAmount);
        emit AgreementCompleted(_agreementId);
    }
    
    function raiseDispute(uint256 _agreementId, string memory _reason) 
        external 
        nonReentrant 
        agreementExists(_agreementId)
        onlyParticipant(_agreementId)
        validStatus(_agreementId, AgreementStatus.Active)
    {
        agreements[_agreementId].status = AgreementStatus.Disputed;
        emit DisputeRaised(_agreementId, msg.sender, _reason);
    }
    
    function cancelAgreement(uint256 _agreementId) 
        external 
        nonReentrant 
        agreementExists(_agreementId)
        onlyTenant(_agreementId)
        validStatus(_agreementId, AgreementStatus.Pending)
    {
        agreements[_agreementId].status = AgreementStatus.Cancelled;
        
        // Refund deposit if paid
        if (agreements[_agreementId].tenantConfirmed) {
            uint256 depositAmount = agreements[_agreementId].depositAmount;
            
            (bool success, ) = payable(agreements[_agreementId].tenant).call{value: depositAmount}("");
            require(success, "Failed to refund deposit");
            
            emit DepositRefunded(_agreementId, agreements[_agreementId].tenant, depositAmount);
        }
    }
    
    function ownerResolveDispute(uint256 _agreementId, bool _favorTenant, uint256 _tenantRefund) 
        external 
        nonReentrant 
        onlyOwner 
        agreementExists(_agreementId)
        validStatus(_agreementId, AgreementStatus.Disputed)
    {
        require(_tenantRefund <= agreements[_agreementId].depositAmount, "Refund amount exceeds deposit");
        
        if (_favorTenant) {
            // Refund specified amount to tenant
            (bool success, ) = payable(agreements[_agreementId].tenant).call{value: _tenantRefund}("");
            require(success, "Failed to refund tenant");
            
            emit DepositRefunded(_agreementId, agreements[_agreementId].tenant, _tenantRefund);
        } else {
            // Release remaining deposit to landlord
            uint256 landlordAmount = agreements[_agreementId].depositAmount - _tenantRefund;
            
            (bool success, ) = payable(agreements[_agreementId].landlord).call{value: landlordAmount}("");
            require(success, "Failed to release funds to landlord");
            
            emit RentReleased(_agreementId, agreements[_agreementId].landlord, landlordAmount);
            
            if (_tenantRefund > 0) {
                (bool refundSuccess, ) = payable(agreements[_agreementId].tenant).call{value: _tenantRefund}("");
                require(refundSuccess, "Failed to refund tenant");
                emit DepositRefunded(_agreementId, agreements[_agreementId].tenant, _tenantRefund);
            }
        }
        
        agreements[_agreementId].status = AgreementStatus.Completed;
    }
    
    function getAgreement(uint256 _agreementId) 
        external 
        view 
        agreementExists(_agreementId)
        returns (RentalAgreement memory) 
    {
        return agreements[_agreementId];
    }
    
    function getTenantAgreements(address _tenant) 
        external 
        view 
        returns (uint256[] memory) 
    {
        return tenantAgreements[_tenant];
    }
    
    function getLandlordAgreements(address _landlord) 
        external 
        view 
        returns (uint256[] memory) 
    {
        return landlordAgreements[_landlord];
    }
    
    function getTotalAgreements() external view returns (uint256) {
        return _agreementIds.current();
    }
    
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
