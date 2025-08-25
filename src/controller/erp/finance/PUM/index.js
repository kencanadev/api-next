const { initializeBranchConnections } = require('../../../../config/orm');
const {
  ListPembayaranUangMuka,
  SimpanPembayaranUangMuka,
  MasterDetailPembayaranUangMuka,
  UpdatePembayaranUangMuka,
  ApprovalPembayaranUangMuka,
  PreparingJurnalUangMuka,
} = require('../../../../models/erp/finance/PUM');
const moment = require('moment');
const { execCMD } = require('../../../../models/erp/global');
const getListPembayaranUangMuka = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListPembayaranUangMuka(ent, params);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? nukk : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListPembayaranUangMuka Succes',
      count: modifiedData.length,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanPembayaranUangMuka = async (req, res) => {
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
      const resPost = await SimpanPembayaranUangMuka(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Pembayaran Uang Muka Berhasil',
      data: result,
    });
  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Pembayaran Uang Muka gagal karena waktu proses terlalu lama'
        : 'Simpan Pembayaran Uang Muka Gagal';

    res.status(500).json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
};
const patchUpdatePembayaranUangMuka = async (req, res) => {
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
      const resPost = await UpdatePembayaranUangMuka(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Pembayaran Uang Muka Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Pembayaran Uang Muka Gagal',
      error: error.message,
    });
  }
};
const getMasterDetailPembayaranUangMuka = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  
  try {
    const data = await MasterDetailPembayaranUangMuka(ent, params);

    res.json({
      status: true,
      message: 'Get getMasterDetailPembayaranUangMuka Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postApprovalPembayaranUangMuka = async (req, res) => {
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
      const resPost = await ApprovalPembayaranUangMuka(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: `${body.proses === 'app' ? 'Approval' : 'Pembatalan'} Uang Muka Berhasil`,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: `${body.proses === 'app' ? 'Approval' : 'Pembatalan'} Uang Muka Gagal`,
      error: error.message,
    });
  }
};
const getPreparingJurnalUangMuka= async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;

    try {
        const [data] = await PreparingJurnalUangMuka(ent, params);

        res.json({
            status: true,
            message: "Get getPreparingJurnalUangMuka Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
module.exports = {
  getListPembayaranUangMuka,
  postSimpanPembayaranUangMuka,
  getMasterDetailPembayaranUangMuka,
  patchUpdatePembayaranUangMuka,
  postApprovalPembayaranUangMuka,
  getPreparingJurnalUangMuka
};
