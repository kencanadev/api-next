const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListApprovalKomisiSalesman,
  ListKomisiSalesman,
  ListOperasionalManager,
  ListSupervisor,
  ListSalesMan,
  AutoChecklistSalesman,
  HapusKomisiSalesman,
  UpdateRekeningKomisiSalesman,
  lbPeriodeTag,
  ExecuteGenerateKomisiSalesman,
  PrepareDataGenerateKomisiSalesman,
  PrepareDataGenerateKomisiBSalesman,
  quListHardCode,
} = require('../../../../../models/erp/penjualan/PerformaSalesman/AKS');

const getListApprovalKomisiSalesman = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'AK') {
      [data] = await ListApprovalKomisiSalesman(ent, params);
    } else if (params.param1 === 'KSM') {
      data = await ListKomisiSalesman(ent, params);
    }

    res.json({
      status: true,
      message: 'Get ListApprovalKomisiSalesman Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListOperasionalManager = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'OM') {
      [data] = await ListOperasionalManager(ent, params);
    } else if (params.param1 === 'SPV') {
      [data] = await ListSupervisor(ent, params);
    } else if (params.param1 === 'SALESMAN') {
      data = await AutoChecklistSalesman(ent, params);
    }

    res.json({
      status: true,
      message: 'Get List Dropdwon Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postHapusKomisiSalesman = async (req, res) => {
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
      const resPost = await HapusKomisiSalesman(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Hapus Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Hapus Gagal',
      error: error.message,
    });
  }
};

const postUpdateRekeningKomisiSalesman = async (req, res) => {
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
      const resPost = await UpdateRekeningKomisiSalesman(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Gagal',
      error: error.message,
    });
  }
};
const getVariableLbPeriode = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await lbPeriodeTag(ent, params.param1, params.param2, params.param3);

    res.json({
      status: true,
      message: 'Get Variable lbPeriode Succes',
      data: [data],
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getGenerateKomisiSalesman = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;

  try {
    if (params.ModelKomisi === '13.2') {
      //
    } else if (params.ModelKomisi === '13.1') {
      data = await PrepareDataGenerateKomisiSalesman(ent, params);
    }
    res.json({
      status: true,
      message: 'Generate Komisi Salesman Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getExecuteGenerateKomisiSalesman = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  const sqlQuery = atob(req.query.cmd);
  console.log(sqlQuery);

  try {
    const [data] = await ExecuteGenerateKomisiSalesman(ent, sqlQuery);

    res.json({
      status: true,
      message: 'Get Execute Generate Komisi Salesman Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getPrepareDataGenerateKomisiSalesman = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.type === '13.1') {
      data = await PrepareDataGenerateKomisiSalesman(ent, params);
    } else if (params.type === '13.2') {
      data = await PrepareDataGenerateKomisiBSalesman(ent, params);
    } else if (params.type === 'quListHardCode') {
      data = await quListHardCode(ent, params);
    }
    res.json({
      status: true,
      message: 'Get Prepare Data Generate Komisi Salesman Succes',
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
  getListApprovalKomisiSalesman,
  getListOperasionalManager,
  postHapusKomisiSalesman,
  postUpdateRekeningKomisiSalesman,
  getGenerateKomisiSalesman,
  getVariableLbPeriode,
  getExecuteGenerateKomisiSalesman,
  getPrepareDataGenerateKomisiSalesman,
};
