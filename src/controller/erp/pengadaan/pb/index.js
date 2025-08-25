const pbModels = require('../../../../models/erp/pengadaan/pb/index');
const globalModels = require('../../../../models/erp/global/index');
const axios = require('axios');
const moment = require('moment');

const { dbPoolSales } = require('../../../../../src/config/database');
const { createBranchDBPools } = require('../../../../config/fasdbs');

const getListPraPB = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await pbModels.getListPraPB(ent, params);

    const modifiedData = data.map((item) => {
      const formattedDate = moment(item.tgl_lpb).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate2 = moment(item.tgl_sj).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate3 = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_lpb: formattedDate,
        tgl_sj: formattedDate2,
        tgl_update: formattedDate3,
      };
    });

    res.json({
      status: true,
      message: 'Get getListPraPB Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListPraPBFilter = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await pbModels.getListPraPBFilter(ent, params);

    const modifiedData = data.map((item) => {
      const formattedDate = moment(item.tgl_lpb).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate2 = moment(item.tgl_sj).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate3 = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_lpb: formattedDate,
        tgl_sj: formattedDate2,
        tgl_update: formattedDate3,
      };
    });

    res.json({
      status: true,
      message: 'Get getListPraPB Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListPB = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  try {
    const [data] = await pbModels.getListPB(ent, params);

    const modifiedData = data.map((item) => {
      const formattedDate = moment(item.tgl_lpb).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate2 = moment(item.tgl_sj).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate3 = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_lpb: formattedDate,
        tgl_sj: formattedDate2,
        tgl_update: formattedDate3,
      };
    });

    res.json({
      status: true,
      message: 'Get getListPB Success',
      count: data.length,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListPBFilter = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  try {
    const [data] = await pbModels.getListPBFilter(ent, params);

    const modifiedData = data.map((item) => {
      const formattedDate = moment(item.tgl_lpb).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate2 = moment(item.tgl_sj).format('YYYY-MM-DD HH:mm:ss');
      const formattedDate3 = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_lpb: formattedDate,
        tgl_sj: formattedDate2,
        tgl_update: formattedDate3,
      };
    });

    res.json({
      status: true,
      message: 'Get getListPB Success',
      count: data.length,
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const get_DlgHeaderPB = async (req, res) => {
  try {
    // Masukkan request parameter
    const [data] = await pbModels.get_DlgHeaderPB(req.query.entitas, req.query.ucode, req.query.tanggal);

    // Sesuaikan format fields
    const formatData = data.map((item) => {
      return {
        ...item,
        tgl_lpb: moment(item.tgl_lpb).format('YYYY-MM-DD HH:mm:ss'),
        tgl_sj: moment(item.tgl_sj).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        tgl_trxlpb: moment(item.tgl_trxlpb).format('YYYY-MM-DD HH:mm:ss'),
        tgl_pralpb: moment(item.tgl_pralpb).format('YYYY-MM-DD HH:mm:ss'),
      };
    });

    res.json({
      status: true,
      message: 'Get get_DlgHeaderPB success',
      data: formatData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const get_DlgDetailPB = async (req, res) => {
  try {
    // Masukkan request parameter
    const [data] = await pbModels.get_DlgDetailPB(req.query.entitas, req.query.ucode);

    res.json({
      status: true,
      message: 'Get get_DlgDetailPB success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const get_SupplierPB = async (req, res) => {
  try {
    // Decode Base64
    const ent = req.query.entitas;
    // Masukkan request parameter
    const [data] = await pbModels.get_SupplierPB(ent);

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

const get_SupplierPBFilter = async (req, res) => {
  try {
    // Decode Base64
    const ent = req.query.entitas;
    const tipe = req.query.param1;
    // Masukkan request parameter
    const [data] = await pbModels.get_SupplierPBFilter(ent, tipe);

    res.json({
      status: true,
      message: 'Get get_SupplierPBFilter success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const postSimpanPB = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2
  let pUcode;

  const { body } = req;
  const ent = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();

    // Begin a transaction by executing a SQL statement
    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      const [result] = await globalModels.getSp_GenerateUcode(ent, 'PB');

      pUcode = result[0]['@pUcode'];
      // Simpan data header
      headerResult = await pbModels.postSimpanPB(body, dbEnt, dbPoolSales, pUcode);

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
      message: 'Simpan Header Detail PB Success',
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

const get_AppHeaderPraPB = async (req, res) => {
  try {
    // Decode Base64
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    // Masukkan request parameter
    const [data] = await pbModels.get_AppHeaderPraPB(ent, param1);

    const formatTanggal = (date) => moment(date).format('YYYY-MM-DD HH:mm:ss');

    const modifiedData = data.map((item) => ({
      ...item,
      tgl_lpb: formatTanggal(item.tgl_lpb),
      tgl_sj: formatTanggal(item.tgl_sj),
      tgl_update: formatTanggal(item.tgl_update),
      tgl_trxlpb: formatTanggal(item.tgl_trxlpb),
    }));

    res.json({
      status: true,
      message: 'Get get_AppHeaderPraPB success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const get_AppDetailPraPB = async (req, res) => {
  try {
    // Decode Base64
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    // Masukkan request parameter
    const [data] = await pbModels.get_AppDetailPraPB(ent, param1);

    const formatTanggal = (date) => moment(date).format('YYYY-MM-DD HH:mm:ss');

    const modifiedData = data.map((item) => ({
      ...item,
      tgl_sp: formatTanggal(item.tgl_sp),
    }));

    res.json({
      status: true,
      message: 'Get get_AppDetailPraPB success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const get_AppHeaderPBApproved = async (req, res) => {
  try {
    // Decode Base64
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    // Masukkan request parameter
    const [data] = await pbModels.get_AppHeaderPBApproved(ent, param1);

    const formatTanggal = (date) => moment(date).format('YYYY-MM-DD HH:mm:ss');

    const modifiedData = data.map((item) => ({
      ...item,
      tgl_lpb: formatTanggal(item.tgl_lpb),
      tgl_sj: formatTanggal(item.tgl_sj),
      tgl_update: formatTanggal(item.tgl_update),
      tgl_trxlpb: formatTanggal(item.tgl_trxlpb),
    }));

    res.json({
      status: true,
      message: 'Get get_AppHeaderPBApproved success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};

const get_AppDetailPBApproved = async (req, res) => {
  try {
    // Decode Base64
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    // Masukkan request parameter
    const [data] = await pbModels.get_AppDetailPBApproved(ent, param1);

    const formatTanggal = (date) => moment(date).format('YYYY-MM-DD HH:mm:ss');

    const modifiedData = data.map((item) => ({
      ...item,
      tgl_sp: formatTanggal(item.tgl_sp),
    }));

    res.json({
      status: true,
      message: 'Get get_AppDetailPBApproved success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error GET',
      serverMessage: error.message,
    });
  }
};
const patchUpdateSimpanPBApproval = async (req, res) => {
  let connection;

  const { body } = req;
  const ent = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      if (body.status === 'Approval') {
        headerResult = await pbModels.patchUpdateSimpanPBApproval(body, dbEnt, dbPoolSales);
      } else {
        headerResult = await pbModels.patchUpdateSimpanPBApprovalFlag(body, dbEnt, dbPoolSales);
      }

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
      message: 'Edit Simpan Approval Header Detail And Jurnal PB Success',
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

const patchEditSimpanPB = async (req, res) => {
  let connection;

  const { body } = req;
  const ent = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      headerResult = await pbModels.patchEditSimpanPB(body, dbEnt, dbPoolSales);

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
      message: 'Edit Simpan Header Detail PB Success',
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

const postBatalApprovalPB = async (req, res) => {
  let connection;

  const { body } = req;
  const ent = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      headerResult = await pbModels.postBatalApprovalPB(body, dbEnt, dbPoolSales);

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
      message: 'Batal Approval Header Detail And Jurnal PB Success',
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

const getCekStok = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;

  try {
    const [data] = await pbModels.getCekStok(ent, param1, param2, param3);
    res.json({
      status: true,
      message: 'Get Cek Stok PB Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postBatalApprovalPBFLag = async (req, res) => {
  let connection;

  const { body } = req;
  const ent = body.entitas;

  try {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      headerResult = await pbModels.postBatalApprovalPBFlag(body, dbEnt, dbPoolSales);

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
      message: 'Batal Approval PB Flag Success',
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
const getStatusNoReffPb = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await pbModels.getStatusNoReffPb(ent, param1);
    res.json({
      status: true,
      message: 'Get Status PB Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getPoByKodeFpb = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await pbModels.getPoByKodeFpb(ent, param1);
    res.json({
      status: true,
      message: 'Get getPoByKodeFpb Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailSoCabang = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await pbModels.getDetailSoCabang(ent, param1, param2);
    res.json({
      status: true,
      message: 'Get Detail So Cabang Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailFpbPusat = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await pbModels.getDetailFpbPusat(ent, param1, param2);
    res.json({
      status: true,
      message: 'Get Detail Fpb Pusat Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSpPusat = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;

  try {
    const [data] = await pbModels.getSpPusat(ent, param1, param2, param3);
    res.json({
      status: true,
      message: 'Get SP Pusat Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailSoPusat = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await pbModels.getDetailSoPusat(ent, param1, param2);
    res.json({
      status: true,
      message: 'Get Detail So Pusat Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getKodePiutangByCust = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await pbModels.getKodePiutangByCust(ent, param1);
    res.json({
      status: true,
      message: 'Get Kode Piutang By Cust Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getJoinSoPusat = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await pbModels.getJoinSoPusat(ent, param1);

    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_so: item.tgl_so === null ? null : moment(item.tgl_so).format('YYYY-MM-DD'),
        tgl_approval: item.tgl_approval === null ? null : moment(item.tgl_approval).format('YYYY-MM-DD'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD'),
        tgl_jatuh_tempo: item.tgl_jatuh_tempo === null ? null : moment(item.tgl_jatuh_tempo).format('YYYY-MM-DD'),
        tgl_BPB: item.tgl_BPB === null ? null : moment(item.tgl_BPB).format('YYYY-MM-DD'),
        tgl_dikirim: item.tgl_dikirim === null ? null : moment(item.tgl_dikirim).format('YYYY-MM-DD'),
        tgl_sjpabrik: item.tgl_sjpabrik === null ? null : moment(item.tgl_sjpabrik).format('YYYY-MM-DD'),
        tgl_sjfax: item.tgl_sjfax === null ? null : moment(item.tgl_sjfax).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get Join So Pusat Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const exportNonKontrak = async (req, res) => {
  let connectionPusat;
  let connectionPembeli;
  const { body } = req;
  let entitasPusat = body.entitas_pusat;
  let entitasPembeli = body.entitas_pembeli;
  try {
    const dbPools = await createBranchDBPools();
    const dbEntPembeli = dbPools.pools[entitasPembeli];
    const dbEntPusat = dbPools.pools[entitasPusat];
    const entGagal = !dbEntPembeli ? entitasPembeli : !dbEntPusat ? entitasPusat : null;
    if (!dbEntPusat || !dbEntPembeli) {
      throw new Error(`Invalid 'ent' ${entGagal} value`);
    }
    connectionPembeli = await dbEntPembeli.getConnection();
    connectionPusat = await dbEntPusat.getConnection();

    await connectionPembeli.query('START TRANSACTION');
    await connectionPusat.query('START TRANSACTION');

    const resultExportCabang = await pbModels.exportNonKontrakCabang(body, connectionPembeli);

    const resultExportPusat = await pbModels.exportNonKontrakPusat(body, connectionPusat);
    // Update Setelah Berhasil Export
    // await pbModels.updateStatusExportNonKontrak(body.pembeli.fb.kode_lpb, connectionPembeli, 'Berhasil', 'Y');
    const kodeDokumenPembeli = { ...resultExportCabang };
    const kodeDokumenPusat = { ...resultExportPusat };

    const result = {
      kodeDokumenPembeli,
      kodeDokumenPusat,
    };
    // // Jika semua berhasil, commit transaksi
    if (Object.keys(body.pembeli).length > 0) {
      await pbModels.updateStatusExportNonKontrak(body.kode_lpb, connectionPembeli, 'Berhasil', 'Y');
      await pbModels.updateStatus(body.kode_lpb, connectionPembeli, 'Faktur');
    }
    await connectionPembeli.query('COMMIT');
    await connectionPusat.query('COMMIT');

    if (result.kodeDokumenPusat.kodeFJ) {
      await pbModels.updateHPPFJPusat(entitasPusat, entitasPembeli, connectionPusat, result.kodeDokumenPusat.kodeFJ);
    }
    // Mengirimkan response sukses
    res.status(200).json({
      status: true,
      message: 'Export Non Kontrak Berhasil',
      data: result,
    });
  } catch (error) {
    if (connectionPusat || connectionPembeli) {
      await connectionPembeli.rollback();
      await connectionPusat.rollback();
      if (Object.keys(body.pembeli).length > 0) {
        await pbModels.updateStatusExportNonKontrak(body.pembeli.fb.kode_lpb, connectionPembeli, 'Gagal', 'N');
        await pbModels.rollbackPBtoPraPB(body.pembeli.fb.kode_lpb, connectionPembeli);
      }
    }
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'Export Non Kontrak Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connectionPusat || connectionPembeli) {
      connectionPembeli.release();
      connectionPusat.release();
    }
  }
};
const exportKontrak = async (req, res) => {
  let connectionPusat;
  let connectionPembeli;
  const { body } = req;
  let entitasPusat = body.entitas_pusat;
  let entitasPembeli = body.entitas_pembeli;
  try {
    const dbPools = await createBranchDBPools();
    const dbEntPembeli = dbPools.pools[entitasPembeli];
    const dbEntPusat = dbPools.pools[entitasPusat];
    const entGagal = !dbEntPembeli ? entitasPembeli : !dbEntPusat ? entitasPusat : null;
    if (!dbEntPusat || !dbEntPembeli) {
      throw new Error(`Invalid 'ent' ${entGagal} value`);
    }
    connectionPembeli = await dbEntPembeli.getConnection();
    connectionPusat = await dbEntPusat.getConnection();

    await connectionPembeli.query('START TRANSACTION');
    await connectionPusat.query('START TRANSACTION');

    const resultExportPusat = await pbModels.exportKontrakPusat(body, connectionPusat);

    const kodeDokumenPusat = { ...resultExportPusat };

    const result = {
      kodeDokumenPusat,
    };
    // // Jika semua berhasil, commit transaksi
    if (body?.pembeli) {
      await pbModels.updateStatusExportNonKontrak(body.pembeli.fb.kode_lpb, connectionPembeli, 'Berhasil', 'Y');
    }

    await connectionPembeli.query('COMMIT');
    await connectionPusat.query('COMMIT');

    // Mengirimkan response sukses
    res.status(200).json({
      status: true,
      message: 'Export Kontrak Berhasil',
      data: result,
    });
  } catch (error) {
    if (connectionPusat || connectionPembeli) {
      await connectionPembeli.rollback();
      await connectionPusat.rollback();
      if (body?.pembeli) {
        await pbModels.updateStatusExportNonKontrak(body.pembeli.fb.kode_lpb, connectionPembeli, 'Gagal', 'N');
        await pbModels.rollbackPBtoPraPB(body.pembeli.fb.kode_lpb, connectionPembeli);
      }
    }
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'Export Kontrak Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connectionPusat || connectionPembeli) {
      connectionPembeli.release();
      connectionPusat.release();
    }
  }
};

const rollbackPBtoPraPB = async (req, res) => {
  const { body } = req;
  try {
    const dbPools = await createBranchDBPools();
    const dbEntitas = dbPools.pools[body.entitas];
    const connection = await dbEntitas.getConnection();
    await pbModels.rollbackPBtoPraPB(body.kode_lpb, connection);

    res.status(200).json({
      status: true,
      message: 'Rollback PB to Pra PB Berhasil',
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Rollback PB to Pra PB Gagal',
      error: error.message,
    });
    throw new Error(error.message);
  }
};
module.exports = {
  getListPraPB,
  getListPB,
  get_DlgHeaderPB,
  get_DlgDetailPB,
  get_SupplierPB,
  postSimpanPB,
  get_AppHeaderPraPB,
  get_AppDetailPraPB,
  get_AppHeaderPBApproved,
  get_AppDetailPBApproved,
  patchUpdateSimpanPBApproval,
  patchEditSimpanPB,
  postBatalApprovalPB,
  getCekStok,
  postBatalApprovalPBFLag,
  getStatusNoReffPb,
  getPoByKodeFpb,
  getDetailSoCabang,
  getDetailFpbPusat,
  getSpPusat,
  getDetailSoPusat,
  getKodePiutangByCust,
  getJoinSoPusat,
  exportNonKontrak,
  rollbackPBtoPraPB,
  exportKontrak,
  get_SupplierPBFilter,
  getListPBFilter,
  getListPraPBFilter,
};
