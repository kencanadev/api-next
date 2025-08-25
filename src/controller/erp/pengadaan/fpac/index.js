const { createBranchDBPools } = require('../../../../config/fasdbs');
const globalModels = require('../../../../models/erp/global');
const fpacModels = require('../../../../models/erp/pengadaan/fpac/index');
const moment = require('moment');
const redisClient = require('../../../../redisClient');
const getListFPAC = async (req, res) => {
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
    const [data] = await fpacModels.getListFPAC(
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
        tgl_fpac: item.tgl_fpac === null ? null : moment(item.tgl_fpac).format('YYYY-MM-DD HH:mm:ss'),
        tgl_berlaku: item.tgl_berlaku === null ? null : moment(item.tgl_berlaku).format('YYYY-MM-DD HH:mm:ss'),
        tgl_kirim: item.tgl_kirim === null ? null : moment(item.tgl_kirim).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        tgl_approval: item.tgl_approval === null ? null : moment(item.tgl_approval).format('YYYY-MM-DD HH:mm:ss'),
        tgl_approval2: item.tgl_approval2 === null ? null : moment(item.tgl_approval2).format('YYYY-MM-DD HH:mm:ss'),
        tgl_trxfpac: item.tgl_trxfpac === null ? null : moment(item.tgl_trxfpac).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListFPAC Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getNoReffKontrak = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  try {
    const [data] = await fpacModels.getNoReffKontrak(ent, param1, param2, param3);
    res.json({
      status: true,
      message: 'Get getNoReffKontrak Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterDetailFPAC = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await fpacModels.getMasterFPAC(ent, param1);
    const [dataDetail] = await fpacModels.getDetailFPAC(ent, param1);
    const modifiedDataMaster = data.map((item) => {
      return {
        ...item,
        tgl_berlaku: item.tgl_berlaku === null ? null : moment(item.tgl_berlaku).format('YYYY-MM-DD HH:mm:ss'),
        tgl_fpac: item.tgl_fpac === null ? null : moment(item.tgl_fpac).format('YYYY-MM-DD HH:mm:ss'),
        tgl_kirim: item.tgl_kirim === null ? null : moment(item.tgl_kirim).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    const modifiedData = {
      ...modifiedDataMaster[0],
      detail: dataDetail,
    };
    res.json({
      status: true,
      message: 'Get getMasterDetailFPAC Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailDokFPAC = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fpacModels.getDetailDokFPAC(ent, param1);

    res.json({
      status: true,
      message: 'Get getDetailDokFPAC Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanFPACKontrak = async (req, res) => {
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
      const [result] = await globalModels.getSp_GenerateUcode(ent, 'AC');

      pUcode = result[0]['@pUcode'];
      // Simpan data header
      headerResult = await fpacModels.postSimpanFPACKontrak(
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
      message: 'Simpan Header Detail FPAC Success',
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

const patchUpdateFPACKontrak = async (req, res) => {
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
      headerResult = await fpacModels.patchUpdateFPACKontrak(body, dbEnt);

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
const postApprovalCabangFPAC = async (req, res) => {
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
      headerResult = await fpacModels.postApprovalCabangFPAC(body, dbEnt);

      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      await connection.query('ROLLBACK');

      return res.status(200).json({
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

    return res.status(200).json({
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

const postApprovalPusatFPAC = async (req, res) => {
  let connectionPusat;
  let connectionPembeli;
  let connectionPenjual;
  const { body } = req;
  let entitasPusat = body.entitas_pusat;
  let entitasPembeli = body.entitas_pembeli;
  let entitasPenjual = body.entitas_penjual;
  try {
    const dbPools = await createBranchDBPools();
    const dbEntPembeli = dbPools.pools[entitasPembeli];
    const dbEntPusat = dbPools.pools[entitasPusat];
    const dbEntPenjual = dbPools.pools[entitasPenjual];
    const entGagal = !dbEntPembeli
      ? entitasPembeli
      : !dbEntPusat
      ? entitasPusat
      : !dbEntPenjual
      ? entitasPenjual
      : null;
    if (!dbEntPusat || !dbEntPembeli || !dbEntPenjual) {
      throw new Error(`Invalid 'ent' ${entGagal} value`);
    }
    const tokenKey = `token:${body.token}`;
    const tokenStatus = await redisClient.get(tokenKey);
    if (!tokenStatus) {
      throw new Error('Token tidak valid atau sudah digunakan.');
    }
    await redisClient.del(tokenKey);
    connectionPembeli = await dbEntPembeli.getConnection();
    connectionPusat = await dbEntPusat.getConnection();
    connectionPenjual = await dbEntPenjual.getConnection();
    await connectionPembeli.query('START TRANSACTION');
    await connectionPusat.query('START TRANSACTION');
    await connectionPenjual.query('START TRANSACTION');

    //   Export Cabang Jual
    const resultJual = await fpacModels.exportCabangJual(body, connectionPenjual);
    //   ExportPusat
    const resultPusat = await fpacModels.exportPusat(body, connectionPusat);
    //   Export Cabang Beli
    const resultBeli = await fpacModels.exportCabangBeli(body, connectionPembeli);

    await connectionPembeli.query('COMMIT');
    await connectionPusat.query('COMMIT');
    await connectionPenjual.query('COMMIT');
    // Mengirimkan response sukses

    const data = {
      cabangJual: resultJual,
      pusat: resultPusat,
      cabangBeli: resultBeli,
    };
    res.status(200).json({
      status: true,
      message: 'Approval FPAC Berhasil',
      data: data,
    });
  } catch (error) {
    if (connectionPusat || connectionPembeli || connectionPenjual) {
      await connectionPembeli.rollback();
      await connectionPusat.rollback();
      await connectionPenjual.rollback();
    }
    console.error(error.message);
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'Approval FPAC Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connectionPusat || connectionPembeli || connectionPenjual) {
      connectionPembeli.release();
      connectionPusat.release();
      connectionPenjual.release();
    }
  }
};
const getDetailCustomerFPAC = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fpacModels.getDetailCustomerFPAC(ent, param1);

    res.json({
      status: true,
      message: 'Get getDetailCustomerFPAC Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postPembatalanFPAC = async (req, res) => {
  let connectionPusat;
  let connectionPembeli;
  let connectionPenjual;
  const { body } = req;
  let entitasPusat = body.entitas_pusat;
  let entitasPembeli = body.entitas_pembeli;
  let entitasPenjual = body.entitas_penjual;

  try {
    const dbPools = await createBranchDBPools();
    const dbEntPembeli = dbPools.pools[entitasPembeli];
    const dbEntPusat = dbPools.pools[entitasPusat];
    const dbEntPenjual = dbPools.pools[entitasPenjual];
    const entGagal = !dbEntPembeli
      ? entitasPembeli
      : !dbEntPusat
      ? entitasPusat
      : !dbEntPenjual
      ? entitasPenjual
      : null;
    if (!dbEntPusat || !dbEntPembeli || !dbEntPenjual) {
      throw new Error(`Invalid 'ent' ${entGagal} value`);
    }
    connectionPusat = await dbEntPusat.getConnection();
    connectionPembeli = await dbEntPembeli.getConnection();
    connectionPenjual = await dbEntPenjual.getConnection();

    await connectionPusat.query('START TRANSACTION');
    await connectionPembeli.query('START TRANSACTION');
    await connectionPenjual.query('START TRANSACTION');

    await fpacModels.DBExport_TTB_Pusat(connectionPusat, body);
    await fpacModels.DBExport_MemoKredit_Pusat(connectionPusat, body);
    await fpacModels.DBExport_MPB_Beli(connectionPembeli, body);
    await fpacModels.DBExport_MPB_Pusat(connectionPusat, body);
    if (body.fpac === 'Kontrak') {
      await fpacModels.DBExport_TTB_Jual(connectionPenjual, body);
      await fpacModels.DBExport_MemoKredit_Jual(connectionPenjual, body);
      // await fpacModels.DBExport_MBBalik_Jual(connectionPenjual, body);
    }
    await fpacModels.ExportUpdateStatusBatalFpac(connectionPusat, body);

    await connectionPusat.query('COMMIT');
    await connectionPembeli.query('COMMIT');
    await connectionPenjual.query('COMMIT');
    res.status(200).json({
      status: true,
      message: 'Pembatalan FPAC Berhasil',
    });
  } catch (error) {
    if (connectionPusat || connectionPembeli || connectionPenjual) {
      await connectionPembeli.rollback();
      await connectionPusat.rollback();
      await connectionPenjual.rollback();
    }
    console.error(error.message);
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  } finally {
    if (connectionPusat || connectionPembeli || connectionPenjual) {
      connectionPembeli.release();
      connectionPusat.release();
      connectionPenjual.release();
    }
  }
};
module.exports = {
  getListFPAC,
  getNoReffKontrak,
  getMasterDetailFPAC,
  getDetailDokFPAC,
  postSimpanFPACKontrak,
  patchUpdateFPACKontrak,
  postApprovalCabangFPAC,
  postApprovalPusatFPAC,
  getDetailCustomerFPAC,
  // postBatalApprovalFPAC,
  // getPrepareDataPembatalanFPAC,
  postPembatalanFPAC,
};
