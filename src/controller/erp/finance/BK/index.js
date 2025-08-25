const moment = require('moment');
const pengeluaranLainBKModels = require('../../../../models/erp/finance/BK/index');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const globalModels = require('../../../../models/erp/global/index');
const { initializeBranchConnections } = require('../../../../config/orm');
const getListPengeluaranLainBK = async (req, res) => {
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
  const param11 = req.query.param11;
  const param12 = req.query.param12;
  const param13 = req.query.param13;
  const param14 = req.query.param14;
  try {
    const [data] = await pengeluaranLainBKModels.getListPengeluaranLainBK(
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
      param11,
      param12,
      param13,
      param14,
    );
    const modifiedData = data.map((item) => {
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
    res.json({
      status: true,
      message: 'Get getListPengeluaranLainBK Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getMasterDetailJurnalKreditPengeluaranLainBK = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [master] = await pengeluaranLainBKModels.getMasterPengeluaranLainBK(ent, param1, param2);
    const [detail] = await pengeluaranLainBKModels.getDetailPengeluaranLainBK(ent, param1, param2);
    const [kredit] = await pengeluaranLainBKModels.getKreditPengeluaranLainBK(ent, param1, param2);
    const modifiedMaster = master.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        tgl_approved: item.tgl_approved === null ? null : moment(item.tgl_approved).format('YYYY-MM-DD'),
        tgl_pengakuan: item.tgl_pengakuan === null ? null : moment(item.tgl_pengakuan).format('YYYY-MM-DD'),
        tgl_TTP: item.tgl_TTP === null ? null : moment(item.tgl_TTP).format('YYYY-MM-DD'),
        tgl_setorgiro: item.tgl_setorgiro === null ? null : moment(item.tgl_setorgiro).format('YYYY-MM-DD'),
        tgl_trxdokumen: item.tgl_trxdokumen === null ? null : moment(item.tgl_trxdokumen).format('YYYY-MM-DD HH:mm:ss'),
      };
    });

    const modifiedDetail = detail.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
        tgl_rekonsil: item.tgl_rekonsil === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
      };
    });
    const modifiedKredit = kredit.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
        tgl_rekonsil: item.tgl_rekonsil === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
      };
    });
    const data = {
      master: modifiedMaster,
      detail: modifiedDetail,
      kredit: modifiedKredit,
    };
    res.json({
      status: true,
      message: 'Get getMasterDetailJurnalPengeluaranLainBK Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSuplierDlgBK = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await pengeluaranLainBKModels.getSuplierDlgBK(ent, param1);

    res.json({
      status: true,
      message: 'Get getSuplierDlgBK Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getCustomerDlgBK = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await pengeluaranLainBKModels.getCustomerDlgBK(ent, param1);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        alamat_kirim1: item.alamat_kirim1.toString('utf8'),
      };
    });
    res.json({
      status: true,
      message: 'Get getCustomerDlgBK Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListBOK = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await pengeluaranLainBKModels.getListBOK(ent);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_fk: item.tgl_fk === null ? null : moment(item.tgl_fk).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListBok Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekAkunKasNegatif = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await pengeluaranLainBKModels.getCekAkunKasNegatif(ent, param1, param2);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getCekAkunKasNegatif Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanBK = async (req, res) => {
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
      const resPost = await pengeluaranLainBKModels.postSimpanBK(body, dbEnt, t);
      return resPost;
    });
    res.status(201).json({
      status: true,
      message: 'Simpan Header Detail Jurnal Pengeluaran Lain BK Success',
      data: result,
    });
  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Pengeluaran Lain BK gagal karena waktu proses terlalu lama'
        : 'Simpan Header Detail Jurnal Pengeluaran Lain BK Gagal';

    res.status(500).json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
};


const patchUpdateBKK = async (req, res) => {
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
      headerResult = await pengeluaranLainBKModels.patchUpdateBKK(body, dbEnt);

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
      message: 'Edit Simpan Header Detail BM Success',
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

const getDetailDokBKK = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await pengeluaranLainBKModels.getDetailDokBKK(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getDetailDokBKK Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postApprovalBK = async (req, res) => {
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

    headerResult = await pengeluaranLainBKModels.postApprovalBK(body, dbEnt);

    await connection.query('COMMIT');

    return res.status(201).json({
      status: true,
      message: 'Approval BK Success',
      data: body,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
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
  getListPengeluaranLainBK,
  getMasterDetailJurnalKreditPengeluaranLainBK,
  getSuplierDlgBK,
  getCustomerDlgBK,
  getListBOK,
  getCekAkunKasNegatif,
  postSimpanBK,
  patchUpdateBKK,
  getDetailDokBKK,
  postApprovalBK,
};
