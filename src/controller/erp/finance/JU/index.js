const moment = require('moment');
const jurnalUmumModels = require('../../../../models/erp/finance/JU/index');
const globalModels = require('../../../../models/erp/global/index');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');
const getListJurnalUmum = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;

  try {
    const [data] = await jurnalUmumModels.getListJurnalUmum(ent, param1, param2, param3, param4, param5, param6);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_approved: item.tgl_approved === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_pengakuan: item.tgl_pengakuan === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_TTP: item.tgl_TTP === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_setorgiro: item.tgl_setorgiro === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_trxdokumen: item.tgl_trxdokumen === null ? null : moment(item.tgl_trxdokumen).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListJurnalUmum Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListNoKontrakUm = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await jurnalUmumModels.getListNoKontrakUm(ent, param1);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListNoKontrakUm Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanJurnalUmum = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;
  let result;

  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    result = await dbEnt.transaction(async (t) => {
      const resPost = await jurnalUmumModels.postSimpanJurnalUmum(body, dbEnt, t);
      return resPost;
    });

    res.status(201).json({
      status: true,
      message: 'Simpan Header Detail Jurnal Umum Success',
      kode_dokumen: result,
      data: body,
    });
  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Simpan Jurnal Umum gagal karena waktu proses terlalu lama'
        : 'Simpan Header Detail Jurnal Umum Gagal';

    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
};

const getMasterJurnalUmum = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [master] = await jurnalUmumModels.getMasterJurnalUmum(ent, param1);
    const [jurnal] = await jurnalUmumModels.getJurnalUmum(ent, param1);
    const modifiedMaster = master.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        tgl_approved: item.tgl_approved === null ? null : moment(item.tgl_approved).format('YYYY-MM-DD HH:mm:ss'),
        tgl_pengakuan: item.tgl_pengakuan === null ? null : moment(item.tgl_pengakuan).format('YYYY-MM-DD HH:mm:ss'),
        tgl_TTP: item.tgl_TTP === null ? null : moment(item.tgl_TTP).format('YYYY-MM-DD HH:mm:ss'),
        tgl_setorgiro: item.tgl_setorgiro === null ? null : moment(item.tgl_setorgiro).format('YYYY-MM-DD HH:mm:ss'),
        tgl_trxdokumen: item.tgl_trxdokumen === null ? null : moment(item.tgl_trxdokumen).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    const modifiedJurnal = jurnal.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_rekonsil: item.tgl_rekonsil === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    const data = {
      master: modifiedMaster,
      jurnal: modifiedJurnal,
    };
    res.json({
      status: true,
      message: 'Get getMasterJurnalUmum Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const patchUpdateJurnalUmum = async (req, res) => {
  let connection;
  const dbPools = await createBranchDBPools();
  const { body } = req;
  const ent = body.entitas;
  const dbEnt = dbPools.pools[ent];
  try {
    if (!dbEnt) {
      throw new Error('Entitas tidak valid');
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      headerResult = await jurnalUmumModels.patchUpdateJurnalUmum(body, dbEnt);

      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      await connection.query('ROLLBACK');

      return res.json({
        status: false,
        message: error.message,
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Edit Simpan Header Detail Jurnal Umum Success',
      data: body,
    });
  } catch (error) {
    console.error(error);

    return res.json({
      status: false,
      message: error.message,
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};
module.exports = {
  getListJurnalUmum,
  getListNoKontrakUm,
  postSimpanJurnalUmum,
  patchUpdateJurnalUmum,
  getMasterJurnalUmum,
};
