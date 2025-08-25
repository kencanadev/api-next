const express = require('express');
const authMiddleware = require('../../../../middleware/verifyToken');
const {
  getVariabel,
  getProsesData,
  postUpdateNilai,
  postUpdateJurnal,
  postUpdateStok,
} = require('../../../../controller/erp/master/ProsesPeriodik/KalkulasiBiayaPersediaan');

const router = express.Router();

router.get('/variable', authMiddleware, getVariabel);
router.get('/proses_data', authMiddleware, getProsesData);
router.post('/update_nilai', authMiddleware, postUpdateNilai);
router.post('/update_jurnal', authMiddleware, postUpdateJurnal);
router.post('/update_stok', authMiddleware, postUpdateStok);
module.exports = router;
