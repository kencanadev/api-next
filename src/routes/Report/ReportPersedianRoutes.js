const express = require('express');
const { reportListPersedian, reportMutasiBarang } = require('../../controller/erp/report/Laporan/LaporanPersediaan');
const router = express.Router();

router.get('/list_persediaan', reportListPersedian);
router.get('/mutasi_barang', reportMutasiBarang);

module.exports = router;
