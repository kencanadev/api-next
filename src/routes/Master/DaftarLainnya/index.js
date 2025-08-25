const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const {
  getListKursMataUang,
  getDetailKurs,
  postSimpanKursMataUang,
  postUpdateKursMataUang,
} = require('../../../controller/erp/master/DaftarLainnya/KursMataUang');
const { getListPengemudi, postSimpanPengemudi } = require('../../../controller/erp/master/DaftarLainnya/Pengemudi');
const {
  getListTerminPembayaran,
  getDetailTerminPembayaran,
  postSimpanTerminPembayaran,
  postUpdateTerminPembayaran,
} = require('../../../controller/erp/master/DaftarLainnya/TerminPembayran');
const {
  getListAlasan,
  getDetailAlasan,
  postSimpanAlasan,
  postUpdateAlasan,
} = require('../../../controller/erp/master/DaftarLainnya/Alasan');
const {
  getListPajak,
  getDetailPajak,
  postSimpanPajak,
  postUpdatePajak,
} = require('../../../controller/erp/master/DaftarLainnya/DaftarPajak');
const { getListEkspedisi, postSimpanEkspedisi } = require('../../../controller/erp/master/DaftarLainnya/Ekspedisi');
const { getListLibur, postSimpanLibur } = require('../../../controller/erp/master/DaftarLainnya/Libur');
const {
  getListKelompokProduk,
  postSimpanKelompokProduk,
} = require('../../../controller/erp/master/DaftarLainnya/KelompokProduk');
const {
  getListBank,
  postSimpanBank,
  getUpdateInformasiBank,
} = require('../../../controller/erp/master/DaftarLainnya/Bank');
const { getListProvinsi, postSimpanProvinsiKota } = require('../../../controller/erp/master/DaftarLainnya/Provinsi');
const {
  getListAreaKirim,
  getDetailAreaKirim,
  postSimpanAreaKirim,
  postUpdateAreaKirim,
} = require('../../../controller/erp/master/DaftarLainnya/AreaKirim');
const {
  getListDiskonTonase,
  postSimpanDiskonTonase,
} = require('../../../controller/erp/master/DaftarLainnya/DiskonTonase');
const { getListMerek, postSimpanMerek } = require('../../../controller/erp/master/DaftarLainnya/Merek');
const { getListKategori, postSimpanKategori, postUpdateKategoriSemuaEntitas } = require('../../../controller/erp/master/DaftarLainnya/Kategori');
const {
  getListWilayahBiayaKirim,
  getDetailWilayahBiayaKirim,
  postSimpanWilayahBiayaKirim,
  postUpdateWilayahBiayaKirim,
  deleteWilayahBiayaKirim,
  getWilayahDistinct,
} = require('../../../controller/erp/master/DaftarLainnya/WilayahBiayaKirim');
const { getListKlasifikasiPlafond, postSimpanKlasifikasiPlafond } = require('../../../controller/erp/master/DaftarLainnya/KlasifikasiPlafond');
const { getListLegalitasEkspedisi, getDetailLegalitasEkspedisi, postSimpanLegalitasEkspedisi, postUpdateLegalitasEkspedisi } = require('../../../controller/erp/master/DaftarLainnya/LegalEkspedisi');
const { getListKecamatanKelurahan, postSimpanKecamatanKelurahan, getCheckKecamatanKelurahan } = require('../../../controller/erp/master/DaftarLainnya/KecamatanKelurahan');
const router = express.Router();

// Master Kurs Mata Uang
router.get('/list_kurs_mata_uang', authMiddleware, getListKursMataUang);
router.get('/detail_kurs', authMiddleware, getDetailKurs);
router.post('/simpan_kurs_mata_uang', authMiddleware, postSimpanKursMataUang);
router.post('/update_kurs_mata_uang', authMiddleware, postUpdateKursMataUang);
// Termin Pembayaran
router.get('/list_termin_pembayaran', authMiddleware, getListTerminPembayaran);
router.get('/detail_termin_pembayaran', authMiddleware, getDetailTerminPembayaran);
router.post('/simpan_termin_pembayaran', authMiddleware, postSimpanTerminPembayaran);
router.post('/update_termin_pembayaran', authMiddleware, postUpdateTerminPembayaran);
// Daftar Pajak
router.get('/list_pajak', authMiddleware, getListPajak);
router.get('/detail_pajak', authMiddleware, getDetailPajak);
router.post('/simpan_pajak', authMiddleware, postSimpanPajak);
router.post('/update_pajak', authMiddleware, postUpdatePajak);
// Ekspedisi
router.get('/list_ekspedisi', authMiddleware, getListEkspedisi);
router.post('/simpan_ekspedisi', authMiddleware, postSimpanEkspedisi);

