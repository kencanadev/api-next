const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const {
  getListApprovalKomisiSalesman,
  getListOperasionalManager,
  postHapusKomisiSalesman,
  postUpdateRekeningKomisiSalesman,
  getGenerateKomisiSalesman,
  getExecuteGenerateKomisiSalesman,
  getPrepareDataGenerateKomisiSalesman,
} = require('../../../controller/erp/penjualan/PerformaSalesman/AKS');
const router = express.Router();

router.get('/', authMiddleware, getListApprovalKomisiSalesman);
router.get('/list_dropdown', authMiddleware, getListOperasionalManager);
router.post('/hapus', authMiddleware, postHapusKomisiSalesman);
router.post('/update_rekening', authMiddleware, postUpdateRekeningKomisiSalesman);
router.get('/prepare_data', authMiddleware, getPrepareDataGenerateKomisiSalesman);
router.get('/execute_generate', authMiddleware, getExecuteGenerateKomisiSalesman);
module.exports = router;
