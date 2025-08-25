const { createBranchDBPools, dbKCNAPI } = require('../../../../../config/fasdbs');
const { postSimpanPHU } = require('../../../../../models/erp/finance');
const mutasiBankModel = require('../../../../../models/erp/finance/BANK/MBVA/index');
const { postSimpanPemasukkanLainBM } = require('../../../../../models/erp/finance/BM');
const { postSimpanPPI, postPencairanPembatalanPPI } = require('../../../../../models/erp/finance/PPI');

const moment = require('moment');
const { getSp_GenerateUcode } = require('../../../../../models/erp/global');
const { kcnapiConnection, initializeBranchConnections } = require('../../../../../config/orm');
const getListMutasiBank = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await mutasiBankModel.getListMutasiBank(ent, params);

    res.json({
      status: true,
      message: 'Get getListMutasiBank Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListTabNoRek = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await mutasiBankModel.getListTabNoRek(ent, params);

    res.json({
      status: true,
      message: 'Get getListTabNoRek Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListAkunKasMutasiBank = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query.params;

  try {
    const [data] = await mutasiBankModel.getListAkunKasMutasiBank(ent, params);
    const modifiedData = await Promise.all(
      data.map(async (item) => {
        const params = {
          param1: item.kode_akun,
        };
        const [norek] = await mutasiBankModel.getCekAkunKasMutasiBank(ent, params);

        const dataNorek = norek[0] ? norek[0].no_rekening : null;
        return {
          ...item,
          no_rekening: dataNorek,
        };
      }),
    );

    res.json({
      status: true,
      message: 'Get getListAkunKasMutasiBank Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekAkunKasMutasiBank = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await mutasiBankModel.getCekAkunKasMutasiBank(ent, params);

    res.json({
      status: true,
      message: 'Get getCekAkunKasMutasiBank Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getCekPenerimaanWarkatDialog = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await mutasiBankModel.getCekPenerimaanWarkatDialog(ent, params);

    res.json({
      status: true,
      message: 'Get getCekPenerimaanWarkatDialog Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postUpdateWarkatMutasiBank = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;
  console.log('body', entitas);
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[entitas];
  const transactionCabang = await dbEnt.transaction();
  const transactionMutasi = await kcnapiConnection.transaction();
  let result;
  try {
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }

    result = await mutasiBankModel.postUpdateWarkatMutasiBank(body, dbEnt, transactionCabang);
    await mutasiBankModel.postFlaggingPencairan(body, kcnapiConnection, transactionMutasi, result);
    transactionCabang.commit();
    transactionMutasi.commit();
    res.status(200).json({
      status: true,
      message: 'Simpan dan Flag PPI Mutasi Berhasil',
      kode_dokumen: result,
      data: body,
    });
  } catch (error) {
    transactionCabang.rollback();
    transactionMutasi.rollback();
    res.status(500).json({
      status: false,
      message: 'Simpan dan Flag PPI Mutasi Gagal',
      error: error.message,
    });
    console.log(error);
  }
};
const getDaftarPenerimaanWarkat = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  const recordCount = req.query.recordCount;
  try {
    const [data] = await mutasiBankModel.getDaftarPenerimaanWarkat(ent, params, recordCount);

    res.json({
      status: true,
      message: 'Get getDaftarPenerimaanWarkat Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postUpdateApiBank = async (req, res) => {
  const { body } = req;

  try {
    const DBAPI = kcnapiConnection;
    await DBAPI.transaction(async (t) => {
      await mutasiBankModel.postUpdateApiBank(body, DBAPI, t);
    });

    res.json({
      status: true,
      message: 'Get postUpdateApiBank Succes',
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postPencairanWarkatPPI = async (req, res) => {
  let connection;
  const dbPools = await createBranchDBPools();
  const dbAPIKCN = await dbKCNAPI.promise();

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
      headerResult = await postPencairanPembatalanPPI(body, dbEnt);
      const query = `UPDATE mutasi
                                  SET reconcil= "Y", trx="Y",
                                  kode_dokumen= ?,
                                  dokumen= ?,
                                  no_dokumen= ?,
                                  kode_cust=?,
                                  nama_cust=?,
                                  kode_sales=?,
                                  nama_sales=?,
                                  userid=?,
                                  tgl_update= ?
                                  WHERE id= ?;`;
      await dbAPIKCN.query(query, [
        body.kode_dokumen,
        body.dokumen,
        body.no_dokumen,
        body.kode_cust,
        body.kepada,
        body.kode_sales,
        body.nama_sales,
        body.userid,
        moment().format('YYYY-MM-DD HH:mm:ss'),
        body.api_id,
      ]);
      await connection.query('COMMIT');
      await dbAPIKCN.query('COMMIT');
    } catch (error) {
      console.error(error);

      await connection.query('ROLLBACK');
      await dbAPIKCN.query('ROLLBACK');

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

const postSimpanBMMutasiBank = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  let result;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[entitas];
  const transactionCabang = await dbEnt.transaction();
  const transactionMutasi = await kcnapiConnection.transaction();
  try {
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await mutasiBankModel.postSimpanPemasukkanLainBM(body, dbEnt, transactionCabang);
    await mutasiBankModel.postFlaggingPencairan(body, kcnapiConnection, transactionMutasi, result);

    transactionCabang.commit();
    transactionMutasi.commit();
    res.status(200).json({
      status: true,
      message: 'Simpan  Berhasil',
      data: { ...body, kode_dokumen: result },
    });
  } catch (error) {
    transactionCabang.rollback();
    transactionMutasi.rollback();
    res.status(500).json({
      status: false,
      message: 'Simpan  Gagal',
      error: error.message,
    });
  }
};
const postSimpanPHUMutasiBank = async (req, res) => {
  const dbPools = await createBranchDBPools();
  const dbAPIKCN = kcnapiConnection;
  let pUcode;
  let connection;
  const { body } = req;
  const ent = body.entitas;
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
      const [result] = await getSp_GenerateUcode(ent, 'BB');

      pUcode = result[0]['@pUcode'];

      // Simpan data header
      headerResult = await postSimpanPHU(body, dbEnt, pUcode);
      const query = `UPDATE mutasi
                                  SET reconcil= "Y", trx="Y",
                                  kode_dokumen= ?,
                                  dokumen= ?,
                                  no_dokumen= ?,
                                  kode_cust=?,
                                  nama_cust=?,
                                  kode_sales=?,
                                  nama_sales=?,
                                  userid=?,
                                  tgl_update= ?
                                  WHERE id= ?;
    `;
      const valueAPI = [
        pUcode,
        body.dokumen,
        body.no_dokumen,
        body.kode_supp,
        body.kepada,
        body.kode_sales,
        body.nama_sales,
        body.userid,
        moment().format('YYYY-MM-DD HH:mm:ss'),
        body.api_id,
      ];
      await dbAPIKCN.query(query, {
        replacements: valueAPI,
      });
      // Commit the transaction if everything is successful
      await connection.query('COMMIT');
      await dbAPIKCN.query('COMMIT');
    } catch (error) {
      console.error(error);
      // Rollback the transaction if there's an error in header or detail
      await connection.query('ROLLBACK');
      await dbAPIKCN.query('ROLLBACK');
      return res.json({
        status: false,
        message: error.message,
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Simpan Header Detail PHU Mutasi Bank Success',
      kode_dokumen: pUcode,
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
    // Always ensure to release the connection back to the pool after usage
    if (connection) {
      await connection.release();
    }
  }
};

const postStatusWarkatPHUMutasi = async (req, res) => {
  let connection;
  const dbPools = await createBranchDBPools();
  const { body } = req;
  const ent = body.entitas;
  const dbEnt = dbPools.pools[ent];
  const dbAPIKCN = kcnapiConnection;
  try {
    if (!dbEnt) {
      throw new Error('Entitas tidak valid');
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      headerResult = await mutasiBankModel.postStatusWarkatPHUMutasi(body, dbEnt, dbAPIKCN);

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
      message: 'Edit Simpan Header Detail PHU Success',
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
const postUpdateCatatanMutasiBank = async (req, res) => {
  const { body } = req;
  try {
    const DBAPI = kcnapiConnection;
    await DBAPI.transaction(async (t) => {
      await mutasiBankModel.postUpdateCatatanMutasiBank(body, DBAPI, t);
    });
    res.status(200).json({
      status: true,
      message: 'Update Berhasil',
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Gagal',
      error: error.message,
    });
  }
};

module.exports = {
  getListMutasiBank,
  getListTabNoRek,
  getListAkunKasMutasiBank,
  getCekAkunKasMutasiBank,
  getCekPenerimaanWarkatDialog,
  postUpdateWarkatMutasiBank,
  getDaftarPenerimaanWarkat,
  postUpdateApiBank,
  postPencairanWarkatPPI,
  postSimpanBMMutasiBank,
  postSimpanPHUMutasiBank,
  postStatusWarkatPHUMutasi,
  postUpdateCatatanMutasiBank,
};
