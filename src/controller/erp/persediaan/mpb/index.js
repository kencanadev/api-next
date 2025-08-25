const mpbModels = require('../../../../models/erp/persediaan/mpb/index');
const globalModels = require('../../../../models/erp/global/index');
const axios = require('axios');
const moment = require('moment');

const { createBranchDBPools } = require('../../../../config/fasdbs');
const { kcnapiConnection } = require('../../../../config/orm');

const getListMPB = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;
  try {
    const [data] = await mpbModels.getListMPB(ent, param1, param2, param3, param4, param5, param6);

    const modifiedData = data.map((item) => {
      const formattedDate = moment(item.tgl_mpb).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate2 = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_mpb: formattedDate,
        tgl_update: formattedDate2,
      };
    });

    res.json({
      status: true,
      message: 'Get getListMPB Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const get_ListBarangMPB = async (req, res) => {
  try {
    // Decode Base64
    const param = JSON.parse(atob(req.query.cmd));
    // Masukkan request parameter
    const [data] = await mpbModels.get_ListBarangMPB(param.entitas, param.where, param.having);

    const formatData = data.map((item) => {
      return {
        ...item,
        tgl_dok: moment(item.tgl_dok).format('YYYY-MM-DD HH:mm:ss'),
        tgl_sj: moment(item.tgl_sj).format('YYYY-MM-DD HH:mm:ss'),
      };
    });

    res.json({
      status: true,
      message: 'Get data report form FB success',
      data: formatData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const getMasterMpb = async (req, res) => {
  try {
    // Decode Base64
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    // Masukkan request parameter
    const [data] = await mpbModels.getMasterMpb(ent, param1);

    const formatTanggal = (date) => moment(date).format('YYYY-MM-DD HH:mm:ss');

    const modifiedData = data.map((item) => ({
      ...item,
      tgl_mpb: formatTanggal(item.tgl_mpb),
      tgl_update: formatTanggal(item.tgl_update),
    }));

    res.json({
      status: true,
      message: 'Get getMasterMpb success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const getDetailMpb = async (req, res) => {
  try {
    // Decode Base64
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    // Masukkan request parameter
    const [data] = await mpbModels.getDetailMpb(ent, param1);

    const formatTanggal = (date) => moment(date).format('YYYY-MM-DD HH:mm:ss');

    const modifiedData = data.map((item) => ({
      ...item,
      tgl_sj: formatTanggal(item.tgl_sj),
      // tgl_update: formatTanggal(item.tgl_update),
    }));

    res.json({
      status: true,
      message: 'Get getDetailMpb success',
      data: modifiedData,
      //   data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const getListSuppMpb = async (req, res) => {
  try {
    // Decode Base64
    const ent = req.query.entitas;
    // const param1 = req.query.param1;
    // Masukkan request parameter
    // const [data1] = await mpbModels.getKodeSupp(ent);
    // const [data] = await mpbModels.getListSuppMpb(ent, data1[0].kode_supp);

    const [data] = await mpbModels.getListSuppMpb(ent);

    // const formatTanggal = (date) => moment(date).format("YYYY-MM-DD HH:mm:ss");

    // const modifiedData = data.map((item) => ({
    //   ...item,
    //   tgl_sj: formatTanggal(item.tgl_sj),
    //   // tgl_update: formatTanggal(item.tgl_update),
    // }));

    res.json({
      status: true,
      message: 'Get getListSupp success',
      // data: modifiedData,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const postSimpanMPB = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2
  let pUcode;

  const { body } = req;
  const ent = body.entitas;
  const dbPools = await createBranchDBPools();
  const dbEnt = await dbPools.pools[ent];
  try {
    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }
    connection = await dbEnt.getConnection();

    // Begin a transaction by executing a SQL statement
    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      const [result] = await globalModels.getSp_GenerateUcode(ent, 'RB');

      pUcode = result[0]['@pUcode'];
      // Simpan data header
      headerResult = await mpbModels.postSimpanMPB(
        body,
        dbEnt,
        // dbPoolSales,
        pUcode,
      );

      // Commit the transaction if everything is successful
      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      // Rollback the transaction if there's an error in header or detail
      await connection.query('ROLLBACK');

      return res.json({
        status: false,
        message: 'Server Error POST',
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Simpan Header Detail MPB Success',
      kode_dokumen: pUcode,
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
    // Always ensure to release the connection back to the pool after usage
    if (connection) {
      connection.release();
    }
  }
};

const patchEditSimpanMPB = async (req, res) => {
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
      headerResult = await mpbModels.patchEditSimpanMPB(body, dbEnt);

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
      message: 'Edit Simpan Header Detail MPB Success',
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
const getListMPBDLG = async (req, res) => {
  const { param1, param2, param3, param4, param5, param6 } = req.query;
  const ent = req.query.entitas;

  try {
    const [data] = await mpbModels.getListMPBDLG(ent, param1, param2, param3, param4, param5, param6);
    res.json({
      status: true,
      message: 'Get List Item Dialog Success',
      data: data,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      status: false,
      message: `Internal Server Error : ${error}`,
    });
  }
};

module.exports = {
  getListMPB,
  get_ListBarangMPB,
  getMasterMpb,
  getDetailMpb,
  getListSuppMpb,
  postSimpanMPB,
  patchEditSimpanMPB,
  getListMPBDLG,
};
