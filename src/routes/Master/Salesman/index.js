const express = require('express');
const router = express.Router();
const authMiddleware = require('../../../middleware/verifyToken');
const { getSalesmanBaruHRIS, getMasterSalesman, getListKaryawanHRIS, getListAchievmentSalesman, getDetailSalesman, getRekeningHRIS, getOMSalesman, getOldSalesman, postSimpanSalesman, patchEditSalesman, getUpdateSalesmanHRIS } = require('../../../controller/erp/master/salesman');

router.get('/list_salesman_baru', authMiddleware, getSalesmanBaruHRIS);
router.get('/list_salesman', authMiddleware, getMasterSalesman);
router.get('/list_karyawan_hris', authMiddleware, getListKaryawanHRIS);
router.get('/list_achievement_salesman', authMiddleware, getListAchievmentSalesman);
router.get('/detail_salesman', authMiddleware, getDetailSalesman);
router.get('/rekening_hris', authMiddleware, getRekeningHRIS);
router.get('/om_salesman', authMiddleware, getOMSalesman);
router.get('/old_salesman', authMiddleware, getOldSalesman);
router.post('/simpan_salesman', authMiddleware, postSimpanSalesman);
router.patch('/update_salesman', authMiddleware, patchEditSalesman);
router.get('/update_salesman_hris', authMiddleware, getUpdateSalesmanHRIS);
module.exports = router;