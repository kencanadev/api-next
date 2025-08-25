const prosesTtpPostingModel = require('../../../../../models/erp/finance/TTP/Posting/index');
const moment = require('moment');
const { createBranchDBPools, dbKCNAPI } = require('../../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../../config/orm');

const getListPostingTTP = async (req, res) => {
  const params = req.query;

  try {
    const [data] = await prosesTtpPostingModel.getListPostingTTP(params);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_ttp: item.tgl_ttp === null ? null : moment(item.tgl_ttp).format('YYYY-MM-DD HH:mm:ss'),
        tgl_proses: item.tgl_proses === null ? null : moment(item.tgl_proses).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListPostingTTP Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListPostingTTPByKode = async (req, res) => {
  const params = req.query;

  try {
    const [data] = await prosesTtpPostingModel.getListPostingTTPByKode(params);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_ttp: item.tgl_ttp === null ? null : moment(item.tgl_ttp).format('YYYY-MM-DD'),
        tgl_proses: item.tgl_proses === null ? null : moment(item.tgl_proses).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListPostingTTP Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getMasterDetailPostingTTP = async (req, res) => {
  const params = req.query;
  try {
    const [master] = await prosesTtpPostingModel.getMasterPostingTTP(params);

    const [detail] = await prosesTtpPostingModel.getDetailPostingTTP(params.entitas, ...master);
    const modifiedDataMaster = master.map((item) => {
      return {
        ...item,
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('YYYY-MM-DD'),
      };
    });
    const modifiedData = detail.map((item) => {
      return {
        ...item,
        tgl_warkat: item.tgl_warkat === null ? null : moment(item.tgl_warkat).format('YYYY-MM-DD'),
      };
    });
    const mergeData = {
      master: modifiedDataMaster,
      detail: modifiedData,
    };
    res.json({
      status: true,
      message: 'Get getMasterDetailPostingTTP Succes',
      data: mergeData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getUpdateCatatan = async (req, res) => {
  let connection;
  const { body } = req;
  const ent = body.entitas;
  const dbPools = await createBranchDBPools();
  const dbEnt = await dbPools.pools[ent];
  try {
    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }
    connection = await dbEnt.getConnection();
    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      headerResult = await prosesTtpPostingModel.getUpdateCatatan(body, dbEnt);

      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      await connection.query('ROLLBACK');

      return res.json({
        status: false,
        message: 'Server Error POST',
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Update Keterangan SC TTB Success',
      data: body,
    });
  } catch (error) {
    console.error(error);

    return res.json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getPrefrensipostingTTP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await prosesTtpPostingModel.getPrefrensipostingTTP(ent, params);

    res.json({
      status: true,
      message: 'Get getPrefrensipostingTTP Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getCekNoTTP = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await prosesTtpPostingModel.getCekNoTTP(ent, param1);

    res.json({
      status: true,
      message: 'Get getCekNoTTP Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const patchApprovalPengajuanTTP = async (req, res) => {
  let dbPools;
  let connection;
  const { body } = req;
  const ent = body.entitas;

  try {
    dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();
    await connection.beginTransaction();
    // Insert customer data
    const result = await prosesTtpPostingModel.patchApprovalPengajuanTTP(body, dbEnt);

    // Commit the transaction
    await connection.commit();

    return res.status(201).json({
      status: true,
      message: 'Approve Success',
      data: result,
    });
  } catch (error) {
    console.error(error);
    if (connection) {
      await connection.rollback();
    }
    return res.status(500).json({
      status: false,
      message: 'Approve Failed',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      await connection.release();
    }
  }
};

const getEditTTP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await prosesTtpPostingModel.getEditTTP(ent, params);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_warkat: item.tgl_warkat === null ? null : moment(item.tgl_warkat).format('YYYY-MM-DD'),
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getEditTTP Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const patchUpdateTTP = async (req, res) => {
  let connection;
  const { body } = req;
  let entitas = body.entitas;
  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent'  value`);
    }
    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    const [result] = await prosesTtpPostingModel.patchUpdateTTP(body, connection);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'patchUpdateTTP Berhasil',
      data: result,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    res.status(500).json({
      status: false,
      message: 'patchUpdateTTP Gagal',
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getListFakturTTP = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await prosesTtpPostingModel.getListFakturTTP(ent, param1);

    res.json({
      status: true,
      message: 'Get getListFakturTTP Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListMutasiBankViaApiTTP = async (req, res) => {
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;

  try {
    const [data] = await prosesTtpPostingModel.getListMutasiBankViaApiTTP(param1, param2, param3, param4);

    res.json({
      status: true,
      message: 'Get getListMutasiBankViaApiTTP Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailTTP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await prosesTtpPostingModel.getDetailTTP(ent, params);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_warkat: item.tgl_warkat === null ? null : moment(item.tgl_warkat).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getDetailTTP Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postProsesPostingTTP = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;
  let result = [];
  const dbPools = await initializeBranchConnections();
  const dbKCN = await dbKCNAPI.promise();
  const dbEnt = dbPools.pools[entitas];
  const quProsesInfo = `INSERT INTO tb_proses_info SET id=1, posting_ttp= :posting_ttp, dt_ttp=NOW() ON DUPLICATE KEY UPDATE posting_ttp= :posting_ttp, dt_ttp=NOW()`;
  try {
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }

    await dbEnt.query(quProsesInfo, {
      replacements: {
        posting_ttp: 1,
      },
    });
    for (const item of body.data) {
      if (item.dokumen === 'BM') {
        result = await dbEnt.transaction(async (t) => {
          const resPost = await prosesTtpPostingModel.postProsesPostingTTPBM(item, dbEnt, dbKCN, t);
          return resPost;
        });
      } else if (item.dokumen === 'PU') {
        result = await dbEnt.transaction(async (t) => {
          const resPost = await prosesTtpPostingModel.postProsesPostingTTPPU(item, dbEnt, dbKCN, t);
          return resPost;
        });
      }
    }
    await dbEnt.query(quProsesInfo, {
      replacements: {
        posting_ttp: 0,
      },
    });
    res.status(200).json({
      status: true,
      message: 'Proses Posting Berhasil',
      data: [result],
    });
  } catch (error) {
    await dbEnt.query(quProsesInfo, {
      replacements: {
        posting_ttp: 0,
      },
    });
    
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Proses Posting TTP gagal karena waktu proses terlalu lama'
        : 'Proses Posting TTP Gagal';
    
    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
};

module.exports = {
  getListPostingTTPByKode,
  getUpdateCatatan,
  getListPostingTTP,
  getMasterDetailPostingTTP,
  getPrefrensipostingTTP,
  getCekNoTTP,
  patchApprovalPengajuanTTP,
  getEditTTP,
  patchUpdateTTP,
  getListFakturTTP,
  getListMutasiBankViaApiTTP,
  getDetailTTP,
  postProsesPostingTTP,
};
