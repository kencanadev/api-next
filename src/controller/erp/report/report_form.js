const reportFormModels = require('../../../models/erp/report/report_form');
const globalModels = require('../../../models/erp/global/index');
const sjModels = require('../../../models/erp/persediaan/sj/index');
const bmModels = require('../../../models/erp/finance/BM/index');
const masterModels = require('../../../models/erp/master/index');
const bkModels = require('../../../models/erp/finance/BK/index');
const moment = require('moment');
const jurnalUmumModels = require('../../../models/erp/finance/JU/index');
const ftp = require('ftp');
const fs = require('fs');

const get_ReportFormPP = async (req, res) => {
  try {
    // Decode Base64
    const param = JSON.parse(atob(req.query.cmd));
    // Masukkan request parameter
    const [data] = await reportFormModels.get_ReportFormPP(param.entitas, param.where);

    if (data.length > 0) {
      res.json({
        status: true,
        message: 'Get data report form PP success',
        data_Entitas: param.entitas,
        data_NamaEntitas: data[0].nama_prsh,
        data_Alamat1: data[0].alamat1,
        data_Alamat2: data[0].alamat2,
        data_Alamat3: data[0].alamat3,
        data_NoDokumen: data[0].no_pp,
        data_TglDokumen: data[0].tgl_pp,
        data_Dokumen: data[0].dokumen,
        data_Keterangan: data[0].keterangan,
        data: data,
      });
    } else {
      res.json({
        status: true,
        message: 'Get data report form PP success',
        data_Entitas: param.entitas,
        data_NamaEntitas: '',
        data_Alamat1: '',
        data_Alamat2: '',
        data_Alamat3: '',
        data_NoDokumen: '',
        data_TglDokumen: '',
        data_Dokumen: '',
        data_Keterangan: '',
        data: data,
      });
    }
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const get_ReportFormFB = async (req, res) => {
  try {
    // Decode Base64
    const param = JSON.parse(atob(req.query.cmd));
    // Masukkan request parameter
    const [data] = await reportFormModels.get_ReportFormFB(param.entitas, param.where);

    if (data.length > 0) {
      res.json({
        status: true,
        message: 'Get data report form FB success',
        data_Entitas: param.entitas,
        data_NamaEntitas: data[0].nama_prsh,
        data_Alamat1: data[0].alamat1,
        data_Alamat2: data[0].alamat2,
        data_Alamat3: data[0].alamat3,
        data_NoDokumen: data[0].no_fb,
        data_TglDokumen: data[0].tgl_fb,
        data_TglTerima: data[0].tgl_trxfb,
        data_TglTempo: data[0].tgl_tempo,
        data_Keterangan: data[0].keterangan,
        data_Brutto: data[0].total_mu,
        data_Potongan: data[0].diskon_dok_mu,
        data_DPP: data[0].dpp_mu,
        data_Pajak: data[0].total_pajak_mu,
        data_BiayaKirim: data[0].kirim_mu,
        data_Netto: data[0].netto_mu,
        data_Terbilang: data[0].terbilang,
        data_NamaRelasi: data[0].nama_relasi,
        data: data,
      });
    } else {
      res.json({
        status: true,
        message: 'Get data report form FB success',
        data_Entitas: param.entitas,
        data_NamaEntitas: '',
        data_Alamat1: '',
        data_Alamat2: '',
        data_Alamat3: '',
        data_NoDokumen: '',
        data_TglDokumen: '',
        data_TglTerima: '',
        data_TglTempo: '',
        data_Keterangan: '',
        data_Brutto: 0,
        data_Potongan: 0,
        data_DPP: 0,
        data_Pajak: 0,
        data_BiayaKirim: 0,
        data_Netto: 0,
        data_Terbilang: '',
        data: [],
      });
    }
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const get_ReportFormPB = async (req, res) => {
  const param = JSON.parse(atob(req.query.cmd));
  try {
    const currentDateTime = moment();
    const [info] = await globalModels.getInfo(param.entitas);
    const [data] = await reportFormModels.get_ReportFormPB_Master(param.entitas, param.param1);
    const [data_detail] = await reportFormModels.get_ReportFormPB_Detail(param.entitas, param.param1);

    res.json({
      status: true,
      message: 'Get get_ReportFormPB Succses',
      // data: data[0],
      data_Entitas: param.entitas,
      data_NamaEntitas: info[0].nama_prsh,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NoDokumen: data[0].no_lpb,
      data_TglDokumen: data[0].tgl_lpb,
      // data_TglTerima: data[0].tgl_trxlpb,
      data_Keterangan: data[0].keterangan,
      data_Brutto: data[0].total_rp,
      data_Potongan: data[0].diskon_dok_rp,
      data_DPP: data[0].dpp_mu,
      data_Pajak: data[0].total_pajak_rp,
      data_BiayaKirim: data[0].kirim_mu,
      data_Netto: data[0].netto_rp,
      data_Terbilang: data[0].terbilang,
      data_NamaRelasi: data[0].nama_relasi,
      data_NoSJSupplier: data[0].no_reff,
      data_NamaGudang: data_detail[0].nama_gudang,
      data_AlamatKirimSupp: data_detail[0].alamat,
      data_Asal: data_detail[0].asal,
      data_Pengemudi: data_detail[0].pengemudi,
      data_Nopol: data_detail[0].nopol,
      data_CurrentDateTime: currentDateTime.format('DD-MM-YYYY HH:mm:ss'),
      data: data_detail.map((data, index) => ({
        ...data,
        line_num: index + 1,
        nama_item: data.diskripsi,
        qty:
          data.qty % 1 !== 0
            ? data.qty.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : data.qty.toLocaleString('en-US'),
      })),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const get_ReportFormPraPB = async (req, res) => {
  const param = JSON.parse(atob(req.query.cmd));
  try {
    const currentDateTime = moment();
    const [info] = await globalModels.getInfo(param.entitas);
    const [data] = await reportFormModels.get_ReportFormPraPB_Master(param.entitas, param.param1);
    const [data_detail] = await reportFormModels.get_ReportFormPraPB_Detail(param.entitas, param.param1);

    res.json({
      status: true,
      message: 'Get get_ReportFormPraPB Succses',
      // data: data[0],
      data_Entitas: param.entitas,
      data_NamaEntitas: info[0].nama_prsh,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NoDokumen: data[0].no_lpb,
      data_TglDokumen: data[0].tgl_lpb,
      // data_TglTerima: data[0].tgl_trxlpb,
      data_Keterangan: data[0].keterangan,
      data_Brutto: data[0].total_rp,
      data_Potongan: data[0].diskon_dok_rp,
      data_DPP: data_detail[0].dpp_rp,
      data_Pajak: data[0].total_pajak_rp,
      data_BiayaKirim: data[0].kirim_mu,
      data_Netto: data[0].netto_rp,
      data_Terbilang: data[0].terbilang,
      data_NamaRelasi: data[0].nama_relasi,
      data_NoSJSupplier: data[0].no_reff,
      data_NamaGudang: data_detail[0].nama_gudang,
      data_AlamatKirimSupp: data_detail[0].alamat,
      data_Asal: data_detail[0].asal,
      data_Pengemudi: data_detail[0].pengemudi,
      data_Nopol: data_detail[0].nopol,
      data_CurrentDateTime: currentDateTime.format('DD-MM-YYYY HH:mm:ss'),
      data: data_detail.map((data, index) => ({
        ...data,
        line_num: index + 1,
        nama_item: data.diskripsi,
        qty:
          data.qty % 1 !== 0
            ? data.qty.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : data.qty.toLocaleString('en-US'),
      })),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const get_ReportFormMPB = async (req, res) => {
  const param = JSON.parse(atob(req.query.cmd));

  try {
    const currentDateTime = moment();
    const [info] = await globalModels.getInfo(param.entitas);
    // const [data] = await reportFormModels.get_ReportFormMPB(
    //   param.entitas,
    //   param.param1
    // );
    const [data_detail] = await reportFormModels.get_ReportFormMPB(param.entitas, param.param1);

    res.json({
      status: true,
      message: 'Get get_ReportFormMPB Succses',
      // data: data[0],
      data_Entitas: param.entitas,
      data_NamaEntitas: info[0].nama_prsh,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_TglDokumen:
        data_detail[0].tgl_mpb === null ? null : moment(data_detail[0].tgl_mpb).format('YYYY-MM-DD HH:mm:ss'),
      data_NoMpb: data_detail[0].no_mpb,
      data_Supdata_nama_relasi: data_detail[0].nama_relasi,
      data_Via: data_detail[0].via,
      data_AlamatRelasi: data_detail[0].alamat,
      data_Keterangan: data_detail[0].keterangan,
      // data_NoDokumen: data[0].no_lpb,
      // data_TglDokumen: data[0].tgl_lpb,
      // // data_TglTerima: data[0].tgl_trxlpb,
      // data_Keterangan: data[0].keterangan,
      // data_Brutto: data[0].total_rp,
      // data_Potongan: data[0].diskon_dok_rp,
      // data_DPP: data[0].dpp_rp,
      // data_Pajak: data[0].total_pajak_rp,
      // data_BiayaKirim: data[0].kirim_mu,
      // data_Netto: data[0].netto_rp,
      // data_Terbilang: data[0].terbilang,
      // data_NamaRelasi: data[0].nama_relasi,
      // data_NoSJSupplier: data[0].no_reff,
      data_NamaGudang: data_detail[0].nama_gudang,
      data_AlamatKirimSupp: data_detail[0].alamat,
      data_Asal: data_detail[0].asal,
      data_Pengemudi: data_detail[0].pengemudi,
      data_Nopol: data_detail[0].nopol,
      data_CurrentDateTime: currentDateTime.format('DD-MM-YYYY HH:mm:ss'),
      data_SubJumlah: data_detail[0].total_rp,
      data_Dpp: data_detail[0].dpp_rp,
      data_Pajak: data_detail[0].total_pajak_rp,
      data: data_detail.map((data, index) => ({
        ...data,
        line_num: index + 1,
        nama_item: data.diskripsi,
      })),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListReportSPMDO = async (req, res) => {
  const param = JSON.parse(atob(req.query.cmd));
  try {
    const currentDateTime = moment();
    const [info] = await globalModels.getInfo(param.entitas);
    const [data] = await reportFormModels.getListReportSPMDO(param.entitas);

    res.json({
      status: true,
      message: 'Get getListReportSPMDO Succses',
      data: data[0],
      data_Entitas: param.entitas,
      data_NamaEntitas: info[0].nama_prsh,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const get_ReportFormSPMDO = async (req, res) => {
  const param = JSON.parse(atob(req.query.cmd));
  try {
    const currentDateTime = moment();
    const [info] = await globalModels.getInfo(param.entitas);
    const [data] = await reportFormModels.get_ReportFormSPMDO(param.entitas, param.param1);
    const modifiedData = data.map((item) => {
      if (Buffer.isBuffer(item.nama_termin)) {
        const nama_termin = item.nama_termin.toString('utf8');
        const tgl_doFormattedDate = moment(item.tgl_do).format('YYYY:MM:DD HH:mm:ss');
        const berat = parseFloat(item.berat.toFixed(2));
        return {
          ...item,
          berat: berat,
          nama_termin: nama_termin,
          tgl_do: tgl_doFormattedDate,
          qty:
            item.qty % 1 !== 0
              ? item.qty.toLocaleString('en-US', { maximumFractionDigits: 2 })
              : item.qty.toLocaleString('en-US'),
        };
      }
      return item;
    });
    res.json({
      status: true,
      message: 'Get get_ReportFormSPMDO Succses',

      data_Entitas: param.entitas,
      data_NamaEntitas: info[0].nama_prsh,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NoDokumen: data[0].no_do,
      data_TglDokumen: moment(data[0].tgl_do).format('DD-MM-YYYY'),
      data_NamaRelasi: data[0].nama_relasi,
      data_NoSJSupplier: data[0].fob,
      data_NamaGudang: data[0].nama_gudang,
      data_Pengemudi: data[0].pengemudi,
      data_Nopol: data[0].nopol,
      data_TotalBerat:
        data[0].total_berat % 1 !== 0
          ? data[0].total_berat.toLocaleString('en-US', {
              maximumFractionDigits: 2,
            })
          : data[0].total_berat.toLocaleString('en-US'),
      data_CurrentDateTime: currentDateTime.format('DD-MM-YYYY HH:mm:ss'),
      data_alamatKirim: data[0].alamat_kirim,
      data_detailLength: data.length,
      data: modifiedData.map((data, index) => ({
        ...data,
        line_num: index + 1,
        nama_item: data.diskripsi,
      })),
      // data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportDetailFJ = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const currentDateTime = moment();
  try {
    const [info] = await globalModels.getInfo(ent);
    const [data] = await reportFormModels.getReportDetailFJ(ent, param1);
    const modifiedData = data.map((item) => {
      if (Buffer.isBuffer(item.alamat_kirim)) {
        const alamat_kirimModified = item.alamat_kirim.toString('utf8');
        const tgl_fjFormattedDate = moment(item.tgl_fj).format('YYYY-MM-DD');
        const tgl_trxfjFormattedDate = moment(item.tgl_trxfj).format('YYYY-MM-DD');
        const jatuh_tempoFormattedDate = moment(item.jatuh_tempo).format('YYYY-MM-DD');
        return {
          ...item,
          alamat_kirim: alamat_kirimModified,
          tgl_fj: tgl_fjFormattedDate,
          tgl_trxfj: tgl_trxfjFormattedDate,
          jatuh_tempo: jatuh_tempoFormattedDate,
        };
      }
    });
    res.json({
      status: true,
      message: 'Get getReportDetailSJ Succes',
      data_NamaEntitas: info[0].nama_prsh,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NamaRelasi: modifiedData[0].nama_relasi,
      data_Alamatrelasi: modifiedData[0].alamat_kirim,
      data_NoFJ: modifiedData[0].no_fj,
      data_TanggalFj: modifiedData[0].tgl_fj,
      data_TanggalTrxfj: modifiedData[0].tgl_trxfj,
      data_TanggalJatuhTempo: modifiedData[0].jatuh_tempo,
      data_noSJ: modifiedData[0].no_sj,
      data_NamaSales: modifiedData[0].salesman,
      data_Keterangan: modifiedData[0].keterangan,
      data_CurrentDateTime: currentDateTime.format('DD-MM-YYYY HH:mm:ss'),
      data_SubJumlah: modifiedData[0].total_rp,
      data_Diskon: modifiedData[0].diskon_dok_rp,
      data_Dpp: modifiedData[0].dpp_mu,
      data_Pajak: modifiedData[0].total_pajak_rp,
      data_TotalKirim: modifiedData[0].kirim_mu,
      data_Netto: modifiedData[0].netto_rp,
      data_Terbilang: modifiedData[0].terbilang,
      data: modifiedData.map((data, index) => ({
        ...data,
        line_num: index + 1,
        nama_item: data.diskripsi,
      })),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportGroupingFJ = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const currentDateTime = moment();
  try {
    const [info] = await globalModels.getInfo(ent);
    const [data] = await reportFormModels.getReportGroupingFJ(ent, param1);
    const modifiedData = data.map((item) => {
      if (Buffer.isBuffer(item.alamat_kirim)) {
        const alamat_kirimModified = item.alamat_kirim.toString('utf8');
        const tgl_fjFormattedDate = moment(item.tgl_sj).format('YYYY-MM-DD');
        const tgl_trxfjFormattedDate = moment(item.tgl_trxfj).format('YYYY-MM-DD');
        const jatuh_tempoFormattedDate = moment(item.jatuh_tempo).format('YYYY-MM-DD');
        return {
          ...item,
          alamat_kirim: alamat_kirimModified,
          tgl_fj: tgl_fjFormattedDate,
          tgl_trxfj: tgl_trxfjFormattedDate,
          jatuh_tempo: jatuh_tempoFormattedDate,
        };
      }
    });
    res.json({
      status: true,
      message: 'Get getReportGroupingFJ Succes',
      data_NamaEntitas: info[0].nama_prsh,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NamaRelasi: modifiedData[0].nama_relasi,
      data_Alamatrelasi: modifiedData[0].alamat_kirim,
      data_NoFJ: modifiedData[0].no_fj,
      data_TanggalFj: modifiedData[0].tgl_fj,
      data_TanggalTrxfj: modifiedData[0].tgl_trxfj,
      data_TanggalJatuhTempo: modifiedData[0].jatuh_tempo,
      data_noSJ: modifiedData[0].no_sj,
      data_NamaSales: modifiedData[0].salesman,
      data_Keterangan: modifiedData[0].keterangan,
      data_CurrentDateTime: currentDateTime.format('DD-MM-YYYY HH:mm:ss'),
      data_SubJumlah: modifiedData[0].total_rp,
      data_Diskon: modifiedData[0].diskon_dok_rp,
      data_Dpp: modifiedData[0].dpp_mu,
      data_Pajak: modifiedData[0].total_pajak_rp,
      data_TotalKirim: modifiedData[0].kirim_mu,
      data_Netto: modifiedData[0].netto_rp,
      data_Terbilang: modifiedData[0].terbilang,
      data: modifiedData.map((data, index) => ({
        ...data,
        line_num: index + 1,
        nama_item: data.diskripsi,
      })),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportDaftarSJ = async (req, res) => {
  // Decode Base64
  const param = JSON.parse(atob(req.query.cmd));

  try {
    const [data] = await reportFormModels.getReportDaftarSJ(
      param.entitas,
      param.param1,
      param.param2,
      param.param3,
      param.param4,
      param.param5,
      param.param6,
      param.param7,
      param.param8,
      param.param9,
      param.param10,
      param.param11,
      param.param12,
      param.param13,
      param.param14,
      param.param15,
      param.param16,
      param.param17,
      param.param18,
      param.paramLimit,
    );

    const [info] = await globalModels.getInfo(param.entitas);
    const modifiedData = data.map((item) => {
      const tgl_sjFormattedDate = moment(item.tgl_sj).format('YYYY-MM-DD HH:mm:ss');
      const tgl_updateFormattedDate = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      const tgl_trxsjFormattedDate = moment(item.tgl_trxsj).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_sj: tgl_sjFormattedDate,
        tgl_update: tgl_updateFormattedDate,
        tgl_trxsj: tgl_trxsjFormattedDate,
      };
    });
    res.json({
      status: true,
      message: 'Get getListSJ2 Succes',
      data_Entitas: param.entitas,
      data_NamaEntitas: info[0].nama_prsh,

      data: modifiedData.map((data, index) => ({
        ...data,
        line_num: index + 1,
        nama_item: data.diskripsi,
      })),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportJadwalKirim = async (req, res) => {
  // const param = JSON.parse(atob(req.query.cmd));
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  try {
    const [data] = await reportFormModels.getReportJadwalKirim(ent, param1, param2);
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item) => {
      if (Buffer.isBuffer(item.tgl_kirim)) {
        const alamat_kirim1 = item.tgl_kirim.toString('utf8');
        const tgl_sjFormattedDate = moment(item.tgl_sj).format('YYYY-MM-DD HH:mm:ss');
        const tgl_trxsjFormattedDate = moment(item.tgl_trxsj).format('YYYY-MM-DD HH:mm:ss');
        return {
          ...item,
          tgl_kirim: alamat_kirim1,
          tgl_sj: tgl_sjFormattedDate,
          tgl_trxsj: tgl_trxsjFormattedDate,
        };
      }
    });
    res.json({
      status: true,
      message: 'Get getReportJadwalKirim Succes',
      data_namaPerusahaan: info[0].nama_prsh,
      data_entitas: ent,
      data: modifiedData.map((data, index) => ({
        ...data,
        line_num: index + 1,
      })),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportUangMukaCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportUangMukaCustomer(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const [detail] = await reportFormModels.getReportUangMukaCustomerDetail(
      ent,
      moment(data[0].awal).format('YYYY-MM-DD'),
      moment(data[0].akhir).format('YYYY-MM-DD'),
      data[0].kode_akun,
      data[0].kode_subledger,
    );
    let currentBalance = Math.round(data[0].balance);
    let totalDebet = 0;
    let totalKredit = 0;
    const modifiedData = detail.map((item, index) => {
      const debet = Math.round(item.debet);
      const kredit = Math.round(item.kredit);
      currentBalance = currentBalance + debet - kredit;
      // Menambahkan nilai debet ke totalDebet
      totalDebet += debet;
      totalKredit += kredit;
      return {
        ...item,
        currentBalance: currentBalance,
        debet: item.debet % 1 >= 0.5 ? Math.ceil(item.debet) : Math.floor(item.debet),

        kredit: item.kredit % 1 >= 0.5 ? Math.ceil(item.kredit) : Math.floor(item.kredit),
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        line_num: index + 1,
      };
    });
    res.json({
      status: true,
      message: 'Get getReportUangMukaCustomer Succes',
      info_prsh: info[0].kode_entitas,
      tgl_awal: moment(data[0].awal).format('YYYY-MM-DD'),
      tgl_akhir: moment(data[0].akhir).format('YYYY-MM-DD'),
      no_akun: data[0].no_akun,
      nama_akun: data[0].nama_akun,
      subledger: data[0].subledger,
      balance: data[0].balance % 1 >= 0.5 ? Math.ceil(data[0].balance) : Math.floor(data[0].balance),
      total_debet: totalDebet,
      total_kredit: totalKredit,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportDetailSO = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportDetailSO(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const terbilang = await globalModels.getTerbilang(
      ent,
      data[0].netto_mu % 1 >= 0.5 ? Math.ceil(data[0].netto_mu) : Math.floor(data[0].netto_mu),
    );
    res.json({
      status: true,
      message: 'Get getReportDetailSO Succes',
      no_so: data[0].no_so,
      tgl_so: moment(data[0].tgl_so).format('MM-DD-YYYY'),
      tgl_bpb: moment(data[0].tgl_bpb).format('MM-DD-YYYY'),
      nama_prsh: info[0]?.nama_prsh,
      nama_divisi: info[0]?.nama_divisi,
      alamat1: info[0]?.alamat1,
      alamat2: info[0]?.alamat2,
      kodepos: info[0]?.kodepos,
      negara: info[0]?.negara,
      periode: info[0]?.periode,
      kode_entitas: info[0]?.kode_entitas,
      nama_relasi: data[0].nama_relasi,
      alamat_relasi: data[0].alamat_kirim,
      nama_sales: data[0].nama_sales,
      fob: data[0].fob,
      no_reff: data[0].no_reff,
      tgl_reff: data[0].tgl_reff,
      sub_jumlah: data[0].jumlah_mu % 1 >= 0.5 ? Math.ceil(data[0].jumlah_mu) : Math.floor(data[0].jumlah_mu),
      potongan: data[0].diskon_dok_mu % 1 >= 0.5 ? Math.ceil(data[0].diskon_dok_mu) : Math.floor(data[0].diskon_dok_mu),
      dpp: data[0].dpp_mu % 1 >= 0.5 ? Math.ceil(data[0].dpp_mu) : Math.floor(data[0].dpp_mu),
      pajak: data[0].pajak_mu % 1 >= 0.5 ? Math.ceil(data[0].pajak_mu) : Math.floor(data[0].pajak_mu),
      biaya_kirim: data[0].kirim_mu % 1 >= 0.5 ? Math.ceil(data[0].kirim_mu) : Math.floor(data[0].kirim_mu),
      jumlah_bersih: data[0].netto_mu % 1 >= 0.5 ? Math.ceil(data[0].netto_mu) : Math.floor(data[0].netto_mu),
      total_berat:
        data[0].total_berat % 1 !== 0
          ? data[0].total_berat.toLocaleString('en-US', {
              maximumFractionDigits: 2,
            })
          : data[0].total_berat.toLocaleString('en-US'),
      terbilang: `*** ${terbilang[0].terbilang} ***`,
      tempo: data[0].tempo,
      data: data.map((item, index) => {
        return {
          ...item,
          qty:
            item.qty % 1 !== 0
              ? item.qty.toLocaleString('en-US', { maximumFractionDigits: 2 })
              : item.qty.toLocaleString('en-US'),
          berat:
            item.berat % 1 !== 0
              ? item.berat.toLocaleString('en-US', { maximumFractionDigits: 2 })
              : item.berat.toLocaleString('en-US'),
          total_berat:
            item.total_berat % 1 !== 0
              ? item.total_berat.toLocaleString('en-US', {
                  maximumFractionDigits: 2,
                })
              : item.total_berat.toLocaleString('en-US'),
          tgl_so: moment(item.tgl_so).format('YYYY-DD-MM'),
          tgl_bpb: moment(item.tgl_bpb).format('YYYY-DD-MM'),
          line_num: index + 1,
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormSO = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormSO(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const terbilang = await globalModels.getTerbilang(
      ent,
      data[0].netto_mu % 1 >= 0.5 ? Math.ceil(data[0].netto_mu) : Math.floor(data[0].netto_mu),
    );
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('DD-MM-YYYY'),
        tgl_trxfj: item.tgl_fj === null ? null : moment(item.tgl_trxfj).format('DD-MM-YYYY'),
        jatuh_tempo: item.tgl_fj === null ? null : moment(item.jatuh_tempo).format('DD-MM-YYYY'),
        line_num: index + 1,
      };
    });
    res.json({
      status: true,
      message: 'Get getReportFormSO Succes',
      data_NamaEntitas: info[0].nama_prsh,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_kodeFJ: data[0].kode_fj,
      data_noFaktur: data[0].no_fj,
      data_NamaRelasi: data[0].nama_relasi,
      data_AlamatRelasi: data[0].alamat_kirim,
      data_TanggalFj: modifiedData[0].tgl_fj,
      data_TanggalTrxfj: modifiedData[0].tgl_trxfj,
      data_TanggalJatuhTempo: modifiedData[0].jatuh_tempo,
      data_NoSJ: modifiedData[0].no_sj,
      data_Salesman: modifiedData[0].salesman,
      sub_jumlah:
        data[0].jumlah_mu % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(data[0].jumlah_mu)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(data[0].jumlah_mu),
      potongan:
        data[0].diskon_dok_mu % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(data[0].diskon_dok_mu)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(data[0].diskon_dok_mu),
      dpp:
        data[0].dpp_mu % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(data[0].dpp_mu)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(data[0].dpp_mu),
      pajak_mu:
        data[0].pajak_mu % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(data[0].pajak_mu)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(data[0].pajak_mu),
      biaya_kirim:
        data[0].kirim_mu % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(data[0].kirim_mu)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(data[0].kirim_mu),
      jumlah_bersih:
        data[0].netto_mu % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(data[0].netto_mu)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(data[0].netto_mu),
      terbilang: `*** ${terbilang[0].terbilang} ***`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormOutstanding = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportOutStanding(ent, param1);
    // get info
    const [info] = await globalModels.getInfo(ent);
    const [infoCust] = await masterModels.getInfoDetailCustomer(ent, param1);

    const modifiedData = data.map((item, index) => {
      const tanggalModified = moment(item.tanggal).format('DD-MM-YYYY');
      return {
        ...item,
        tanggal: tanggalModified,

        line_num: index + 1,
      };
    });

    // Mengelompokkan data berdasarkan jenis

    res.json({
      status: true,
      message: 'Get getListDetailOutstandingPesananCustomer Succes',
      data_NamaEntitas: info[0].nama_prsh,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NamaRelasi: infoCust[0].nama_relasi,
      data: modifiedData,
      // data: groupedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportFormPenyesuaianStok = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormPenyesuaianStok(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      tgl_psModified = item.tgl_ps === null ? null : moment(item.tgl_ps).format('DD-MM-YYYY');
      return {
        ...item,
        tgl_ps: tgl_psModified,
        line_num: index + 1,
      };
    });
    res.json({
      status: true,
      message: 'Get getReportFormPenyesuaianStok Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NoPS: modifiedData[0].no_ps,
      data_NamaGudang: modifiedData[0].nama_gudang,
      data_Keterangan: modifiedData[0].keterangan,
      data_Tanggal: modifiedData[0].tgl_ps,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormMK = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormMK(ent, param1);
    const terbilang = await globalModels.getTerbilang(
      ent,
      data[0].netto_mu % 1 >= 0.5 ? Math.ceil(data[0].netto_mu) : Math.floor(data[0].netto_mu),
    );
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_mk: item.tgl_mk === null ? null : moment(item.tgl_mk).format('DD-MM-YYYY'),
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('DD-MM-YYYY'),
        harga_mu:
          item.harga_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.harga_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.harga_mu),
        jumlah_rp:
          item.jumlah_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_rp),
        harga_jual:
          item.harga_jual % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.harga_jual)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.harga_jual),
        jumlah_jual:
          item.jumlah_jual % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_jual)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_jual),
        sisa_faktur:
          item.sisa_faktur % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.sisa_faktur)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.sisa_faktur),
        fharga:
          item.fharga % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.fharga)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.fharga),
        fdiskon:
          item.fdiskon % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.fdiskon)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.fdiskon),
        fjumlah:
          item.fjumlah % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.fjumlah)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.fjumlah),
        total_mu:
          item.total_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.total_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.total_mu),
        diskon_dok_mu:
          item.diskon_dok_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.diskon_dok_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.diskon_dok_mu),
        dpp_mu:
          item.dpp_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.dpp_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.dpp_mu),
        total_pajak_mu:
          item.total_pajak_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.total_pajak_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.total_pajak_mu),
        netto_mu:
          item.netto_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.netto_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.netto_mu),
        line_num: index + 1,
      };
    });
    res.json({
      status: true,
      message: 'Get getReportFormMK Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NoMK: modifiedData[0].no_mk,
      data_Tanggal: modifiedData[0].tgl_mk,
      data_NoTTB: modifiedData[0].no_ttb,
      data_NoFJ: modifiedData[0].no_fj,
      data_tglFJ: modifiedData[0].tgl_fj,
      data_NamaRelasi: modifiedData[0].nama_relasi,
      data_AlamatRelasi: modifiedData[0].alamat,

      total_mu: modifiedData[0].total_mu === '0' ? '' : modifiedData[0].total_mu,
      diskon_dok_mu: modifiedData[0].diskon_dok_mu === '0' ? '' : modifiedData[0].diskon_dok_mu,
      dpp_mu: modifiedData[0].dpp_mu === '0' ? '' : modifiedData[0].dpp_mu,
      total_pajak_mu: modifiedData[0].total_pajak_mu === '0' ? '' : modifiedData[0].total_pajak_mu,
      netto_mu: modifiedData[0].netto_mu === '0' ? '' : modifiedData[0].netto_mu,
      sisa_faktur: modifiedData[0].sisa_faktur === '0' ? '' : modifiedData[0].sisa_faktur,
      data_Terbilang: `*** ${terbilang[0].terbilang} ***`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormMBAntarGudang = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormMBAntarGudang(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        line_num: index + 1,
        tgl_mb: item.tgl_mb === null ? null : moment(item.tgl_mb).format('DD-MM-YYYY'),

        qty_std:
          item.qty_std % 1 !== 0
            ? item.qty_std.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty_std.toLocaleString('en-US'),
        berat2:
          item.berat2 === '0' || item.berat2 === 0
            ? ''
            : item.berat2 % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.berat2)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.berat2),
      };
    });
    // Hitung total berat dari semua item
    let totalBerat = 0;
    data.forEach((item) => {
      totalBerat += parseFloat(item.berat2);
    });
    res.json({
      status: true,
      message: 'Get getReportFormMBAntarGudang Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NoMB: modifiedData[0].no_mb,
      data_TglDokumen: modifiedData[0].tgl_mb,
      data_GuAsal: modifiedData[0].nama_gudang,
      data_GuTujuan: modifiedData[0].nama_tujuan,
      data_Keterangan: modifiedData[0].keterangan,
      data_TotalBerat:
        totalBerat === 0
          ? ''
          : totalBerat.toLocaleString('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }),

      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormMBPengambilanNonPKP = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormMBPengambilanNonPKP(ent, param1);
    // console.log();
    
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        line_num: index + 1,
        tgl_mutasi: item.tgl_mutasi === null ? null : moment(item.tgl_mutasi).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('DD-MM-YYYY'),
        qty_std:
          item.qty_std % 1 !== 0
            ? item.qty_std.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty_std.toLocaleString('en-US'),
        qty:
          item.qty % 1 !== 0
            ? item.qty.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty.toLocaleString('en-US'),
        berat:
          item.berat === '0' || item.berat === 0
            ? ''
            : item.berat % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.berat)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.berat),
      };
    });
    let totalBerat = 0;
    let totalQty = 0;
    modifiedData.forEach((item) => {
      totalQty += parseFloat(item.qty.replace(',', ''));
      totalBerat += parseFloat(item.berat.replace(',', ''));
    });

    res.json({
      status: true,
      message: 'Get getReportFormMBPengambilanNonPKP Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NoMB: modifiedData[0].no_mb,
      data_NoSPB: modifiedData[0].no_mutasi,
      data_Tanggal: modifiedData[0].tgl_mutasi,
      data_TglValuta: modifiedData[0].tgl_valuta,
      data_Via: modifiedData[0].via,
      data_Nopol: modifiedData[0].nopol,
      data_Noreff: modifiedData[0].no_ref,
      data_Relasi: modifiedData[0].nama_alias,
      data_Alamat: modifiedData[0].alamat_alias,
      data_Keterangan: modifiedData[0].keterangan,
      data_NipTTD: modifiedData[0].nip_ttd,
      data_TotalQty:
        totalQty === '0' || totalQty === 0
          ? ''
          : totalQty % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalQty)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalQty),
      data_TotalBerat:
        totalBerat === '0' || totalBerat === 0
          ? ''
          : totalBerat % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalBerat)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalBerat),
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormMBPengambilanNonPKPFix = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormMBPengambilanNonPKPFix(ent, param1);
    // console.log();
    
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        line_num: index + 1,
        tgl_mutasi: item.tgl_mutasi === null ? null : moment(item.tgl_mutasi).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('DD-MM-YYYY'),
        qty_std:
          item.qty_std % 1 !== 0
            ? item.qty_std.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty_std.toLocaleString('en-US'),
        qty:
          item.qty % 1 !== 0
            ? item.qty.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty.toLocaleString('en-US'),
        berat:
          item.berat === '0' || item.berat === 0
            ? ''
            : item.berat % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.berat)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.berat),
      };
    });
    const [dataTtd] = await reportFormModels.tandaTangan(ent, modifiedData[0].nip_ttd);
    let ttdBase64 = '';
    if (dataTtd && Buffer.isBuffer(dataTtd[0]?.gambar)) {
      ttdBase64 = dataTtd[0].gambar.toString('base64');
    }



    let totalBerat = 0;
    let totalQty = 0;
    modifiedData.forEach((item) => {
      totalQty += parseFloat(item.qty.replace(',', ''));
      totalBerat += parseFloat(item.berat.replace(',', ''));
    });


        const nip = modifiedData[0].nip_ttd;
const fileName1 = `ttd_mb_${nip}.jpg`;
const remoteFolder = `/Images/TTD`;
const pathNamaFile1 = `/img/TTD/${fileName1}`;
const remotePath1 = `${remoteFolder}/${fileName1}`;
const buffer1 = dataTtd[0] && Buffer.isBuffer(dataTtd[0].gambar) ? dataTtd[0].gambar : null;
const client = new ftp();
client.on('ready', () => {
  client.list(remoteFolder, (err, list) => { 
    if (err) {
      client.end();
      return res.status(500).json({ status: false, message: 'FTP list error', error: err.message });
    }

    const fileNames = list.map(file => file.name);
    const tasks = [];

    if (buffer1 && !fileNames.includes(fileName1)) {
      tasks.push(new Promise((resolve, reject) => {
        client.put(buffer1, remotePath1, err => {
          if (err) return reject(err);
          resolve('file1 uploaded');
        });
      }));
    }
    Promise.all(tasks)
      .then(() => {
        client.end();
        res.json({
      status: true,
      message: 'Get getReportFormMBPengambilanNonPKP Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NoMB: modifiedData[0].no_mb,
      data_NoSPB: modifiedData[0].no_mutasi,
      data_Tanggal: modifiedData[0].tgl_mutasi,
      data_TglValuta: modifiedData[0].tgl_valuta,
      data_Via: modifiedData[0].via,
      data_Nopol: modifiedData[0].nopol,
      data_Noreff: modifiedData[0].no_ref,
      data_Relasi: modifiedData[0].nama_alias,
      data_Alamat: modifiedData[0].alamat_alias,
      data_Keterangan: modifiedData[0].keterangan,
      ttd_1: `http://kcnwarehouse.co.id/cdn${pathNamaFile1}`,
      data_NipTTD: modifiedData[0].nip_ttd,
      data_TotalQty:
        totalQty === '0' || totalQty === 0
          ? ''
          : totalQty % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalQty)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalQty),
      data_TotalBerat:
        totalBerat === '0' || totalBerat === 0
          ? ''
          : totalBerat % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalBerat)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalBerat),
      data: modifiedData,
    });
      })
      .catch(err => {
        client.end();
        return res.status(500).json({
          status: false,
          message: 'FTP upload error',
          error: err.message,
        });
      });
   } )
})
client.connect({
  host: '10.10.1.115',
  user: 'fasdbs',
  password: 'password@1',
});

    // res.json({
    //   status: true,
    //   message: 'Get getReportFormMBPengambilanNonPKP Succes',
    //   data_NamaEntitas: info[0].nama_divisi,
    //   data_Alamat1: info[0].alamat1,
    //   data_Alamat2: info[0].alamat2,
    //   data_Alamat3: info[0].alamat3,
    //   data_NoMB: modifiedData[0].no_mb,
    //   data_NoSPB: modifiedData[0].no_mutasi,
    //   data_Tanggal: modifiedData[0].tgl_mutasi,
    //   data_TglValuta: modifiedData[0].tgl_valuta,
    //   data_Via: modifiedData[0].via,
    //   data_Nopol: modifiedData[0].nopol,
    //   data_Noreff: modifiedData[0].no_ref,
    //   data_Relasi: modifiedData[0].nama_alias,
    //   data_Alamat: modifiedData[0].alamat_alias,
    //   data_Keterangan: modifiedData[0].keterangan,
    //   data_NipTTD: modifiedData[0].nip_ttd,
    //   data_TotalQty:
    //     totalQty === '0' || totalQty === 0
    //       ? ''
    //       : totalQty % 1 >= 0.5
    //       ? new Intl.NumberFormat('en-US', {
    //           maximumFractionDigits: 2,
    //           minimumFractionDigits: 2,
    //         }).format(totalQty)
    //       : new Intl.NumberFormat('en-US', {
    //           maximumFractionDigits: 2,
    //         }).format(totalQty),
    //   data_TotalBerat:
    //     totalBerat === '0' || totalBerat === 0
    //       ? ''
    //       : totalBerat % 1 >= 0.5
    //       ? new Intl.NumberFormat('en-US', {
    //           maximumFractionDigits: 2,
    //           minimumFractionDigits: 2,
    //         }).format(totalBerat)
    //       : new Intl.NumberFormat('en-US', {
    //           maximumFractionDigits: 2,
    //         }).format(totalBerat),
    //   data: modifiedData,
    // });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormMBPengambilanPKP = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormMBPengambilanPKP(ent, param1);

    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        line_num: index + 1,
        tgl_mutasi: item.tgl_mutasi === null ? null : moment(item.tgl_mutasi).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('DD-MM-YYYY'),
        qty_std:
          item.qty_std % 1 !== 0
            ? item.qty_std.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty_std.toLocaleString('en-US'),
        qty:
          item.qty % 1 !== 0
            ? item.qty.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty.toLocaleString('en-US'),
        berat:
          item.berat === '0' || item.berat === 0
            ? ''
            : item.berat % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.berat)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.berat),
      };
    });
    let totalBerat = 0;
    let totalQty = 0;
    modifiedData.forEach((item) => {
      totalBerat += parseFloat(item.berat.replace(',', ''));
      totalQty += parseFloat(item.qty.replace(',', ''));
    });
    res.json({
      status: true,
      message: 'Get getReportFormMBPengambilanPKP Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NoMB: modifiedData[0].no_mb,
      data_NoSPB: modifiedData[0].no_mutasi,
      data_Tanggal: modifiedData[0].tgl_mutasi,
      data_TglValuta: modifiedData[0].tgl_valuta,
      data_Via: modifiedData[0].via,
      data_Nopol: modifiedData[0].nopol,
      data_Noreff: modifiedData[0].no_ref,
      data_Supplier: modifiedData[0].supplier,
      data_AlamatSupplier: modifiedData[0].alamat_supplier,
      data_Keterangan: modifiedData[0].keterangan,
      data_TotalQty:
        totalQty === '0' || totalQty === 0
          ? ''
          : totalQty % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalQty)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalQty),
      data_TotalBerat:
        totalBerat === '0' || totalBerat === 0
          ? ''
          : totalBerat % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalBerat)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalBerat),
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportFormMBPengambilanPKPFix = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormMBPengambilanPKPFix(ent, param1);

    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        line_num: index + 1,
        tgl_mutasi: item.tgl_mutasi === null ? null : moment(item.tgl_mutasi).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('DD-MM-YYYY'),
        qty_std:
          item.qty_std % 1 !== 0
            ? item.qty_std.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty_std.toLocaleString('en-US'),
        qty:
          item.qty % 1 !== 0
            ? item.qty.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty.toLocaleString('en-US'),
        berat:
          item.berat === '0' || item.berat === 0
            ? ''
            : item.berat % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.berat)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.berat),
      };
    });
    const [dataTtd] = await reportFormModels.tandaTangan(ent, modifiedData[0].nip_ttd);
    let ttdBase64 = '';
    if (dataTtd && Buffer.isBuffer(dataTtd[0]?.gambar)) {
      ttdBase64 = dataTtd[0].gambar.toString('base64');
    }
    let totalBerat = 0;
    let totalQty = 0;
    modifiedData.forEach((item) => {
      totalBerat += parseFloat(item.berat.replace(',', ''));
      totalQty += parseFloat(item.qty.replace(',', ''));
    });

    const nip = modifiedData[0].nip_ttd;
