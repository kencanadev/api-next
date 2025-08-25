const fbModels = require('../../../../models/erp/pengadaan/fb/index');
const globalModels = require('../../../../models/erp/global/index');
const axios = require('axios');
const moment = require('moment');

const {
  dbPool,
  dbPool999,
  xdbPool911,
  dbPoolSales,
  dbPoolFasdbs,
  dbPool100,
  dbPool114,
  dbPool102,
  dbPool103,
  dbPool104,
  dbPool105,
  dbPool106,
  dbPool107,
  dbPool109,
  dbPool110,
  dbPool111,
  dbPool112,
  dbPool113,
  dbPool116,
  dbPool118,
  dbPool119,
  dbPool120,
  dbPool121,
  dbPool122,
  dbPool300,
  dbPool302,
  dbPool303,
  dbPool800,
  dbPool898,
  dbPool201,
} = require('../../../../../src/config/database');
const { createBranchDBPools } = require('../../../../config/fasdbs');

const dbPools = {
  99999: dbPool999,
  911: xdbPool911,
  100: dbPool100,
  102: dbPool102,
  114: dbPool114,
  103: dbPool103,
  104: dbPool104,
  105: dbPool105,
  106: dbPool106,
  107: dbPool107,
  109: dbPool109,
  110: dbPool110,
  111: dbPool111,
  112: dbPool112,
  113: dbPool113,
  116: dbPool116,
  118: dbPool118,
  119: dbPool119,
  120: dbPool120,
  121: dbPool121,
  122: dbPool122,
  300: dbPool300,
  302: dbPool302,
  303: dbPool303,
  800: dbPool800,
  898: dbPool898,
  999: dbPool999,
  201: dbPool201,
};

const getListFB = async (req, res) => {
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
  try {
    const [data] = await fbModels.getListFB(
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
    );

    const modifiedData = data.map((item) => {
      const formattedDate = moment(item.tgl_fb).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate2 = moment(item.tgl_buku).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate3 = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_fb: formattedDate,
        tgl_buku: formattedDate2,
        tgl_update: formattedDate3,
      };
    });

    res.json({
      status: true,
      message: 'Get getListFB Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const get_SupplierFB = async (req, res) => {
  try {
    // Decode Base64
    const param = JSON.parse(atob(req.query.cmd));
    // Masukkan request parameter
    const [data] = await fbModels.get_SupplierFB(param.entitas, param.where);

    res.json({
      status: true,
      message: 'Get get_SupplierFB success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const postSimpanFB = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2
  let pUcode;

  const { body } = req;
  const ent = body.entitas;
  const dbPools = await createBranchDBPools();
  const dbEnt = dbPools.pools[ent]; // Dapatkan dbEnt berdasarkan entitas

  try {
    if (!dbEnt) {
      throw new Error('Entitas tidak valid');
    }

    connection = await dbEnt.getConnection();

    // Begin a transaction by executing a SQL statement
    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      const [result] = await globalModels.getSp_GenerateUcode(ent, 'FB');

      pUcode = result[0]['@pUcode'];
      // Simpan data header
      headerResult = await fbModels.postSimpanFB(body, dbEnt, dbPoolSales, pUcode);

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
      message: 'Simpan Header Detail FB Success',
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

const get_HeaderFB = async (req, res) => {
  try {
    // Masukkan request parameter
    const [data] = await fbModels.get_HeaderFB(req.query.entitas, req.query.param1);

    const formatData = data.map((item) => {
      return {
        ...item,
        tgl_fb: moment(item.tgl_fb).format('YYYY-MM-DD HH:mm:ss'),
        tgl_buku: moment(item.tgl_buku).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        tgl_trxfb: moment(item.tgl_trxfb).format('YYYY-MM-DD HH:mm:ss'),
      };
    });

    res.json({
      status: true,
      message: 'Get get_HeaderFB success',
      data: formatData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const get_DetailFB = async (req, res) => {
  try {
    // Masukkan request parameter
    const [data] = await fbModels.get_DetailFB(req.query.entitas, req.query.param1);

    res.json({
      status: true,
      message: 'Get get_DetailFB success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const patchEditSimpanFB = async (req, res) => {
  let connection;

  const { body } = req;
  const ent = body.entitas;
  const dbPools = await createBranchDBPools();
  const dbEnt = dbPools.pools[ent];

  try {
    if (!dbEnt) {
      throw new Error('Entitas tidak valid');
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      headerResult = await fbModels.patchEditSimpanFB(body, dbEnt, dbPoolSales);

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
      message: 'Edit Simpan Header Detail FB Success',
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

const get_DetailFB_Print = async (req, res) => {
  try {
    // Masukkan request parameter
    const [data] = await fbModels.get_DetailFB_Print(req.query.entitas, req.query.param1);

    res.json({
      status: true,
      message: 'Get get_DetailFB_Print success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const getPreviewImages = async (req, res) => {
  const nameImage = req.query.image;
  const ent = req.query.entitas;
  let entitas;
  if (ent === '99999') {
    entitas = '999';
  } else {
    entitas = ent;
  }
  const decryptedData = Buffer.from(nameImage, 'base64').toString('utf-8');
  const url = process.env.API_URL_UPLOAD;
  try {
    const imageUrl = `${url}/${entitas}/${decryptedData}`;
    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
    const imageData = Buffer.from(response.data, 'binary').toString('base64');
    const base64Image = `data:${response.headers['content-type']};base64,${imageData}`;
    // res.send(`<img src="${base64Image}" alt="Preview Image"/>`);
    res.send(`${base64Image}`);
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const getHistoryBayarFB = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await fbModels.getHistoryBayarFB(ent, params);

    res.json({
      status: true,
      message: 'Get HistoryBayarFB Succes',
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
  getListFB,
  get_SupplierFB,
  postSimpanFB,
  get_HeaderFB,
  get_DetailFB,
  patchEditSimpanFB,
  get_DetailFB_Print,
  getPreviewImages,
  getHistoryBayarFB,
};
