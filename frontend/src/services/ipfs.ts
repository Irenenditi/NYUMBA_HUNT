// IPFS Service for frontend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

export interface IPFSUploadResult {
  success: boolean;
  hash?: string;
  url?: string;
  size?: number;
  error?: string;
}

export interface IPFSMultipleResult {
  success: boolean;
  uploaded: IPFSUploadResult[];
  failed: Array<{ error: string; fileName: string }>;
  total: number;
}

class IPFSService {
  // Upload single image
  async uploadImage(file: File): Promise<IPFSUploadResult> {
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(`${API_BASE_URL}/api/upload/image`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Upload failed');
      }

      return result;
    } catch (error) {
      console.error('IPFS upload error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Upload multiple images
  async uploadImages(files: File[]): Promise<IPFSMultipleResult> {
    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('images', file);
      });

      const response = await fetch(`${API_BASE_URL}/api/upload/images`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Upload failed');
      }

      return result;
    } catch (error) {
      console.error('Multiple IPFS upload error:', error);
      return {
        success: false,
        uploaded: [],
        failed: files.map(file => ({
          error: error instanceof Error ? error.message : 'Unknown error',
          fileName: file.name
        })),
        total: files.length
      };
    }
  }

  // Get image URL from IPFS hash
  getImageUrl(hash: string): string {
    return `https://gateway.pinata.cloud/ipfs/${hash}`;
  }

  // Validate image file
  validateImage(file: File): { valid: boolean; error?: string } {
    // Check file type
    if (!file.type.startsWith('image/')) {
      return { valid: false, error: 'Only image files are allowed' };
    }

    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return { valid: false, error: 'Image size must be less than 10MB' };
    }

    return { valid: true };
  }

  // Convert file to base64 for preview
  fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  }
}

const ipfsService = new IPFSService();

export default ipfsService;