const fileName1 = `ttd_mb_${nip}.jpg`;
const remoteFolder = `/Images/TTD`;
const pathNamaFile1 = `/img/TTD/${fileName1}`;
const remotePath1 = `${remoteFolder}/${fileName1}`;
const buffer1 = dataTtd[0] && Buffer.isBuffer(dataTtd[0].gambar) ? dataTtd[0].gambar : null;
const client = new ftp();
client.on('ready', () => {
  client.list(remoteFolder, (err, list) => { 
    if (err) {
      client.end();
      return res.status(500).json({ status: false, message: 'FTP list error', error: err.message });
    }

    const fileNames = list.map(file => file.name);
    const tasks = [];

    if (buffer1 && !fileNames.includes(fileName1)) {
      tasks.push(new Promise((resolve, reject) => {
        client.put(buffer1, remotePath1, err => {
          if (err) return reject(err);
          resolve('file1 uploaded');
        });
      }));
    }
    Promise.all(tasks)
      .then(() => {
        client.end();
       res.json({
      status: true,
      message: 'Get getReportFormMBPengambilanPKPP Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NoMB: modifiedData[0].no_mb,
      data_NoSPB: modifiedData[0].no_mutasi,
      data_Tanggal: modifiedData[0].tgl_mutasi,
      data_TglValuta: modifiedData[0].tgl_valuta,
      data_Via: modifiedData[0].via,
      data_Nopol: modifiedData[0].nopol,
      data_Noreff: modifiedData[0].no_ref,
      data_Supplier: modifiedData[0].supplier,
      data_AlamatSupplier: modifiedData[0].alamat_supplier,
      data_Keterangan: modifiedData[0].keterangan,
      ttd_1: `http://kcnwarehouse.co.id/cdn${pathNamaFile1}`,
      data_TotalQty:
        totalQty === '0' || totalQty === 0
          ? ''
          : totalQty % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalQty)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalQty),
      data_TotalBerat:
        totalBerat === '0' || totalBerat === 0
          ? ''
          : totalBerat % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalBerat)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalBerat),
      data: modifiedData,
    });
      })
      .catch(err => {
        client.end();
        return res.status(500).json({
          status: false,
          message: 'FTP upload error',
          error: err.message,
        });
      });
   } )
})
client.connect({
  host: '10.10.1.115',
  user: 'fasdbs',
  password: 'password@1',
});
    // res.json({
    //   status: true,
    //   message: 'Get getReportFormMBPengambilanPKP Succes',
    //   data_NamaEntitas: info[0].nama_divisi,
    //   data_Alamat1: info[0].alamat1,
    //   data_Alamat2: info[0].alamat2,
    //   data_Alamat3: info[0].alamat3,
    //   data_NoMB: modifiedData[0].no_mb,
    //   data_NoSPB: modifiedData[0].no_mutasi,
    //   data_Tanggal: modifiedData[0].tgl_mutasi,
    //   data_TglValuta: modifiedData[0].tgl_valuta,
    //   data_Via: modifiedData[0].via,
    //   data_Nopol: modifiedData[0].nopol,
    //   data_Noreff: modifiedData[0].no_ref,
    //   data_Supplier: modifiedData[0].supplier,
    //   data_AlamatSupplier: modifiedData[0].alamat_supplier,
    //   data_Keterangan: modifiedData[0].keterangan,
    //   data_TotalQty:
    //     totalQty === '0' || totalQty === 0
    //       ? ''
    //       : totalQty % 1 >= 0.5
    //       ? new Intl.NumberFormat('en-US', {
    //           maximumFractionDigits: 2,
    //           minimumFractionDigits: 2,
    //         }).format(totalQty)
    //       : new Intl.NumberFormat('en-US', {
    //           maximumFractionDigits: 2,
    //         }).format(totalQty),
    //   data_TotalBerat:
    //     totalBerat === '0' || totalBerat === 0
    //       ? ''
    //       : totalBerat % 1 >= 0.5
    //       ? new Intl.NumberFormat('en-US', {
    //           maximumFractionDigits: 2,
    //           minimumFractionDigits: 2,
    //         }).format(totalBerat)
    //       : new Intl.NumberFormat('en-US', {
    //           maximumFractionDigits: 2,
    //         }).format(totalBerat),
    //   data: modifiedData,
    // });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportFormMBAntarEkspedisi = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormMBAntarEkspedisi(ent, param1);

    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        line_num: index + 1,
        tgl_mutasi: item.tgl_mutasi === null ? null : moment(item.tgl_mutasi).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('DD-MM-YYYY'),
        qty_std:
          item.qty_std % 1 !== 0
            ? item.qty_std.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty_std.toLocaleString('en-US'),
        qty:
          item.qty % 1 !== 0
            ? item.qty.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty.toLocaleString('en-US'),
        berat:
          item.berat === '0' || item.berat === 0
            ? ''
            : item.berat % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.berat)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.berat),
      };
    });
    let totalBerat = 0;
    let totalQty = 0;
    modifiedData.forEach((item) => {
      totalBerat += parseFloat(item.berat.replace(',', ''));
      totalQty += parseFloat(item.qty.replace(',', ''));
    });
    res.json({
      status: true,
      message: 'Get getReportFormMBAntarEkspedisi Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NoMB: modifiedData[0].no_mb,
      data_NoSPB: modifiedData[0].no_mutasi,
      data_Tanggal: modifiedData[0].tgl_mutasi,
      data_TglValuta: modifiedData[0].tgl_valuta,
      data_Via: modifiedData[0].via,
      data_Nopol: modifiedData[0].nopol,
      data_Noreff: modifiedData[0].no_ref,
      data_Supplier: modifiedData[0].supplier,
      data_AlamatSupplier: modifiedData[0].alamat_supplier,
      data_NamaCustomer: modifiedData[0].nama_customer,
      data_AlamatCustomer: modifiedData[0].alamat_customer,
      data_Keterangan: modifiedData[0].keterangan,
      data_TotalBerat:
        totalBerat === '0' || totalBerat === 0
          ? ''
          : totalBerat % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalBerat)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalBerat),
      data_TotalQty:
        totalQty === '0' || totalQty === 0
          ? ''
          : totalQty % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalQty)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalQty),
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportFormMBAntarEkspedisiFix = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormMBAntarEkspedisiFix(ent, param1);

    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        line_num: index + 1,
        tgl_mutasi: item.tgl_mutasi === null ? null : moment(item.tgl_mutasi).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('DD-MM-YYYY'),
        qty_std:
          item.qty_std % 1 !== 0
            ? item.qty_std.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty_std.toLocaleString('en-US'),
        qty:
          item.qty % 1 !== 0
            ? item.qty.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty.toLocaleString('en-US'),
        berat:
          item.berat === '0' || item.berat === 0
            ? ''
            : item.berat % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.berat)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.berat),
      };
    });
    let totalBerat = 0;
    let totalQty = 0;
    modifiedData.forEach((item) => {
      totalBerat += parseFloat(item.berat.replace(',', ''));
      totalQty += parseFloat(item.qty.replace(',', ''));
    });
    const [dataTtd] = await reportFormModels.tandaTangan(ent, modifiedData[0].nip_ttd);
    let ttdBase64 = '';
    if (dataTtd && Buffer.isBuffer(dataTtd[0]?.gambar)) {
      ttdBase64 = dataTtd[0].gambar.toString('base64');
    }

      const nip = modifiedData[0].nip_ttd;
