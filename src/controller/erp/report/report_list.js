const reportListModels = require('../../../models/erp/report/report_list');
const globalModels = require('../../../models/erp/global/index');
const bmModels = require('../../../models/erp/finance/BM/index');
const bbModels = require('../../../models/erp/finance/BB/index');
const ppiModels = require('../../../models/erp/finance/PPI/index');
const bukuSubledgerModels = require('../../../models/erp/finance/BS/index');
const masterModels = require('../../../models/erp/master/index');
const moment = require('moment');
const { getListHistoryJurnalTransaksi } = require('../../../models/erp/finance/lain_lain');
const { ListBOK } = require('../../../models/erp/dashboard/BOK');
const { addLineNumbersByField } = require('../../../lib');
const getListReportMK = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await reportListModels.getListReportMK(ent, param1, param2);
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,

        tgl_mk: item.tgl_mk === null ? null : moment(item.tgl_mk).format('DD-MM-YYYY'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('DD-MM-YYYY'),
        line_num: index + 1,
      };
    });
    res.json({
      status: true,
      message: 'Get getListReportMK Succes',
      data_NamaPerusahaan: info[0].nama_divisi,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListReportFormDetailPiutangCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportListModels.getListReportFormDetailPiutangCustomer(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('DD-MM-YYYY'),
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        jatuh_tempo: item.jatuh_tempo === null ? null : moment(item.jatuh_tempo).format('DD-MM-YYYY'),
        jatuh_tempo_cetak: item.jatuh_tempo_cetak === null ? null : moment(item.jatuh_tempo_cetak).format('DD-MM-YYYY'),
        line_num: index + 1,
      };
    });
    res.json({
      status: true,
      message: 'Get getListReportFormDetailPiutangCustomer Succes',
      dataNamaPerusahaan: info[0].nama_divisi,
      dataSalesman: modifiedData[0].sales,
      dataSalesPenjual: modifiedData[0].nama_sales,
      dataOM: modifiedData[0].nama_om,
      dataSPV: modifiedData[0].nama_spv,
      dataCustomer: modifiedData[0].relasi,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListReportPemasukanLainBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;

  try {
    const [data] = await reportListModels.getListPemasukkanLainBM(ent, param1, param2, param3);
    const [info] = await globalModels.getInfo(ent);
    res.json({
      status: true,
      message: 'Get getListReportPemasukanLainBM Succes',
      data_NamaPerusahaan: info[0].nama_divisi,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListReportHistoryBayarCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportListModels.getListReportHistoryBayarCustomer(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const [customer] = await masterModels.getListCustomerDlg(ent, param1, 'all', 'all');
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_tempo: item.tgl_tempo === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_real: item.tgl_real === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        line_num: index + 1,
      };
    });
    res.json({
      status: true,
      message: 'Get getListReportHistoryBayarCustomer Succes',
      data_NamaPerusahaan: info[0].nama_divisi,
      dataCustomer: customer[0].nama_relasi,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListReportPHU = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await reportListModels.getListReportPHU(ent, param1, param2);
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('DD-MM-YYYY'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListReportPHU Succes',
      data_NamaPerusahaan: info[0].nama_divisi,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListReportJU = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;
  const param7 = req.query.param7;

  try {
    const [data] = await reportListModels.getListReportJU(ent, param1, param2, param3, param4, param5, param6, param7);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_approved: item.tgl_approved === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_pengakuan: item.tgl_pengakuan === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_TTP: item.tgl_TTP === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_setorgiro: item.tgl_setorgiro === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_trxdokumen: item.tgl_trxdokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        jumlah_rp:
          item.jumlah_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_rp),
        line_num: index + 1,
      };
    });
    const [info] = await globalModels.getInfo(ent);
    res.json({
      status: true,
      message: 'Get getListReportJU Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListReportBukuBesarFinance = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  try {
    const [data] = await reportListModels.getListReportBukuBesarFinance(ent, param1, param2, param3, param4);
    const [info] = await globalModels.getInfo(ent);
    const [getTotalBukuBesar] = await bbModels.getTotalBukuBesar(ent, param1, param3);
    const [getAkun] = await globalModels.getAkunJurnalbyID(ent, param1, 'all', 'all');
    const modifiedTotal = getTotalBukuBesar.map((item) => {
      return {
        ...item,
        saldoawal:
          item.saldoawal % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.saldoawal)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.saldoawal),
      };
    });
    const total = {
      kode_dokumen: '',
      dokumen: '',
      tgl_dokumen: '',
      no_dokumen: '',
      STATUS: '',
      catatan: `Saldo Sampai dengan ${moment(param3).subtract(1, 'days').format('DD MMMM YYYY')}`,
      debet: '',
      kredit: '',
      no_subledger: '',
      nama_subledger: '',
      subledger: '',
      no_dept: '',
      nama_dept: '',
      no_kerja: '',
      nama_kry: '',
      kode_jual: '',
      balance: modifiedTotal[0].saldoawal,
    };

    let kumulatif = parseFloat(getTotalBukuBesar[0].saldoawal);
    let totalDebit = 0;
    let totalKredit = 0;
    let perubahan = 0;
    const modifiedData = data.map((item, index) => {
      kumulatif = kumulatif + parseFloat(item.debet) - parseFloat(item.kredit);
      totalDebit += parseFloat(item.debet);
      totalKredit += parseFloat(item.kredit);
      perubahan = totalDebit - totalKredit;
      return {
        ...item,
        // tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format("DD-MM-YYYY"),
        debet:
          item.debet % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.debet)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.debet),
        kredit:
          item.kredit % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.kredit)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.kredit),
        balance:
          kumulatif % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(kumulatif)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(kumulatif),
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        line_num: index + 1,
      };
    });
    let saldoAkhir = parseFloat(getTotalBukuBesar[0].saldoawal) + perubahan;

    const mergeData = [total, ...modifiedData];
    res.json({
      status: true,
      message: 'Get getListBukuBesar Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_SaldoAwal: modifiedTotal[0].saldoawal,
      data_TotalDebit:
        totalDebit % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalDebit)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalDebit),
      data_TotalKredit:
        totalKredit % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalKredit)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalKredit),
      data_Perubahan:
        perubahan % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(perubahan)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(perubahan),
      data_SaldoAkhir:
        saldoAkhir % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(saldoAkhir)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(saldoAkhir),
      data_periode: `${moment(param3).format('DD MMMM YYYY')} s/d ${moment(param4).format('DD MMMM YYYY')}`,
      data_NamaAkun: `${getAkun[0].no_akun} - ${getAkun[0].nama_akun}`,
      data: mergeData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListReportBukuSubledgerFinance = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;

  try {
    const [BSList] = await bukuSubledgerModels.getListBukuSubledger(
      ent,
      param1,
      param2,
      param3,
      param4,
      param5,
      param6,
    );
    const [TotalBS] = await bukuSubledgerModels.getListTotalBukuSubledger(ent, param1, param2, param5);
    const [info] = await globalModels.getInfo(ent);
    const [getAkun] = await globalModels.getAkunJurnalbyID(ent, param1, 'all', 'all');
    const [getListSubledgerByKodeAkun] = await globalModels.getSubledgerByKodeAkun(ent, param1);
    const modifiedTotal = TotalBS.map((item) => {
      return {
        ...item,
        saldoawal:
          item.saldoawal % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.saldoawal)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.saldoawal),
      };
    });

    const total = {
      kode_dokumen: '',
      dokumen: '',
      tgl_dokumen: '',
      no_dokumen: '',
      STATUS: '',
      catatan: `Saldo Sampai dengan ${moment(param5).subtract(1, 'days').format('DD MMMM YYYY')}`,
      debet: '',
      kredit: '',
      no_subledger: '',
      nama_subledger: '',
      subledger: '',
      no_dept: '',
      nama_dept: '',
      no_kerja: '',
      nama_kry: '',
      kode_jual: '',
      balance: modifiedTotal[0].saldoawal,
      line_num: 0,
    };

    let kumulatif = parseFloat(TotalBS[0].saldoawal);
    let totalDebit = 0;
    let totalKredit = 0;
    let perubahan = 0;
    const modifiedData = BSList.map((item, index) => {
      kumulatif = kumulatif + parseFloat(item.debet) - parseFloat(item.kredit);
      totalDebit += parseFloat(item.debet);
      totalKredit += parseFloat(item.kredit);
      perubahan = totalDebit - totalKredit;
      return {
        ...item,
        // tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format("DD-MM-YYYY"),
        debet:
          item.debet % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.debet)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.debet),
        kredit:
          item.kredit % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.kredit)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.kredit),
        balance:
          kumulatif % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(kumulatif)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(kumulatif),
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        line_num: index + 1,
      };
    });
    let saldoAkhir = parseFloat(TotalBS[0].saldoawal) + perubahan;

    const mergeData = [total, ...modifiedData];
    res.json({
      status: true,
      message: 'Get getListBukuSubledger Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_SaldoAwal: modifiedTotal[0].saldoawal,
      data_TotalDebit:
        totalDebit % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalDebit)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalDebit),
      data_TotalKredit:
        totalKredit % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalKredit)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalKredit),
      data_Perubahan:
        perubahan % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(perubahan)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(perubahan),
      data_SaldoAkhir:
        saldoAkhir % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(saldoAkhir)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(saldoAkhir),
      data_periode: `${moment(param5).format('DD MMMM YYYY')} s/d ${moment(param6).format('DD MMMM YYYY')}`,
      data_NamaAkun: `${getAkun[0].no_akun} - ${getAkun[0].nama_akun}`,
      data_NamaSubledger: `${modifiedData[0].nama_sub}`,
      data: mergeData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListReportPengeluaranLainBKK = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await reportListModels.getListReportPengeluaranLainBKK(ent, param1, param2);
    const [info] = await globalModels.getInfo(ent);
    let sumJumlahMu = 0;
    const modifiedDataMaster = data.map((item, index) => {
      sumJumlahMu += parseFloat(item.jumlah_mu);
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_approved: item.tgl_approved === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_pengakuan: item.tgl_pengakuan === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_TTP: item.tgl_TTP === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_setorgiro: item.tgl_setorgiro === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_trxdokumen: item.tgl_trxdokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        debet_rp:
          item.debet_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.debet_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.debet_rp),
        kredit_rp:
          item.kredit_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.kredit_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.kredit_rp),
        jumlah_rp:
          item.jumlah_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_rp),
        jumlah_mu:
          item.jumlah_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_mu),
        line_num: index + 1,
      };
    });
    res.json({
      status: true,
      message: 'Get getListReportPengeluaranLainBKK Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_Alamt1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Telp: info[0].telp,
      data_sumJumlahMu:
        sumJumlahMu % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(sumJumlahMu)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(sumJumlahMu),
      data: modifiedDataMaster,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListReportFPB = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;

  try {
    const [data] = await reportListModels.getListReportFPB(ent, param1, param2, param3, param4, param5, param6);
    const [info] = await globalModels.getInfo(ent);
    const modiefiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_fpb: item.tgl_fpb === null ? null : moment(item.tgl_fpb).format('DD-MM-YYYY'),
        tgl_berlaku: item.tgl_berlaku === null ? null : moment(item.tgl_berlaku).format('DD-MM-YYYY'),
        tgl_kirim: item.tgl_kirim === null ? null : moment(item.tgl_kirim).format('DD-MM-YYYY'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('DD-MM-YYYY'),
        tgl_approval: item.tgl_approval === null ? null : moment(item.tgl_approval).format('DD-MM-YYYY'),
        tgl_sjpabrik: item.tgl_sjpabrik === null ? null : moment(item.tgl_sjpabrik).format('DD-MM-YYYY'),
        tgl_sjfax: item.tgl_sjfax === null ? null : moment(item.tgl_sjfax).format('DD-MM-YYYY'),
        tgl_approval2: item.tgl_approval2 === null ? null : moment(item.tgl_approval2).format('DD-MM-YYYY'),
        tgl_trxfpb: item.tgl_trxfpb === null ? null : moment(item.tgl_trxfpb).format('DD-MM-YYYY'),
        line_num: index + 1,
      };
    });
    res.json({
      status: true,
      message: 'Get getListReportFPB Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_Alamt1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Telp: info[0].telp,
      data: modiefiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListReportFPAC = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;

  try {
    const [data] = await reportListModels.getListReportFPAC(ent, param1, param2, param3, param4, param5, param6);
    const [info] = await globalModels.getInfo(ent);
    const modiefiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_fpac: item.tgl_fpac === null ? null : moment(item.tgl_fpac).format('DD-MM-YYY'),
        tgl_berlaku: item.tgl_berlaku === null ? null : moment(item.tgl_berlaku).format('DD-MM-YYY'),
        tgl_kirim: item.tgl_kirim === null ? null : moment(item.tgl_kirim).format('DD-MM-YYY'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('DD-MM-YYY'),
        tgl_approval: item.tgl_approval === null ? null : moment(item.tgl_approval).format('DD-MM-YYY'),
        tgl_sjpabrik: item.tgl_sjpabrik === null ? null : moment(item.tgl_sjpabrik).format('DD-MM-YYY'),
        tgl_sjfax: item.tgl_sjfax === null ? null : moment(item.tgl_sjfax).format('DD-MM-YYY'),
        tgl_approval2: item.tgl_approval2 === null ? null : moment(item.tgl_approval2).format('DD-MM-YYY'),
        tgl_trxfpac: item.tgl_trxfpac === null ? null : moment(item.tgl_trxfpac).format('DD-MM-YYY'),
        tgl_trxfpb: item.tgl_trxfpb === null ? null : moment(item.tgl_trxfpb).format('DD-MM-YYY'),
        line_num: index + 1,

        // belum cek semua ga keburu pulang
      };
    });
    res.json({
      status: true,
      message: 'Get getListReportFPAC Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_Alamt1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Telp: info[0].telp,
      data: modiefiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListReportPPI = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await reportListModels.getListReportPPI(ent, params);
    const [info] = await globalModels.getInfo(ent);
    const sumFunction = (data, key) => {
      return data.reduce((sum, item) => {
        // Menghilangkan koma dari string dan mengubahnya menjadi angka
        const number = parseFloat(item[key].replace(/,/g, ''));
        return sum + number;
      }, 0);
    };
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        tgl_approved: item.tgl_approved === null ? null : moment(item.tgl_approved).format('YYYY-MM-DD HH:mm:ss'),
        tgl_pengakuan: item.tgl_pengakuan === null ? null : moment(item.tgl_pengakuan).format('YYYY-MM-DD HH:mm:ss'),
        tgl_TTP: item.tgl_TTP === null ? null : moment(item.tgl_TTP).format('YYYY-MM-DD HH:mm:ss'),
        tgl_setorgiro: item.tgl_setorgiro === null ? null : moment(item.tgl_setorgiro).format('YYYY-MM-DD HH:mm:ss'),
        tgl_trxdokumen: item.tgl_trxdokumen === null ? null : moment(item.tgl_trxdokumen).format('YYYY-MM-DD HH:mm:ss'),
        jatuh_Tempo: item.jatuh_Tempo === null ? null : moment(item.jatuh_Tempo).format('YYYY-MM-DD'),
        debet_rp:
          item.debet_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.debet_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.debet_rp),
        kredit_rp:
          item.kredit_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.kredit_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.kredit_rp),
        jumlah_rp:
          item.jumlah_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_rp),
        jumlah_mu:
          item.jumlah_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_mu),
        line_num: index + 1,
      };
    });
    const totalJumlahMu = sumFunction(modifiedData, 'jumlah_mu');
    res.json({
      status: true,
      message: 'Get getListReportPPI Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_Alamt1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Telp: info[0].telp,
      data_Total:
        totalJumlahMu % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalJumlahMu)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalJumlahMu),
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListReportHistoryJurnal = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [info] = await globalModels.getInfo(ent);
    const [data] = await getListHistoryJurnalTransaksi(ent, params);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        debet_rp:
          item.debet_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.debet_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.debet_rp),
        kredit_rp:
          item.kredit_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.kredit_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.kredit_rp),
      };
    });
    res.json({
      status: true,
      message: 'Get getListHistoryJurnalTransaksi Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListReportBOKDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await reportListModels.getListReportBOKDashboard(ent, params);

    res.json({
      status: true,
      message: 'Get getListReportBOKDashboard Succes',
      data_Periode: `${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
        'DD MMMM YYYY',
      )}`,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListReportFDOPenerimaraanBarangKontrakOutstanding = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [info] = await globalModels.getInfo(ent);
    const [data] = await reportListModels.getListReportFDOPenerimaraanBarangKontrakOutstanding(ent, params);
    const modifiedData = addLineNumbersByField(data, 'nama_relasi');
    res.json({
      status: true,
      message: 'Get ListReportFDOPenerimaraanBarangKontrakOutstanding Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Pertanggal: 'Per Tanggal ' + moment().format('DD MMMM YYYY'),
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = {
  getListReportMK,
  getListReportFormDetailPiutangCustomer,
  getListReportPemasukanLainBM,
  getListReportHistoryBayarCustomer,
  getListReportPHU,
  getListReportJU,
  getListReportBukuBesarFinance,
  getListReportBukuSubledgerFinance,
  getListReportPengeluaranLainBKK,
  getListReportFPB,
  getListReportFPAC,
  getListReportPPI,
  getListReportPPI,
  getListReportHistoryJurnal,
  getListReportBOKDashboard,
  getListReportFDOPenerimaraanBarangKontrakOutstanding,
};
