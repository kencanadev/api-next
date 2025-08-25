const { initializeBranchConnections } = require('../../../../config/orm');
const {
  ListRBAKonsolidasi,
  UpdateRBAKonsolidasi,
  MasterRBAKonsolidasi,
  DetailRBAKonsolidasi,
  ApprovalRBAKonsolidasi,
  DialogFBMRBAKonsolidasi,
} = require('../../../../models/erp/konsolidasi/RBA');

const getListRBAKonsolidasi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListRBAKonsolidasi(ent, params);

    res.json({
      status: true,
      message: 'Get getListRBAKonsolidasi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const patchUpdateRBAKonsolidasi = async (req, res) => {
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
      const resPost = await UpdateRBAKonsolidasi(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Catatan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Catatan Gagal',
      error: error.message,
    });
  }
};

const getDetailRBAKonsolidasi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [master] = await MasterRBAKonsolidasi(ent, params);
    const [detail] = await DetailRBAKonsolidasi(ent, params);
    const data = {
      master: master[0],
      detail: detail,
    };
    res.json({
      status: true,
      message: 'Get getDetailRBAKonsolidasi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postApprovalRBAKonsolidasi = async (req, res) => {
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
      const resPost = await ApprovalRBAKonsolidasi(body, dbEnt, t);

      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Approval RBA Konsolidasi Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Approval RBA Konsolidasi Gagal',
      error: error.message,
    });
  }
};

const getDialogFBMRBAKonsolidasi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DialogFBMRBAKonsolidasi(ent, params);

    res.json({
      status: true,
      message: 'Get getDialogFBMRBAKonsolidasi Succes',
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
  getListRBAKonsolidasi,
  patchUpdateRBAKonsolidasi,
  getDetailRBAKonsolidasi,
  postApprovalRBAKonsolidasi,
  getDialogFBMRBAKonsolidasi,
};