const fileName1 = `ttd_mb_${nip}.jpg`;
const remoteFolder = `/Images/TTD`;
const pathNamaFile1 = `/img/TTD/${fileName1}`;
const remotePath1 = `${remoteFolder}/${fileName1}`;
const buffer1 = dataTtd[0] && Buffer.isBuffer(dataTtd[0].gambar) ? dataTtd[0].gambar : null;
const client = new ftp();
client.on('ready', () => {
  client.list(remoteFolder, (err, list) => { 
    if (err) {
      client.end();
      return res.status(500).json({ status: false, message: 'FTP list error', error: err.message });
    }

    const fileNames = list.map(file => file.name);
    const tasks = [];

    if (buffer1 && !fileNames.includes(fileName1)) {
      tasks.push(new Promise((resolve, reject) => {
        client.put(buffer1, remotePath1, err => {
          if (err) return reject(err);
          resolve('file1 uploaded');
        });
      }));
    }
    Promise.all(tasks)
      .then(() => {
        client.end();
         res.json({
      status: true,
      message: 'Get getReportFormMBAntarEkspedisi Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Alamat3: info[0].alamat3,
      data_NoMB: modifiedData[0].no_mb,
      data_NoSPB: modifiedData[0].no_mutasi,
      data_Tanggal: modifiedData[0].tgl_mutasi,
      data_TglValuta: modifiedData[0].tgl_valuta,
      data_Via: modifiedData[0].via,
      data_Nopol: modifiedData[0].nopol,
      data_Noreff: modifiedData[0].no_ref,
      data_Supplier: modifiedData[0].supplier,
      data_AlamatSupplier: modifiedData[0].alamat_supplier,
      data_NamaCustomer: modifiedData[0].nama_customer,
      data_AlamatCustomer: modifiedData[0].alamat_customer,
      ttd_1: `http://kcnwarehouse.co.id/cdn${pathNamaFile1}`,
      data_Keterangan: modifiedData[0].keterangan,
      data_TotalBerat:
        totalBerat === '0' || totalBerat === 0
          ? ''
          : totalBerat % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalBerat)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalBerat),
      data_TotalQty:
        totalQty === '0' || totalQty === 0
          ? ''
          : totalQty % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalQty)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalQty),
      data: modifiedData,
    });
      })
      .catch(err => {
        client.end();
        return res.status(500).json({
          status: false,
          message: 'FTP upload error',
          error: err.message,
        });
      });
   } )
})
client.connect({
  host: '10.10.1.115',
  user: 'fasdbs',
  password: 'password@1',
});
   
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormPemasukanLainBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  // const param3 = req.query.param3

  try {
    const [master] = await reportFormModels.getReportFormPemasukanLainBMMaster(ent, param2);
    const [detail] = await reportFormModels.getReportFormPemasukanLainBMDetail(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const terbilang = await globalModels.getTerbilang(
      ent,
      detail[0].nilai_mu % 1 >= 0.5 ? Math.ceil(detail[0].nilai_mu) : Math.floor(detail[0].nilai_mu),
    );
    const modifiedData = detail.map((item, index) => {
      return {
        ...item,
        line_num: index + 1,
      };
    });
    res.json({
      status: true,
      message: 'Get getReportFormPemasukanLainBM Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_NoAkunDebet: master[0].no_akun_debet,
      data_NamaAkunDebet: master[0].nama_akun_debet,
      data_Kepada: master[0].kepada,
      data_Keterangan: master[0].catatan,
      data_Tanggal: master[0].tgl_dokumen === null ? null : moment(master[0].tgl_dokumen).format('DD-MM-YYYY'),
      data_TanggalBuat:
        master[0].tgl_trxdokumen === null ? null : moment(master[0].tgl_trxdokumen).format('DD-MM-YYYY'),
      data_NoDokumen: master[0].no_dokumen,
      data_NoWarkat: master[0].no_warkat,
      data_TanggalValuta: master[0].tgl_valuta === null ? null : moment(master[0].tgl_valuta).format('DD-MM-YYYY'),
      data_KodeMu: master[0].kode_mu,
      data_Kurs: master[0].kurs,
      data_JumlahMU: master[0].jumlah_mu,
      data_Terbilang: `*** ${terbilang[0].terbilang} ***`,
      data_KodeMu: master[0].kode_mu,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportFormPHU = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormPHU(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const terbilang = await globalModels.getTerbilang(
      ent,
      data[0].jumlah_mis % 1 >= 0.5 ? Math.ceil(data[0].jumlah_mis) : Math.floor(data[0].jumlah_mis),
    );
    let totalFaktur = 0;
    let totalSisaHutang = 0;
    let totalBayarMu = 0;
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_fb: item.tgl_fb === null ? null : moment(item.tgl_fb).format('DD-MM-YYYY'),
        tgl_jt: item.tgl_jt === null ? null : moment(item.tgl_jt).format('DD-MM-YYYY'),
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('DD-MM-YYYY'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('DD-MM-YYYY'),
        tgl_approved: item.tgl_approved === null ? null : moment(item.tgl_approved).format('DD-MM-YYYY'),
        tgl_pengakuan: item.tgl_pengakuan === null ? null : moment(item.tgl_pengakuan).format('DD-MM-YYYY'),
        tgl_TTP: item.tgl_TTP === null ? null : moment(item.tgl_TTP).format('DD-MM-YYYY'),
        tgl_setorgiro: item.tgl_setorgiro === null ? null : moment(item.tgl_setorgiro).format('DD-MM-YYYY'),
        tgl_trxdokumen: item.tgl_trxdokumen === null ? null : moment(item.tgl_trxdokumen).format('DD-MM-YYYY'),
        total_faktur:
          item.total_faktur % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.total_faktur)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.total_faktur),
        sisa_hutang:
          item.sisa_hutang % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.sisa_hutang)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.sisa_hutang),
        bayar_mu:
          item.bayar_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.bayar_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.bayar_mu),
        line_num: index + 1,
      };
    });
    const sumFunction = (data, key) => {
      return data.reduce((sum, item) => {
        // Menghilangkan koma dari string dan mengubahnya menjadi angka
        const number = parseFloat(item[key].replace(/,/g, ''));
        return sum + number;
      }, 0);
    };

    totalFaktur = sumFunction(modifiedData, 'total_faktur');
    totalSisaHutang = sumFunction(modifiedData, 'sisa_hutang');
    totalBayarMu = sumFunction(modifiedData, 'bayar_mu');
    res.json({
      status: true,
      message: 'Get getReportFormPHU Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_NamaRelasi: modifiedData[0].nama_relasi,
      data_NoWarkat: modifiedData[0].no_warkat,
      data_TanggalValuta: modifiedData[0].tgl_valuta,
      data_TanggalPencairan: modifiedData[0].tgl_pengakuan,
      data_NomorDokumen: modifiedData[0].no_dokumen,
      data_Tanggal: modifiedData[0].tgl_dokumen,
      data_TanggalBuat: modifiedData[0].tgl_trxdokumen,
      data_NoReferensi: modifiedData[0].no_TTP,
      data_TanggalReferensi: modifiedData[0].tgl_TTP,
      data_NamaAkun: modifiedData[0].nama_akun,
      data_JumlahMiss:
        modifiedData[0].jumlah_mis % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(modifiedData[0].jumlah_mis)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(modifiedData[0].jumlah_mis),
      data_TotalFaktur:
        totalFaktur % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalFaktur)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalFaktur),
      data_TotalSisaHutang:
        totalSisaHutang % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalSisaHutang)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalSisaHutang),
      data_TotalBayarMu:
        totalBayarMu % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalBayarMu)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalBayarMu),
      data_Terbilang: `*** ${terbilang[0].terbilang} ***`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormJU = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    let totalKredit = 0;
    let totalDebit = 0;
    const [master] = await jurnalUmumModels.getMasterJurnalUmum(ent, param1);

    const modifiedMaster = master.map((item) => {
      totalKredit += parseFloat(item.kredit_rp);
      totalDebit += parseFloat(item.debet_rp);
      return {
        ...item,
        tgl_trxdokumen: item.tgl_trxdokumen === null ? null : moment(item.tgl_trxdokumen).format('DD-MM-YYYY'),
      };
    });
    const terbilangKredit = await globalModels.getTerbilang(ent, totalKredit);
    const terbilangDebit = await globalModels.getTerbilang(ent, totalDebit);
    const [jurnal] = await reportFormModels.getReportFormJU(ent, param1);
    const modifiedJurnal = jurnal.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_rekonsil: item.tgl_rekonsil === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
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
    // Totdal Debit & Kredit

    const [info] = await globalModels.getInfo(ent);

    res.json({
      status: true,
      message: 'Get getReportFormJU Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_Alamt1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Telp: info[0].telp,
      data_TanggalBuat: modifiedMaster[0].tgl_trxdokumen,
      data_Tanggal: modifiedJurnal[0].tgl_dokumen,
      data_NoDokumen: modifiedMaster[0].no_dokumen,
      data_Catatan: modifiedMaster[0].catatan,
      data_TotalKredit:
        totalKredit % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalKredit)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalKredit),
      data_TotalDebit:
        totalDebit % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalDebit)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalDebit),

      data_TerbilangKredit: `*** ${terbilangKredit[0].terbilang} ***`,
      data_TerbilangDebit: `*** ${terbilangDebit[0].terbilang} ***`,
      data: modifiedJurnal,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportFormPengeluaranLainBKK = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [master] = await bkModels.getMasterPengeluaranLainBK(ent, param1, 'approved');
    const [detail] = await reportFormModels.getReportFormPengeluaranLainBKK(ent, param1);
    const terbilang = await globalModels.getTerbilang(ent, detail[0].jumlah);
    const [info] = await globalModels.getInfo(ent);

    const modifiedDataMaster = master.map((item, index) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_trxdokumen: item.tgl_trxdokumen === null ? null : moment(item.tgl_trxdokumen).format('DD-MM-YYYY'),
        jumlah_mu:
          item.jumlah_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_mu),
      };
    });

    const modifiedDataDetail = detail.map((item, index) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('DD-MM-YYYY'),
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
        jumlah:
          item.jumlah % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah),
        line_num: index + 1,
      };
    });
    res.json({
      status: true,
      message: 'Get getReportFormPengeluaranLainBKK Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_Alamt1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Telp: info[0].telp,
      data_AkunKas: `${modifiedDataMaster[0].no_akun} - ${modifiedDataMaster[0].nama_akun}`,
      data_Kepada: modifiedDataMaster[0].kepada,
      data_Catatan: modifiedDataMaster[0].catatan,
      data_TanggalBuat: modifiedDataMaster[0].tgl_trxdokumen,
      data_Tanggal: modifiedDataMaster[0].tgl_dokumen,
      data_TanggalValuta: modifiedDataMaster[0].tgl_valuta,
      data_NoWarkat: modifiedDataMaster[0].no_warkat,
      data_NoDokumen: modifiedDataMaster[0].no_dokumen,
      data_MataUang: modifiedDataMaster[0].kode_mu,
      data_Kurs: modifiedDataMaster[0].kurs,
      data_Total: modifiedDataMaster[0].jumlah_mu,
      data_Terbilang: `*** ${terbilang[0].terbilang} ***`,
      data: modifiedDataDetail,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormFPB = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormFPB(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_fpb: item.tgl_fpb === null ? null : moment(item.tgl_fpb).format('DD-MM-YYYY'),
        tgl_berlaku: item.tgl_berlaku === null ? null : moment(item.tgl_berlaku).format('DD-MM-YYYY'),
        tgl_blk: item.tgl_blk === null ? null : moment(item.tgl_blk).format('DD-MM-YYYY'),
        tgl_kirim: item.tgl_kirim === null ? null : moment(item.tgl_kirim).format('DD-MM-YYYY'),
        nama_termin: item.nama_termin.toString('utf8'),
        harga_mu:
          item.harga_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.harga_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.harga_mu),
        jumlah_mu:
          item.jumlah_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_mu),
        jumlah_rp:
          item.jumlah_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_rp),
        harga_rp:
          item.harga_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.harga_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.harga_rp),
        total_mu:
          item.harga_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.total_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.total_mu),
        netto_mu:
          item.netto_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.netto_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.netto_mu),
        diskon_dok_mu:
          item.diskon_dok_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.diskon_dok_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.diskon_dok_mu),
        total_pajak_mu:
          item.total_pajak_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.total_pajak_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.total_pajak_mu),
        kirim_mu:
          item.kirim_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.kirim_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.kirim_mu),
        line_num: index + 1,
      };
    });
    res.json({
      status: true,
      message: 'Get getReportFormFPB Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_Alamt1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Telp: info[0].telp,
      data_NamaRelasi: modifiedData[0].nama_relasi,
      data_AlamatRelasi: modifiedData[0].alamat_relasi,
      data_NoFB: modifiedData[0].no_fpb,
      data_Tanggal: modifiedData[0].tgl_fpb,
      data_Entitas: modifiedData[0].kode_entitas,
      data_Termin: modifiedData[0].nama_termin,
      data_TglBerlaku: modifiedData[0].tgl_berlaku,
      data_Catatan: modifiedData[0].keterangan,
      data_Pemesan: modifiedData[0].nama_pemesan,
      data_Dikirim: modifiedData[0].fob,
      data_JumlahMu: modifiedData[0].jumlah_mu,
      data_totalMu: modifiedData[0].total_mu,
      data_diskonDokMu: modifiedData[0].diskon_dok_mu,
      data_dppMu: modifiedData[0].dpp_mu,
      data_totalPajakMu: modifiedData[0].total_pajak_mu,
      data_kirimMu: modifiedData[0].kirim_mu,
      data_nettoMu: modifiedData[0].netto_mu,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormFPAC = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormFPAC(ent, param1);
    const [info] = await globalModels.getInfo(ent);

    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_fpac: item.tgl_fpac === null ? null : moment(item.tgl_fpac).format('DD-MM-YYYY'),
        tgl_berlaku: item.tgl_berlaku === null ? null : moment(item.tgl_berlaku).format('DD-MM-YYYY'),
        tgl_blk: item.tgl_blk === null ? null : moment(item.tgl_blk).format('DD-MM-YYYY'),
        tgl_kirim: item.tgl_kirim === null ? null : moment(item.tgl_kirim).format('DD-MM-YYYY'),
        nama_termin: item.nama_termin.toString('utf8'),
        harga_mu:
          item.harga_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.harga_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.harga_mu),
        jumlah_mu:
          item.jumlah_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_mu),
        jumlah_rp:
          item.jumlah_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_rp),
        harga_rp:
          item.harga_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.harga_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.harga_rp),
        total_mu:
          item.harga_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.total_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.total_mu),
        netto_mu:
          item.netto_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.netto_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.netto_mu),
        diskon_dok_mu:
          item.diskon_dok_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.diskon_dok_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.diskon_dok_mu),
        total_pajak_mu:
          item.total_pajak_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.total_pajak_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.total_pajak_mu),
        kirim_mu:
          item.kirim_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.kirim_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.kirim_mu),
        potongan_mu:
          item.potongan_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.potongan_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.potongan_mu),
        line_num: index + 1,
      };
    });

    res.json({
      status: true,
      message: 'Get getReportFormFPAC Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_Alamt1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Telp: info[0].telp,
      data_NamaRelasi: modifiedData[0].nama_relasi,
      data_AlamatRelasi: modifiedData[0].alamat_relasi,
      data_NoFB: modifiedData[0].no_fpac,
      data_Tanggal: modifiedData[0].tgl_fpac,
      data_EntitasPembeli: modifiedData[0].kode_entitas,
      data_Termin: modifiedData[0].nama_termin,
      data_TglBerlaku: modifiedData[0].tgl_berlaku,
      data_Catatan: modifiedData[0].keterangan,
      data_Dikirim: modifiedData[0].fob,
      data_JumlahMu: modifiedData[0].jumlah_mu,
      data_totalMu: modifiedData[0].total_mu,
      data_diskonDokMu: modifiedData[0].diskon_dok_mu,
      data_dppMu: modifiedData[0].dpp_mu,
      data_totalPajakMu: modifiedData[0].total_pajak_mu,
      data_kirimMu: modifiedData[0].kirim_mu,
      data_nettoMu: modifiedData[0].netto_mu,
      data_PotonganMu: modifiedData[0].potongan_mu,
      data_EntitasPenjual: modifiedData[0].entitas_cabang_jual,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const sumFunction = (data, key) => {
  return data.reduce((sum, item) => {
    // Menghilangkan koma dari string dan mengubahnya menjadi angka
    const number = parseFloat(item[key].replace(/,/g, ''));
    return sum + number;
  }, 0);
};
const getReportFormPPI = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormPPI(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const terbilang = await globalModels.getTerbilang(ent, data[0].jumlah_mu);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('DD-MM-YYYY'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('DD-MM-YYYY'),
        tgl_approved: item.tgl_approved === null ? null : moment(item.tgl_approved).format('DD-MM-YYYY'),
        tgl_pengakuan: item.tgl_pengakuan === null ? null : moment(item.tgl_pengakuan).format('DD-MM-YYYY'),
        tgl_setorgiro: item.tgl_setorgiro === null ? null : moment(item.tgl_setorgiro).format('DD-MM-YYYY'),
        tgl_trxdokumen: item.tgl_trxdokumen === null ? null : moment(item.tgl_trxdokumen).format('DD-MM-YYYY'),
        tglvaluta: item.tglvaluta === null ? null : moment(item.tglvaluta, 'DD-MM-YYYY').format('DD-MM-YYYY'),
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('DD-MM-YYYY'),
        JT: item.JT === null ? null : moment(item.JT).format('DD-MM-YYYY'),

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
        netto_mu:
          item.netto_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.netto_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.netto_mu),
        Lunas_mu:
          item.Lunas_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.Lunas_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.Lunas_mu),
        total_pajak_rp:
          item.total_pajak_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.total_pajak_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.total_pajak_rp),
        bayar_mu:
          item.bayar_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.bayar_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.bayar_mu),
        Lunas_awal:
          item.Lunas_awal % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.Lunas_awal)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.Lunas_awal),
        owing:
          item.owing % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.owing)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.owing),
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

    const totalNilaiFaktur = sumFunction(modifiedData, 'netto_mu');
    const totalYangHarusDibayar = sumFunction(modifiedData, 'owing');
    const totalNominal = sumFunction(modifiedData, 'bayar_mu');
    res.json({
      status: true,
      message: 'Get getReportFormPPI Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaPrsh: info[0].nama_prsh,
      data_Alamt1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Telp: info[0].telp,
      data_NamaRelasi: modifiedData[0].nama_relasi,
      data_NoCek_BG: modifiedData[0].no_warkat,
      data_TglValuta: modifiedData[0].tgl_valuta,
      data_TglPencairan: modifiedData[0].tgl_pengakuan,
      data_Jumlah: modifiedData[0].jumlah_mu,
      data_No: modifiedData[0].no_dokumen,
      data_Tanggal: modifiedData[0].tgl_dokumen,
      data_Tgl_Buat: modifiedData[0].tgl_dokumen,
      data_AkunDebet: modifiedData[0].nama_akun,
      data_Terbilang: `*** ${terbilang[0].terbilang} ***`,
      data_totalFaktur:
        totalNilaiFaktur % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalNilaiFaktur)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalNilaiFaktur),
      data_totalYangHarusDibayar:
        totalYangHarusDibayar % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalYangHarusDibayar)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalYangHarusDibayar),
      data_totalNominal:
        totalNominal % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalNominal)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalNominal),
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailHutangSupplier = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getDetailHutangSupplier(ent, param1);
    const [info] = await globalModels.getInfo(ent);

    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_sj: item.tgl_sj === null ? null : moment(item.tgl_sj).format('DD-MM-YYYY'),
        tgl_fb: item.tgl_fb === null ? null : moment(item.tgl_fb).format('DD-MM-YYYY'),
        tgl_trxfb: item.tgl_trxfb === null ? null : moment(item.tgl_trxfb).format('DD-MM-YYYY'),
        jatuh_tempo: item.jatuh_tempo === null ? null : moment(item.jatuh_tempo).format('DD-MM-YYYY'),
        Sisa_utang:
          item.Sisa_utang % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.Sisa_utang)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.Sisa_utang),
        line_num: index + 1,
      };
    });
    const totalSisaHutang = globalModels.sumFunction(modifiedData, 'Sisa_utang');

    res.json({
      status: true,
      message: 'Get getDetailHutangSupplier Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Tanggal: `Sampai Dengan Tgl. ${moment().format('DD MMMM YYYY')}`,
      data_NamaSupplier: data[0].nama_relasi,
      data_NoRekening: data[0].no_supp,
      data_TotalSisaHutang:
        totalSisaHutang % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalSisaHutang)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalSisaHutang),
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailHistoryBayarSupplier = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getDetailHistoryBayarSupplier(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        tgl_tempo: item.tgl_tempo === null ? null : moment(item.tgl_tempo).format('DD-MM-YYYY'),
        tgl_real: item.tgl_real === null ? null : moment(item.tgl_real).format('DD-MM-YYYY'),
        tgl_fb: item.tgl_fb === null ? null : moment(item.tgl_fb).format('DD-MM-YYYY'),
        netto_mu:
          item.netto_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.netto_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.netto_mu),
        bayar:
          item.bayar % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.bayar)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.bayar),
        realisasi:
          item.realisasi % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.realisasi)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.realisasi),
        line_num: index + 1,
      };
    });
    const totalBayar = globalModels.sumFunction(modifiedData, 'bayar');
    const totalRealiasi = globalModels.sumFunction(modifiedData, 'realisasi');
    res.json({
      status: true,
      message: 'Get getDetailHistoryBayarSupplier Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NamaSupplier: data[0].nama_relasi,
      data_TotalBayar:
        totalBayar % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalBayar)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalBayar),
      data_TotalRealiasi:
        totalRealiasi % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(totalRealiasi)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(totalRealiasi),
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormFBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await reportFormModels.getReportFormFBM(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      return {
        ...item,
        tgl_mb: item.tgl_mb === null ? null : moment(item.tgl_mb).format('DD-MM-YYYY'),
        tgl_fbm: item.tgl_fbm === null ? null : moment(item.tgl_fbm).format('DD-MM-YYYY'),
        tgl_approval: item.tgl_approval === null ? null : moment(item.tgl_approval).format('DD-MM-YYYY'),
      };
    });
    res.json({
      status: true,
      message: 'Get getReportFormFBM Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NoMB: modifiedData[0].no_mb,
      data_TglMB: modifiedData[0].tgl_mb,
      data_Via: modifiedData[0].via,
      data_Nopol: modifiedData[0].nopol,
      data_SupplierAsal: modifiedData[0].nama_relasi,
      data_NoFBM: modifiedData[0].no_fbm,
      data_TglFBM: modifiedData[0].tgl_fbm,
      data_FJCust: modifiedData[0].no_fj_cust,
      data_FJPabrik: modifiedData[0].no_fj_pabrik,
      data_FJEkspedisi: modifiedData[0].no_fj_exp,
      data_OlehUser: modifiedData[0].userid,
      data_Tanggal: modifiedData[0].tgl_approval,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

// const getReportFormProsesPostingTTP = async (req, res) => {
//   const ent = req.query.entitas;
//   const params = req.query;

//   try {
//     const [data] = await reportFormModels.getReportFormProsesPostingTTP(ent, params);
//     const [info] = await globalModels.getInfo(ent);
//     const groupedData = data.reduce((acc, current) => {
//       const key = current.sales_penjual;
//       if (!acc[key]) {
//         acc[key] = [];
//       }
//       acc[key].push(current);
//       return acc;
//     }, {});

//     // Convert grouped data into an array format if needed
//     const result = Object.keys(groupedData).map((sales) => {
//       return {
//         salesAktual: groupedData[sales][0]['sales'],
//         sales_penjual: sales,
//         om: groupedData[sales][0]['nama_om'],
//         spv: groupedData[sales][0]['spv'],
//         records: groupedData[sales],
//       };
//     });
//     res.json({
//       status: true,
//       message: 'Get getReportFormProsesPostingTTP Succes',
//       data_NamaEntitas: info[0].nama_divisi,
//       data_Periode: `Periode tgl. sampai dengan ${moment(params.param2).format('DD MMMM YYYY')}`,
//       data: result,
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: 'Server Error',
//       serverMessage: error.message,
//     });
//   }
// };
const getReportFormProsesPostingTTP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let currentSales = null;
  let lineNum = 0;
  try {
    const [data] = await reportFormModels.getReportFormProsesPostingTTP(ent, params);
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item, index) => {
      if (item.sales_penjual !== currentSales) {
        currentSales = item.sales_penjual;
        lineNum = 1;
      } else {
        lineNum++;
      }
      return {
        ...item,
        sisa_piutang: item.sisa_piutang === null ? null : parseFloat(item.sisa_piutang),
        sisa_warkat: item.sisa_warkat === null ? null : parseFloat(item.sisa_warkat),
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('DD-MM-YYYY'),
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        jatuh_tempo: item.jatuh_tempo === null ? null : moment(item.jatuh_tempo).format('DD-MM-YYYY'),
        bg_tempo: item.bg_tempo === null ? null : moment(item.bg_tempo).format('DD-MM-YYYY'),
        jatuh_tempo_cetak: item.jatuh_tempo_cetak === null ? null : moment(item.jatuh_tempo_cetak).format('DD-MM-YYYY'),
        line_num: lineNum,
      };
    });

    const sisaPiutangSum = sumFunction(data, 'sisa_piutang');
    const sisaWarkatSum = sumFunction(data, 'sisa_warkat');
    const total = sisaPiutangSum + sisaWarkatSum;
    res.json({
      status: true,
      message: 'Get getReportFormProsesPostingTTP Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Periode: `Periode tgl. sampai dengan ${moment(params.param2).format('DD MMMM YYYY')}`,
      data_TotalPiutang:
        sisaPiutangSum % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(sisaPiutangSum)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(sisaPiutangSum),
      data_TotalWarkat:
        sisaWarkatSum % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(sisaWarkatSum)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(sisaWarkatSum),
      data_Total:
        total % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(total)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(total),
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormBOKDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [info] = await globalModels.getInfo(ent);
    const [data] = await reportFormModels.getReportFormBOKDashboard(ent, params);

    res.json({
      status: true,
      message: 'Get getReportFormBOKDashboard Succes',
      data_NamaPrsh: info[0].nama_prsh,
      data_NamaEntitas: info[0].nama_divisi,
      data_Alamat1: info[0].alamat1,
      data_Alamat2: info[0].alamat2,
      data_Telp: info[0].telp,
      data_Fax: info[0].fax,
      data_TanggalFK: moment(data[0].tgl_fk).format('DD-MM-YYYY'),
      data_Tanggal: moment(data[0].tanggal_fk).format('DD-MM-YYYY'),
      data_no: data[0].no_fk,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormKasOpname = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  try {
    let salesCounters = {};
    let kr2Counter = 1;
    const [info] = await globalModels.getInfo(ent);
    const [quKas] = await reportFormModels.quKasOpname(ent, params);
    const [quKOP] = await reportFormModels.quKOPOpname(ent, params);
    const kas = quKas.map((item) => {
      let newItem = { ...item };

      if (newItem.kr === 2) {
        newItem.line_num = kr2Counter++;
      } else if (newItem.kr === 1) {
        if (!salesCounters[newItem.id]) {
          salesCounters[newItem.id] = {};
        }

        if (newItem.nama_sales) {
          if (!salesCounters[newItem.id][newItem.nama_sales]) {
            salesCounters[newItem.id][newItem.nama_sales] = 1;
          }
          newItem.line_num = salesCounters[newItem.id][newItem.nama_sales]++;
        } else {
          if (!salesCounters[newItem.id].null) {
            salesCounters[newItem.id].null = 1;
          }
          newItem.line_num = salesCounters[newItem.id].null++;
        }
      }

      return newItem;
    });

    const data = {
      data_kas: kas.map((item) => {
        return {
          ...item,
          tgl: item.tgl === null ? null : moment(item.tgl).format('DD-MM-YYYY'),
        };
      }),
      data_kop: quKOP.map((item, index) => {
        return {
          ...item,
        };
      }),
    };

    res.json({
      status: true,
      message: 'Get getReportFormKasOpname Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Periode: `Tanggal. ${moment(params.param1).format('DD MMMM YYYY')}`,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportFormRPE = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [info] = await globalModels.getInfo(ent);
    const [data] = await reportFormModels.getReportFormRPE(ent, params);
    const modifiedData = data.map((item, index) => {
      const lineNum = index + 1;
      return {
        ...item,
        tgl_rpe: item.tgl_rpe === null ? null : moment(item.tgl_rpe).format('DD-MM-YYYY'),
        tgl_mb: item.tgl_mb === null ? null : moment(item.tgl_mb).format('DD-MM-YYYY'),
        line_num: lineNum,
      };
    });
    res.json({
      status: true,
      message: 'Get getReportFormRPE Succes',
      data_Ekspedisi: data[0].ekspedisi,
      data_Invoice: data[0].no_invoice,
      data_TanggalRPE: moment(data[0].tgl_rpe).format('DD-MM-YYYY'),
      data_NamaEntitas: info[0].nama_divisi,
      data_sub_total: data[0].sub_total,
      data_total_tambahan: data[0].total_tambahan,
      data_biaya_lain: data[0].biaya_lain,
      data_total_tagih: data[0].total_tagih,
      data_bayar_mu: data[0].bayar_mu,
      data_total_bayar: data[0].total_bayar,
      data_total_klaim_ekspedisi: data[0].total_klaim_ekspedisi,
      data_potongan_lain: data[0].potongan_lain,
      data_total_pph: data[0].total_pph,
      data_total_pembayaran: data[0].total_pembayaran,
      data_bank: data[0].bank,
      data_norek: data[0].norek,
      data_nama_rek: data[0].nama_rek,
      data_ket_biaya: data[0].ket_biaya,
      data_keterangan: data[0].keterangan,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormRBA = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await reportFormModels.ReportFormRBA(ent, params);
    const modifiedData = data.map((item, index) => {
      const lineNum = index + 1;
      return {
        ...item,
        tgl1: item.tgl1 === null ? null : item.tgl1.toString('utf8'),
        tgl2: item.tgl2 === null ? null : item.tgl2.toString('utf8'),
        tgl3: item.tgl3 === null ? null : item.tgl3.toString('utf8'),
        line_num: lineNum,
      };
    });
    const [info] = await globalModels.getInfo(ent);
    res.json({
      status: true,
      message: 'Get ReportFormRBA Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Periode: moment().format('YYYY'),
      data_NamaHeader: modifiedData[0].nama_header,
      data_NamaSupp: modifiedData[0].nama_supp,
      data_NoRBA: modifiedData[0].no_rpeba,
      data_TanggalACC: moment(modifiedData[0].tgl_acc).format('DD-MM-YYYY'),
      data_TanggalDiBuat: moment(modifiedData[0].tgl_rpeba).format('DD-MM-YYYY'),
      data_NamaBank: modifiedData[0].bank,
      data_NoRek: modifiedData[0].norek,
      data_AN: modifiedData[0].nama_rek,
      data_Tgl1: modifiedData[0].tgl1,
      data_Tgl2: modifiedData[0].tgl2,
      data_Tgl3: modifiedData[0].tgl3,
      data_AliasMNama: modifiedData[0].alias_mnama,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormRBAFix = async (req, res) => {
  const ent = req.query.entitas;

  const params = req.query;

  try {
    const [data] = await reportFormModels.ReportFormRBAFix(ent, params);
    // const modifiedData = data.map((item, index) => {
    //   const lineNum = index + 1;
    //   return {
    //     ...item,
    //     tgl1: item.tgl1 === null ? null : item.tgl1.toString('utf8'),
    //     tgl2: item.tgl2 === null ? null : item.tgl2.toString('utf8'),
    //     tgl3: item.tgl3 === null ? null : item.tgl3.toString('utf8'),
    //     line_num: lineNum,
    //   };
    // });
    const [info] = await globalModels.getInfo(ent);
    const [dataTtd] = await reportFormModels.tandaTangan(ent, data[0].nip);
    const [dataTtdApp] = await reportFormModels.tandaTangan(ent, data[0].nip_app);
    console.log('dataTtd = ', dataTtd, data[0].nip);
    // Konversi Buffer tanda tangan ke base64 (jika ada dan berupa Buffer)
let ttdBase64 = '';
let ttdBase64App = '';
if (dataTtd && Buffer.isBuffer(dataTtd[0]?.gambar)) {
  ttdBase64 = dataTtd[0].gambar.toString('base64');
}
if (dataTtdApp && Buffer.isBuffer(dataTtdApp[0]?.gambar)) {
  ttdBase64App = dataTtdApp[0].gambar.toString('base64');
}
const nip = data[0].nip;
const nip_app = data[0].nip_app;
const fileName1 = `ttd_${nip}.jpg`;
const fileName2 = `ttd_${nip_app}.jpg`;
const remoteFolder = `/Images/TTD`;
const pathNamaFile1 = `/img/TTD/${fileName1}`;
const pathNamaFile2 = `/img/TTD/${fileName2}`;
const remotePath1 = `${remoteFolder}/${fileName1}`;
const remotePath2 = `${remoteFolder}/${fileName2}`;
// const bufferImage = Buffer.from(dataTtd[0].gambar.toString('base64'), 'base64');

// Asumsikan dataTtd1 dan dataTtd2 berisi buffer tanda tangan
const buffer1 = dataTtd[0] && Buffer.isBuffer(dataTtd[0].gambar) ? dataTtd[0].gambar : null;
const buffer2 = dataTtdApp[0] && Buffer.isBuffer(dataTtdApp[0].gambar) ? dataTtdApp[0].gambar : null;

const client = new ftp();

const modifiedData = data.map((item, index) => {
  const lineNum = index + 1;
  return {
    ...item,
    tgl1: item.tgl1 === null ? null : item.tgl1.toString('utf8'),
    tgl2: item.tgl2 === null ? null : item.tgl2.toString('utf8'),
    tgl3: item.tgl3 === null ? null : item.tgl3.toString('utf8'),
    line_num: lineNum,
    ttd_1: `http://kcnwarehouse.co.id/cdn${pathNamaFile1}`,
      ttd_2: `http://kcnwarehouse.co.id/cdn${pathNamaFile2}`,
  };
});

client.on('ready', () => {
  client.list(remoteFolder, (err, list) => {
    if (err) {
      client.end();
      return res.status(500).json({ status: false, message: 'FTP list error', error: err.message });
    }

    const fileNames = list.map(file => file.name);
    const tasks = [];

    // Upload file 1 jika belum ada
    if (buffer1 && !fileNames.includes(fileName1)) {
      tasks.push(new Promise((resolve, reject) => {
        client.put(buffer1, remotePath1, err => {
          if (err) return reject(err);
          resolve('file1 uploaded');
        });
      }));
    }

    // Upload file 2 jika belum ada
    if (buffer2 && !fileNames.includes(fileName2)) {
      tasks.push(new Promise((resolve, reject) => {
        client.put(buffer2, remotePath2, err => {
          if (err) return reject(err);
          resolve('file2 uploaded');
        });
      }));
    }

    Promise.all(tasks)
      .then(() => {
        client.end();
        return res.json({
          status: true,
      message: 'Get ReportFormRBA Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Periode: moment().format('YYYY'),
      data_NamaHeader: modifiedData[0].nama_header,
      data_NamaSupp: modifiedData[0].nama_supp,
      data_NoRBA: modifiedData[0].no_rpeba,
      data_TanggalACC: moment(modifiedData[0].tgl_acc).format('DD-MM-YYYY'),
      data_TanggalDiBuat: moment(modifiedData[0].tgl_rpeba).format('DD-MM-YYYY'),
      data_NamaBank: modifiedData[0].bank,
      data_NoRek: modifiedData[0].norek,
      data_AN: modifiedData[0].nama_rek,
      data_Tgl1: modifiedData[0].tgl1,
      data_Tgl2: modifiedData[0].tgl2,
      data_Tgl3: modifiedData[0].tgl3,
      data_AliasMNama: modifiedData[0].alias_mnama,
      ttd_1: `http://kcnwarehouse.co.id/cdn${pathNamaFile1}`,
      ttd_2: `http://kcnwarehouse.co.id/cdn${pathNamaFile2}`,
      ttd_1_64 : ttdBase64,
      ttd_2_64 : ttdBase64App,
      data: modifiedData,
        });
      })
      .catch(err => {
        client.end();
        return res.status(500).json({
          status: false,
          message: 'FTP upload error',
          error: err.message,
        });
      });
  });
});
client.connect({
  host: '10.10.1.115',
  user: 'fasdbs',
  password: 'password@1',
});
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getReportFormFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await reportFormModels.getReportFormFDO(ent, params);
    const [quItemPak] = await reportFormModels.quItemPak(ent, {
      param1: data[0].qty_std,
      param2: data[0].kode_item,
    });
    const [info] = await globalModels.getInfo(ent);

    const modifiedData = data.map((item, index) => {
      const lineNum = index + 1;
      return {
        ...item,
        tgl_mutasi: moment(data[0].tgl_mutasi).format('DD-MM-YYYY'),
        itemPak: quItemPak,
        line_num: lineNum,
      };
    });
    res.json({
      status: true,
      message: 'Get getReportFormFDO Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_NoMutasi: data[0].no_mutasi,
      data_TglMutasi: moment(data[0].tgl_mutasi).format('DD-MM-YYYY'),
      data_Via: data[0].via,
      data_Nopol: data[0].nopol,
      data_NoReff: data[0].no_reff,
      data_Supplier: data[0].supplier,
      data_AlamatSupplier: data[0].alamat_supplier,
      data_Customer: data[0].customer,
      data_AlamatCustomer: data[0].alamat_customer,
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
  getReportFormRBAFix,
  get_ReportFormPP,
  get_ReportFormFB,
  get_ReportFormPB,
  get_ReportFormPraPB,
  get_ReportFormMPB,
  getListReportSPMDO,
  get_ReportFormSPMDO,
  getReportDetailFJ,
  getReportGroupingFJ,
  getReportDaftarSJ,
  getReportJadwalKirim,
  getReportUangMukaCustomer,
  getReportDetailSO,
  getReportFormSO,
  getReportFormOutstanding,
  getReportFormPenyesuaianStok,
  getReportFormMK,
  getReportFormMBAntarGudang,
  getReportFormMBPengambilanNonPKP,
  getReportFormMBPengambilanPKP,
  getReportFormMBAntarEkspedisi,
  getReportFormPemasukanLainBM,
  getReportFormPHU,
  getReportFormJU,
  getReportFormPengeluaranLainBKK,
  getReportFormFPB,
  getReportFormFPAC,
  getReportFormPPI,
  getDetailHutangSupplier,
  getDetailHistoryBayarSupplier,
  getReportFormFBM,
  getReportFormProsesPostingTTP,
  getReportFormBOKDashboard,
  getReportFormKasOpname,
  getReportFormRPE,
  getReportFormRBA,
  getReportFormFDO,
  getReportFormMBPengambilanNonPKPFix,
  getReportFormMBPengambilanPKPFix,
  getReportFormMBAntarEkspedisiFix
};
