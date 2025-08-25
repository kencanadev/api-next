const { initializeBranchConnections } = require('../../../../config/orm');
const {
  ListPiutangARDashboard,
  quPiutangDashboardAR,
  quWarkatDashboardAR,
  quArDashboard,
  quApDashboard,
  quWarkatUpdate,
} = require('../../../../models/erp/dashboard/PIUTANGDAGANGAR');

const getListPiutangARDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 == 0) {
      [data] = await ListPiutangARDashboard(ent, params);
    } else if (params.param1 == 1) {
      [data] = await quPiutangDashboardAR(ent, params);
    } else if (params.param1 == 2) {
      [data] = await quWarkatDashboardAR(ent, params);
    }

    res.json({
      status: true,
      message: 'Get ListPiutangARDashboard Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getSelisihARAPDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [ar] = await quArDashboard(ent, params);
    const [ap] = await quApDashboard(ent, params);
    const newData = {
      ar: ar,
      ap: ap,
    };
    res.json({
      status: true,
      message: 'Get SelisihARAPDashboard Succes',
      data: newData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const patchUpdateWarkatDashboardAR = async (req, res) => {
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
      const resPost = await quWarkatUpdate(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Warkat Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Warkat Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListPiutangARDashboard,
  getSelisihARAPDashboard,
  patchUpdateWarkatDashboardAR,
};
