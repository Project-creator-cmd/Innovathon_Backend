import Document from '../models/Document.js';
import Scholarship from '../models/Scholarship.js';

// @desc    Upload document
// @route   POST /api/documents/upload
// @access  Private
export const uploadDocument = async (req, res) => {
  try {
    const { documentType, fileName, fileUrl, fileSize, mimeType, expiryDate } = req.body;

    const document = await Document.create({
      userId: req.user._id,
      documentType,
      fileName,
      fileUrl,
      fileSize,
      mimeType,
      expiryDate
    });

    res.status(201).json(document);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user documents
// @route   GET /api/documents
// @access  Private
export const getUserDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ userId: req.user._id }).sort({ uploadedAt: -1 });
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check document readiness for scholarship
// @route   GET /api/documents/readiness/:scholarshipId
// @access  Private
export const checkDocumentReadiness = async (req, res) => {
  try {
    const scholarship = await Scholarship.findById(req.params.scholarshipId);
    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }

    const userDocuments = await Document.find({ userId: req.user._id });
    const requiredDocs = scholarship.documentsRequired;

    const readinessReport = {
      totalRequired: requiredDocs.length,
      uploaded: 0,
      missing: [],
      expired: [],
      issues: [],
      readyToApply: false
    };

    requiredDocs.forEach(docType => {
      const userDoc = userDocuments.find(d => 
        d.documentType.toLowerCase().includes(docType.toLowerCase()) ||
        docType.toLowerCase().includes(d.documentType.toLowerCase())
      );

      if (!userDoc) {
        readinessReport.missing.push(docType);
      } else {
        readinessReport.uploaded++;
        
        // Check expiry
        if (userDoc.expiryDate && new Date(userDoc.expiryDate) < new Date()) {
          readinessReport.expired.push(docType);
        }

        // Check issues
        if (userDoc.issues && userDoc.issues.length > 0) {
          readinessReport.issues.push({
            document: docType,
            problems: userDoc.issues
          });
        }

        // Check file format for photos
        if (docType.toLowerCase().includes('photo')) {
          const validFormats = ['image/jpeg', 'image/jpg', 'image/png'];
          if (!validFormats.includes(userDoc.mimeType)) {
            readinessReport.issues.push({
              document: docType,
              problems: ['Invalid photo format. Use JPG or PNG']
            });
          }
        }
      }
    });

    readinessReport.readyToApply = 
      readinessReport.missing.length === 0 && 
      readinessReport.expired.length === 0 && 
      readinessReport.issues.length === 0;

    res.json(readinessReport);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private
export const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    if (document.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await document.deleteOne();
    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get overall document readiness
// @route   GET /api/documents/overall-readiness
// @access  Private
export const getOverallReadiness = async (req, res) => {
  try {
    const userDocuments = await Document.find({ userId: req.user._id });
    
    const commonDocs = [
      'Aadhaar Card',
      'Income Certificate',
      'Academic Transcripts',
      'Bank Account Details',
      'Passport Photo',
      'Class X Marksheet',
      'Class XII Marksheet',
      'Domicile Certificate'
    ];

    const readiness = {
      total: commonDocs.length,
      uploaded: 0,
      missing: [],
      expired: [],
      percentage: 0
    };

    commonDocs.forEach(docType => {
      const userDoc = userDocuments.find(d => 
        d.documentType === docType || 
        d.documentType.toLowerCase().includes(docType.toLowerCase())
      );

      if (userDoc) {
        readiness.uploaded++;
        if (userDoc.expiryDate && new Date(userDoc.expiryDate) < new Date()) {
          readiness.expired.push(docType);
        }
      } else {
        readiness.missing.push(docType);
      }
    });

    readiness.percentage = Math.round((readiness.uploaded / readiness.total) * 100);

    res.json(readiness);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
