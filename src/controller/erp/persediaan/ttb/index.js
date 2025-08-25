const ttbModels = require('../../../../models/erp/persediaan/ttb/index');
const globalModels = require('../../../../models/erp/global/index');
const axios = require('axios');
const moment = require('moment');

const {
  dbPoolSales,
} = require('../../../../../src/config/database');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');


const getListTTb = async (req, res) => {
  const ent = req.query.entitas;
  const gagal = req.query.gagal;
  const no_ttb = req.query.no_ttb;
  const tanggal_awal = req.query.tanggal_awal;
  const tanggal_akhir = req.query.tanggal_akhir;
  const nama_relasi = req.query.nama_relasi;
  const no_reff = req.query.no_reff;
  const kode_gudang = req.query.kode_gudang;
  const status = req.query.status;
  const alasan = req.query.alasan;
  const grp = req.query.grp;
  const kustom10 = req.query.kustom10;
  const limit = req.query.limit;
  const pilihan_grp = req.query.pilihan_grp;
  const jenis = req.query.jenis;
  const pembatalan = req.query.pembatalan;
  try {
    const [data] = await ttbModels.getListTTb(
      ent,
      gagal,
      no_ttb,
      tanggal_awal,
      tanggal_akhir,
      nama_relasi,
      no_reff,
      kode_gudang,
      grp,
      kustom10,
      status,
      alasan,
      limit,
      pilihan_grp,
      jenis,
      pembatalan,
    );

    const modifiedData = data.map((item) => {
      const tgl_ttbFormattedDate = moment(item.tgl_ttb).format('YYYY-MM-DD');
      const tgl_bukuFormattedDate = moment(item.tgl_buku).format('YYYY-MM-DD');
      const tgl_updateFormattedDate = moment(item.tgl_update).format('YYYY-MM-DD');
      const tgl_fakturFormattedDate = item.tgl_faktur === null ? null : moment(item.tgl_faktur).format('YYYY-MM-DD');
      const tgl_sjFormattedDate = item.tgl_sj === null ? null : moment(item.tgl_sj).format('YYYY-MM-DD');
      return {
        ...item,
        tgl_ttb: tgl_ttbFormattedDate,
        tgl_buku: tgl_bukuFormattedDate,
        tgl_update: tgl_updateFormattedDate,
        tgl_faktur: tgl_fakturFormattedDate,
        tgl_sj: tgl_sjFormattedDate,
      };
    });
    res.json({
      status: true,
      message: 'Get getListTTb Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDlgDetailSJItem = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  try {
    const [data] = await ttbModels.getDlgDetailSJItem(ent, param1, param2, param3, param4, param5);
    const modifiedData = data.map((item) => {
      const tgl_sjFormattedDate = moment(item.tgl_sj).format('YYYY-MM-DD HH:mm:ss');
      const tgl_fakturFormattedDate = item.tgl_faktur === null ? null : moment(item.tgl_faktur).format('YYYY-MM-DD');
      return {
        ...item,
        tgl_sj: tgl_sjFormattedDate,
        tgl_faktur: tgl_fakturFormattedDate,
      };
    });
    res.json({
      status: true,
      message: 'Get getDlgDetailSJItem Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDlgDetailSJ = async (req, res) => {
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const ent = req.query.entitas;
  try {
    const [data] = await ttbModels.getDlgDetailSJ(ent, param1, param2);
    const modifiedData = data.map((item) => {
      const tgl_dokFormattedDate = moment(item.tgl_dok).format('YYYY-MM-DD');
      const tgl_fakturFormattedDate = item.tgl_faktur === null ? null : moment(item.tgl_faktur).format('YYYY-MM-DD');
      return {
        ...item,
        tgl_dok: tgl_dokFormattedDate,
        tgl_faktur: tgl_fakturFormattedDate,
      };
    });
    res.json({
      status: true,
      message: 'Get getDlgDetailSJItem Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanTtb = async (req, res) => {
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
      const resPost = await ttbModels.postSimpanTtb(body, dbEnt, t);
      return resPost;
    });

    res.status(201).json({
      status: true,
      message: 'Simpan Header Detail TTB Success',
      kode_ttb: result,
      data: body,
    });
  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Simpan TTB gagal karena waktu proses terlalu lama'
        : 'Simpan TTB Gagal';

    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
};

const postSimpanTtbTemp = async (req, res) => {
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
      const resPost = await ttbModels.postSimpanTtbTemp(body, dbEnt, t);
      return resPost;
    });

    return res.status(201).json({
      status: true,
      message: 'Simpan Header Detail TTB Success',
      kode_ttb: result,
      data: body,
    });
  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Simpan TTB gagal karena waktu proses terlalu lama'
        : 'Simpan TTB Gagal';

    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
};

const getListDetailDokTTB = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  try {
    const [data] = await ttbModels.getListDetailDokTTB(ent, param1, param2);
    res.json({
      status: true,
      message: 'Get getListDetailDokTTB Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListEditTTB = async (req, res) => {
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const ent = req.query.entitas;
  try {
    const [data] = await ttbModels.getListEditTTB(ent, param1, param2);

    const modifiedData = data.map((item) => {
      const tgl_ttbFormattedDate = moment(item.tgl_ttb).format('YYYY-MM-DD HH:mm:ss');
      const tgl_bukuFormattedDate = moment(item.tgl_buku).format('YYYY-MM-DD HH:mm:ss');
      const tgl_updateFormattedDate = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      const tgl_fakturFormattedDate =
        item.tgl_faktur === null ? null : moment(item.tgl_faktur).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_ttb: tgl_ttbFormattedDate,
        tgl_buku: tgl_bukuFormattedDate,
        tgl_update: tgl_updateFormattedDate,
        tgl_faktur: tgl_fakturFormattedDate,
      };
    });
    res.json({
      status: true,
      message: 'Get getListEditTTB Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const patchEditSimpanTtb = async (req, res) => {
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
      headerResult = await ttbModels.patchEditSimpanTtb(body, dbEnt, dbPoolSales);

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
      message: 'Edit Simpan Header Detail TTB Success',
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
const getDetailTTBPrint = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await ttbModels.getDetailTTBPrint(ent, param1);
    const modifiedData = data.map((item) => {
      const tgl_ttbFormattedDate = moment(item.tgl_ttb).format('YYYY-MM-DD HH:mm:ss');
      const tgl_sjFormattedDate = moment(item.tgl_sj).format('YYYY-MM-DD HH:mm:ss');
      const tgl_doFormattedDate = moment(item.tgl_do).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_ttb: tgl_ttbFormattedDate,
        tgl_sj: tgl_sjFormattedDate,
        tgl_do: tgl_doFormattedDate,
        qty:
          item.qty % 1 !== 0
            ? item.qty.toLocaleString('en-US', { maximumFractionDigits: 2 })
            : item.qty.toLocaleString('en-US'),
      };
    });
    res.json({
      status: true,
      message: 'Get getDetailTTBPrint Success',
      entitas: req.query.entitas,
      nama_entitas: data[0].nama_divisi,
      no_ttb: data[0].no_ttb,
      tgl_ttb: moment(data[0].tgl_ttb).format('YYYY-MM-DD HH:mm:ss'),
      no_sj: data[0].no_sj,
      nama_gudang: data[0].nama_gudang,
      via: data[0].via,
      pengemudi: data[0].pengemudi,
      nopol: data[0].nopol,
      nama_relasi: data[0].nama_relasi,
      dokumen: data[0].dokumen,
      keterangan: data[0].keterangan,
      alamat: data[0].alamat,
      alamat1_per: data[0].alamat1_per,
      alamat2_per: data[0].alamat2_per,
      alamat3_per: data[0].alamat3_per,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Errorr',
      serverMessage: error.message,
    });
  }
};

const getGudangTTB = async (req, res) => {
  const tipe = req.query.param1; // tipe
  const userid = req.query.param2; // userid
  const entitas = req.query.param3; // entitas
  const kode_user = req.query.param4; // kode_user
  const ent = req.query.entitas;
  try {
    const [data] = await ttbModels.getGudangTTB(ent, tipe, userid, entitas, kode_user);
    res.json({
      status: true,
      message: 'Get getGudangTTB Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getEntitasTTB = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await ttbModels.getEntitasTTB(ent, param1);
    res.json({
      status: true,
      message: 'Get Entitas Pajak Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getPembatalanTTB = async (req, res) => {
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
      headerResult = await ttbModels.getPembatalanTTB(body, dbEnt);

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
      message: 'Update Pembataalan TTB Success',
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
const getSimpanKetSc = async (req, res) => {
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
      headerResult = await ttbModels.getSimpanKetSc(body, dbEnt);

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
      message: 'Update Simpan Keterangan SC TTB Success',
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
const getUpdateKetSc = async (req, res) => {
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
      headerResult = await ttbModels.getUpdateKetSc(body, dbEnt);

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
      message: 'Update Update Keterangan SC TTB Success',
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

const getTtbGagal = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await ttbModels.getTtbGagal(ent, param1);
    const modifiedData = data.map((item) => {
      const tgl_ttbFormattedDate = moment(item.tgl_ttb).format('YYYY-MM-DD');
      const tgl_bukuFormattedDate = moment(item.tgl_buku).format('YYYY-MM-DD');
      const tgl_updateFormattedDate = moment(item.tgl_update).format('YYYY-MM-DD');
      const tgl_fakturFormattedDate = item.tgl_faktur === null ? null : moment(item.tgl_faktur).format('YYYY-MM-DD');
      const tgl_sjFormattedDate = item.tgl_sj === null ? null : moment(item.tgl_sj).format('YYYY-MM-DD');
      return {
        ...item,
        tgl_ttb: tgl_ttbFormattedDate,
        tgl_buku: tgl_bukuFormattedDate,
        tgl_update: tgl_updateFormattedDate,
        tgl_faktur: tgl_fakturFormattedDate,
        tgl_sj: tgl_sjFormattedDate,
      };
    });
    res.json({
      status: true,
      message: 'Get Entitas Pajak Success',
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
  getUpdateKetSc,
  getSimpanKetSc,
  getGudangTTB,
  getListTTb,
  getDlgDetailSJItem,
  getDlgDetailSJ,
  postSimpanTtb,
  getListDetailDokTTB,
  getListEditTTB,
  patchEditSimpanTtb,
  getDetailTTBPrint,
  postSimpanTtbTemp,
  getEntitasTTB,
  getPembatalanTTB,
  getTtbGagal,
};
