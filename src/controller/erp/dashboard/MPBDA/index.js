const { initializeBranchConnections } = require('../../../../config/orm');
const { ListMonitoringPBDokumenAsli, DetailPBDokumenAsli, UpdateFieldMonitoringPBDokumenAsli } = require('../../../../models/erp/dashboard/MPBDA');

const getListMonitoringPBDokumenAsli = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListMonitoringPBDokumenAsli(ent, params);

    res.json({
      status: true,
      message: 'Get ListMonitoringPBDokumenAsli Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailPBDokumenAsli = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailPBDokumenAsli(ent, params);

    res.json({
      status: true,
      message: 'Get getDetailPBDokumenAsli Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postUpdateFieldMonitoringPBDokumenAsli = async (req, res) => {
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
      const resPost = await UpdateFieldMonitoringPBDokumenAsli(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Data Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Data Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListMonitoringPBDokumenAsli,
  getDetailPBDokumenAsli,
  postUpdateFieldMonitoringPBDokumenAsli,
};
