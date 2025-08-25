const moment = require('moment');
const rpeModels = require('../../../../models/erp/pengadaan/rpe/index');
const globalModels = require('../../../../models/erp/global/index');
const { createBranchDBPools } = require('../../../../config/fasdbs');

const getListRPE = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;
  const param7 = req.query.param7;

  try {
    const [data] = await rpeModels.getListRPE(ent, param1, param2, param3, param4, param5, param6, param7);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_rpe: item.tgl_rpe === null ? null : moment(item.tgl_rpe).format('YYYY-MM-DD'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD'),
        tgl_approval: item.tgl_approval === null ? null : moment(item.tgl_approval).format('YYYY-MM-DD'),
        tgl_trxrpe: item.tgl_trxrpe === null ? null : moment(item.tgl_trxrpe).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListRPE Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListDetailRPE = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await rpeModels.getListDetailRPE(ent, param1, param2);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_fbm: item.tgl_fbm === null ? null : moment(item.tgl_fbm).format('YYYY-MM-DD'),
        tgl_mb: item.tgl_mb === null ? null : moment(item.tgl_mb).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListDetailRPE Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getHargaEkspedisi = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;

  try {
    const [data] = await rpeModels.getHargaEkspedisi(ent, param1, param2, param3);

    res.json({
      status: true,
      message: 'Get getHargaEkspedisi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterDetailRpe = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    let jurnal;
    const [master] = await rpeModels.getMasterRPE(ent, param1);
    if (master.length === 0) {
      return res.status(404).json({
        status: false,
        message: 'Data RPE tidak ditemukan',
      });
    }

    const [detail] = await rpeModels.getDetailRPE(ent, master[0].kode_rpe, master[0].via);
    if (master[0].approval ===  'Y') {
      [jurnal] = await rpeModels.getJurnalRPE(ent, master[0].kode_rpe);
    }
    const modifiedDataMaster = master.map((item) => {
      return {
        ...item,
        tgl_rpe: item.tgl_rpe === null ? null : moment(item.tgl_rpe).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_rpe).format('YYYY-MM-DD HH:mm:ss'),
        tgl_approval: item.tgl_approval === null ? null : moment(item.tgl_approval).format('YYYY-MM-DD HH:mm:ss'),
        tgl_trxrpe: item.tgl_trxrpe === null ? null : moment(item.tgl_trxrpe).format('YYYY-MM-DD HH:mm:ss'),
      };
    });

    const modifiedDataDetail = detail.map((item) => {
      return {
        ...item,
        tgl_fbm: item.tgl_fbm === null ? null : moment(item.tgl_fbm).format('YYYY-MM-DD HH:mm:ss'),
        tgl_mb: item.tgl_mb === null ? null : moment(item.tgl_mb).format('YYYY-MM-DD HH:mm:ss'),
        waktuCeklis: item.waktuCeklis === null ? null : moment(item.waktuCeklis).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    const mergedData = {
      master: modifiedDataMaster[0],
      detail: modifiedDataDetail,
      jurnal: jurnal,
    };
    res.json({
      status: true,
      message: 'Get getMasterDetailRPE Succes',
      data: mergedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanRPE = async (req, res) => {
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
      const [result] = await globalModels.getSp_GenerateUcode(ent, 'RE');

      pUcode = result[0]['@pUcode'];
      // Simpan data header
      headerResult = await rpeModels.postSimpanRPE(body, dbEnt, pUcode);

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
      message: 'Simpan Header Detail FPB Success',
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

const patchEditSimpanRPE = async (req, res) => {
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
    const result = await rpeModels.patchEditSimpanRPE(body, dbEnt);

    // Commit the transaction
    await connection.commit();

    return res.status(201).json({
      status: true,
      message: 'Update Data Success',
      data: result,
    });
  } catch (error) {
    console.error(error);
    if (connection) {
      await connection.rollback();
    }
    return res.status(500).json({
      status: false,
      message: 'Update Data Failed',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      await connection.release();
    }
  }
};
module.exports = {
  getMasterDetailRpe,
  getListRPE,
  getListDetailRPE,
  getHargaEkspedisi,
  postSimpanRPE,
  patchEditSimpanRPE,
};
