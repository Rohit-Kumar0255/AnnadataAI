const express = require('express');
const router = express.Router();
const {
  getOverview,
  getSupportedCrops,
  getAllTreatmentsCatalog,
  getExtendedDiseases,
  getPests,
  getFertilizers,
  getVarieties,
  getSchemes,
  getCalendar,
  searchKnowledge
} = require('../controllers/agriDataController');

// Publicly accessible read-only ICAR agronomic reference data
router.get('/overview', getOverview);
router.get('/crops', getSupportedCrops);
router.get('/all-treatments', getAllTreatmentsCatalog);
router.get('/diseases', getExtendedDiseases);
router.get('/pests', getPests);
router.get('/fertilizers', getFertilizers);
router.get('/varieties', getVarieties);
router.get('/schemes', getSchemes);
router.get('/calendar', getCalendar);
router.get('/search', searchKnowledge);

module.exports = router;
