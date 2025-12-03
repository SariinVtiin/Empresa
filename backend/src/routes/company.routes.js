const express = require('express');
const router = express.Router();
const CompanyController = require('../controllers/company.controller');
const { authenticate, isAdmin } = require('../middlewares/auth.middleware');

router.use(authenticate);

router.get('/', CompanyController.list);
router.get('/:id', CompanyController.get);
router.post('/', isAdmin, CompanyController.create);
router.put('/:id', isAdmin, CompanyController.update);
router.delete('/:id', isAdmin, CompanyController.delete);
router.post('/:id/folders', isAdmin, CompanyController.createFolder);

module.exports = router;