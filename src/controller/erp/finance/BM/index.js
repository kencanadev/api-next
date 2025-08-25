const moment = require('moment');
const pemasukkanLainBMModels = require('../../../../models/erp/finance/BM/index');
const globalModels = require('../../../../models/erp/global/index');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const { backTime } = require('../../global');
const { initializeBranchConnections } = require('../../../../config/orm');
const getListPemasukkanLainBM = async (req, res) => {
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
  try {
    const [data] = await pemasukkanLainBMModels.getListPemasukkanLainBM(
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
      message: 'Get getListPemasukkanLainBM Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListDetailDokBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await pemasukkanLainBMModels.getListDetailDokBM(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getListDetailDokBM Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterDetailJurnalDebetPemasukkanLainBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  let tum;
  try {
    const [master] = await pemasukkanLainBMModels.getMasterPemasukkanLainBM(ent, param1, param2);
    const [detail] = await pemasukkanLainBMModels.getDetailPemasukkanLainBM(ent, param1, param2);
    const [kredit] = await pemasukkanLainBMModels.getDebetPemasukkanLainBM(ent, param1, param2);
    const [alokasi] = await pemasukkanLainBMModels.getAlokasiFakturPos(ent, param1, param2);
    if (param2 === 'approved') {
      if (master[0]?.kode_supp === 'TUM') {
        [tum] = await pemasukkanLainBMModels.getTUM(ent, param1);
      }
    }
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

    const modifiedDetail = detail.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
        tgl_rekonsil: item.tgl_rekonsil === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
      };
    });
    const modifiedDebet = kredit.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
        tgl_rekonsil: item.tgl_rekonsil === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
      };
    });

    const modifiedAlokasi = alokasi?.map((item) => {
      return {
        ...item,
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('YYYY-MM-DD'),
        JT: item.JT === null ? null : moment(item.JT).format('YYYY-MM-DD'),
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD'),
      };
    });
    const data = {
      master: modifiedMaster,
      detail: modifiedDetail,
      debet: modifiedDebet,
      alokasi: modifiedAlokasi,
      tum: tum,
    };
    res.json({
      status: true,
      message: 'Get getMasterDetailJurnalDebetPemasukkanLainBM Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanPemasukkanLainBM = async (req, res) => {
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
      const resPost = await pemasukkanLainBMModels.postSimpanPemasukkanLainBM(body, dbEnt, t);
      return resPost;
    });

    const { kode_dokumen, ...rest } = body;

    res.status(201).json({
      status: true,
      message: 'Simpan Header Detail Jurnal Pemasukan Lain BM Success',
      data: { ...result, ...rest },
    });
  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Pemasukan Lain BM gagal karena waktu proses terlalu lama'
        : 'Simpan Header Detail Jurnal Pemasukan Lain BM Gagal';

    res.status(500).json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
};
const getSuplierDlgBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await pemasukkanLainBMModels.getSuplierDlgBM(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getSuplierDlgBM Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCustomerDlgBM = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await pemasukkanLainBMModels.getCustomerDlgBM(ent, param1);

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
const patchUpdateBM = async (req, res) => {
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
      headerResult = await pemasukkanLainBMModels.patchUpdateBM(body, dbEnt);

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
const postApprovalBM = async (req, res) => {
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
      headerResult = await pemasukkanLainBMModels.postApprovalBM(body, dbEnt);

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
      message: 'Approval BM Success',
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
  getListPemasukkanLainBM,
  getListDetailDokBM,
  getMasterDetailJurnalDebetPemasukkanLainBM,
  postSimpanPemasukkanLainBM,
  getSuplierDlgBM,
  getCustomerDlgBM,
  patchUpdateBM,
  postApprovalBM,
};
