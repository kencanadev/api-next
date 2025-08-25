const { initializeBranchConnections } = require('../../../../config/orm');
const { createMultipleConnections } = require('../../../../lib');
const { getSp_GenerateUcode } = require('../../../../models/erp/global');
const {
  ListFDO,
  CustomerSuppFDO,
  quMSOFDO,
  quDSOFDO,
  SalesmanFDO,
  ListGudangFDO,
  ListEntitasFDO,
  ListSupplierFDO,
  ListGudangTemplateFDO,
  SettingAcSoFDO,
  SettingAcPoFDO,
  DaftarBarangKontrak,
  DaftarBarangNonKontrak,
  DaftarBarangAntarCabang,
  ListDaftarHargaPembelian,
  quStokPraPP,
  quPOGroup,
  quStokHO,
  quStokPO,
  quCheckAutoFDO,
  CheckDialogFDOAuto,
  ItemFdo,
  SuppFdo,
  GudangFdo,
  generateDariPP,
  SimpanFDOAuto,
  StokKontrakFDO,
  CekKategoriDanKelompokProduk,
  CekKategoriDanKelompokProdukFAKTUR,
  CekAlokasiFDO,
  UpdateCustomerOver75,
  MasterFdo,
} = require('../../../../models/erp/pengadaan/FDO');
const moment = require('moment');
const getListFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListFDO(ent, params);
    const modifiedData = data.map((item) => ({
      ...item,
      tgl_fdo: item.tgl_fdo === null ? null : moment(item.tgl_fdo).format('YYYY-MM-DD'),
      tgl_approval: item.tgl_approval === null ? null : moment(item.tgl_approval).format('YYYY-MM-DD'),
      tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD'),
      tgl_jatuh_tempo: item.tgl_jatuh_tempo === null ? null : moment(item.tgl_jatuh_tempo).format('YYYY-MM-DD'),
      tgl_BPB: item.tgl_BPB === null ? null : moment(item.tgl_BPB).format('YYYY-MM-DD'),
      tgl_dikirim: item.tgl_dikirim === null ? null : moment(item.tgl_dikirim).format('YYYY-MM-DD'),
    }));
    res.json({
      status: true,
      message: 'Get ListFDO Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getCustomerSuppFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await CustomerSuppFDO(ent, params);

    res.json({
      status: true,
      message: 'Get CustomerSuppFDO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterDetailFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [master] = await quMSOFDO(ent, params);
    const [detail] = await quDSOFDO(ent, params);
    const data = {
      master: master[0],
      detail: detail,
    };
    res.json({
      status: true,
      message: 'Get MasterDetailFDO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListSalesmanFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await SalesmanFDO(ent);

    res.json({
      status: true,
      message: 'Get ListSalesmanFDO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListGudangFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListGudangFDO(ent);

    res.json({
      status: true,
      message: 'Get ListGudangFDO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListEntitasFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListEntitasFDO(ent);

    res.json({
      status: true,
      message: 'Get ListEntitasFDO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListSupplierFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListSupplierFDO(ent);

    res.json({
      status: true,
      message: 'Get ListSupplierFDO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListGudangTemplateFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListGudangTemplateFDO(ent);

    res.json({
      status: true,
      message: 'Get ListGudangTemplateFDO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSettingAcSoFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await SettingAcSoFDO(ent, params);

    res.json({
      status: true,
      message: 'Get SettingAcSoFDO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSettingAcPoFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await SettingAcPoFDO(ent, params);

    res.json({
      status: true,
      message: 'Get SettingAcPoFDO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDaftarBarangFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param3 === 'KONTRAK') {
      [data] = await DaftarBarangKontrak(ent, params);
    } else if (params.param3 === 'NONKONTRAK') {
      [data] = await DaftarBarangNonKontrak(ent, params);
    } else if (params.param3 === 'CABANG') {
      [data] = await DaftarBarangAntarCabang(ent, params);
    }

    res.json({
      status: true,
      message: 'Get DaftarBarangFDO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListDaftarHargaPembelian = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListDaftarHargaPembelian(ent, params);
    const modifiedData = data.map((item) => {
      const modifiedItem = {
        ...item,
        harga_mu: parseFloat(item.harga_mu),
      };
      return modifiedItem;
    });
    res.json({
      status: true,
      message: 'Get ListDaftarHargaPembelian Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDialogDataFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'stokPrapp') {
      [data] = await quStokPraPP(ent, params);
    } else if (params.param1 === 'po') {
      [data] = await quPOGroup(ent, params);
    } else if (params.param1 === 'stokPO') {
      [data] = await quStokPO(ent, params);
    } else if (params.param1 === 'stokHO') {
      [data] = await quStokHO(ent, params);
    } else if (params.param1 === 'checkAutoFDO') {
      [data] = await quCheckAutoFDO(ent, params);
    }
    res.json({
      status: true,
      message: 'Get DialogDataFDO Succes',
      data: data.map((item) => {
        if (item.tgl_lpb) {
          return {
            ...item,
            tgl_lpb: item.tgl_lpb.toString('utf8'),
          };
        }
        return {
          ...item,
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
const getCheckDialogFDOAuto = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await CheckDialogFDOAuto(ent, params);

    res.json({
      status: true,
      message: 'Get CheckDialogFDOAuto Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getGudangFdo = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await GudangFdo(ent, params);

    res.json({
      status: true,
      message: 'Get GudangFdo Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getSuppFdo = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await SuppFdo(ent, params);

    res.json({
      status: true,
      message: 'Get SuppFdo Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getItemFdo = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ItemFdo(ent, params);

    res.json({
      status: true,
      message: 'Get ItemFdo Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postGenerateDataFDO = async (req, res) => {
  const { body } = req;
  const entitasPusat = body.entitasPusat;
  const entitasCabang = body.entitasCabang;
  let dbEntPusat;
  let dbEntCabang;
  let transactionPusat;
  let transactionCabang;
  let result;

  try {
    await createMultipleConnections(entitasPusat, entitasCabang).then((result) => {
      dbEntPusat = result.dbEntPusat;
      dbEntCabang = result.dbEntCabang;
      transactionPusat = result.transactionPusat;
      transactionCabang = result.transactionCabang;
    });
    if (body.button === 'buGenerate') {
      result = await generateDariPP(dbEntPusat, dbEntCabang, transactionPusat, transactionCabang, body);
    }
    await transactionPusat.rollback();
    await transactionCabang.rollback();
    res.status(200).json({
      status: true,
      message: 'Simpan Generate Data Berhasil',
      pUcodeDokumen: result,
      data: body,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Generate Data Gagal',
      error: error.message ?? error,
    });
    console.log('error :', error);
    await transactionPusat.rollback();
    await transactionCabang.rollback();
  }
};
const postSimpanFDOAuto = async (req, res) => {
  const { body } = req;
  const entitas = body.entitasPusat;

  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanFDOAuto(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan FDO AUTO Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan FDO AUTO Gagal',
      error: error.message,
    });
  }
};

const getStokKontrakFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await StokKontrakFDO(ent, params);

    res.json({
      status: true,
      message: 'Get StokKontrakFDO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekKategoriDanKelompokProduk = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data = [];
  try {
    if (params.param1 === 'CEK') {
      [data] = await CekKategoriDanKelompokProduk(ent, params);
    } else if (params.param1 === 'CEKFAKTUR') {
      [data] = await CekKategoriDanKelompokProdukFAKTUR(ent, params);
    }

    res.json({
      status: true,
      message: 'Get CekKategoriDanKelompokProduk Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekAlokasiFDO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await CekAlokasiFDO(ent, params);

    res.json({
      status: true,
      message: 'Get CekAlokasiFDO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postUpdateCustomerOver75 = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await UpdateCustomerOver75(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Customer Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Customer Gagal',
      error: error.message,
    });
  }
};

const getMasterFdo = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await MasterFdo(ent, params);

    res.json({
      status: true,
      message: 'Get MasterFdo Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

module.exports = {
  getListFDO,
  getCustomerSuppFDO,
  getMasterDetailFDO,
  getListSalesmanFDO,
  getListGudangFDO,
  getListEntitasFDO,
  getListSupplierFDO,
  getListGudangTemplateFDO,
  getSettingAcSoFDO,
  getSettingAcPoFDO,
  getDaftarBarangFDO,
  getListDaftarHargaPembelian,
  getDialogDataFDO,
  getCheckDialogFDOAuto,
  getGudangFdo,
  getSuppFdo,
  getItemFdo,
  postGenerateDataFDO,
  postSimpanFDOAuto,
  getStokKontrakFDO,
  getCekKategoriDanKelompokProduk,
  getCekAlokasiFDO,
  postUpdateCustomerOver75,
  getMasterFdo,
};
