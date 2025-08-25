const { createBranchDBPools } = require('../../../../config/fasdbs');
const praPPModels = require('../../../../models/erp/pengadaan/prapp/index');
const moment = require('moment');
const getDlgItemPreOrderCabang = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await praPPModels.getDlgItemPreOrderCabang(ent);

    res.json({
      status: true,
      message: 'Get getDlgItemPreOrderCabang Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListPreOrder = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await praPPModels.getListPreOrder(ent);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_preorder: item.tgl_preorder === null ? null : moment(item.tgl_preorder).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListPreOrder Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListPraPPApp = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;

  try {
    const [data] = await praPPModels.getListPraPPApp(ent, param1, param2, param3, param4, param5);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_prapp: item.tgl_prapp === null ? null : moment(item.tgl_prapp).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListPraPPApp Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListPraPP = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;

  try {
    const [data] = await praPPModels.getListPraPP(ent, param1, param2, param3, param4, param5);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_prapp: item.tgl_prapp === null ? null : moment(item.tgl_prapp).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListPraPP Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListPreOrderPraPP = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;

  try {
    const [data] = await praPPModels.getListPreOrderPraPP(ent, param1, param2, param3, param4, param5, param6);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_preorder: item.tgl_preorder === null ? null : moment(item.tgl_preorder).format('YYYY-MM-DD'),
        tgl_update_tolak: item.tgl_update_tolak === null ? null : moment(item.tgl_update_tolak).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListPreOrderPraPP Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postGenerateTolakPraPP = async (req, res) => {
  let connection;

  const { body } = req;
  let entitas = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' ${entitas} value`);
    }
    connection = await dbEnt.getConnection();
    await connection.query('START TRANSACTION');

    const result = await praPPModels.postGenerateTolakPraPP(connection, body);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'GenerateTolakPraPP Berhasil',
      data: result,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error(error.message);

    res.status(500).json({
      status: false,
      message: 'GenerateTolakPraPP Gagal',
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const postGeneratePraPP = async (req, res) => {
  let connection;

  const { body } = req;
  let entitas = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' ${entitas} value`);
    }
    connection = await dbEnt.getConnection();
    await connection.query('START TRANSACTION');

    const result = await praPPModels.postGeneratePraPP(connection, body);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'postGeneratePraPP Berhasil',
      data: result,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error(error.message);

    res.status(500).json({
      status: false,
      message: 'postGeneratePraPP Gagal',
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const postExportToCabangPraPP = async (req, res) => {
  let connection;
  const { body } = req;
  let entitas = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' ${entitas} value`);
    }
    connection = await dbEnt.getConnection();
    await connection.query('START TRANSACTION');

    const result = await praPPModels.postExportToCabangPraPP(connection, body);

    await connection.query('COMMIT');
    res.status(200).json({
      status: true,
      message: 'postExportToCabangPraPP Berhasil',
      data: result,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error(error.message);

    res.status(500).json({
      status: false,
      message: 'postExportToCabangPraPP Gagal',
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const postGroupingPraPP = async (req, res) => {
  const ent = req.body.entitas;
  const { body } = req;

  try {
    await praPPModels.postGroupingPraPP(ent, body);
    res.status(200).json({
      status: true,
      message: 'postExportToCabangPraPP Berhasil',
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postApprovalPraPP = async (req, res) => {
  let connection;

  const { body } = req;
  let entitas = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' ${entitas} value`);
    }
    connection = await dbEnt.getConnection();
    await connection.query('START TRANSACTION');

    const [result] = await praPPModels.postApprovalPraPP(connection, body);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'postApprovalPraPP Berhasil',
      data: result,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error(error.message);

    res.status(500).json({
      status: false,
      message: 'postApprovalPraPP Gagal',
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const postBatalOTDFDO = async (req, res) => {
  let connection;

  const { body } = req;
  let entitas = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' ${entitas} value`);
    }
    connection = await dbEnt.getConnection();
    await connection.query('START TRANSACTION');

    const [result] = await praPPModels.postBatalOTDFDO(connection, body);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'postBatalOTDFDO Berhasil',
      data: result,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error(error.message);

    res.status(500).json({
      status: false,
      message: 'postBatalOTDFDO Gagal',
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getDetailDokPraPP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await praPPModels.getDetailDokPraPP(ent, params);
    const modifiedData = data.map((item) => ({
      ...item,
      tgl_preorder: item.tgl_preorder === null ? null : moment(item.tgl_preorder).format('YYYY-MM-DD HH:mm:ss'),
    }));
    res.json({
      status: true,
      message: 'Get getDetailDokPraPP Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailPraPPApp = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await praPPModels.getDetailPraPPApp(ent, params);

    res.json({
      status: true,
      message: 'Get getDetailPraPPApp Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSplitDetailPraPPApp = async (req, res) => {
  let connection;

  const { body } = req;
  let entitas = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' ${entitas} value`);
    }
    connection = await dbEnt.getConnection();
    await connection.query('START TRANSACTION');

    const result = await praPPModels.postSplitDetailPraPPApp(connection, body);


    // throw new Error("Berhasil Tapi Sengaja Di Rollback");
    
    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'postSplitDetailPraPPApp Berhasil',
      data: result,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error(error.message);

    res.status(500).json({
      status: false,
      message: 'postSplitDetailPraPPApp Gagal',
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
module.exports = {
  getDlgItemPreOrderCabang,
  getListPreOrder,
  getListPraPPApp,
  getListPraPP,
  getListPreOrderPraPP,
  postGenerateTolakPraPP,
  postExportToCabangPraPP,
  postGeneratePraPP,
  postGroupingPraPP,
  postApprovalPraPP,
  getDetailDokPraPP,
  postBatalOTDFDO,
  getDetailPraPPApp,
  postSplitDetailPraPPApp,
};
