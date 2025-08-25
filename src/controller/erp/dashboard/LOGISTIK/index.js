const { initializeBranchConnections } = require('../../../../config/orm');
const { quTask, quPOLogistik, quTaskSJUpdate } = require('../../../../models/erp/dashboard/LOGISTIK');

const getListLogistikDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    const newData = await quTask(ent, params);

    if (params.param1 === '0-1') {
      data = newData.filter((item) => item.id == 1);
    } else if (params.param1 === '0-2') {
      data = newData.filter((item) => item.id == 2);
    } else if (params.param1 === '0-3') {
      data = newData.filter((item) => item.id == 3);
    } else if (params.param1 === '1-0') {
      data = await quPOLogistik(ent, params);
    } else {
      data = [];
    }

    res.json({
      status: true,
      message: 'Get ListLogistikDashboard Succes',
      data: data ?? [],
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postUpdateProsesDashboardLogistik = async (req, res) => {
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
      const resPost = await quTaskSJUpdate(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Proses SJ Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Proses SJ Gagal',
      error: error.message,
    });
  }
};

module.exports = {
  getListLogistikDashboard,
  postUpdateProsesDashboardLogistik,
};
