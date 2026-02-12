const express = require('express');
const multer = require('multer');
const router = express.Router();
const ipfsService = require('../services/ipfs');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per file
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'), false);
    }
    cb(null, true);
  }
});

// Upload single image
router.post('/image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    // Convert multer file to IPFS service format
    const file = {
      buffer: req.file.buffer,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype
    };

    const result = await ipfsService.uploadFile(file);
    
    res.json({
      success: true,
      hash: result.hash,
      url: result.url,
      size: result.size
    });
  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({ 
      error: 'Failed to upload image',
      message: error.message 
    });
  }
});

// Upload multiple images
router.post('/images', upload.array('images', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No image files provided' });
    }

    // Convert multer files to IPFS service format
    const files = req.files.map(file => ({
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype
    }));

    const results = await ipfsService.uploadMultipleFiles(files);
    
    const successful = results.filter(r => !r.error);
    const failed = results.filter(r => r.error);

    res.json({
      success: true,
      uploaded: successful,
      failed: failed,
      total: results.length
    });
  } catch (error) {
    console.error('Multiple images upload error:', error);
    res.status(500).json({ 
      error: 'Failed to upload images',
      message: error.message 
    });
  }
});

// Get image from IPFS
router.get('/image/:hash', async (req, res) => {
  try {
    const { hash } = req.params;
    const imageBuffer = await ipfsService.getFile(hash);
    
    res.set('Content-Type', 'image/jpeg');
    res.send(imageBuffer);
  } catch (error) {
    console.error('Image fetch error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch image',
      message: error.message 
    });
  }
});

// List all pinned files
router.get('/pinned', async (req, res) => {
  try {
    const pinnedFiles = await ipfsService.listPinnedFiles();
    
    res.json({
      success: true,
      files: pinnedFiles,
      count: pinnedFiles.length
    });
  } catch (error) {
    console.error('List pinned files error:', error);
    res.status(500).json({ 
      error: 'Failed to list pinned files',
      message: error.message 
    });
  }
});

// Unpin file
router.delete('/unpin/:hash', async (req, res) => {
  try {
    const { hash } = req.params;
    await ipfsService.unpinFile(hash);
    
    res.json({
      success: true,
      message: `File ${hash} unpinned successfully`
    });
  } catch (error) {
    console.error('Unpin error:', error);
    res.status(500).json({ 
      error: 'Failed to unpin file',
      message: error.message 
    });
  }
});

module.exports = router;
