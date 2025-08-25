const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  DaftarHargaPerSupplier,
  SimpanHargaPerSupplier,
  MasterHargaPerSupplier,
  DetailHargaPerSupplier,
  UpdateHargaPerSupplier,
  CheckHargaPerSupplier,
  DialogHargaBeliSupplier,
} = require('../../../../../models/erp/master/DaftarHarga/BeliPerSupplier');

const getDaftarHargaPerSupplier = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DaftarHargaPerSupplier(ent, params);

    res.json({
      status: true,
      message: 'Get Daftar Harga Per Supplier Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDialogHargaBeliSupplier = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DialogHargaBeliSupplier(ent, params);

    res.json({
      status: true,
      message: 'Get Dialog Harga Beli Supplier Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanHargaPerSupplier = async (req, res) => {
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
      const resPost = await SimpanHargaPerSupplier(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Harga Per Supplier Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Harga Per Supplier Gagal',
      error: error.message,
    });
  }
};
const getDetailHargaPerSupplier = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [master] = await MasterHargaPerSupplier(ent, params);
    const [detail] = await DetailHargaPerSupplier(ent, params);
    const data = {
      master: master[0] ?? null,
      detail: detail ?? null,
    };
    res.json({
      status: true,
      message: 'Get Detail Harga Per Supplier Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const patchUpdateHargaPerSupplier = async (req, res) => {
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
      const resPost = await UpdateHargaPerSupplier(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Harga Per Supplier Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Harga Per Supplier Gagal',
      error: error.message,
    });
  }
};
const getCheckHargaPerSupplier = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await CheckHargaPerSupplier(ent, params, 'B');

    res.json({
      status: true,
      message: 'Get Check Harga Per Supplier Succes',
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
  getDaftarHargaPerSupplier,
  postSimpanHargaPerSupplier,
  getDetailHargaPerSupplier,
  patchUpdateHargaPerSupplier,
  getCheckHargaPerSupplier,
  getDialogHargaBeliSupplier,
};
