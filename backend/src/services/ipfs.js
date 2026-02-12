const axios = require('axios');
const FormData = require('form-data');

class IPFSService {
  constructor() {
    this.pinataJwt = process.env.PINATA_JWT_SECRET;
    this.gateway = 'https://gateway.pinata.cloud/ipfs/';
    
    if (!this.pinataJwt) {
      console.warn('Pinata JWT not configured');
    }
  }

  // Upload file to IPFS using Pinata
  async uploadFile(file) {
    try {
      if (!this.pinataJwt) {
        throw new Error('Pinata JWT not configured');
      }

      const formData = new FormData();
      formData.append('file', file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype
      });

      const response = await axios.post(
        'https://api.pinata.cloud/pinning/pinFileToIPFS',
        formData,
        {
          maxContentLength: Infinity,
          maxBodyLength: Infinity,
          headers: {
            'Authorization': `Bearer ${this.pinataJwt}`,
            ...formData.getHeaders()
          }
        }
      );

      return {
        hash: response.data.IpfsHash,
        size: response.data.PinSize,
        url: `${this.gateway}${response.data.IpfsHash}`,
        timestamp: response.data.Timestamp
      };
    } catch (error) {
      console.error('Pinata upload error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      throw new Error('Failed to upload file to Pinata');
    }
  }

  // Upload multiple files to IPFS
  async uploadMultipleFiles(files) {
    const results = [];
    
    for (const file of files) {
      try {
        const result = await this.uploadFile(file);
        results.push({ ...result, success: true });
      } catch (error) {
        console.error(`Failed to upload file ${file.originalname}:`, error);
        results.push({ error: error.message, fileName: file.originalname, success: false });
      }
    }
    
    return results;
  }

  // Get file from IPFS
  async getFile(hash) {
    try {
      const response = await axios.get(`${this.gateway}${hash}`, {
        responseType: 'arraybuffer'
      });
      return response.data;
    } catch (error) {
      console.error('IPFS fetch error:', error);
      throw new Error('Failed to fetch file from IPFS');
    }
  }

  // Pin file to IPFS (Pinata automatically pins files)
  async pinFile(hash) {
    try {
      if (!this.pinataJwt) {
        throw new Error('Pinata JWT not configured');
      }

      await axios.post(
        'https://api.pinata.cloud/pinning/pinByHash',
        { hashToPin: hash },
        {
          headers: {
            'Authorization': `Bearer ${this.pinataJwt}`
          }
        }
      );
      
      return true;
    } catch (error) {
      console.error('Pinata pin error:', error);
      throw new Error('Failed to pin file to Pinata');
    }
  }

  // Unpin file from IPFS
  async unpinFile(hash) {
    try {
      if (!this.pinataJwt) {
        throw new Error('Pinata JWT not configured');
      }

      await axios.delete(
        `https://api.pinata.cloud/pinning/unpin/${hash}`,
        {
          headers: {
            'Authorization': `Bearer ${this.pinataJwt}`
          }
        }
      );
      
      return true;
    } catch (error) {
      console.error('Pinata unpin error:', error);
      throw new Error('Failed to unpin file from Pinata');
    }
  }

  // List pinned files
  async listPinnedFiles() {
    try {
      if (!this.pinataJwt) {
        throw new Error('Pinata JWT not configured');
      }

      const response = await axios.get(
        'https://api.pinata.cloud/data/pinList',
        {
          headers: {
            'Authorization': `Bearer ${this.pinataJwt}`
          }
        }
      );

      return response.data.rows;
    } catch (error) {
      console.error('Pinata list error:', error);
      throw new Error('Failed to list pinned files');
    }
  }
}

module.exports = new IPFSService();
