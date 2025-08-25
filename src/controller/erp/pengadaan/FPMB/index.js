const { initializeBranchConnections } = require('../../../../config/orm');
const {
  ListFpmb,
  DlgDaftarRencenkFpmb,
  DetailFpmb,
  DetailDialogFpmb,
  RencekPatahFpmb,
  RencekFpmb,
  SimpanFPMB,
  UpdateFpmb,
  ApprovalFpmb,
  unApprovalFPMB,
  koreksiFPMB,
} = require('../../../../models/erp/pengadaan/FPMB');
const moment = require('moment');

const getListFpmb = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListFpmb(ent, params);

    res.json({
      status: true,
      message: 'Get getListFpmb Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDlgDaftarRencenkFpmb = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DlgDaftarRencenkFpmb(ent, params);

    res.json({
      status: true,
      message: 'Get getDlgDaftarRencenkFpmb Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailFpmb = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailFpmb(ent, params);

    res.json({
      status: true,
      message: 'Get getDetailFpmb Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailDialogFpmb = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailDialogFpmb(ent, params);

    res.json({
      status: true,
      message: 'Get getDetailDialogFpmb Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getRencekPatahFpmb = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await RencekPatahFpmb(ent, params);

    res.json({
      status: true,
      message: 'Get getRencekPatahFpmb Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getRencekFpmb = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await RencekFpmb(ent, params);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_fpmb: item.tgl_fpmb === null ? null : moment(item.tgl_fpmb).format('YYYY-MM-DD HH:mm:ss'),
        tgl_pengajuan: item.tgl_pengajuan === null ? null : moment(item.tgl_pengajuan).format('YYYY-MM-DD HH:mm:ss'),
        tgl_approval: item.tgl_approval === null ? null : moment(item.tgl_approval).format('YYYY-MM-DD HH:mm:ss'),
        tgl_do_sj: item.tgl_do_sj === null ? null : moment(item.tgl_do_sj).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getRencekFpmb Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanFpmb = async (req, res) => {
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
      const resPost = await SimpanFPMB(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan FPMB Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan FPMB Gagal',
      error: error.message,
    });
  }
};
const patchUpdateFpmb = async (req, res) => {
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
      const resPost = await UpdateFpmb(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update FPMB Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update FPMB Gagal',
      error: error.message,
    });
  }
};
const postApprovalFpmb = async (req, res) => {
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
      let resPost;
      if (body.pAppFPMB === 'Approval') {
        resPost = await ApprovalFpmb(body, dbEnt, t);
      } else if (body.pAppFPMB === 'UnApproval') {
        resPost = await unApprovalFPMB(body, dbEnt, t);
      } else if (body.pAppFPMB === 'Koreksi') {
        resPost = await koreksiFPMB(body, dbEnt, t);
      }
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: `${body.pAppFPMB === 'Approval' ? 'Approval' : 'Pembatalan'} FPMB Berhasil`,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: `${body.pAppFPMB === 'Approval' ? 'Approval' : 'Pembatalan'} FPMB Gagal`,
      error: error.message,
    });
  }
};
module.exports = {
  getListFpmb,
  getDlgDaftarRencenkFpmb,
  getDetailFpmb,
  getDetailDialogFpmb,
  getRencekPatahFpmb,
  getRencekFpmb,
  postSimpanFpmb,
  patchUpdateFpmb,
  postApprovalFpmb,
};
