const express = require('express');
const router = express.Router();
const multer = require('multer');
// Configure multer (adjust storage as per your setup)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'upload/'); // Adjust upload directory as needed
  },
  filename: (req, file, cb) => {
    cb(null, `${file.originalname}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});
const loginController = require('../controller/erp/login/index'); // Import ERP dalam controller
// Master
const MasterController = require('../controller/erp/master/index'); // Import ERP dalam controller
const MasterSupplierController = require('../controller/erp/master/supplier/index'); // Import ERP dalam controller
const MasterPersediaanController = require('../controller/erp/master/persediaan/index'); // Import ERP dalam controller
const MasterKendaraanController = require('../controller/erp/master/kendaraan/index'); // Import ERP dalam controller
const userMobileController = require('../controller/userMobile/index'); // Import User Mobile dalam controller
const masterRoutes = require('../routes/Master/index');
// Master Daftar Lainnya
// Rayon
const MasterRayonController = require('../controller/erp/master/DaftarLainnya/Rayon/index');
//PENGADAAN
const ppController = require('../controller/erp/pengadaan/pp/index');
const poController = require('../controller/erp/pengadaan/po/index');
const pbController = require('../controller/erp/pengadaan/pb/index');
const fbController = require('../controller/erp/pengadaan/fb/index');
const rpeController = require('../controller/erp/pengadaan/rpe/index');
const fbmController = require('../controller/erp/pengadaan/fbm/index');
const fpbController = require('../controller/erp/pengadaan/fpb/index');
const fpacController = require('../controller/erp/pengadaan/fpac/index');
const fpacNonKontrakController = require('../controller/erp/pengadaan/fpac/nonkontrak/index');
const besiKompetitorController = require('../controller/erp/persediaan/besiKompetitor/index');
const praPPControler = require('../controller/erp/pengadaan/prapp/index');
const FPMBController = require('../controller/erp/pengadaan/FPMB/index');
const RBAController = require('../controller/erp/pengadaan/RBA/index');
const FDOController = require('../controller/erp/pengadaan/FDO/index');
//PERSEDIAAN
const mpbController = require('../controller/erp/persediaan/mpb/index');
const ttbController = require('../controller/erp/persediaan/ttb/index');
const sjController = require('../controller/erp/persediaan/sj/index');
const globalController = require('../controller/erp/global/index');
const mbController = require('../controller/erp/persediaan/mb/index');
const psController = require('../controller/erp/persediaan/ps/index');
const infStockActualController = require('../controller/erp/persediaan/infStockActual/index');
const AnalisaMutasiPersediaanController = require('../controller/erp/persediaan/AnalisaMutasiPersediaan/index');
const AnalisaAktivitasPengirimanController = require('../controller/erp/persediaan/AnalisaAktivitasPengiriman/index');
const JHSOController = require('../controller/erp/persediaan/STOKOPNAME/JHSO/index');
//PENGADAAN
const reportFormController = require('../controller/erp/report/report_form');
const reportListController = require('../controller/erp/report/report_list');
//PENJUALAN
const soController = require('../controller/erp/penjualan/so/index');
const fjController = require('../controller/erp/penjualan/fj/index');
const spmController = require('../controller/erp/penjualan/spm/index');
const mkController = require('../controller/erp/penjualan/mk/index');
const TargetPenjualanDataViewController = require('../controller/erp/penjualan/TargetPenjualan/TargetDataView/index');
const penjualanRoutes = require('../routes/Penjualan/index');
// Finance
const financeController = require('../controller/erp/finance/index'); // Import ERP dalam controller
const financeLainLainController = require('../controller/erp/finance/lain_lain/index'); // Import ERP dalam controller
const pemasukkanLainBMController = require('../controller/erp/finance/BM/index');
const pengeluaranLainBKController = require('../controller/erp/finance/BK/index');
const jurnalUmumController = require('../controller/erp/finance/JU/index');
const penerimaanPiutangController = require('../controller/erp/finance/PPI/index');
const pembukuanBukuBesarController = require('../controller/erp/finance/BB/index');
const pembukuanBukuSubledgerController = require('../controller/erp/finance/BS/index');
const postingTTPController = require('../controller/erp/finance/TTP/Posting/index');
const buktiTTPController = require('../controller/erp/finance/TTP/Bukti/index');
const mutasiBankController = require('../controller/erp/finance/BANK/MBVA/index');
const komparasiSaldoAkhirController = require('../controller/erp/finance/BANK/KSAADBB/index');
const rdmsController = require('../controller/erp/finance/RDMS/index');
const analisaPiutangARController = require('../controller/erp/finance/ANALISAPIUTANG/index');
const analisaHutangAPController = require('../controller/erp/finance/ANALISAHUTANGAP/index');
const analisaBebanPerusahaanController = require('../controller/erp/finance/ANALISABEBANPERUSAHAAN/index');
const analisaHasilPenagihanController = require('../controller/erp/finance/ANALISAHASILPENAGIHAN/index');
const analisaController = require('../controller/erp/finance/ANALISA/index');
const fppController = require('../controller/erp/finance/FPP/index');
const pheController = require('../controller/erp/finance/PHE/index');
const pheKonsolidasiController = require('../controller/erp/finance/PHE/KONSOLIDASI/index');
const kasOpnameController = require('../controller/erp/finance/lain_lain/KASOP/index');
const pembebenanSelisiBarangController = require('../controller/erp/finance/lain_lain/RPS/index');
const pembayaranUangMukaController = require('../controller/erp/finance/PUM/index');
const transaksiBankController = require('../controller/erp/finance/BANK/TransaksiBank/index');
// Dashboard
const kpiSalesmanController = require('../controller/erp/dashboard/kpi/salesman/index');
const BOKController = require('../controller/erp/dashboard/BOK/index');
const monitoringPBAndDOKAsli = require('../controller/erp/dashboard/MPBDA/index');
const piutangDagangARDashboard = require('../controller/erp/dashboard/PIUTANGDAGANGAR/index');
const hutangDagangAPDashboard = require('../controller/erp/dashboard/HUTANGDAGANGAP/index');
const pengadaanDashboard = require('../controller/erp/dashboard/PENGADAAN/index');
const simulatorHargaMinimalStandarController = require('../controller/erp/dashboard/STDHARGAJUAL/SHMS/index');
const perhitunganDasarHargaJualMinimal = require('../controller/erp/dashboard/STDHARGAJUAL/PDHJM/index');
const logistikDashboardController = require('../controller/erp/dashboard/LOGISTIK/index');
// Konsolidasi
const infoListCustController = require('../controller/erp/konsolidasi/infocust/index');
const realisasiBeritaAcaraController = require('../controller/erp/konsolidasi/RBA/index');
const konsolidasiKlaimBarangKurangController = require('../controller/erp/konsolidasi/KBK/index');
const laporanKeuanganKonsolidasiController = require('../controller/erp/konsolidasi/LAPORANKEUANGAN/index');
const konsolPoOutStanding = require('../controller/erp/konsolidasi/po_outstanding/daftar_po_outstanding/index');
const konsolPoBreakdown = require('../controller/erp/konsolidasi/po_outstanding/breakdown_po/index');
const konsolidasiLogistik = require('../controller/erp/konsolidasi/LOGISTIK/index');
const konsolidasiRoutes = require('../routes/Konsolidasi/index');
// Laporan
const laporanganKeuangan = require('../controller/erp/report/Laporan/LaporanKeuangan/index');
const laporanHutangUsahaSupplier = require('../controller/erp/report/Laporan/HUDS/index');
const laporanPembelian = require('../controller/erp/report/Laporan/PEMBELIAN/index');
const laporanPersediaanRoutes = require('../routes/Report/ReportPersedianRoutes');
const laporanLainLainRoutes = require('../routes/Report/ReportLainLainRoutes');

// SJHp
// Hris
const hrisController = require('../controller/erp/hris/index');
const authMiddleware = require('../middleware/verifyToken');
const { getVariableLbPeriode } = require('../controller/erp/penjualan/PerformaSalesman/AKS');
//Login
router.get('/login', loginController.getLogin);

// Finance
router.post('/detail_reimbursement', financeController.getDetailReimbursement);
router.patch('/update_detail_reimbursement', financeController.patchDetailReimbursement);
router.patch('/update_exportid_reimbursement', financeController.patchExportId);
router.patch('/update_tglcair_reimbursement', financeController.patchTglCair);
router.get('/reimburs', financeController.getReimburs);
router.post('/simpan_reimbursement', financeController.postSimpanReimbursement);
router.post('/simpan_reimbursement_loan', financeController.postSimpanReimbursementLoan);
router.post('/simpan_reimbursement_loan_duty', financeController.postSimpanReimbursementLoanDuty);
router.get('/loan_duty', financeController.getLoanDuty);

// PHU
router.get('/list_phu', financeController.getListPHU);
router.get('/detail_data_faktur', financeController.getDetaiDataFaktur);
router.get('/detail_data_jurnal', financeController.getDetaiDataJurnal);
router.get('/daftar_akun_phu', financeController.getDaftarAkunPHU);
router.get('/daftar_supplier_phu', financeController.getDaftarSupplierPHU);
router.get('/daftar_uangmuka_phu', financeController.getDaftarUangMukaPHU);
router.get('/detail_nofaktur_phu', financeController.getDetailNoFakturPHU);
router.get('/list_akun_keuangan', financeController.getListAkunKeuangan);
router.post('/simpan_phu', financeController.postSimpanPHU);
router.patch('/update_phu', financeController.patchUpdatePHU);
router.get('/list_edit_phu', financeController.getListEditPHU);
router.get('/cek_no_warkat', financeController.getNoWarkat);
router.post('/status_warkat_phu', financeController.postStatusWarkatPHU);
router.patch('/update_faktur_phu', financeController.patchFakturPHU);

// Pemasukan Lain BM
router.get('/list_pemasukkan_lain_bm', authMiddleware, pemasukkanLainBMController.getListPemasukkanLainBM);
router.get('/list_detail_dok_bm', authMiddleware, pemasukkanLainBMController.getListDetailDokBM);
router.get(
  '/master_detail_jurnal_debet_pemasukkan_lain_bm',
  authMiddleware,
  pemasukkanLainBMController.getMasterDetailJurnalDebetPemasukkanLainBM,
);
router.post('/simpan_bm', authMiddleware, pemasukkanLainBMController.postSimpanPemasukkanLainBM);
router.get('/suplier_dlg_bm', authMiddleware, pemasukkanLainBMController.getSuplierDlgBM);
router.get('/customer_dlg_bm', authMiddleware, pemasukkanLainBMController.getCustomerDlgBM);
router.patch('/update_pemasukkan_lain_bm', authMiddleware, pemasukkanLainBMController.patchUpdateBM);
router.post('/approval_pemasukkan_lain_bm', authMiddleware, pemasukkanLainBMController.postApprovalBM);
// Pengeluaran Lain BK
router.get('/list_pengeluaran_lain_bk', authMiddleware, pengeluaranLainBKController.getListPengeluaranLainBK);
router.get(
  '/master_detail_jurnal_kredit_pengeluaran_lain_bk',
  authMiddleware,
  pengeluaranLainBKController.getMasterDetailJurnalKreditPengeluaranLainBK,
);
router.get('/suplier_dlg_bk', authMiddleware, pengeluaranLainBKController.getSuplierDlgBK);
router.get('/customer_dlg_bk', authMiddleware, pengeluaranLainBKController.getCustomerDlgBK);
router.get('/list_bok', authMiddleware, pengeluaranLainBKController.getListBOK);
router.get('/cek_akun_kas_negatif', authMiddleware, pengeluaranLainBKController.getCekAkunKasNegatif);
router.post('/simpan_bk', authMiddleware, pengeluaranLainBKController.postSimpanBK);
router.patch('/update_bk', authMiddleware, pengeluaranLainBKController.patchUpdateBKK);
router.get('/detail_dok_bkk', authMiddleware, pengeluaranLainBKController.getDetailDokBKK);
router.post('/approval_pengeluaran_lain_bk', authMiddleware, pengeluaranLainBKController.postApprovalBK);
// Jurnal Umum
router.get('/list_jurnal_umum', authMiddleware, jurnalUmumController.getListJurnalUmum);
router.get('/list_no_kontrak_um', authMiddleware, jurnalUmumController.getListNoKontrakUm);
router.post('/simpan_ju', authMiddleware, jurnalUmumController.postSimpanJurnalUmum);
router.get('/master_jurnal_umum', authMiddleware, jurnalUmumController.getMasterJurnalUmum);
router.patch('/update_ju', authMiddleware, jurnalUmumController.patchUpdateJurnalUmum);
// Penerimaan Piutang
router.get('/list_ppi', authMiddleware, penerimaanPiutangController.getListPenerimaanPiutang);
router.get('/list_customer_ppi', authMiddleware, penerimaanPiutangController.getListCustomerPPI);
router.get('/detail_nofaktur_ppi', authMiddleware, penerimaanPiutangController.getDetailNoFakturPPI);
router.get('/detail_nofaktur_pajak_ppi', authMiddleware, penerimaanPiutangController.getDetailNoFakturPajakPPI);
router.post('/simpan_ppi', authMiddleware, penerimaanPiutangController.postSimpanPPI);
router.get('/detail_dok_ppi', authMiddleware, penerimaanPiutangController.getDetailDokPPI);
router.get('/cek_rekening_customer', authMiddleware, penerimaanPiutangController.getCekRekeningCustomer);
router.get('/master_detail_ppi', authMiddleware, penerimaanPiutangController.getMasterDetailPPI);
router.patch('/update_ppi', authMiddleware, penerimaanPiutangController.patchUpdatePPI);
router.post('/pencairan_pembatalan_ppi', authMiddleware, penerimaanPiutangController.postPencairanPembatalanPPI);
router.get('/barcode_ppi', authMiddleware, penerimaanPiutangController.getBarcodePPI);
router.post('/update_barcode_ppi', authMiddleware, penerimaanPiutangController.postUpdateBarcodePPI);
// Buku Besar Finance
router.get('/list_buku_besar', authMiddleware, pembukuanBukuBesarController.getListBukuBesar);
router.get('/total_buku_besar', authMiddleware, pembukuanBukuBesarController.getTotalBukuBesar);

// Buku Subledger Finance
router.get('/list_buku_subledger', authMiddleware, pembukuanBukuSubledgerController.getListBukuSubledger);

// Proses Posting TTP
router.get('/list_posting_ttp', authMiddleware, postingTTPController.getListPostingTTP);
router.get('/list_posting_ttp_by_kode', authMiddleware, postingTTPController.getListPostingTTPByKode);
router.get('/master_detail_posting_ttp', authMiddleware, postingTTPController.getMasterDetailPostingTTP);
router.patch('/update_catatan', authMiddleware, postingTTPController.getUpdateCatatan);
router.get('/prefrensi_posting_ttp', authMiddleware, postingTTPController.getPrefrensipostingTTP);
router.get('/cek_no_ttp', authMiddleware, postingTTPController.getCekNoTTP);
router.patch('/approval_pengajuan_ttp', authMiddleware, postingTTPController.patchApprovalPengajuanTTP);
router.get('/edit_ttp', authMiddleware, postingTTPController.getEditTTP);
router.patch('/update_ttp', authMiddleware, postingTTPController.patchUpdateTTP);
router.get('/list_faktur_ttp', authMiddleware, postingTTPController.getListFakturTTP);
router.get('/list_mutasi_bank_via_api_ttp', authMiddleware, postingTTPController.getListMutasiBankViaApiTTP);
router.get('/get_detail_ttp', authMiddleware, postingTTPController.getDetailTTP);
router.post('/proses_posting_ttp', authMiddleware, postingTTPController.postProsesPostingTTP);

// Daftar Bukti TTP
router.get('/list_daftar_bukti_ttp', authMiddleware, buktiTTPController.getListDaftarBuktiTTP);
router.post('/update_daftar_ttp', authMiddleware, buktiTTPController.postUpdateDaftarTTP);
// BANK
router.get('/list_mutasi_bank', authMiddleware, mutasiBankController.getListMutasiBank);
router.get('/list_tab_no_rek', authMiddleware, mutasiBankController.getListTabNoRek);
router.get('/list_akun_kas_mutasi_bank', authMiddleware, mutasiBankController.getListAkunKasMutasiBank);
router.get('/cek_akun_kas_mutasi_bank', authMiddleware, mutasiBankController.getCekAkunKasMutasiBank);
router.get('/cek_penerimaan_warkat_dialog', authMiddleware, mutasiBankController.getCekPenerimaanWarkatDialog);
router.post('/update_warkat_mutasi_bank', authMiddleware, mutasiBankController.postUpdateWarkatMutasiBank);
router.get('/daftar_penerimaan_warkat', authMiddleware, mutasiBankController.getDaftarPenerimaanWarkat);
router.post('/update_api_bank', authMiddleware, mutasiBankController.postUpdateApiBank);
router.post('/pencairan_warkat_ppi', authMiddleware, mutasiBankController.postPencairanWarkatPPI);
router.post('/simpan_bm_mutasi_bank', authMiddleware, mutasiBankController.postSimpanBMMutasiBank);
router.post('/simpan_phu_mutasi_bank', authMiddleware, mutasiBankController.postSimpanPHUMutasiBank);
router.post('/status_warkat_phu_mutasi', mutasiBankController.postStatusWarkatPHUMutasi);
router.post('/update_catatan_mutasi_bank', mutasiBankController.postUpdateCatatanMutasiBank);

// Komparisasi Saldo Akhir API dan Buku Besar
router.get('/list_komparasi_saldo_akhir', authMiddleware, komparasiSaldoAkhirController.getListKomparasiSaldoAkhir);
// Rekap dan Detail Mutasi Subledger
router.get('/list_rekapitulasi_saldo', authMiddleware, rdmsController.getListRekapitulasiSaldo);
router.get('/list_detail_mutasi', authMiddleware, rdmsController.getListDetailMutasi);
// Analisa
// Analisa Piutang
router.get('/analisa_piutang_ar', authMiddleware, analisaPiutangARController.getAnalisaPiutangAR);
// Analisa Hutang AP
router.get('/analisa_hutang_ap', authMiddleware, analisaHutangAPController.getAnalisaHutangAP);
// Analisa Beban
router.get('/analisa_beban_perusahaan', authMiddleware, analisaBebanPerusahaanController.getAnalisaBebanPerusahaan);
// Analisa Hasil Penagihan
router.get('/analisa_hasil_penagihan', authMiddleware, analisaHasilPenagihanController.getAnalisaHasilPenagihan);
// Analias
router.get('/analisa_piutang_overdue', authMiddleware, analisaController.getAnalisaPiutangOverDue);
router.get('/analisa_pembayaran_hutang', authMiddleware, analisaController.getAnalisaPembayaranHutang);
// Lain-Lain
// List History Jurnal Transaksi
router.get('/list_history_jurnal_transaksi', authMiddleware, financeLainLainController.getListHistoryJurnalTransaksi);

// FPP
router.get('/list_fpp', authMiddleware, fppController.getListFPP);
router.post('/simpan_fpp', authMiddleware, fppController.postSimpanFPP);
router.get('/list_supplier_fpp', authMiddleware, fppController.getListSupplierFPP);
router.get('/detail_dok_fpp', authMiddleware, fppController.getDetailDokFPP);
router.get('/master_detail_fpp', authMiddleware, fppController.getMasterDetailFPP);
router.get('/list_item_fpp', authMiddleware, fppController.getListItemFPP);
router.patch('/update_fpp', authMiddleware, fppController.patchUpdateFPP);
// PHE
router.get('/list_phe', authMiddleware, pheController.getListPHE);
router.get('/list_alokasi_pembyaran_phe', authMiddleware, pheController.getListAlokasiPembyaranPHE);
router.get('/list_ekspedisi_phe', authMiddleware, pheController.getListEkspedisiPHE);
router.post('/simpan_phe', authMiddleware, pheController.postSimpanPHE);
router.get('/detail_phe', authMiddleware, pheController.getDetailPHE);
router.patch('/update_phe', authMiddleware, pheController.patchUpdatePHE);
router.patch('/pembayaran_phe', authMiddleware, pheController.patchPembayaranPHE);
router.post('/release_phe', authMiddleware, pheController.postReleasePHE);
// KONSOLIDASI PHE
router.get('/list_phe_konsolidasi', authMiddleware, pheKonsolidasiController.getListPHEKonsolidasi);
router.get('/cek_no_inv_phe_konsolidasi', authMiddleware, pheKonsolidasiController.getCekNoInvPHEKonsolidasi);
// KAS OPNAME
router.get('/list_kas_opname', authMiddleware, kasOpnameController.getListKasOpname);
router.post('/simpan_kas_opname', authMiddleware, kasOpnameController.postSimpanKasOpname);
router.get('/detail_kas_opname', authMiddleware, kasOpnameController.getDetailKasOpname);
router.patch('/update_kas_opname', authMiddleware, kasOpnameController.patchUpdateKasOpname);

// Pembebenan Selisi Barang
router.get(
  '/list_pembebenan_selisih_barang',
  authMiddleware,
  pembebenanSelisiBarangController.getListPembebenanSelisihBarang,
);
router.post(
  '/simpan_proses_pembenahan_selisih_barang',
  authMiddleware,
  pembebenanSelisiBarangController.postSimpanProsesPembebenanSelisihBarang,
);
router.patch(
  '/update_pembebenan_selisih_barang',
  authMiddleware,
  pembebenanSelisiBarangController.patchUpdatePembebenanSelisihBarang,
);
router.get('/master_detail_rps', authMiddleware, pembebenanSelisiBarangController.getMasterDetailRPS);
router.post('/pembatalan_ps_rps', authMiddleware, pembebenanSelisiBarangController.postPembatalanPSRPS);
// Pembayaran Uang Muka
router.get('/list_pembayaran_uang_muka', authMiddleware, pembayaranUangMukaController.getListPembayaranUangMuka);
router.post('/simpan_pembayaran_uang_muka', authMiddleware, pembayaranUangMukaController.postSimpanPembayaranUangMuka);
router.get(
  '/master_detail_pembayaran_uang_muka',
  authMiddleware,
  pembayaranUangMukaController.getMasterDetailPembayaranUangMuka,
);
router.patch(
  '/update_pembayaran_uang_muka',
  authMiddleware,
  pembayaranUangMukaController.patchUpdatePembayaranUangMuka,
);
router.post(
  '/approval_pembayaran_uang_muka',
  authMiddleware,
  pembayaranUangMukaController.postApprovalPembayaranUangMuka,
);
router.get('/preparing_jurnal_uang_muka', authMiddleware, pembayaranUangMukaController.getPreparingJurnalUangMuka);

// Transaksi Bank
router.get('/list_transaksi_bank', authMiddleware, transaksiBankController.getListTransaksiBank);
router.get('/detail_transaksi_bank', authMiddleware, transaksiBankController.getDetailTransaksiBank);
router.get('/entitas_transaksi_bank', authMiddleware, transaksiBankController.getEntitasTransaksiBank);
router.get('/daftar_bank_supplier', authMiddleware, transaksiBankController.getDaftarBankSupplier);
router.get('/transaksi_bank_fpp', authMiddleware, transaksiBankController.getTransaksiBankFPP);
router.get('/transaksi_bank_phe', authMiddleware, transaksiBankController.getTransaksiBankPHE);
router.get('/transaksi_bank_vch', authMiddleware, transaksiBankController.getTransaksiBankVCH);
router.get('/transaksi_bank_um', authMiddleware, transaksiBankController.getTransaksiBankUM);
router.get('/check_exist_transaksi_bank', authMiddleware, transaksiBankController.getCheckExistTransaksiBank);
router.get('/list_rekening_trx_bank', authMiddleware, transaksiBankController.getListRekeningTransaksiBank);
router.get('/check_bayar_trx_bank', authMiddleware, transaksiBankController.getCheckBayarTrxBank);
router.post('/simpan_transaksi_bank', authMiddleware, transaksiBankController.postSimpanTrxBank);
router.get('/master_detail_jurnal_trx_bank', authMiddleware, transaksiBankController.getMasterDetailJurnalTrxBank);
router.post('/simpan_transaksi_bank_jurnal', authMiddleware, transaksiBankController.postSimpanTransaksiBankJurnal);
router.patch('/update_transaksi_bank', authMiddleware, transaksiBankController.patchUpdateTrxBank);
router.patch('/update_transaksi_bank_jurnal', authMiddleware, transaksiBankController.patchUpdateTransaksiBankJurnal);
// Dashboard
// KPI Salesman (REALISASI KUNJUNGAN)
router.get('/tabel_kunjung', authMiddleware, kpiSalesmanController.getListNilaiKPI);
router.post('/tabel_kunjung_simpan', authMiddleware, kpiSalesmanController.postSimpanNilaiKPI);
router.get('/tabel_call', authMiddleware, kpiSalesmanController.getTabelCall);
router.post('/tabel_call_simpan', authMiddleware, kpiSalesmanController.postSimpanTabelCall);
router.get('/kpi_realisasi_kunjungan', authMiddleware, kpiSalesmanController.getKPIRealisasiKunjungan);
router.get('/detail_kpi_realisasi_kunjungan', authMiddleware, kpiSalesmanController.getDetailKPIRealisasiKunjungan);
router.get('/summary_realisasi_kunjungan', authMiddleware, kpiSalesmanController.getSummaryRealisasiKunjungan);
router.get('/hitung_realisasi_kunjungan', authMiddleware, kpiSalesmanController.hitungRealisasiKunjungan);
router.get('/hitung_efektif_call', authMiddleware, kpiSalesmanController.hitungEfektifCall);
// Biaya Operasional Kendaraan
router.get('/list_bok_dashboard', authMiddleware, BOKController.getListBOKDashboard);
router.post('/simpan_bok_dashboard', authMiddleware, BOKController.postSimpanBOKDashboard);
router.patch('/update_bok_dashboard', authMiddleware, BOKController.patchUpdateBOKDashboard);
router.get('/list_jenis_servis_bok', authMiddleware, BOKController.getListJenisServisBOK);
router.post('/simpan_jenis_servis_bok', authMiddleware, BOKController.postSimpanJenisServisBOK);
router.get('/dialog_kendaraan_bok', authMiddleware, BOKController.getDialogKendaraanBOK);
router.get('/analisa_bok', authMiddleware, BOKController.getAnalisaBOK);

// Monitoring PB dan Dokumen Asli
router.get('/list_monitoring_pb_dokumen_asli', authMiddleware, monitoringPBAndDOKAsli.getListMonitoringPBDokumenAsli);
router.get('/detail_pb_dokumen_asli', authMiddleware, monitoringPBAndDOKAsli.getDetailPBDokumenAsli);
router.post(
  '/update_field_monitoring_pb_dokumen_asli',
  authMiddleware,
  monitoringPBAndDOKAsli.postUpdateFieldMonitoringPBDokumenAsli,
);

// Piutang AR
router.get('/list_piutangar_dashboard', authMiddleware, piutangDagangARDashboard.getListPiutangARDashboard);
router.get('/selisih_ar_ap_dashboard', authMiddleware, piutangDagangARDashboard.getSelisihARAPDashboard);
router.patch('/update_warkat_dashboard_ar', authMiddleware, piutangDagangARDashboard.patchUpdateWarkatDashboardAR);
// Hutang Datang AP
router.get('/hutang_dagang_ap', authMiddleware, hutangDagangAPDashboard.getHutangDagangAP);
router.get('/master_detail_voucher', authMiddleware, hutangDagangAPDashboard.getMasterDetailVoucher);
router.post('/simpan_voucher', authMiddleware, hutangDagangAPDashboard.postSimpanVoucher);
router.patch('/update_voucher', authMiddleware, hutangDagangAPDashboard.patchUpdateVoucher);
router.get('/cetak_voucher', authMiddleware, hutangDagangAPDashboard.getCetakVoucher);
// Pengadaan
router.get('/list_pengadaan_dashboard', authMiddleware, pengadaanDashboard.getListPengadaanDashboard);
router.get('/analisa_stok_pengadaan_dashboard', authMiddleware, pengadaanDashboard.getAnalisaStokPengadaanDashboard);
router.get(
  '/info_gudang_transit_pengadaan_dashboard',
  authMiddleware,
  pengadaanDashboard.getInfoGudangTransitPengadaanDashboard,
);
router.get('/detail_item_od_pengadaan_dashboard', authMiddleware, pengadaanDashboard.getDetailItemODPengadaanDashboard);
router.get(
  '/info_gudang_customer_pengadaan_dashboard',
  authMiddleware,
  pengadaanDashboard.getInfoGudangCustomerPengadaanDashboard,
);
router.get(
  '/info_gudang_ttb_pengadaan_dashboard',
  authMiddleware,
  pengadaanDashboard.getInfoGudangTTBPengadaanDashboard,
);
router.get(
  '/list_stok_overdue_pengadaan_dashboard',
  authMiddleware,
  pengadaanDashboard.getListStokOverduePengadaanDashboard,
);
router.post('/partial_update_outstanding_task', authMiddleware, pengadaanDashboard.postPartialUpdateOutstandingTask);
router.get('/detail_stok_analisa', authMiddleware, pengadaanDashboard.getDetailStokAnalisa);
router.post(
  '/partial_update_pengaadan_dashboard',
  authMiddleware,
  pengadaanDashboard.postPartialUpdatePengadaanDashboard,
);
router.get(
  '/history_followup_dashboard_pengadaan',
  authMiddleware,
  pengadaanDashboard.getHistoryFollowupDashboardPengadaan,
);
router.get('/pesan_transit', authMiddleware, pengadaanDashboard.getPesanTransit);
// Standar Harga Jual
//
// Simulator Harga Minimal Standar
router.post(
  '/struktur_margin_harga_standar',
  authMiddleware,
  simulatorHargaMinimalStandarController.postStrukturMarginHargaStandar,
);
// Perhitungan Dasar Harga Jual Minimal
router.get(
  '/list_perhitungan_harga_dasar_minimal',
  authMiddleware,
  perhitunganDasarHargaJualMinimal.getListPerhitunganHargaDasarMinimal,
);
router.post(
  '/struktur_harga_dasar_minimal',
  authMiddleware,
  perhitunganDasarHargaJualMinimal.postStrukturHargaHargaDasarMinimal,
);
router.post(
  '/membership_harga_dasar_minimal',
  authMiddleware,
  perhitunganDasarHargaJualMinimal.postMembershipHargaDasarMinimal,
);
router.post(
  '/kategori_harga_dasar_minimal',
  authMiddleware,
  perhitunganDasarHargaJualMinimal.postKategoriHargaDasarMinimal,
);
router.get(
  '/list_history_hkp_harga_dasar_minimal',
  authMiddleware,
  perhitunganDasarHargaJualMinimal.getListHistoryHKPHargaDasarMinimal,
);
router.post(
  '/simpan_perubahan_harga_dasar_minimal',
  authMiddleware,
  perhitunganDasarHargaJualMinimal.postSimpanPerubahanHargaDasarMinimal,
);

// Logistik Dashboard
router.get('/list_logistik_dashboard', authMiddleware, logistikDashboardController.getListLogistikDashboard);
router.post(
  '/update_proses_dashboard_logistik',
  authMiddleware,
  logistikDashboardController.postUpdateProsesDashboardLogistik,
);
// Konsolidasi
// PO Outstanding
router.get('/list_po_outstanding_konsol', authMiddleware, konsolPoOutStanding.getListKonsolPoOutstanding);
router.post('/update_po_outstanding_konsol', authMiddleware, konsolPoOutStanding.postUpdatePoOutstandingKonsol);
router.get('/list_po_breakdown', authMiddleware, konsolPoBreakdown.getListPoBreakOut);

// Logistik
router.get('/info_gudang_konsolidasi', authMiddleware, konsolidasiLogistik.getInfoGudangKonsolidasi);
router.get(
  '/list_pengiriman_barang_pabrik_dan_tonase',
  authMiddleware,
  konsolidasiLogistik.getListPengirimanBarangPabrikDanTonase,
);
router.get('/list_konsolidasi_hitung_rencek', authMiddleware, konsolidasiLogistik.getListKonsolidasiHitungRencek);
// new Konsolidasi Routes
router.use('/konsolidasi', konsolidasiRoutes);
// Info Cust
router.get('/list_info_cust', authMiddleware, infoListCustController.getListInfoCust);
// RBA
router.get('/list_rba_konsolidasi', authMiddleware, realisasiBeritaAcaraController.getListRBAKonsolidasi);
router.post('/update_rba_konsolidasi', authMiddleware, realisasiBeritaAcaraController.patchUpdateRBAKonsolidasi);
router.get('/detail_rba_konsolidasi', authMiddleware, realisasiBeritaAcaraController.getDetailRBAKonsolidasi);
router.post('/approval_rba_konsolidasi', authMiddleware, realisasiBeritaAcaraController.postApprovalRBAKonsolidasi);
router.get('/dialog_fbm_rba_konsolidasi', authMiddleware, realisasiBeritaAcaraController.getDialogFBMRBAKonsolidasi);
// KBK
router.post(
  '/update_klaim_barang_kurang_konsolidasi',
  authMiddleware,
  konsolidasiKlaimBarangKurangController.postUpdateKlaimBarangKurangKonsolidasi,
);
router.get(
  '/history_bayar_konsolidasi_kbk',
  authMiddleware,
  konsolidasiKlaimBarangKurangController.getHistoryBayarKonsolidasiKBK,
);
router.get(
  '/detail_klaim_barang_kurang_konsolidasi',
  authMiddleware,
  konsolidasiKlaimBarangKurangController.getDetailKlaimBarangKurangKonsolidasi,
);

// Laporan Keuangan Konsolidasi
router.get('/list_data_auto_generate', authMiddleware, laporanKeuanganKonsolidasiController.getListDataAutoGenerate);
// Master
router.get('/master_gudang', MasterController.getMasterGudang);
router.get('/id_master_gudang', MasterController.getIdMasterGudang);
router.post('/simpan_master_gudang', MasterController.postSimpanMasterGudang);
router.patch('/update_master_gudang', MasterController.patchUpdateMasterGudang);
router.delete('/delete_master_gudang', MasterController.deleteMasterGudang);
router.get('/user_menu', MasterController.getUserMenu);
router.get('/user_menu_header', MasterController.getUserMenuHeader);
router.post('/master_user', MasterController.getMasterUser);
router.post('/simpan_user', MasterController.postSimpanUser);
router.get('/daftar_jabatan', MasterController.getDaftarJabatan);
router.get('/list_employee_dlg', MasterController.getListEmployeeDlg);
router.get('/master_user_by_id', MasterController.getMasterUserById);
router.patch('/update_master_user', MasterController.patchUpdateMasterUser);
router.get('/list_user_kms', MasterController.getListUserKms);
router.post('/simpan_text_wa_sql', MasterController.postSendTextInsertMysql);
router.post('/simpan_file_wa_sql', MasterController.postSendFileInsertMysql);
router.post('/send_image_wa', MasterController.postSendImageWa);
router.post('/send_doc_wa', MasterController.postSendDocWa);

// Master Daftar Relasi
router.get('/master_daftar_relasi', authMiddleware, MasterController.getListMasterDaftarRelasi);
router.get('/detail_daftar_relasi', MasterController.getListDetailDaftarRelasi);
router.get('/list_wilayah_daftar_relasi', MasterController.getListWilayahDaftarRelasi);
router.post('/simpan_relasi', MasterController.postSimpanRelasi);
router.patch('/update_relasi', MasterController.patchEditRelasi);
// Master Daftar Customer
router.get('/list_daftar_customer', authMiddleware, MasterController.getListMasterCustomer);
router.get('/list_klasifikasi_customer', authMiddleware, MasterController.getListKlasifikasiCustomer);
router.get('/info_detail_customer', authMiddleware, MasterController.getInfoDetailCustomer);
router.get('/detail_customer', authMiddleware, MasterController.getDetailCustomer);
router.get('/person_detail_customer', authMiddleware, MasterController.getPersonDetailCustomer);
router.get('/jam_ops_customer', authMiddleware, MasterController.getJamOpsCustomer);
router.get('/history_plafond_customer', authMiddleware, MasterController.getHistoryPlafondCustomer);
router.get('/list_customer_dlg', authMiddleware, MasterController.getListCustomerDlg);
router.get('/list_person_customer', authMiddleware, MasterController.getListPersonCustomer);
router.get(
  '/list_detail_outstanding_pesanan_customer',
  authMiddleware,
  MasterController.getListDetailOutstandingPesananCustomer,
);
router.get('/potensial_produk_customer', authMiddleware, MasterController.getPotensialProdukCustomer);
router.get('/fasmap_customer', authMiddleware, MasterController.getFasmapCustomer);
router.get('/list_info_kirim_customer', authMiddleware, MasterController.getListInfoKirimCustomer);
router.get('/list_history_plafond', authMiddleware, MasterController.getListHistoryPlafond);
router.get('/vtFile', authMiddleware, MasterController.getVtFile);
router.get('/list_file_pendukung_customer', authMiddleware, MasterController.getListFilePendukungCustomer);
router.get('/rekening_customer', authMiddleware, MasterController.getRekeningCustomer);
router.get('/list_history_followup_ar', authMiddleware, MasterController.getListHistoryFollowupAR);
router.get('/list_history_kunjungan_sales', authMiddleware, MasterController.getListHistoryKunjunganSales);
router.get('/list_detail_transaksi_customer', authMiddleware, MasterController.getListDetailTransaksiCustomer);
router.get('/list_salesman', authMiddleware, MasterController.getListSalesman);
router.get('/list_relasi_dlg', authMiddleware, MasterController.getListRelasiDlg);
router.get('/generate_no_customer', authMiddleware, MasterController.generateNoCustomer);
router.post('/simpan_customer', authMiddleware, MasterController.postSimpanCustomer);
router.patch('/update_customer', authMiddleware, MasterController.patchUpdateCustomer);
router.get('/list_akun_piutang', authMiddleware, MasterController.getListAkunPiutang);
router.get('/master_customer', authMiddleware, MasterController.getMasterCustomer);
router.get('/generate_plafond_customer', authMiddleware, MasterController.getPlafondCustomer);
router.get('/list_produk_potensial', authMiddleware, MasterController.getListProdukPotensial);
router.get('/cek_target_jual_app', authMiddleware, MasterController.cekTargetJualApp);
router.get('/list_faktur_limpahan', authMiddleware, MasterController.getListFakturLimpahan);
router.patch('/update_data_salesman', authMiddleware, MasterController.updateDataSalesman);
router.patch('/update_salesman_customer', authMiddleware, MasterController.patchUpdateSalesmanCustomer);
router.patch('/update_target_penjualan_baru', authMiddleware, MasterController.patchUpdateTargetPenjualanBaru);
router.post('/history_peralihan', authMiddleware, MasterController.postHistoryPeralihan);
router.post('/generate_global_detail', authMiddleware, MasterController.generateGlobalDetail);
router.get('/list_customer_salesman', authMiddleware, MasterController.getListCustomerSalesman);
router.get('/cek_blacklist_app', authMiddleware, MasterController.getCekBlacklistApp);
router.post('/update_klasifikasi', authMiddleware, MasterController.postUpdateKlasifikasi);
router.get('/monitor_file_pendukung', authMiddleware, MasterController.getMonitorFilePendukung);
router.get('/preparing_data_blacklist', authMiddleware, MasterController.getPreparingDataBlacklist);
router.get('/list_gudang_utama', authMiddleware, MasterController.getListGudangUtama);
router.post('/testing_timeout', MasterController.testingQuery);
router.get('/exec_command', MasterController.execCommand);
router.get('/data_kirim_wa_customer', MasterController.getDataKirimWaCustomer);

// Master Supplier
router.get('/list_supplier', authMiddleware, MasterSupplierController.getListSupplier);
router.post('/simpan_supplier', authMiddleware, MasterSupplierController.postSimpanSupplier);
router.get('/list_jenis_vendor', authMiddleware, MasterSupplierController.getListJenisVendor);
router.get('/akun_hutang_supplier', authMiddleware, MasterSupplierController.getAkuHutangSupplier);
router.get('/generate_no_supplier', authMiddleware, MasterSupplierController.generateNoSupplier);
router.get('/detail_supplier', authMiddleware, MasterSupplierController.getDetailSupplier);
router.patch('/update_supplier', authMiddleware, MasterSupplierController.patchUpdateSupplier);

// Master Daftar Persedian
router.get('/list_persediaan', authMiddleware, MasterPersediaanController.getListPersediaan);
router.get('/master_detail_persediaan', authMiddleware, MasterPersediaanController.getMasterDetailPersediaan);
router.post('/simpan_persediaan', authMiddleware, MasterPersediaanController.postSimpanPersediaan);
router.patch('/update_persediaan', authMiddleware, MasterPersediaanController.patchUpdatePersediaan);
router.get('/report_kartu_stok', authMiddleware, MasterPersediaanController.getReportKartuStok);
router.get('/generate_no_barang', authMiddleware, MasterPersediaanController.generateNoBarang);
router.get('/history_persediaan', authMiddleware, MasterPersediaanController.getHistoryPersediaan);

// Master Kendaraan
router.get('/list_kendaraan', authMiddleware, MasterKendaraanController.getListKendaraan);
router.post('/simpan_kendaraan', authMiddleware, MasterKendaraanController.postSimpanKendaraan);
router.patch('/update_kendaraan', authMiddleware, MasterKendaraanController.patchUpdateKendaraan);

// Master (Daftar Lainnya > Rayon)
router.post('/simpan_rayon', authMiddleware, MasterRayonController.postSimpanRayon);
router.get('/detail_rayon', authMiddleware, MasterRayonController.getDetailRayon);
router.patch('/update_rayon', authMiddleware, MasterRayonController.patchUpdateRayon);
// Router Terpisah Master
router.use('/master', masterRoutes);
//Telegram
router.get('/send_text', MasterController.gesStatusAndSendText);
router.get('/send_text_otp', MasterController.gesStatusAndSendTextOtp);
router.post('/send_image', MasterController.gesStatusAndSendImage);
router.post('/send_text_wa', MasterController.postStatusAndSendTextWa);

//User Mobile
router.get('/list_user', userMobileController.getListUser);
router.get('/entitas', userMobileController.getListEntitas);
router.get('/role', userMobileController.getListRole);
router.get('/sales', userMobileController.getListSales);
router.get('/sales_spv', userMobileController.getListSalesSpv);
router.get('/nip_hris', userMobileController.getListNipHris);
router.post('/simpan_register', userMobileController.postSimpanRegister);
router.get('/role_om', userMobileController.getListRoleOm);
router.get('/userid', userMobileController.getUserId);
router.patch('/hapus_user', userMobileController.patchHapusUser);
router.get('/list_user_byid', userMobileController.getListUserById);
router.patch('/edit_user', userMobileController.patchEditUser);

//Global
router.get('/get_nu', globalController.getNU_sp_generatedokumen);
router.get('/get_ucode', globalController.getSp_GenerateUcode);
router.get('/get_info', globalController.getInfo);
router.get('/get_dept', globalController.getDept);
router.get('/list_gudang_forfilter', globalController.getListGudangForFilter);
router.get('/list_ekspedisi', globalController.getListEkspedisi);
router.get('/list_barang', globalController.get_ListBarang);
router.get('/list_barang_filter', globalController.get_ListBarangFilter);
router.get('/list_via_pengiriman', globalController.get_ListViaPengiriman);
router.get('/preferensi', globalController.getPreferensi);
router.get('/kategori', globalController.getKategori);
router.get('/kelompok', globalController.getKelompok);
router.get('/merk', globalController.getMerk);
router.get('/nilai_pajak', globalController.getNilaiPajak);
router.get('/load_images', globalController.getLoadImages);
router.get('/akun_jurnal', globalController.getAkunJurnal);
router.get('/akun_jurnal_by_id', globalController.getAkunJurnalbyID);
router.post('/simpan_audit', globalController.postSimpanAudit);
router.post('/simpan_tbimages', globalController.postSimpanTBImages);
router.get('/ip_address', globalController.getIPAddress);
router.get('/kode_jual', globalController.getKodeJual);
router.get('/list_cust_so', globalController.getListCustSO);
router.get('/qty_2Qty_Std', globalController.getQty2QtyStd);
router.get('/salesman', globalController.getSalesman);
router.get('/supervisor', globalController.getSupervisor);
router.get('/cek_subledger', globalController.getCekSubledger);
router.get('/list_subledger', globalController.getListSubledger);
router.get('/load_fileGambar', globalController.getLoadFileGambar);
router.get('/wilayah', globalController.getWilayah);
router.get('/wilayah_by_kode', globalController.getWilayahByKode);
router.get('/load_fileGambar_byId', globalController.getLoadFileGambarById);
router.get('/area_kirim', globalController.getAreaKirim);
router.get('/terbilang', globalController.getTerbilang);
router.delete('/hapus_file_pendukung', globalController.delHapusFilePendukung);
router.delete('/hapus_file_pendukung_ftp', globalController.deleteFileFromFTP);
router.get('/preview_pdf', globalController.getPreviewPdf);
router.get('/cek_plafond_debet', globalController.getCekPlafondDebet);
router.get('/cek_batas_pembelian', globalController.getCekBatasPembelian);
router.get('/qty_stock_all', globalController.getQTYSTOCKALL);
router.get('/entitas_pajak', globalController.getEntitasPajak);
router.get('/users_app', globalController.getUsersApp);
router.get('/users_menu', globalController.getUsersMenu);
router.get('/non_aktif_cust', globalController.getNonAktifCust);
router.get('/termin_by_nama', globalController.getTerminByNama);
router.get('/termin_by_tempo', globalController.getTerminByTempo);
router.get('/saldo_uang_muka_jual', globalController.getSaldoUangMukaJual);
router.get('/default_wilayah', globalController.getDefaultWilayah);
router.get('/cust_tunai', globalController.getCustTunai);
router.get('/jurnal_by_kodedokumen', globalController.getJurnalByKodeDokumen);
router.get('/termin_by_where', globalController.getTerminByWhere);
router.get('/alamat_pengiriman', globalController.getAlamatPengiriman);
router.get('/master_alasan', globalController.getMasterAlasan);
router.get('/cek_harga_minimal', globalController.getCekHargaMinimal);
router.get('/backtime', globalController.backTime);
router.patch('/update_hpp_standar', globalController.updateHPPStandar);
router.get('/get_gudang_surat_jalan', globalController.getGudangSuratJalan);
router.get('/get_pajak', globalController.getPajak);
router.get('/get_kendaraan_kirim', globalController.getKendaraanKirim);
router.get('/get_pengemudi', globalController.getPengemudi);
router.get('/harga_minimal_standar', globalController.getHargaMinimalStandar);
router.get('/users_akses', globalController.getUsersAkses);
router.get('/cek_faktur_warkat_od', globalController.getCekFakturWarkatOD);
router.get('/is_cetak_dokumen', globalController.getIsCetak);
router.get('/default_wilayah_bpb', globalController.getDefaultWilayahBpb);
router.get('/download_zip', globalController.getDownloadZip);
router.patch('/update_cetak_printer', globalController.patchUpdateCetakPrinter);
router.get('/master_wilayah', globalController.getMasterWilayah);
router.get('/extrak_zip', globalController.getExtrakZip);
router.get('/cek_plafond_customer', globalController.getCekPlafondCustomer);
router.get('/list_subledger_by_kodeakun', globalController.getListSubledgerByKodeAkun);
router.get('/list_gudang_pabrik', globalController.getListGudangPabrik);
router.get('/get_kode_kerja', globalController.getKodeKerja);
router.get('/get_rumus_berat', globalController.getRumusBerat);
router.get('/scraping_hari_libur', globalController.getScrappingHariLibur);
router.get('/harga_ekspedisi', globalController.getHargaEkspedisi);
router.get('/apptime', globalController.getAppTime);
router.get('/verify-token', globalController.verifyToken);
router.get('/get_tb_images', globalController.getTbImages);
router.get('/list_karyawan', authMiddleware, globalController.getKaryawan);
router.get('/cek_subledger_by_akunid', authMiddleware, globalController.getCekSubledgerByAkunID);
router.get('/master_divisi', authMiddleware, globalController.getMasterDivisi);
router.get('/get_subledger_by_kode_akun', authMiddleware, globalController.getSubledgerByKodeAkun);
router.get('/list_akun_global', authMiddleware, globalController.getListAkunGlobal);
router.get('/get_mu', authMiddleware, globalController.getMU);
router.get('/cek_saldo_buku_besar', authMiddleware, globalController.cekSaldoBukuBesar);
router.get('/cek_kode_akun', authMiddleware, globalController.getCekKodeAkun);
router.get('/list_pph', authMiddleware, globalController.getListPPH);
router.get('/setting', authMiddleware, globalController.getSetting);
router.get('/get_supp_mapping', authMiddleware, globalController.getSuppMapping);
router.get('/get_entitas_user', authMiddleware, globalController.getEntitasUser);
router.get('/get_entitas_pusat', authMiddleware, globalController.getEntitasPusat);
router.get('/get_satuan', authMiddleware, globalController.getSatuan);
router.get('/get_all_entitas', authMiddleware, globalController.getAllEntitas);
router.get('/customer_mapping', authMiddleware, globalController.getCustomerMapping);
router.get('/load_gambar_byName', globalController.getLoadGambarByName);
router.get('/all_satuan', globalController.getAllSatuan);
router.get('/list_daftar_bank', authMiddleware, globalController.getListDaftarBank);
router.get('/list_rekening_bank', authMiddleware, globalController.getListRekeningBank);
router.get('/setting_ac', authMiddleware, globalController.getSettingAC);
router.get('/get_harga_kontrak', authMiddleware, globalController.getHargaKontrak);
router.get('/master_grup_barang', authMiddleware, globalController.getMasterGrupBarang);
router.get('/get_wa-akunting', authMiddleware, globalController.getWA_Akunting);
router.get('/get_wagw-server', authMiddleware, globalController.getWA_GW_Server);
router.get('/get_hp2_cust', authMiddleware, globalController.getHP2Cust);
router.get('/check_gv_customer', authMiddleware, globalController.getCheckGVCustomer);
router.get('/get_setting_tele', authMiddleware, globalController.getSettingTele);
router.get('/validasi_jurnal', authMiddleware, globalController.validasiJurnal);
router.get('/get_nama_rek', authMiddleware, globalController.getNamaRek);
router.post('/pembatalan_bk_bm', authMiddleware, globalController.postPembatalanBKBM);
router.get('/cek_no_dokumen', authMiddleware, globalController.getCekNoDokumen);
router.get('/udf_saldobalanceglmu', authMiddleware, globalController.getUDFSaldoBalanceGLMU);
router.get('/udf_saldobalanceglmu2', authMiddleware, globalController.getUDFSaldoBalanceGLMU2);
router.get('/cek_last_num', authMiddleware, globalController.getCekLastNum);
router.get('/getbankeks', authMiddleware, globalController.getBankeks);
router.get('/check_tgl_transaksi', authMiddleware, globalController.getCekTglTransaksi);
router.get('/list_norek_cabang', authMiddleware, globalController.getListNoRekCabang);
router.get('/item_kustom', authMiddleware, globalController.getItemKustom);
router.get('/get_setting_printer', authMiddleware, globalController.getSettingPrinter);
router.get('/get_member_hms', authMiddleware, globalController.getMemberHMS);
router.get('/get_peminta', authMiddleware, globalController.getPeminta);
router.get('/filter_laporan', authMiddleware, globalController.getFilterLaporan);
router.get('/check_opname', authMiddleware, globalController.getCheckOpname);
router.get('/pemilik_barang', authMiddleware, globalController.getPemilikBarang);
router.get('/akun', authMiddleware, globalController.getAkun);
router.get('/list_supplier-pabrik', authMiddleware, globalController.getListSupplierPabrik);
router.get('/token_uuid', globalController.getTokenUuid);
router.get('/list_area_membership_customer', authMiddleware, globalController.getListAreaMembershipCustomer);
router.get('/sub_area', authMiddleware, globalController.getSubArea);
router.get('/setting_model8', authMiddleware, globalController.getSettingModel8);
router.get('/variable_lbperidode', authMiddleware, getVariableLbPeriode);
router.get('/snap_to_route', globalController.getNearestDestination);
router.get('/user_jabatan', globalController.getUserJabatan);
router.post('/snap_to_route', globalController.getNearestDestination);
router.post('/snap_to_route/valhalla', globalController.getSnapToRoadValhalla);
// router.get('/snap_to_route/nearest', globalController.getNearestDestination);
router.post('/calculate_distance', globalController.getCalculateDistance);
router.post('/snap_to_route/no-token', globalController.getSnapToRoute);
// router.get('/snap_to_route_google', authMiddleware, globalController.getSnapToRouteGoogle);
// router.post(
//   '/upload',
//   authMiddleware,
//   upload.fields([
//     { name: 'myimage', maxCount: 10 },
//     { name: 'myzip', maxCount: 1 },
//   ]),
//   globalController.postUploadImages,
// );
//PENGADAAN`

//PP
router.get('/list_pp', ppController.getListPP);
router.get('/list_pp_filter', ppController.getListPPFilter);
router.get('/list_pp_header', ppController.getListPPHeader);
router.get('/list_pp_detail', ppController.getListPPDetail);
router.get('/list_pp_header_detail', ppController.getListPPHeaderDetail);
router.post('/simpan_pp', ppController.postSimpanPP);
router.patch('/update_pp', ppController.patchEditSimpanPP);
router.patch('/update_detail_pp', ppController.patchSimpanDetailPP);
router.get('/detail_pp_print', ppController.get_DetailPP_Print);
router.get('/daftar_pp_print', ppController.get_DaftarPP_Print);

//PO
router.get('/list_po', poController.getListPO);
router.get('/list_po_filter', poController.getListPOFilter);
router.get('/list_po_header', poController.getListPOHeader);
router.get('/m_termin', poController.getListMTermin);
router.get('/m_areabeli', poController.getListMAreaBeli);
router.get('/m_supplier', poController.getListMSupplier);
router.get('/m_supplier_filter', poController.getListMSupplierFilter);
router.get('/dlg_detail_po', poController.get_DlgDetailPO);
router.get('/m_group', poController.getMGrup);
router.get('/m_ppn_atas_nama', poController.getMPpnAtasNama);
router.get('/list_daftar_pp', poController.getListDaftarPp);
router.get('/list_daftar_pp_filter', poController.getListDaftarPpFilter);
router.get('/dlg_detail_pp', poController.getDlgDetailPp);
router.get('/dlg_detail_pp_item', poController.getDlgDetailPpItem);
router.get('/dlg_detail_pp_item_filter', poController.getDlgDetailPpItemFilter);
router.post('/simpan_po', poController.postSimpanPo);
router.get('/list_edit_po', poController.getListEditPo);
router.get('/list_data_edit_po', poController.getDataListEditPO); //versi master terpisah
router.patch('/update_po', poController.patchEditSimpanPo);
router.patch('/update_po_pembatalan', poController.patchEditSimpanPoPembatalan);
router.get('/list_cetakttd', poController.getListCetakTtd);
router.post('/simpan_cetakttd', poController.postSimpanCetakTtd);
router.patch('/update_cetakttd', poController.patchUpdateCetakTtd);
router.get('/list_detail_dok', poController.getListDetailDok);
router.get('/detail_po_print', poController.getDetailPoPrint);
router.get('/daftar_po_print', poController.getDaftarPoPrint);

router.get('/harga_item_terakhir', poController.getHargaPembelianItemTerakhir); // Dialog Harga Pembelian Item Terakhir
router.get('/harga_per_supp', poController.getHargaPembelianPerSupp); // Harga pembelian per supplier
router.get('/harga_po_supp', poController.getHargaPembelianPoSupp); // Harga pembelian terakhir sesuai PO supplier
router.get('/harga_per_item', poController.getHargaPembelianPerItem); // Harga pembelian per item
router.post('/pembatalan_po', poController.postPembatalanPO);

//PB
router.get('/list_pra_pb', pbController.getListPraPB);
router.get('/list_pra_pbFilter', pbController.getListPraPBFilter);
router.get('/list_pb', pbController.getListPB);
router.get('/list_pb_filter', pbController.getListPBFilter);
router.get('/dlg_header_pb', pbController.get_DlgHeaderPB);
router.get('/dlg_detail_pb', pbController.get_DlgDetailPB);
router.get('/supplier_pb', pbController.get_SupplierPB);
router.get('/supplier_pb_filter', pbController.get_SupplierPBFilter);
router.get('/app_header_prapb', pbController.get_AppHeaderPraPB);
router.get('/app_detail_prapb', pbController.get_AppDetailPraPB);
router.get('/header_approved_pb', pbController.get_AppHeaderPBApproved);
router.get('/detail_approved_pb', pbController.get_AppDetailPBApproved);
router.post('/simpan_pb', pbController.postSimpanPB);
router.patch('/update_approval_pb', pbController.patchUpdateSimpanPBApproval);
router.patch('/update_pb', pbController.patchEditSimpanPB);
router.post('/batal_approval', pbController.postBatalApprovalPB);
router.post('/batal_approvalpbflag', pbController.postBatalApprovalPBFLag);
router.get('/cekstok_item_pb', pbController.getCekStok);
router.get('/get_status_noreff_pb', pbController.getStatusNoReffPb);
router.get('/get_po_bykode_fpb', pbController.getPoByKodeFpb);
router.get('/get_detail_so_cabang', authMiddleware, pbController.getDetailSoCabang);
router.get('/get_detail_fpb_pusat', authMiddleware, pbController.getDetailFpbPusat);
router.get('/get_sp_pusat', authMiddleware, pbController.getSpPusat);
router.get('/get_detail_so_pusat', authMiddleware, pbController.getDetailSoPusat);
router.get('/kode_piutang_by_cust', authMiddleware, pbController.getKodePiutangByCust);
router.get('/get_join_so_pusat', authMiddleware, pbController.getJoinSoPusat);
router.post('/exportnonkontrak', authMiddleware, pbController.exportNonKontrak);
router.post('/exportkontrak', authMiddleware, pbController.exportKontrak);
router.post('/rollbackPBtoPraPB', authMiddleware, pbController.rollbackPBtoPraPB);

//FB
router.get('/list_fb', fbController.getListFB);
router.get('/supplier_fb', fbController.get_SupplierFB);
router.post('/simpan_fb', fbController.postSimpanFB);
router.patch('/update_fb', fbController.patchEditSimpanFB);
router.get('/header_fb', fbController.get_HeaderFB);
router.get('/detail_fb', fbController.get_DetailFB);
router.get('/detail_fb_print', fbController.get_DetailFB_Print);
router.get('/preview_images', fbController.getPreviewImages);
router.get('/history_bayar_fb', authMiddleware, fbController.getHistoryBayarFB);

// RPE
router.get('/list_rpe', authMiddleware, rpeController.getListRPE);
router.get('/list_detail_rpe', authMiddleware, rpeController.getListDetailRPE);
router.get('/harga_ekspedisi', authMiddleware, rpeController.getHargaEkspedisi);
router.get('/master_detail_rpe', authMiddleware, rpeController.getMasterDetailRpe);
router.post('/simpan_rpe', authMiddleware, rpeController.postSimpanRPE);
router.patch('/update_rpe', authMiddleware, rpeController.patchEditSimpanRPE);

// FBM
router.get('/list_fbm', authMiddleware, fbmController.getListFBM);
router.get('/list_fbmb', authMiddleware, fbmController.getListFBMB);
router.get('/list_customer_fbm', authMiddleware, fbmController.getListCustFBM);
router.get('/list_timbang_fbm', authMiddleware, fbmController.getListTimbangFBM);
router.get('/master_detail_fbm', authMiddleware, fbmController.getMasterDetailFBM);
router.post('/simpan_fbm', authMiddleware, fbmController.postSimpanFBM);
router.patch('/update_fbm', authMiddleware, fbmController.patchEditSimpanFBM);
router.get('/rencek_fbm', authMiddleware, fbmController.getRencekFBM);
router.get('/cetak_ba_fbm', authMiddleware, fbmController.getCetakBaNonPKPFBM);
router.get('/get_kode_akun_piutang_fbm', authMiddleware, fbmController.getKodeAkunPiutangFBM);
router.get('/get_kode_akun_pajak_jual_fbm', authMiddleware, fbmController.getKodeAkunPajakJualFBM);
router.get('/get_pajak_fbm', authMiddleware, fbmController.getKodePajakFBM);
router.get('/cek_ps_fbm', authMiddleware, fbmController.getCekPSFBM);
router.get('/get_ttb_item', authMiddleware, fbmController.getTtbItem);
router.get('/get_ttb_fbm', authMiddleware, fbmController.getTTBFBMPusat);
router.get('/get_ttb_fbm_detail', authMiddleware, fbmController.getTTBFBMDetailPusat);
router.post('/approval_fbm', authMiddleware, fbmController.postApprovalFBM);
router.post('/batal_approval_fmb', authMiddleware, fbmController.postBatalApprovalFBM);
router.get('/get_mk_fbm', authMiddleware, fbmController.getMKFBM);
router.get('/get_mkd_fbm', authMiddleware, fbmController.getMKDFBM);

// FPB
router.get('/list_fpb', authMiddleware, fpbController.GetFPBList);
router.get('/detail_dok_fpb', authMiddleware, fpbController.getDetailDokFPB);
router.get('/master_detail_fpb', authMiddleware, fpbController.getMasterDetailFPB);
router.get('/list_barang_fpb', authMiddleware, fpbController.getListBarangFPB);
router.get('/daftar_so_fpb', authMiddleware, fpbController.getDaftarSO);
router.get('/cek_reff_so', authMiddleware, fpbController.getReffSO);
router.get('/detail_so_cabang', authMiddleware, fpbController.getDetailSoCabang);
router.get('/get_item_pusat', authMiddleware, fpbController.getItemPusat);
router.get('/get_po_group', authMiddleware, fpbController.getPoGroup);
router.get('/get_ppn_atas_nama', authMiddleware, fpbController.getPpnAtasNama);
router.get('/get_po_supplier', authMiddleware, fpbController.getPoSupplier);
router.post('/simpan_fpb', authMiddleware, fpbController.postSimpanFPB);
router.get('/cek_quantity_maksimum', authMiddleware, fpbController.getCekQuantityMaksimum);
router.patch('/update_fpb', authMiddleware, fpbController.patchUpdateFPB);
router.get('/get_po_outstanding', authMiddleware, fpbController.getPoOutstanding);
router.get('/list_stok_gudang', authMiddleware, fpbController.getListStokGudang);
router.post('/approval_pusat_fpb', authMiddleware, fpbController.getApprovalPusatFPB);
router.get('/get_supp_by_kode', authMiddleware, fpbController.getSuppByKode);
router.post('/flagging_approval_fpb', authMiddleware, fpbController.postFlaggingApprovalFPB);

// FPAC
router.get('/list_fpac', authMiddleware, fpacController.getListFPAC);
router.get('/list_noreff_kontrak', authMiddleware, fpacController.getNoReffKontrak);
router.get('/master_detail_FPAC', authMiddleware, fpacController.getMasterDetailFPAC);
router.get('/detail_dok_fpac', authMiddleware, fpacController.getDetailDokFPAC);
router.post('/simpan_fpac', authMiddleware, fpacController.postSimpanFPACKontrak);
router.patch('/update_fpac', authMiddleware, fpacController.patchUpdateFPACKontrak);
router.post('/approval_cabang_fpac', authMiddleware, fpacController.postApprovalCabangFPAC);
router.post('/approval_pusat_fpac', authMiddleware, fpacController.postApprovalPusatFPAC);
router.get('/detail_customer_fpac', authMiddleware, fpacController.getDetailCustomerFPAC);
router.post('/pembatalan_fpac', authMiddleware, fpacController.postPembatalanFPAC);

// FPAC Non Kontrak
router.get('/list_fpac_non_kontrak', authMiddleware, fpacNonKontrakController.getListFPACNonKontrak);
router.get('/list_fj_fpac', authMiddleware, fpacNonKontrakController.getListFJFPAC);
router.get('/list_detail_fj_fpac', authMiddleware, fpacNonKontrakController.getListDetailFJFPAC);
router.get('/mapping_pembeli_nonkontrak_fpac', authMiddleware, fpacNonKontrakController.getDataEntitasPembeli);
router.post('/approval_fpac_non_kontrak', authMiddleware, fpacNonKontrakController.postApprovalFPACNonKontrak);

// PRA PP
router.get('/item_dlg_pre_order_cabang', authMiddleware, praPPControler.getDlgItemPreOrderCabang);
router.get('/pre_order_cabang', authMiddleware, praPPControler.getListPreOrder);
router.get('/list_prapp_app', authMiddleware, praPPControler.getListPraPPApp);
router.get('/list_prapp', authMiddleware, praPPControler.getListPraPP);
router.get('/list_preorder_prapp', authMiddleware, praPPControler.getListPreOrderPraPP);
router.post('/generate_tolak_prapp', authMiddleware, praPPControler.postGenerateTolakPraPP);
router.post('/export_to_prapp_pusat', authMiddleware, praPPControler.postGeneratePraPP);
router.post('/export_to_cabang_prapp', authMiddleware, praPPControler.postExportToCabangPraPP);
router.post('/grouping_prapplist', authMiddleware, praPPControler.postGroupingPraPP);
router.post('/approval_prapp', authMiddleware, praPPControler.postApprovalPraPP);
router.get('/detail_dok_prapp', authMiddleware, praPPControler.getDetailDokPraPP);
router.post('/batal_otd_fdo', authMiddleware, praPPControler.postBatalOTDFDO);
router.get('/detail_prapp_app', authMiddleware, praPPControler.getDetailPraPPApp);
router.post('/split_detail_prapp_app', authMiddleware, praPPControler.postSplitDetailPraPPApp);

// FPMB
router.get('/list_fpmb', authMiddleware, FPMBController.getListFpmb);
router.get('/dialog_daftar_rencek_fpmb', authMiddleware, FPMBController.getDlgDaftarRencenkFpmb);
router.get('/detail_fpmb', authMiddleware, FPMBController.getDetailFpmb);
router.get('/detail_dialog_fpmb', authMiddleware, FPMBController.getDetailDialogFpmb);
router.get('/rencek_patah_fpmb', authMiddleware, FPMBController.getRencekPatahFpmb);
router.get('/rencek_fpmb', authMiddleware, FPMBController.getRencekFpmb);
router.post('/simpan_fpmb', authMiddleware, FPMBController.postSimpanFpmb);
router.patch('/update_fpmb', authMiddleware, FPMBController.patchUpdateFpmb);
router.post('/approval_fpmb', authMiddleware, FPMBController.postApprovalFpmb);

// RBA
router.get('/list_realisasi_berita_acara', authMiddleware, RBAController.getListRealisasiBeritaAcara);
router.get('/detail_realisasi_berita_acara', authMiddleware, RBAController.getDetailRealisasiBeritaAcara);
router.post('/simpan_realisasi_berita_acara', authMiddleware, RBAController.postSimpanRealisasiBeritaAcara);
router.patch('/update_realisasi_berita_acara', authMiddleware, RBAController.patchUpdateRealisasiBeritaAcara);

// FDO
router.get('/list_fdo', authMiddleware, FDOController.getListFDO);
router.get('/cust_supp_fdo', authMiddleware, FDOController.getCustomerSuppFDO);
router.get('/master_detail_fdo', authMiddleware, FDOController.getMasterDetailFDO);
router.get('/list_salesman_fdo', authMiddleware, FDOController.getListSalesmanFDO);
router.get('/list_gudang_fdo', authMiddleware, FDOController.getListGudangFDO);
router.get('/list_entitas_fdo', authMiddleware, FDOController.getListEntitasFDO);
router.get('/list_supplier_fdo', authMiddleware, FDOController.getListSupplierFDO);
router.get('/list_gudang_template_fdo', authMiddleware, FDOController.getListGudangTemplateFDO);
router.get('/setting_ac_so_fdo', authMiddleware, FDOController.getSettingAcSoFDO);
router.get('/setting_ac_po_fdo', authMiddleware, FDOController.getSettingAcPoFDO);
router.get('/daftar_barang_fdo', authMiddleware, FDOController.getDaftarBarangFDO);
router.get('/list_daftar_harga_pembelian', authMiddleware, FDOController.getListDaftarHargaPembelian);
router.get('/dialog_data_fdo', authMiddleware, FDOController.getDialogDataFDO);
router.get('/check_dialog_fdo_auto', FDOController.getCheckDialogFDOAuto);
router.get('/get_gudang_fdo', FDOController.getGudangFdo);
router.get('/get_supp_fdo', FDOController.getSuppFdo);
router.get('/get_item_fdo', FDOController.getItemFdo);
router.post('/generate_data_fdo', FDOController.postGenerateDataFDO);
router.post('/simpan_fdo_auto', FDOController.postSimpanFDOAuto);
router.get('/stok-kontrak-fdo', authMiddleware, FDOController.getStokKontrakFDO);
router.get('/cek_kategori_dan_kelompok_produk', authMiddleware, FDOController.getCekKategoriDanKelompokProduk);
router.get('/cek_alokasi_fdo', authMiddleware, FDOController.getCekAlokasiFDO);
router.post('/update_customer_over75', authMiddleware, FDOController.postUpdateCustomerOver75);
router.get('/master_fdo', authMiddleware, FDOController.getMasterFdo);
//PERSEDIAAN
// BESI Kompetitor
router.get('/list_besi_kompetitor', besiKompetitorController.getListBesiKompetitor);
router.get('/list_sales_kantor_bskmpt', besiKompetitorController.getListSalesKantorBSKMpt);
router.post('/simpan_besi_kompetitor', besiKompetitorController.postSimpanBesiKompetitor);
router.patch('/update_besi_kompetitor', besiKompetitorController.patchUpdateBesiKompetitor);

// MPB
router.get('/list_mpb', mpbController.getListMPB);
router.get('/list_barang_mpb', mpbController.get_ListBarangMPB);
router.get('/master_mpb', mpbController.getMasterMpb);
router.get('/detail_mpb', mpbController.getDetailMpb);
router.get('/list_supplierMpb', mpbController.getListSuppMpb);
router.post('/simpan_mpb', mpbController.postSimpanMPB);
router.patch('/update_mpb', mpbController.patchEditSimpanMPB);
router.get('/list_item_mpb_dlg', mpbController.getListMPBDLG);

// TTB
router.get('/get_ttb', ttbController.getListTTb);
router.get('/dlg_detail_sj_item', ttbController.getDlgDetailSJItem);
router.get('/dlg_detail_sj', ttbController.getDlgDetailSJ);
router.post('/simpan_ttb', ttbController.postSimpanTtb);
router.post('/simpan_ttb_temp', ttbController.postSimpanTtbTemp);
router.get('/list_detail_dok_ttb', ttbController.getListDetailDokTTB);
router.get('/list_edit_ttb', ttbController.getListEditTTB);
router.patch('/update_ttb', ttbController.patchEditSimpanTtb);
router.get('/detail_ttb_print', ttbController.getDetailTTBPrint);
router.get('/gudang_ttb', ttbController.getGudangTTB);
router.get('/entitas_pajak_ttb', ttbController.getEntitasTTB);
router.patch('/pembatalan_ttb', ttbController.getPembatalanTTB);
router.post('/simpan_ket_sc', ttbController.getSimpanKetSc);
router.patch('/update_ket_sc', ttbController.getUpdateKetSc);
router.get('/ttb_gagal', ttbController.getTtbGagal);

// SJ
router.get('/list_sj', sjController.getListSJ);
router.get('/detail_sj', sjController.getListDetailSJ);
router.get('/customer_dlg_sj', sjController.getCustomerDialogSJ);
router.get('/alamat_kirim_sj', sjController.getAlamatKirimSJ);
router.get('/master_sj', sjController.getMasterSJ);
router.get('/get_daftar_spm_dlg', sjController.getDaftarSPMDlg);
router.get('/master_daftar_spm_dlg', sjController.getMasterDaftarSPMDlg);
router.get('/detail_daftar_spm_dlg', sjController.getDetailDaftarSPMDlg);
router.get('/detail_spm_dlg', sjController.getDetailSPMDlg);
router.post('/simpan_sj', sjController.postSimpanSJ);
router.patch('/update_sj', sjController.patchEditSimpanSJ);
router.get('/status_is_pakai', sjController.statusIsPakai);
router.get('/detail_jurnal', sjController.getDetailJurnalSJ);
router.get('/hpp_sj', sjController.getHppSJ);
router.get('/list_timbang_sj', sjController.getTimbangSJ);
router.get('/list_rpdsj', sjController.getRPDSJ);
router.get('/jam_operasional', sjController.getJamOperasionalSJ);
router.get('/is_cetak_spm', sjController.getIsCetakSPM);
router.get('/list_detail_dok_sj', sjController.getListDetailDokSJ);
router.get('/list_penerimaan_barang_kontrak', sjController.getListPenerimaanBarangKontrak);
router.get('/list_penerimaan_barang_mb_in', sjController.getListPenerimaanBarangMBIn);

// Mutasi Barang
router.get('/list_mb', mbController.getListMB);
router.get('/list_kendaraan-mb', mbController.getListKendaraanMB);
router.post('/simpan_mb', mbController.postSimpanMb);
router.get('/master_detail_mb', mbController.getMasterDetailMB);
router.patch('/update_mb', mbController.patchUpdateMB);
router.get('/list_detail_item_kontrak_dlg_mblkg', mbController.getListDetailItemKontrakDlgMBLKG);
router.get('/list_barang_mb', mbController.getListBarangMB);
router.get('/get_fbm_kode_group_mb', mbController.getFBMKodeGroupMB);
router.get('/list_so_kirim_langsung_mb', mbController.getListSOKirimLangsungMB);
router.get('/list_barang_kontrak', mbController.getListBarangKontrak);
router.get('/list_barang_non_kontrak', mbController.getListBarangNonKontrak);
router.get('/list_ref_mb_in', mbController.getListRefMBIn);
router.get('/detail_so_mb_kirim_langsung', mbController.getDetailSOKirimLangsungMB);
router.get('/detail_batal_mbkl', mbController.getDetailBatalMBKL);
router.get('/detail_ttb_utuh_langsung', mbController.getTtbUtuhLangsung);
router.post('/batal_mbkl', mbController.postBatalMBKL);

// Persedian Stock
router.get('/list_ps', psController.getListPenyesuaianStock);
router.get('/list_ps_filter', psController.getListPenyesuaianStockFilter);
router.get('/list_mb_ps', psController.getListMBPS);
router.post('/simpan_ps', psController.postSimpanPS);
router.get('/hpp_ps', psController.getHPPPS);
router.get('/detail_dok_ps', psController.getDetailDokPS);
router.patch('/update_ps', psController.patchUpdatePS);
router.get('/master_detail_jurnal_ps', psController.getMasterDetailJurnalPS);
//Informasi Actual Stock
router.get('/list_actual_stock', authMiddleware, infStockActualController.getListActualStock);
router.get('/kartu_stock', authMiddleware, infStockActualController.getKartuStock);
router.get(
  '/daftar_paket_dan_alternatif_actual_stock',
  authMiddleware,
  infStockActualController.getDaftarPaketDanAlternatifActualStock,
);
router.get('/detail_actual_stock', authMiddleware, infStockActualController.getDetailActualStock);
router.get('/detail_stok_per_gudang', authMiddleware, infStockActualController.getDetailStokPerGudang);

//Analisa Mutasi Persediaan
router.get('/analisa_mutasi_persediaan', authMiddleware, AnalisaMutasiPersediaanController.getListAnalisaMutasiPersediaan);

//Analisa Aktivitas Pengiriman
router.get('/analisa_aktivitas_pengiriman', authMiddleware, AnalisaAktivitasPengirimanController.getListAnalisaAktivitasPengiriman);

// Stock Opname
// Jadwal dan Hasil Stok Opname
router.get('/list_jadwal_dan_hasil_stok_opname', JHSOController.getListJadwalDanHasilStokOpname);
router.get('/generate_jadwal_stok_opname', JHSOController.getGenerateJadwalStokOpname);
router.get('/cek_gen_besi', JHSOController.getCekGenBesi);
router.delete('/delete_jadwal_stok_opname', JHSOController.deleteJadwalStokOpname);
router.post('/simpan_hasil_jadwal_stok_opname', JHSOController.postSimpanHasilJadwalStokOpname);
router.post('/simpan_generate_hasil_jadwal_stok_opname', JHSOController.postSimpanGenerateHasilJadwalStokOpname);
router.get('/list_timbang_stok_opname', JHSOController.getListTimbangStokOpname);
router.get('/master_detail_hasil_stok_opname', JHSOController.getMasterDetailHasilStokOpname);
router.post('/hitung_stok_opname', JHSOController.postHitungStokOpname);
router.post('/approval_hasil_jadwal_stok_opname', JHSOController.postApprovalHasilJadwalStokOpname);
//PENJUALAN
//SO
router.get('/list_so', soController.getListSO);
router.patch('/update_cust_bl', soController.patchUpdateCustBl);
router.patch('/update_cust_bl60', soController.patchUpdateCustBl60);
router.get('/view_ttd_so', soController.getViewTtdSo);
router.get('/list_barang_so', soController.getListBarangSo);
router.get('/list_barang_so_bpb', soController.getListBarangSoBpb);
router.get('/hpp_berat_kontrak', soController.getHppBeratKontrak);
router.get('/harga_jual_cust', soController.getHargaJualCust);
router.get('/harga_simulasi', soController.getHargaSimulasiSO);
router.get('/daftar_bpb_dlg', soController.getDaftarBPBDlg);
router.get('/bpb_mobile_detail', soController.getBpbMobileDetail);
router.get('/kalkulator_hms', soController.getKalkulatorHMS);
router.get('/simulator_hms', soController.getSimulatorHMS);
router.get('/harga_penjualan', soController.getHargaPenjualan);
router.get('/load_gambar_bpb', soController.getLoadGambarBPB);
router.get('/all_bpb_image', soController.getAllBpbImage);
router.get('/list_so_bpb', soController.getListSOBPB);
router.get('/header_so', soController.getHeaderSO);
router.get('/deatil_so', soController.getDetailSO);
router.post('/simpan_so', soController.postSimpanSO);
router.get('/over_qty_so', soController.getOverQTYSO);
router.get('/solist_detail_bpb', soController.getSOListDetailBPB);
router.get('/cek_batas_bayar', soController.getCekBatasBayar);
router.get('/cek_batas_bayar_kategori', soController.getCekBatasBayarKatagori);
router.get('/cek_cust_over75', soController.getCekCustOver75);
router.patch('/update_cust_nonaktif', soController.patchUpdateCustNonAktif);
router.patch('/update_batal_bpb', soController.patchUpdateBatalBPB);
router.get('/preview_bpb_image', soController.getPreviewBPBImgae);
router.get('/cek_uang_muka', soController.getCekUangMuka);
router.get('/detail_dok_so', soController.getDetailDokSO);
router.get('/list_master_so', soController.getListMasterSO);
router.get('/list_detail_so', soController.getListDetailSO);
router.post('/batal_od_so', soController.postBatalODSO);
router.post('/update_app_batal_od_so', soController.postUpdateAppBatalODSO);
router.post('/update_alasan_batal_od_so', soController.postUpdateAlasanBatalODSO);
router.post('/update_kembalikan_batal_od_so', soController.postUpdateKembalikanBatalODSO);
router.get('/print_daftar_so', soController.getPrintDaftarSO);
router.patch('/update_so', soController.patchUpdateSO);
router.get('/modal_so', soController.getModalSO);
router.get('/dept_so', soController.getDeptSO);

//FAKTUR JUAL
router.get('/list_fj', fjController.get_ListFJ);
router.get('/list_fj2', fjController.get_ListFJ2);
router.get('/header_fj', fjController.get_HeaderFJ);
router.get('/detail_fj', fjController.get_DetailFJ);
router.get('/list_sj2fj', fjController.get_SJ2FJ);
router.get('/list_sj2fjheader', fjController.get_SJ2FJHeader);
router.get('/list_sj2fjdetail', fjController.get_SJ2FJDetail);
router.post('/post_simpan_fj', fjController.postSimpanFJ);
router.get('/get_history_bayar_fj', fjController.getHistoryBayarFJ);
router.get('/detail_jurnal', fjController.getDetailJurnal);
router.patch('/update_fj', fjController.patchUpdateFJ);
router.patch('/update_bd_fj', fjController.patchUpdateBDFJ);
router.patch('/ganti_salesman_fj1', fjController.patchGantiSalesmanFJ1);
router.patch('/ganti_salesman_fj2', fjController.patchGantiSalesmanFJ2);
router.get('/list_salesman_fj', fjController.getListGantiSalesman);
router.get('/list_salesman_transaksi_dan_aktual_fj', fjController.getListSalesmanTransaksidanAktualFJ);
router.patch('/update_termin_cetak', fjController.patchUpdateTerminCetakFJ);

// SPM-DO
router.get('/list_spm', spmController.getListSPM);
router.get('/list_faktur_tunai', spmController.getFakturTunai); // spm
router.get('/detail_tunai_pos', spmController.getDetailTunaiPOS);
router.get('/list_kredit_so', spmController.getKreditSO); // spm
router.get('/detail_kredit_so', spmController.getKreditSO_Detail);
router.get('/list_cust_spm', spmController.getCustSPM);
router.get('/data_customer_spm', spmController.getDataCustomerSPM);
router.post('/simpan_spm', spmController.postSimpanSPM);
router.patch('/update_spm', spmController.patchEditSimpanSPM);
router.get('/get_header_do', spmController.getListHeaderDO);
router.get('/get_detail_do', spmController.getDetailDO);
router.get('/list_faktur_tunai_spm_do', spmController.getListFakturTunaiSPMDO);
router.get('/nomor_do_tunai', spmController.getNomorDOTunai);
router.get('/detail_list_spm', spmController.getDetailListSPM);
router.post('/ubah_outstanding', spmController.patchOutStandingSPM); // Batalkan dan Mengembalikan
router.get('/detail_no_so_fj', spmController.getDetailNoSJFJ);

// Memo Kredit
router.get('/list_mk', mkController.getListMK);
router.get('/list_detail_doc_mk', mkController.getListDetailDocMK);
router.get('/list_customer_mk_dlg', mkController.getListCustomerMKDlg);
router.get('/master_mk', mkController.getMasterMK);
router.get('/detail_mk', mkController.getDetailMK);
router.get('/jurnal_mk', mkController.getJurnalMK);
router.get('/list_fj_dialog', mkController.getListFJDialog);
router.get('/list_ttb_dialog', mkController.getListTTBDialog);
router.get('/list_dlg_ttb_mk', mkController.getListDialogTTBMK);
router.get('/list_detail_jurnal_mk', mkController.getListDetailJurnalMK);
router.get('/cek_is_tunai', mkController.getCekIsTunai);
router.get('/get_nama_ledger', mkController.getNamaLedger);
router.get('/cek_akun_pajak', mkController.getCekAkunPajak);
router.get('/akun_antar_cabang', mkController.getAkunAntarCabang);
router.post('/simpan_mk', mkController.postSimpanMK);
router.patch('/update_mk', mkController.patchUpdateMK);
// Router Terpisah Penjualan
router.use('/penjualan', penjualanRoutes);
// Target Penjualana
// Target Data View
router.get('/list_target_data_view_penjualan', TargetPenjualanDataViewController.getListTargetDataViewPenjualan);
// REPORT
router.get('/report_form_pp', reportFormController.get_ReportFormPP);
router.get('/report_form_fb', reportFormController.get_ReportFormFB);
router.get('/report_form_pb', reportFormController.get_ReportFormPB);
router.get('/report_form_prapb', reportFormController.get_ReportFormPraPB);
router.get('/report_form_mpb', reportFormController.get_ReportFormMPB);
router.get('/report_daftar_spm_do', reportFormController.getListReportSPMDO);
router.get('/report_form_spmdo', reportFormController.get_ReportFormSPMDO);
router.get('/report_detail_fj', reportFormController.getReportDetailFJ);
router.get('/report_grouping_nama_cetak_fj', reportFormController.getReportGroupingFJ);
router.get('/report_daftar_sj', reportFormController.getReportDaftarSJ);
router.get('/report_jawdal_kirim', reportFormController.getReportJadwalKirim);
router.get('/report_uang_muka_customer', reportFormController.getReportUangMukaCustomer);
router.get('/report_detail_so', reportFormController.getReportDetailSO);
router.get('/report_form_so', reportFormController.getReportFormSO);
router.get('/report_form_outstanding', reportFormController.getReportFormOutstanding);
router.get('/report_form_penyesuain_stok', reportFormController.getReportFormPenyesuaianStok);
router.get('/report_form_mk', reportFormController.getReportFormMK);
router.get('/report_form_mb_antar_gudang', reportFormController.getReportFormMBAntarGudang);
router.get('/report_form_mb_pengambilan_non_pkp', reportFormController.getReportFormMBPengambilanNonPKP);
router.get('/report_form_mb_pengambilan_non_pkp_fix', reportFormController.getReportFormMBPengambilanNonPKPFix);
router.get('/report_form_mb_pengambilan_pkp', reportFormController.getReportFormMBPengambilanPKP);
router.get('/report_form_mb_pengambilan_pkp_fix', reportFormController.getReportFormMBPengambilanPKPFix);
router.get('/report_form_mb_antar_ekspedisi', reportFormController.getReportFormMBAntarEkspedisi);
router.get('/report_form_mb_antar_ekspedisi_fix', reportFormController.getReportFormMBAntarEkspedisiFix);
router.get('/report_form_pemasukan_lain_bm', reportFormController.getReportFormPemasukanLainBM);
router.get('/report_form_phu', reportFormController.getReportFormPHU);
router.get('/report_form_ju', authMiddleware, reportFormController.getReportFormJU);
router.get('/report_form_pengeluaran_lain_bkk', authMiddleware, reportFormController.getReportFormPengeluaranLainBKK);
router.get('/report_form_fpb', authMiddleware, reportFormController.getReportFormFPB);
router.get('/report_form_fpac', authMiddleware, reportFormController.getReportFormFPAC);
router.get('/report_form_ppi', authMiddleware, reportFormController.getReportFormPPI);
router.get('/report_form_detail_hutang_supplier', authMiddleware, reportFormController.getDetailHutangSupplier);
router.get(
  '/report_form_detail_histroy_bayar_supplier',
  authMiddleware,
  reportFormController.getDetailHistoryBayarSupplier,
);
router.get('/report_form_fbm', authMiddleware, reportFormController.getReportFormFBM);
router.get('/report_form_proses_posting_ttp', authMiddleware, reportFormController.getReportFormProsesPostingTTP);
router.get('/report_form_bok_dashboard', authMiddleware, reportFormController.getReportFormBOKDashboard);
router.get('/report_form_kas_opname', authMiddleware, reportFormController.getReportFormKasOpname);
router.get('/report_form_rpe', authMiddleware, reportFormController.getReportFormRPE);
router.get('/report_rba', authMiddleware, reportFormController.getReportFormRBA);
router.get('/report_rba_fix', authMiddleware, reportFormController.getReportFormRBAFix);
router.get('/report_fdo_supplier', authMiddleware, reportFormController.getReportFormFDO);
// Report List
router.get('/list_report_mk', reportListController.getListReportMK);
router.get('/list_report_form_detail_piutang_customer', reportListController.getListReportFormDetailPiutangCustomer);
router.get('/list_report_history_bayar_customer', reportListController.getListReportHistoryBayarCustomer);
router.get('/list_report_pemasukan_lain_bm', reportListController.getListReportPemasukanLainBM);
router.get('/list_report_phu', reportListController.getListReportPHU);
router.get('/list_report_ju', authMiddleware, reportListController.getListReportJU);
router.get('/list_report_buku_besar_finance', authMiddleware, reportListController.getListReportBukuBesarFinance);
router.get(
  '/list_report_buku_subledger_finance',
  authMiddleware,
  reportListController.getListReportBukuSubledgerFinance,
);
router.get('/list_report_pengeluaran_lain_bkk', authMiddleware, reportListController.getListReportPengeluaranLainBKK);
router.get('/list_report_fpb', authMiddleware, reportListController.getListReportFPB);
router.get('/list_report_fpac', authMiddleware, reportListController.getListReportFPAC);
router.get('/list_report_ppi', authMiddleware, reportListController.getListReportPPI);
router.get('/list_report_history_jurnal', reportListController.getListReportHistoryJurnal);
router.get('/list_report_bok_dashboard', authMiddleware, reportListController.getListReportBOKDashboard);
router.get(
  '/list_report_fdo_daftar_penerimaan_barang_kontrak_outstanding',
  reportListController.getListReportFDOPenerimaraanBarangKontrakOutstanding,
);
// Laporan
// Keuangan
router.get('/laporan/keuangan/neraca_standar', authMiddleware, laporanganKeuangan.getLaporanKeuanganNeracaStandar);
router.get('/laporan/keuangan/laba_rugi_standar', authMiddleware, laporanganKeuangan.getLaporanKeuanganLabaRugiStandar);
router.get('/laporan/keuangan/neraca_skontro', authMiddleware, laporanganKeuangan.getLaporanKeuanganNeracaSkontro);
router.get('/laporan/keuangan/cash_flow', authMiddleware, laporanganKeuangan.getLaporanKeuanganCashFlow);
router.get('/laporan/keuangan/lrkomparasi', authMiddleware, laporanganKeuangan.getLaporanKeuanganLRKomparasi);
router.get('/laporan/keuangan/neraca_komparasi', authMiddleware, laporanganKeuangan.getLaporanKeuanganNeracaKomparasi);
router.get(
  '/laporan/keuangan/labarugi_divisi_penjualan',
  authMiddleware,
  laporanganKeuangan.getLaporanKeuanganLabaRugiDivisiPenjualan,
);

// Hutang Usaha dan Supplier
router.get('/laporan/huds/daftar_supplier', authMiddleware, laporanHutangUsahaSupplier.getLaporanDaftarSupplier);
router.get('/laporan/huds/daftar_hutang_dagang', authMiddleware, laporanHutangUsahaSupplier.getLaporanHutangUsaha);
router.get(
  '/laporan/huds/rekapitulasi_hutang_supplier_by_umur',
  authMiddleware,
  laporanHutangUsahaSupplier.getLaporanRekapitulasiByUmurSupplier,
);
router.get(
  '/laporan/huds/rekapitulasi_hutang_warkat_by_umur',
  authMiddleware,
  laporanHutangUsahaSupplier.getLaporanRekapitulasiByUmurWarkat,
);
router.get(
  '/laporan/huds/rekapitulasi_hutang_supplierwarkat_by_umur',
  authMiddleware,
  laporanHutangUsahaSupplier.getLaporanRekapitulasiByUmurSupplierWarkat,
);
router.get(
  '/laporan/huds/detail_hutang_supplier_by_umur',
  authMiddleware,
  laporanHutangUsahaSupplier.getDetailHutangSupplierByUmur,
);
router.get(
  '/laporan/huds/detail_hutang_warkat_by_umur',
  authMiddleware,
  laporanHutangUsahaSupplier.getDetailHutangWarkatByUmur,
);
router.get(
  '/laporan/huds/detail_hutang_supplierwarkat_by_umur',
  authMiddleware,
  laporanHutangUsahaSupplier.getDetailHutangSupplierWarkatByUmur,
);
router.get(
  '/laporan/huds/daftar_pengakuan_hutang_supplier',
  authMiddleware,
  laporanHutangUsahaSupplier.getLaporanDaftarPengakuanHutangSupplier,
);
// Laporan Pembelian
router.get('/laporan/pembelian/list_pp', authMiddleware, laporanPembelian.getLaporanListPembelian);
router.get('/laporan/pembelian/list_order_pembelian', authMiddleware, laporanPembelian.getLaporanListOrderPembelian);
router.get(
  '/laporan/pembelian/list_pp_outstanding',
  authMiddleware,
  laporanPembelian.getLaporanListPembelianOutstanding,
);
router.get('/laporan/pembelian/detail_list_pp', authMiddleware, laporanPembelian.getLaporanDetailListPembelian);
router.get('/laporan/pembelian/list_pp_perpeminta', authMiddleware, laporanPembelian.getLaporanListPembelianPerpeminta);
router.get(
  '/laporan/pembelian/list_order_pembelian_outstanding',
  authMiddleware,
  laporanPembelian.getLaporanListOrderPembelianOutstanding,
);
router.get(
  '/laporan/pembelian/detail_order_pembelian',
  authMiddleware,
  laporanPembelian.getLaporanDetailOrderPembelian,
);
router.get('/laporan/pembelian/list_order_persupp', authMiddleware, laporanPembelian.getLaporanListOrderPersupp);
router.get(
  '/laporan/pembelian/rekap_penerimaan_barang',
  authMiddleware,
  laporanPembelian.getLaporanRekapPenerimaanBarang,
);
router.get(
  '/laporan/pembelian/list_penerimaan_barang_outstanding',
  authMiddleware,
  laporanPembelian.getLaporanListPenerimaanBarangOutstanding,
);
router.get(
  '/laporan/pembelian/detail_penerimaan_barang',
  authMiddleware,
  laporanPembelian.getLaporanDetailPenerimaanBarang,
);
router.get(
  '/laporan/pembelian/list_penerimaan_barang_persupplier',
  authMiddleware,
  laporanPembelian.getLaporanListPenerimaanBarangPersupplier,
);
router.get(
  '/laporan/pembelian/list_memo_penerimaan_barang',
  authMiddleware,
  laporanPembelian.getLaporanListMemoPenerimaanBarang,
);
router.get(
  '/laporan/pembelian/list_memo_penerimaan_barang_outstanding',
  authMiddleware,
  laporanPembelian.getLaporanListMemoPenerimaanBarangOutstanding,
);
router.get(
  '/laporan/pembelian/detail_memo_penerimaan_barang',
  authMiddleware,
  laporanPembelian.getLaporanDetailMemoPenerimaanBarang,
);
router.get(
  '/laporan/pembelian/list_memo_penerimaan_barang_persupp',
  authMiddleware,
  laporanPembelian.getLaporanListMemoPenerimaanBarangPersupp,
);
router.get('/laporan/pembelian/list_faktur_pembelian', authMiddleware, laporanPembelian.getLaporanListFakturPembelian);
router.get(
  '/laporan/pembelian/list_faktur_pembelian_outstanding',
  authMiddleware,
  laporanPembelian.getLaporanListFakturPembelianOutstanding,
);
router.get(
  '/laporan/pembelian/detail_faktur_pembelian',
  authMiddleware,
  laporanPembelian.getLaporanDetailFakturPembelian,
);
router.get(
  '/laporan/pembelian/list_faktur_pembelian_persupp',
  authMiddleware,
  laporanPembelian.getLaporanListFakturPembelianPersupp,
);
router.get(
  '/laporan/pembelian/perkelompok_barang_tahun_berjalan',
  authMiddleware,
  laporanPembelian.getLaporanPerkelompokBarangTahunBerjalan,
);
router.get(
  '/laporan/pembelian/perkelompok_barang_periode_berjalan',
  authMiddleware,
  laporanPembelian.getLaporanPerkelompokBarangPeriodeBerjalan,
);
router.get(
  '/laporan/pembelian/rekap_pembelian_perkelompok_barang',
  authMiddleware,
  laporanPembelian.getLaporanRekapPembelianPerkelompokBarang,
);
router.get('/laporan/pembelian/pembelian_persupp', authMiddleware, laporanPembelian.getLaporanPembelianPersupp);
router.get('/laporan/pembelian/pembelian_percabang', authMiddleware, laporanPembelian.getLaporanPembelianPercabang);
router.get(
  '/laporan/pembelian/detail_pembelian_peritem',
  authMiddleware,
  laporanPembelian.getLaporanDetailPembelianPeritem,
);
router.get('/laporan/pembelian', authMiddleware, laporanPembelian.getLaporanPembelian);
router.get(
  '/laporan/pembelian/peritem_persupplier',
  authMiddleware,
  laporanPembelian.getLaporanPembelianPeritemPersupp,
);
// Persediaan
router.use('/laporan/persediaan', authMiddleware, laporanPersediaanRoutes);
// Laporan Lain-Lain
router.use('/laporan/lain-lain', authMiddleware, laporanLainLainRoutes);
// Hris
router.get('/hris/getAksesToken', hrisController.getAksesToken);
router.get('/hris_kcn', hrisController.getHris);
module.exports = router;