// Pengemudi (Sopir)
router.get('/list_pengemudi', authMiddleware, getListPengemudi);
router.post('/simpan_pengemudi', authMiddleware, postSimpanPengemudi);

// Daftar Alasan
router.get('/list_alasan', authMiddleware, getListAlasan);
router.get('/detail_alasan', authMiddleware, getDetailAlasan);
router.post('/simpan_alasan', authMiddleware, postSimpanAlasan);
router.post('/update_alasan', authMiddleware, postUpdateAlasan);

// Daftar Libur
router.get('/list_libur', authMiddleware, getListLibur);
router.post('/simpan_libur', authMiddleware, postSimpanLibur);

// Daftar Kelompok Produk
router.get('/list_kelompok_produk', authMiddleware, getListKelompokProduk);
router.post('/simpan_kelompok_produk', authMiddleware, postSimpanKelompokProduk);

// BANK
router.get('/list_bank', authMiddleware, getListBank);
router.post('/simpan_bank', authMiddleware, postSimpanBank);
router.get('/update_informasi_bank', authMiddleware, getUpdateInformasiBank);
// Provinsi
router.get('/list_provinsi', authMiddleware, getListProvinsi);
router.post('/simpan_provinsi', authMiddleware, postSimpanProvinsiKota);

// area Kirim
router.get('/list_area_kirim', authMiddleware, getListAreaKirim);
router.get('/detail_area_kirim', authMiddleware, getDetailAreaKirim);
router.post('/simpan_area_kirim', authMiddleware, postSimpanAreaKirim);
router.post('/update_area_kirim', authMiddleware, postUpdateAreaKirim);

// Diskon Tonase
router.get('/list_diskon_tonase', authMiddleware, getListDiskonTonase);
router.post('/simpan_diskon_tonase', authMiddleware, postSimpanDiskonTonase);

// Merek
router.get('/list_merek', authMiddleware, getListMerek);
router.post('/simpan_merek', authMiddleware, postSimpanMerek);

// Kategori
router.get('/list_kategori', authMiddleware, getListKategori);
router.post('/simpan_kategori', authMiddleware, postSimpanKategori);
router.post('/update_kategori_semua_entitas', authMiddleware, postUpdateKategoriSemuaEntitas);
// Wilayah dan biaya kirim
router.get('/list_wilayah_biaya_kirim', authMiddleware, getListWilayahBiayaKirim);
router.get('/detail_wilayah_biaya_kirim', authMiddleware, getDetailWilayahBiayaKirim);
router.post('/simpan_wilayah_biaya_kirim', authMiddleware, postSimpanWilayahBiayaKirim);
router.post('/update_wilayah_biaya_kirim', authMiddleware, postUpdateWilayahBiayaKirim);
router.delete('/delete_wilayah_biaya_kirim', authMiddleware, deleteWilayahBiayaKirim);
router.get('/wilayah_distinct', authMiddleware, getWilayahDistinct);

// Klasifikasi Plafond
router.get('/list_klasifikasi_plafond', authMiddleware, getListKlasifikasiPlafond);
router.post('/simpan_klasifikasi_plafond', authMiddleware, postSimpanKlasifikasiPlafond);

// Legalitas Ekspedisi
router.get('/list_legalitas_ekspedisi', authMiddleware, getListLegalitasEkspedisi);
router.get('/detail_legalitas_ekspedisi', authMiddleware, getDetailLegalitasEkspedisi);
router.post('/simpan_legalitas_ekspedisi', authMiddleware, postSimpanLegalitasEkspedisi);
router.post('/update_legalitas_ekspedisi', authMiddleware, postUpdateLegalitasEkspedisi);

// Kecamatan dan kelurahan
router.get('/list_kecamatan_kelurahan', authMiddleware, getListKecamatanKelurahan);
router.post('/simpan_kecamatan_kelurahan', authMiddleware, postSimpanKecamatanKelurahan);
router.get('/check_kecamatan_kelurahan', authMiddleware, getCheckKecamatanKelurahan);
module.exports = router;
