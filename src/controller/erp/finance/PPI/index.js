const { createBranchDBPools } = require('../../../../config/fasdbs');
const ppiModels = require('../../../../models/erp/finance/PPI/index');
const moment = require('moment');
const globalModels = require('../../../../models/erp/global/index');
const { initializeBranchConnections } = require('../../../../config/orm');
const getListPenerimaanPiutang = async (req, res) => {
  const ent = req.query.entitas;
  const whereParam = req.query.whereParam;

  try {
    const [data] = await ppiModels.getListPenerimaanPiutang(ent, whereParam);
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
      message: 'Get getListPenerimaanPiutang Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListCustomerPPI = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await ppiModels.getListCustomerPPI(ent, param1);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        alamat_kirim1: item.alamat_kirim1 === null ? null : item.alamat_kirim1.toString('utf8'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListCustomerPPI Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailNoFakturPPI = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await ppiModels.getDetailNoFakturPPI(ent, param1);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('YYYY-MM-DD HH:mm:ss'),
        tgl_trxfj: item.tgl_trxfj === null ? null : moment(item.tgl_trxfj).format('YYYY-MM-DD HH:mm:ss'),
        JT: item.JT === null ? null : moment(item.JT).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getDetailNoFakturPPI Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailNoFakturPajakPPI = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await ppiModels.getDetailNoFakturPajakPPI(ent, param1);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('YYYY-MM-DD HH:mm:ss'),
        tgl_trxfj: item.tgl_trxfj === null ? null : moment(item.tgl_trxfj).format('YYYY-MM-DD HH:mm:ss'),
        JT: item.JT === null ? null : moment(item.JT).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getDetailNoFakturPajakPPI Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanPPI = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;
  let result;

  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error('Entitas tidak valid');
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await await ppiModels.postSimpanPPI(body, dbEnt, t);
      return resPost;
    });
    res.status(201).json({
      status: true,
      message: 'post Simpan PPI Success',
      data: result,
    });
  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Simpan PPI gagal karena waktu proses terlalu lama'
        : 'Simpan Simpan PPI Gagal';

    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
};
const getDetailDokPPI = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [dataFaktur] = await ppiModels.getDataFakturPPI(ent, param1);
    const [dataJurnal] = await ppiModels.getDataJurnalPPI(ent, param1);

    const modifiedFaktur = dataFaktur.map((item, index) => {
      return {
        ...item,
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('YYYY-MM-DD HH:mm:ss'),
        tgl_jt: item.tgl_jt === null ? null : moment(item.tgl_jt).format('YYYY-MM-DD HH:mm:ss'),
        netto_mu:
          item.netto_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.netto_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.netto_mu),
        Sisa_piutang:
          item.Sisa_piutang % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.Sisa_piutang)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.Sisa_piutang),
        bayar_mu:
          item.bayar_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.bayar_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.bayar_mu),
      };
    });

    const modifiedJurnal = dataJurnal.map((item, index) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('YYYY-MM-DD HH:mm:ss'),
        tgl_rekonsil: item.tgl_rekonsil === null ? null : moment(item.tgl_rekonsil).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        debet_rp:
          item.debet_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.debet_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.debet_rp),
        kredit_rp:
          item.kredit_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.kredit_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.kredit_rp),
        jumlah_rp:
          item.jumlah_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_rp),
        jumlah_mu:
          item.jumlah_mu % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.jumlah_mu)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.jumlah_mu),
      };
    });

    const mergeData = {
      dataFaktur: modifiedFaktur,
      dataJurnal: modifiedJurnal,
    };
    res.json({
      status: true,
      message: 'Get getDetailDokPPI Succes',
      data: mergeData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekRekeningCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await ppiModels.getCekRekeningCustomer(ent, param1);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_rekonsil).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getCekRekeningCustomer Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getMasterDetailPPI = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;

  try {
    const [master] = await ppiModels.getMasterPpi(ent, param1);
    const [detail] = await ppiModels.getDetailPpi(ent, param1);
    const [jurnal] = await ppiModels.getJurnalPpi(ent, param1, param2, param3);
    const modifiedData = master.map((item) => {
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
    const modiefiedDetail = detail.map((item, index) => {
      return {
        ...item,
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('YYYY-MM-DD HH:mm:ss'),
        JT: item.JT === null ? null : moment(item.JT).format('YYYY-MM-DD HH:mm:ss'),

        // Sisa_piutang:
        //     item.Sisa_piutang % 1 >= 0.5
        //         ? new Intl.NumberFormat('en-US', {
        //               maximumFractionDigits: 2,
        //               minimumFractionDigits: 2,
        //           }).format(item.Sisa_piutang)
        //         : new Intl.NumberFormat('en-US', {
        //               maximumFractionDigits: 2,
        //           }).format(item.Sisa_piutang),

        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    const modifiedJurnal = jurnal.map((item, index) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('YYYY-MM-DD HH:mm:ss'),
        tgl_rekonsil: item.tgl_rekonsil === null ? null : moment(item.tgl_rekonsil).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    const mergeData = {
      master: modifiedData,
      detail: modiefiedDetail,
      jurnal: modifiedJurnal,
    };
    res.json({
      status: true,
      message: 'Get getMasterDetailPPI Succes',
      data: mergeData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const patchUpdatePPI = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2
  let pUcode;
  const dbPools = await createBranchDBPools();
  const { body } = req;
  const ent = body.entitas;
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
      // Simpan data header
      headerResult = await ppiModels.patchUpdatePPI(body, dbEnt);
      // Commit the transaction if everything is successful
      await connection.query('COMMIT');
    } catch (error) {
      console.error(error.message);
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
      message: 'Edit Header Detail PPI Success',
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

const postPencairanPembatalanPPI = async (req, res) => {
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
      headerResult = await ppiModels.postPencairanPembatalanPPI(body, dbEnt);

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
      message: 'Edit Simpan Header Detail PPI Success',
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

const getBarcodePPI = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await ppiModels.getBarcodePPI(ent, param1);
    const modiefiedData = data.map((item) => {
      return {
        ...item,
        kode: Buffer.isBuffer(item.kode) ? item.kode.toString('utf8') : item.kode.toString('utf8'),
        dokumen: Buffer.isBuffer(item.dokumen) ? item.dokumen.toString('utf8') : item.dokumen.toString('utf8'),
      };
    });
    res.json({
      status: true,
      message: 'Get getCekRekeningCustomer Succes',
      data: modiefiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postUpdateBarcodePPI = async (req, res) => {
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
      const resPost = await ppiModels.UpdateBarcodePPI(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Barcode Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Barcode Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListPenerimaanPiutang,
  getListCustomerPPI,
  getDetailNoFakturPPI,
  getDetailNoFakturPajakPPI,
  postSimpanPPI,
  getDetailDokPPI,
  getCekRekeningCustomer,
  getMasterDetailPPI,
  patchUpdatePPI,
  postPencairanPembatalanPPI,
  getBarcodePPI,
  postUpdateBarcodePPI,
};
