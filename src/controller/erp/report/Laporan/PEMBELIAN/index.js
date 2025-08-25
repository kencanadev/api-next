const { addLineNumbersByField } = require('../../../../../lib');
const { getInfo } = require('../../../../../models/erp/global');
const {
  quPerBrgPerSupp,
  quPPSTD,
  quRincianSpp,
  quMPo,
  quMpostd,
  quRincianPo,
  quMLpb,
  SQLRcLPB,
  ShowLpbPerSupplier,
  ShowMmpbAll,
  quDMPB,
  ShowMpbPerSupp,
  ShowMfbAll,
  ShowMfbStd,
  ShowRincianFb,
  ShowFbPerSupplier,
  ShowBeliPerKlpBrg,
  ShowBeliPerKlpBrgPerPeriod,
  ShowBeliPerSupplier,
  ShowBeliPerCabang,
  ShowBeliPerJnsBrg,
  ShowBeliAll,
  ShowBeliPerBrgPerSupplier,
} = require('../../../../../models/erp/report/Laporan/PEMBELIAN');
const moment = require('moment');
const getLaporanListPembelian = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quPerBrgPerSupp(ent, params);
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanListPembelian Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param4).format('DD MMMM YYYY')} s/d ${moment(params.param5).format(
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
const getLaporanListPembelianOutstanding = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quPPSTD(ent, params);
    const [info] = await getInfo(ent);
    const modifiedData = addLineNumbersByField(data, 'kode_pp');
    res.json({
      status: true,
      message: 'Get LaporanListPembelianOutstanding Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param17).format('DD MMMM YYYY')} s/d ${moment(params.param18).format(
        'DD MMMM YYYY',
      )}`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanDetailListPembelian = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quRincianSpp(ent, params);
    const [info] = await getInfo(ent);
    const modifiedData = addLineNumbersByField(data, 'kode_pp');
    res.json({
      status: true,
      message: 'Get LaporanDetailListPembelian Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param16).format('DD MMMM YYYY')} s/d ${moment(params.param17).format(
        'DD MMMM YYYY',
      )}`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanListPembelianPerpeminta = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quRincianSpp(ent, params);
    const modifiedData = addLineNumbersByField(data, 'peminta');
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanListPembelianPer Peminta Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param16).format('DD MMMM YYYY')} s/d ${moment(params.param17).format(
        'DD MMMM YYYY',
      )}`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanListOrderPembelian = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quMPo(ent, params, 'ShowMpoAll');
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanListOrderPembelian Peminta Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param4).format('DD MMMM YYYY')} s/d ${moment(params.param5).format(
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
const getLaporanListOrderPembelianOutstanding = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quMpostd(ent, params);
    const modifiedData = addLineNumbersByField(data, 'kode_pp');
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanListOrderPembelianOutstanding Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param16).format('DD MMMM YYYY')} s/d ${moment(params.param17).format(
        'DD MMMM YYYY',
      )}`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanDetailOrderPembelian = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quRincianPo(ent, params);
    const modifiedData = addLineNumbersByField(data, 'kode_pp');
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanDetailOrderPembelian Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param16).format('DD MMMM YYYY')} s/d ${moment(params.param17).format(
        'DD MMMM YYYY',
      )}`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanListOrderPersupp = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quMPo(ent, params, 'ShowPoPerSupplier');
    const [info] = await getInfo(ent);
    const modifiedData = addLineNumbersByField(data, 'kode_supp');
    res.json({
      status: true,
      message: 'Get LaporanDetailOrderPembelian Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param2).format('DD MMMM YYYY')} s/d ${moment(params.param3).format(
        'DD MMMM YYYY',
      )}`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanRekapPenerimaanBarang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quMLpb(ent, params, 'ShowMlpbAll');
    const [info] = await getInfo(ent);
    const modifiedData = addLineNumbersByField(data, 'kode_pp');
    res.json({
      status: true,
      message: 'Get LaporanRekapPenerimaanBarang Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param16).format('DD MMMM YYYY')} s/d ${moment(params.param17).format(
        'DD MMMM YYYY',
      )}`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanListPenerimaanBarangOutstanding = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quMLpb(ent, params, 'ShowMlpbStd');
    const [info] = await getInfo(ent);
    const modifiedData = addLineNumbersByField(data, 'kode_pp');
    res.json({
      status: true,
      message: 'Get LaporanListPenerimaanBarangOutstanding Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param16).format('DD MMMM YYYY')} s/d ${moment(params.param17).format(
        'DD MMMM YYYY',
      )}`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanDetailPenerimaanBarang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await SQLRcLPB(ent, params);
    const [info] = await getInfo(ent);
    if (params.param19 == 1) {
      data = addLineNumbersByField(data, 'no_lpb');
    }
    res.json({
      status: true,
      message: 'Get LaporanDetailPenerimaanBarang Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param16).format('DD MMMM YYYY')} s/d ${moment(params.param17).format(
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
const getLaporanListPenerimaanBarangPersupplier = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    data = await ShowLpbPerSupplier(ent, params);
    const [info] = await getInfo(ent);

    data = addLineNumbersByField(data, 'nama_relasi');
    res.json({
      status: true,
      message: 'Get LaporanListPenerimaanBarangPersupplier Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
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
const getLaporanListMemoPenerimaanBarang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowMmpbAll(ent, params);
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get LaporanListMemoPenerimaanBarang Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_alamat1: info[0].alamat1,
      data_alamat2: info[0].alamat2,
      telp: info[0].telp,
      fax: info[0].fax,
      tgl_header: moment().format('M-D-YYYY h:mm'),
      data_Periode: `Periode tgl ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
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
const getLaporanListMemoPenerimaanBarangOutstanding = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowMmpbAll(ent, params, 'OD');
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get LaporanListMemoPenerimaanBarang Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_alamat1: info[0].alamat1,
      data_alamat2: info[0].alamat2,
      telp: info[0].telp,
      fax: info[0].fax,
      tgl_header: moment().format('M-D-YYYY h:mm'),
      data_Periode: `Periode tgl ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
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
const getLaporanDetailMemoPenerimaanBarang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowMmpbAll(ent, params, '');
    const [info] = await getInfo(ent);
    const modifiedDataMaster = await Promise.all(
      data.map(async (item) => {
        const [detail] = await quDMPB(ent, { param1: item.kode_mpb });
        const modifiedDetail = addLineNumbersByField(detail, 'kode_mpb');
        return {
          ...item,
          modifiedDetail,
        };
      }),
    );
    res.json({
      status: true,
      message: 'Get LaporanListMemoPenerimaanBarang Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_alamat1: info[0].alamat1,
      data_alamat2: info[0].alamat2,
      telp: info[0].telp,
      fax: info[0].fax,
      tgl_header: moment().format('M-D-YYYY h:mm'),
      data_Periode: `Periode tgl ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
        'DD MMMM YYYY',
      )}`,
      data: modifiedDataMaster,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanListMemoPenerimaanBarangPersupp = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    data = await ShowMpbPerSupp(ent, params, '');
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get LaporanListMemoPenerimaanBarangPersupp Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_alamat1: info[0].alamat1,
      data_alamat2: info[0].alamat2,
      telp: info[0].telp,
      fax: info[0].fax,
      tgl_header: moment().format('M-D-YYYY h:mm'),
      data_Periode: `Periode tgl ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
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
const getLaporanListFakturPembelian = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowMfbAll(ent, params);
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get LaporanListFakturPembelian Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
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
const getLaporanListFakturPembelianOutstanding = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowMfbStd(ent, params);
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get LaporanListFakturPembelianOutstanding Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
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
const getLaporanDetailFakturPembelian = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    data = await ShowRincianFb(ent, params);
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanDetailFakturPembelian Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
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
const getLaporanListFakturPembelianPersupp = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    data = await ShowFbPerSupplier(ent, params);
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanListFakturPembelianPersupp Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl ${moment(params.param4).format('DD MMMM YYYY')} s/d ${moment(params.param5).format(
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
const getLaporanPerkelompokBarangTahunBerjalan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowBeliPerKlpBrg(ent, params);
    const modifiedData = data.map((item) => ({
      ...item,
      kuantitas_prosentase:
        parseInt(item.QtyTarget) === 0 ? 100 : (parseInt(item.Kuantitas) / parseInt(item.QtyTarget)) * 100,
      rupiah_prosentase:
        parseInt(item.Rupiahtarget) === 0 ? 100 : (parseInt(item.Rupiah) / parseInt(item.Rupiahtarget)) * 100,
    }));
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanPerkelompokBarangTahunBerjalan Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Sampai Dengan tgl. ${moment(params.param1).format('DD MMMM YYYY')}`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanPerkelompokBarangPeriodeBerjalan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowBeliPerKlpBrgPerPeriod(ent, params);
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanPerkelompokBarangPeriodeBerjalan Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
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
const getLaporanRekapPembelianPerkelompokBarang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowBeliPerKlpBrgPerPeriod(ent, params);
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get LaporanRekapPembelianPerkelompokBarang Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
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
const getLaporanPembelianPersupp = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowBeliPerSupplier(ent, params);
    const [info] = await getInfo(ent);
    const modifiedData = addLineNumbersByField(data, 'no_supp');
    res.json({
      status: true,
      message: 'Get getLaporanPembelianPersupp Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param16).format('DD MMMM YYYY')} s/d ${moment(params.param17).format(
        'DD MMMM YYYY',
      )}`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanPembelianPercabang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowBeliPerCabang(ent, params);
    const [info] = await getInfo(ent);
    const modifiedData = addLineNumbersByField(data, 'no_supp');
    res.json({
      status: true,
      message: 'Get LaporanPembelianPercabang Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param16).format('DD MMMM YYYY')} s/d ${moment(params.param17).format(
        'DD MMMM YYYY',
      )}`,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanDetailPembelianPeritem = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowBeliPerJnsBrg(ent, params);
    const [info] = await getInfo(ent);
    // const modifiedData = addLineNumbersByField(data, 'no_supp');
    res.json({
      status: true,
      message: 'Get LaporanDetailPembelianPeritem Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param16).format('DD MMMM YYYY')} s/d ${moment(params.param17).format(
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
const getLaporanPembelian = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowBeliAll(ent, params);
    const [info] = await getInfo(ent);
    // const modifiedData = addLineNumbersByField(data, 'no_supp');
    res.json({
      status: true,
      message: 'Get LaporanPembelian Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param16).format('DD MMMM YYYY')} s/d ${moment(params.param17).format(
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
const getLaporanPembelianPeritemPersupp = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    [data] = await ShowBeliPerBrgPerSupplier(ent, params);
    const [info] = await getInfo(ent);
    const modifiedData = addLineNumbersByField(data, 'no_supp');
    res.json({
      status: true,
      message: 'Get LaporanPembelianPeritemPersupp Succes',
      data_NamaPRSH: info[0].nama_prsh,
      data_NamaDivisi: info[0].nama_divisi,
      data_Periode: `Periode tgl. ${moment(params.param16).format('DD MMMM YYYY')} s/d ${moment(params.param17).format(
        'DD MMMM YYYY',
      )}`,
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
  getLaporanListPembelian,
  getLaporanListPembelianOutstanding,
  getLaporanDetailListPembelian,
  getLaporanListPembelianPerpeminta,
  getLaporanListOrderPembelian,
  getLaporanListOrderPembelianOutstanding,
  getLaporanDetailOrderPembelian,
  getLaporanListOrderPersupp,
  getLaporanRekapPenerimaanBarang,
  getLaporanListPenerimaanBarangOutstanding,
  getLaporanDetailPenerimaanBarang,
  getLaporanListPenerimaanBarangPersupplier,
  getLaporanListMemoPenerimaanBarang,
  getLaporanListMemoPenerimaanBarangOutstanding,
  getLaporanDetailMemoPenerimaanBarang,
  getLaporanListMemoPenerimaanBarangPersupp,
  getLaporanListFakturPembelian,
  getLaporanListFakturPembelianOutstanding,
  getLaporanDetailFakturPembelian,
  getLaporanListFakturPembelianPersupp,
  getLaporanPerkelompokBarangTahunBerjalan,
  getLaporanPerkelompokBarangPeriodeBerjalan,
  getLaporanRekapPembelianPerkelompokBarang,
  getLaporanPembelianPersupp,
  getLaporanPembelianPercabang,
  getLaporanDetailPembelianPeritem,
  getLaporanPembelian,
  getLaporanPembelianPeritemPersupp,
};
