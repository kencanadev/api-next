const express = require('express');
const {
  getKomparasiJualBeli,
  getKomparasiPiutangPelanggan,
  getKomparasiPiutangWarkat,
  getKomparasiHutangSupplier,
  getKomparasiHutangWarkat,
  getSelisihJurnalPersediaan,
  getDendaCabang,
  getDendaCabangSK,
  getKomparasiMutasiPersediaan,
  getStokOverdue,
  getDendaCabangIM,
  getStokOverdueIM,
  getDendaCabangTanggal,
} = require('../../controller/erp/report/Laporan/LaporanLainnya');
const router = express.Router();


// 0 - Komparasi Pembelian dan Penjualan
router.get('/komparasi_jual_beli', getKomparasiJualBeli);
// 1 - Detail Penjualan Per Item
// 2 - Penjualan dan Terget (SO Approval)
// 3 - Komparasi Detail Piutang Pelanggan dan Subledger
router.get('/komparasi_piutang_pelanggan', getKomparasiPiutangPelanggan);
// 4 - Komparasi Detail Piutang Warkat dan Subleger
router.get('/komparasi_piutang_warkat', getKomparasiPiutangWarkat);
// 5 - Komparasi Detail Hutang Supplier dann Subledger
router.get('/komparasi_hutang_supplier', getKomparasiHutangSupplier);
// 6 - Komparasi Detail Hutang Warkat dan Subledger
router.get('/komparasi_hutang_warkat', getKomparasiHutangWarkat);
// 7 - Komparasi Mutasi Persediaan dan Buku Besar
router.get('/komparasi_mutasi_persediaan', getKomparasiMutasiPersediaan);
// 8 - Selisih Jurnal Persediaan
router.get('/selisih_jurnal_persediaan', getSelisihJurnalPersediaan);
// 9 - Denda Cabang
router.get('/denda_cabang', getDendaCabang);
// 10 - Stok Overdue
router.get('/stok_overdue', getStokOverdue);
// 11 - Pengisian BBM Kendaraan
// 12 - Rasio Pemakaian BBM (Disable)
// 13 - Denda Cabang Khusus (Khusus SK)
router.get('/denda_cabang_sk', getDendaCabangSK);
// 14 - Pelunasaan Faktur
// 15 - Denda Cabang (IM. No. 002/IM/KG/BS/VI/2020)
router.get('/denda_cabang_im', getDendaCabangIM);
// 16 - Stok Overdue > 120 Hari (IM. No. 002/IM/KG/BS/VI/2020)
router.get('/stok_overdue_im', getStokOverdueIM)
// 17 - Denda Cabang (Tanggal 07-02-2025)
router.get('/denda_cabang_tanggal', getDendaCabangTanggal)
// 18 - Rincian Denda Cabang AR Overdue
// 19 - Rincian Denda Cabang Stock Overdue

module.exports = router;
