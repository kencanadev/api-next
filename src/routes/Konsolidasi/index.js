const StokKonsolRoutes = require('./Stok/StokKonsolidasiRoutes');
const ReOrderPointKonsolidasiRoutes = require('./ReOrderPoint/ReOrderPointKonsolidasiRoutes');
const express = require('express');
const router = express.Router();

router.use('/stok', StokKonsolRoutes);
router.use('/reorderpoint', ReOrderPointKonsolidasiRoutes);

module.exports = router;
