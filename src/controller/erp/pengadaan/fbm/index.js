const moment = require('moment');
const fbmModels = require('../../../../models/erp/pengadaan/fbm');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const globalModels = require('../../../../models/erp/global');
const e = require('express');
const getListFBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;
  const param7 = req.query.param7;
  const param8 = req.query.param8;
  const param9 = req.query.param9;
  const param10 = req.query.param10;

  try {
    const [data] = await fbmModels.getListFBM(
      ent,
      param1,
      param2,
      param3,
      param4,
      param5,
      param6,
      param7,
      param8,
      param9,
      param10,
    );
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_fbm: item.tgl_fbm === null ? null : moment(item.tgl_fbm).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        tgl_approval: item.tgl_approval === null ? null : moment(item.tgl_approval).format('YYYY-MM-DD HH:mm:ss'),
        tgl_trxfbm: item.tgl_trxfbm === null ? null : moment(item.tgl_trxfbm).format('YYYY-MM-DD HH:mm:ss'),
        tgl_terima: item.tgl_terima === null ? null : moment(item.tgl_terima).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListFBM Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListFBMB = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await fbmModels.getListFBMB(ent, param1, param2);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_mb: item.tgl_mb === null ? null : moment(item.tgl_mb).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListFBMB Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListCustFBM = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await fbmModels.getListCustFBM(ent);
    const modifiedData = data.map((item) => {
      if (Buffer.isBuffer(item.alamat_kirim1)) {
        const alamat_kirim1 = item.alamat_kirim1.toString('utf8');
        return {
          ...item,
          alamat_kirim1: alamat_kirim1,
          tgl_sales: item.tgl_sales === null ? null : moment(item.tgl_sales).format('YYYY-MM-DD HH:mm:ss'),
        };
      }
      return item;
    });

    res.json({
      status: true,
      message: 'Get getListCustFBM Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListTimbangFBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fbmModels.getListTimbangFBM(ent, param1);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tanggal: item.tanggal.toString('utf8'),
        jam: item.jam.toString('utf8'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListTimbangFBM Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterDetailFBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    let data;
    let dataDetail;
    if (param2 === 'KG') {
      [data] = await fbmModels.getMasterFBM_KG(ent, param1);
      [dataDetail] = await fbmModels.getDetailFBM_KG(ent, param1);
    } else if (param2 === 'KL') {
      [data] = await fbmModels.getMasterFBM_KL(ent, param1);
      [dataDetail] = await fbmModels.getDetailFBM_KL(ent, param1);
    } else {
      return res.status(404).json({
        status: false,
        message: 'Master Detail FBM not found',
      });
    }
    const modifiedData = {
      ...data[0],
      tgl_fbm: data[0].tgl_fbm === null ? null : moment(data[0].tgl_fbm).format('YYYY-MM-DD HH:mm:ss'),
      tgl_update: data[0].tgl_update === null ? null : moment(data[0].tgl_update).format('YYYY-MM-DD HH:mm:ss'),
      tgl_approval: data[0].tgl_approval === null ? null : moment(data[0].tgl_approval).format('YYYY-MM-DD HH:mm:ss'),
      tgl_trxfbm: data[0].tgl_trxfbm === null ? null : moment(data[0].tgl_trxfbm).format('YYYY-MM-DD HH:mm:ss'),
      tgl_terima: data[0].tgl_terima === null ? null : moment(data[0].tgl_terima).format('YYYY-MM-DD HH:mm:ss'),
      detail: dataDetail,
    };
    res.json({
      status: true,
      message: 'Get getMasterDetailFBM Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanFBM = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2
  let pUcode;

  const { body } = req;
  const ent = body.entitas;
  const con_fbm = body.con_fbm;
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
      const [result] = await globalModels.getSp_GenerateUcode(ent, 'FM');

      pUcode = result[0]['@pUcode'];
      // Simpan data header
      if (con_fbm == 1 || con_fbm == 2 || con_fbm == 4) {
        headerResult = await fbmModels.postSimpanFBMKL(body, dbEnt, pUcode);
      } else if (con_fbm == 3) {
        headerResult = await fbmModels.postSimpanFBMMBLKL(body, dbEnt, pUcode);
      }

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
      data: headerResult,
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

const patchEditSimpanFBM = async (req, res) => {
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
    const result = await fbmModels.patchEditSimpanFBM(body, dbEnt);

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

const getRencekFBM = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await fbmModels.getRencekFBM(ent, params);

    res.json({
      status: true,
      message: 'Get getRencekFBM Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCetakBaNonPKPFBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fbmModels.getCetakBaNonPKPFBM(ent, param1);
    const [info] = await globalModels.getInfo(ent);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_fbm: item.tgl_fbm === null ? null : moment(item.tgl_fbm).format('DD-MM-YYYY '),
        tgl_mb: item.tgl_mb === null ? null : moment(item.tgl_mb).format('DD-MM-YYYY '),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('DD-MM-YYYY '),
      };
    });
    res.json({
      status: true,
      message: 'Get getCetakBaNonPKPFBM Succes',
      data_noFBM: info[0].nama_divisi + ' - ' + modifiedData[0].no_fbm,
      data_KepadaAlias: modifiedData[0].alias_nama,
      data_Kepada: modifiedData[0].nama_relasi,
      data_Waktu: 'Bandung,' + modifiedData[0].tgl_fbm,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getKodeAkunPiutangFBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fbmModels.getKodeAkunPiutangFBM(ent, param1);

    res.json({
      status: true,
      message: 'Get getKodeAkunPiutangFBM Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getKodeAkunPajakJualFBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fbmModels.getKodeAkunPajakJualFBM(ent, param1);

    res.json({
      status: true,
      message: 'Get getKodeAkunPajakJualFBM Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getKodePajakFBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fbmModels.getKodePajakFBM(ent, param1);

    res.json({
      status: true,
      message: 'Get getKodePajakFBM Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekPSFBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fbmModels.getCekPSFBM(ent, param1);

    res.json({
      status: true,
      message: 'Get getCekPSFBM Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getTtbItem = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await fbmModels.getTtbItem(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getTtbPatahLangsung2 Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getTTBFBMPusat = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  let param2 = '';
  if (req.query.param2) {
    param2 = req.query.param2;
  }

  try {
    const [data] = await fbmModels.getTTBFBMPusat(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getTTBFBMPusat Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getTTBFBMDetailPusat = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  let param2 = '';
  if (req.query.param2) {
    param2 = req.query.param2;
  }

  try {
    const [data] = await fbmModels.getTTBFBMDetailPusat(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getTTBFBMDetailPusat Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postApprovalFBM = async (req, res) => {
  let connection;
  const { body } = req;
  let entitas = body.entitas;
  let result;
  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    connection = await dbEnt.getConnection();
    await connection.query('START TRANSACTION');
    if (body.jenis_fbm === 'MKG') {
      result = await fbmModels.postApprovalFBMMKG(connection, body);
    } else if (body.jenis_fbm === 'MKL') {
      result = await fbmModels.postApprovalFBMMKL(connection, body);
    } else if (body.jenis_fbm === 'KG') {
      result = await fbmModels.postApprovalFBMKG(connection, body);
    } else if (body.jenis_fbm === 'KL') {
      result = await fbmModels.postApprovalFBMKL(connection, body);
    } else {
      throw new Error(`Invalid 'jenis_fbm' value`);
    }
    await connection.query('COMMIT');
    res.status(200).json({
      status: true,
      message: 'Approval FBM Berhasil',
      data: result,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error(error.message);
    res.status(500).json({
      status: false,
      message: 'Approval FBM Gagal',
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const postBatalApprovalFBM = async (req, res) => {
  let connection;
  const { body } = req;
  let entitas = body.entitas;
  let result;
  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    connection = await dbEnt.getConnection();
    await connection.query('START TRANSACTION');
    if (body.jenis_fbm === 'MKG' || body.jenis_fbm === 'KG' || body.jenis_fbm === 'KL') {
      result = await fbmModels.postBatalApprovalFBM(connection, body);
    } else if (body.jenis_fbm === 'MKL') {
      result = await fbmModels.postBatalApprovalFBMMKL(connection, body);
    } else {
      throw new Error(`Invalid 'jenis_fbm' value`);
    }
    await connection.query('COMMIT');
    res.status(200).json({
      status: true,
      message: 'Batal Approval FBM Berhasil',
      data: result,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error(error.message);
    res.status(500).json({
      status: false,
      message: 'Batal Approval FBM Gagal',
      error: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
const getMKFBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1; // kode sj
  const param2 = req.query.param2; // userid
  const param3 = req.query.param3; // jenis mk

  try {
    const [data] = await fbmModels.getMKFBM(ent, param1, param2, param3);

    res.json({
      status: true,
      message: 'Get getMKFBM Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getMKDFBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1; // kode sj
  const param2 = req.query.param2; // userid
  const param3 = req.query.param3; // jenis mk

  try {
    const [data] = await fbmModels.getMKFBM(ent, param1, param2, param3);

    res.json({
      status: true,
      message: 'Get getMKDFBM Succes',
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
  getListFBM,
  getListFBMB,
  getListCustFBM,
  getListTimbangFBM,
  getMasterDetailFBM,
  postSimpanFBM,
  patchEditSimpanFBM,
  getRencekFBM,
  getCetakBaNonPKPFBM,
  getKodeAkunPiutangFBM,
  getKodeAkunPajakJualFBM,
  getKodePajakFBM,
  getCekPSFBM,
  getTtbItem,
  getTTBFBMPusat,
  getTTBFBMDetailPusat,
  postApprovalFBM,
  postBatalApprovalFBM,
  getMKFBM,
  getMKDFBM,
};
