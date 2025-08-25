const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListTransaksiBank,
  quMTrxBank,
  quDTrxBank,
  quDTrxBankDetail,
  EntitasTransaksiBank,
  DaftarBankSupplier,
  TransaksiBankFPP,
  TransaksiBankPHE,
  TransaksiBankVCH,
  TransaksiBankUM,
  CheckExistTransaksiBank,
  ListRekeningTransaksiBank,
  CheckBayarTrxBank,
  SimpanTrxBank,
  quDTrxBankNew,
  quDTrxBankDetailNew,
  quDJurnalTrxNew,
  quDJurnalTrxDetailNew,
  SimpanTransaksiBankJurnal,
  UpdateTrxBank,
  UpdateTransaksiBankJurnal,
} = require('../../../../../models/erp/finance/BANK/TransaksiBank');
const moment = require('moment');
const getListTransaksiBank = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListTransaksiBank(ent, params);
    const modiefiedData = data.map((item) => {
      return {
        ...item,
        tgl_transaksi: moment(item.tgl_transaksi).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListTransaksiBank Succes',
      data: modiefiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailTransaksiBank = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [master] = await quMTrxBank(ent, params);
    const [detail] = await quDTrxBank(ent, params);
    const [bankDetail] = await quDTrxBankDetail(ent, params);
    const modifiedMaster = master.map((item) => {
      return {
        ...item,
        tgl_transaksi: item.tgl_transaksi === null ? null : moment(item.tgl_transaksi).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    const data = {
      master: modifiedMaster[0],
      detail: detail,
      bankDetail: bankDetail,
    };
    res.json({
      status: true,
      message: 'Get getDetailTransaksiBank Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getEntitasTransaksiBank = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await EntitasTransaksiBank(ent, params);

    res.json({
      status: true,
      message: 'Get getEntitasTransaksiBank Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDaftarBankSupplier = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DaftarBankSupplier(ent, params);

    res.json({
      status: true,
      message: 'Get getDaftarBankSupplier Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getTransaksiBankFPP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await TransaksiBankFPP(ent, params);

    res.json({
      status: true,
      message: 'Get getTransaksiBankFPP Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getTransaksiBankPHE = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await TransaksiBankPHE(ent, params);

    res.json({
      status: true,
      message: 'Get getTransaksiBankPHE Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getTransaksiBankVCH = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await TransaksiBankVCH(ent, params);

    res.json({
      status: true,
      message: 'Get TransaksiBankVCH Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getTransaksiBankUM = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await TransaksiBankUM(ent, params);
    const modiefiedData = data.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get TransaksiBankUM Succes',
      data: modiefiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getCheckExistTransaksiBank = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await CheckExistTransaksiBank(ent, params);

    res.json({
      status: true,
      message: 'Get getCheckExistTransaksiBank Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListRekeningTransaksiBank = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListRekeningTransaksiBank(ent, params);

    res.json({
      status: true,
      message: 'Get ListRekeningTransaksiBank Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCheckBayarTrxBank = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await CheckBayarTrxBank(ent, params);

    res.json({
      status: true,
      message: 'Get CheckBayarTrxBank Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanTrxBank = async (req, res) => {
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
      const resPost = await SimpanTrxBank(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Transaksi Bank Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Transaksi Bank Gagal',
      error: error.message,
    });
  }
};

const getMasterDetailJurnalTrxBank = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [master] = await quMTrxBank(ent, params);
    const [detail] = await quDTrxBankNew(ent, params);
    const [bankDetail] = await quDTrxBankDetailNew(ent, params);
    const [jurnal] = await quDJurnalTrxNew(ent, params);
    const [jurnalDetail] = await quDJurnalTrxDetailNew(ent, params);
    const modifiedMaster = master.map((item) => {
      return {
        ...item,
        tgl_transaksi: item.tgl_transaksi === null ? null : moment(item.tgl_transaksi).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    const newData = {
      master: modifiedMaster[0],
      detail: detail,
      bankDetail: bankDetail,
      jurnal: jurnal,
      jurnalDetail: jurnalDetail,
    };
    res.json({
      status: true,
      message: 'Get MasterDetailJurnalTrxBank Succes',
      data: newData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanTransaksiBankJurnal = async (req, res) => {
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
      const resPost = await SimpanTransaksiBankJurnal(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Transaksi Bank Jurnal Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Transaksi Bank Jurnal Gagal',
      error: error.message,
    });
  }
};

const patchUpdateTrxBank = async (req, res) => {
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
      const resPost = await UpdateTrxBank(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Transaksi Bank Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Transaksi Bank Gagal',
      error: error.message,
    });
  }
};

const patchUpdateTransaksiBankJurnal = async (req, res) => {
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
      const resPost = await UpdateTransaksiBankJurnal(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Bank Jurnal Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Bank Jurnal Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListTransaksiBank,
  getDetailTransaksiBank,
  getEntitasTransaksiBank,
  getDaftarBankSupplier,
  getTransaksiBankFPP,
  getTransaksiBankPHE,
  getTransaksiBankVCH,
  getTransaksiBankUM,
  getCheckExistTransaksiBank,
  getListRekeningTransaksiBank,
  getCheckBayarTrxBank,
  postSimpanTrxBank,
  getMasterDetailJurnalTrxBank,
  postSimpanTransaksiBankJurnal,
  patchUpdateTrxBank,
  patchUpdateTransaksiBankJurnal,
};
