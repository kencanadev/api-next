const { initializeBranchConnections } = require('../../../../../config/orm');
const { CheckHargaPerSupplier } = require('../../../../../models/erp/master/DaftarHarga/BeliPerSupplier');
const {
  HargaJualPerCustomer,
  SimpanHargaPerCustomer,
  MasterHargaPerCustomer,
  DetailHargaPerCustomer,
  UpdateHargaPerCustomer,
  DialogHargaJualPerCustomer,
} = require('../../../../../models/erp/master/DaftarHarga/JualPerCust');

const getHargaJualPerCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await HargaJualPerCustomer(ent, params);

    res.json({
      status: true,
      message: 'Get Harga Jual Per Customer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDialogHargaJualPerCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DialogHargaJualPerCustomer(ent, params);

    res.json({
      status: true,
      message: 'Get Dialog Harga Jual Per Customer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanHargaPerCustomer = async (req, res) => {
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
      const resPost = await SimpanHargaPerCustomer(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Harga Per Customer Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Harga Per Customer Gagal',
      error: error.message,
    });
  }
};
const getDetailHargaPerCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [master] = await MasterHargaPerCustomer(ent, params);
    const [detail] = await DetailHargaPerCustomer(ent, params);
    const data = {
      master: master[0] ?? null,
      detail: detail ?? null,
    };
    res.json({
      status: true,
      message: 'Get Detail Harga Per Customer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const patchUpdateHargaPerCustomer = async (req, res) => {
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
      const resPost = await UpdateHargaPerCustomer(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Harga Per Customer Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Harga Per Customer Gagal',
      error: error.message,
    });
  }
};

const getCheckHargaPerCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await CheckHargaPerSupplier(ent, params, 'J');

    res.json({
      status: true,
      message: 'Get Check Harga Per Customer Succes',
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
  getHargaJualPerCustomer,
  postSimpanHargaPerCustomer,
  getDetailHargaPerCustomer,
  patchUpdateHargaPerCustomer,
  getCheckHargaPerCustomer,
  getDialogHargaJualPerCustomer,
};
