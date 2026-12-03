import express from 'express';
import requireAuth from '../middleware/requireAuth.js';
import {
  getCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany,
  getDashboardStats
} from '../controllers/companyController.js';
import {
  getAssetsByCompany,
  createAsset,
  updateAsset,
  deleteAsset
} from '../controllers/assetController.js';
import {
  getChecklistByCompany,
  updateChecklist
} from '../controllers/checklistController.js';
import {
  runScan,
  getScansByCompany,
  downloadAuditReport
} from '../controllers/scanController.js';

const router = express.Router();

router.use(requireAuth);

// Dashboard Route
router.get('/dashboard/stats', getDashboardStats);

// Company Routes
router.get('/companies', getCompanies);
router.get('/companies/:id', getCompanyById);
router.post('/companies', createCompany);
router.put('/companies/:id', updateCompany);
router.delete('/companies/:id', deleteCompany);

// Asset Routes
router.get('/assets/company/:companyId', getAssetsByCompany);
router.post('/assets', createAsset);
router.put('/assets/:id', updateAsset);
router.delete('/assets/:id', deleteAsset);

// Checklist Routes
router.get('/checklists/company/:companyId', getChecklistByCompany);
router.put('/checklists/company/:companyId', updateChecklist);

// Scan Routes
router.post('/scans/run', runScan);
router.get('/scans/company/:companyId', getScansByCompany);
router.get('/scans/report/:companyId', downloadAuditReport);

export default router;
