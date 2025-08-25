const { initializeBranchConnections } = require('../../../../config/orm');
const {
  ListFPP,
  SimpanFPP,
  ListSupplierFPP,
  DetailDokFPP,
  MasterDetailFPP,
  ListItemFPP,
  UpdateFPP,
} = require('../../../../models/erp/finance/FPP');

const getListFPP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let result;
  try {
    const [data] = await ListFPP(ent, params);
    if (params.param1 == 0) {
      result = data.filter((item) => item.approval === '0');
    } else if (params.param1 == 1) {
      result = data.filter((item) => item.approval === '1');
    } else if (params.param1 == 2) {
      result = data.filter((item) => item.approval === '2' && item.status !== 'Lunas');
    } else if (params.param1 == 3) {
      result = data.filter((item) => item.status === 'Lunas');
    }
    res.json({
      status: true,
      message: 'Get getListFPP Succes',
      count: result.length,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanFPP = async (req, res) => {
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
      const resPost = await SimpanFPP(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan FPP Berhasil',
      data: result,
    });
  } catch (error) {
    console.log('ERRORROROROR :', error);
    res.status(500).json({
      status: false,
      message: 'Simpan FPP Gagal',
      error: error.message,
    });
  }
};
const patchUpdateFPP = async (req, res) => {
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
      const resPost = await UpdateFPP(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update FPP Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update FPP Gagal',
      error: error.message,
    });
  }
};

const getListSupplierFPP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListSupplierFPP(ent, params);

    res.json({
      status: true,
      message: 'Get getListSupplierFPP Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailDokFPP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  try {
    const [data] = await DetailDokFPP(ent, params);
    res.json({
      status: true,
      message: 'Get getDetailDokFPP Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getMasterDetailFPP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  try {
    const [master] = await MasterDetailFPP(ent, params);
    const [detail] = await DetailDokFPP(ent, params);
    const data = {
      master: master[0],
      detail: detail,
    };
    res.json({
      status: true,
      message: 'Get getDetailDokFPP Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListItemFPP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListItemFPP(ent, params);
    res.json({
      status: true,
      message: 'Get getListItemFPP Succes',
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
  getListFPP,
  postSimpanFPP,
  getListSupplierFPP,
  getMasterDetailFPP,
  getDetailDokFPP,
  getListItemFPP,
  patchUpdateFPP,
};
