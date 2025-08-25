const express = require('express');
const router = express.Router();
const authMiddleware = require('../../../middleware/verifyToken');
const { getListKaryawan, getDetailBebanKaryawan, getJabatanKaryawan, getSalesmanKaryawan, getDetailKaryawan, postSimpanKaryawan, patchUpdateKaryawan, postHapusKaryawan, postUpdateKaryawanHris } = require('../../../controller/erp/master/DaftarKaryawan');


router.get('/list_karyawan', authMiddleware, getListKaryawan);
router.get('/detail_beban', authMiddleware, getDetailBebanKaryawan);
router.get('/jabatan_karyawan', authMiddleware, getJabatanKaryawan);
router.get('/salesman_karyawan', authMiddleware, getSalesmanKaryawan);
router.get('/detail_karyawan', authMiddleware, getDetailKaryawan);
router.post('/simpan_karyawan', authMiddleware, postSimpanKaryawan);
router.post('/update_karyawan_hris', authMiddleware, postUpdateKaryawanHris);
router.patch('/update_karyawan', authMiddleware, patchUpdateKaryawan);
router.post('/hapus_karyawan', authMiddleware, postHapusKaryawan);
module.exports = router;