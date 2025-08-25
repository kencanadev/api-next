const fpbModels = require('../../../../models/erp/pengadaan/fpb/index');
const globalModels = require('../../../../models/erp/global/index');
const moment = require('moment');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const GetFPBList = async (req, res) => {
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
    const [data] = await fpbModels.GetFPBList(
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
        tgl_fpb: item.tgl_fpb === null ? null : moment(item.tgl_fpb).format('YYYY-MM-DD HH:mm:ss'),
        tgl_berlaku: item.tgl_berlaku === null ? null : moment(item.tgl_berlaku).format('YYYY-MM-DD HH:mm:ss'),
        tgl_kirim: item.tgl_kirim === null ? null : moment(item.tgl_kirim).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        tgl_approval: item.tgl_approval === null ? null : moment(item.tgl_approval).format('YYYY-MM-DD HH:mm:ss'),
        tgl_sjpabrik: item.tgl_sjpabrik === null ? null : moment(item.tgl_sjpabrik).format('YYYY-MM-DD HH:mm:ss'),
        tgl_sjfax: item.tgl_sjfax === null ? null : moment(item.tgl_sjfax).format('YYYY-MM-DD HH:mm:ss'),
        tgl_approval2: item.tgl_approval2 === null ? null : moment(item.tgl_approval2).format('YYYY-MM-DD HH:mm:ss'),
        tgl_trxfpb: item.tgl_trxfpb === null ? null : moment(item.tgl_trxfpb).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get GetFPBList Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailDokFPB = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2; //Jenis Tab

  try {
    const [data] = await fpbModels.getDetailDokFPB(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getDetailDokFPB Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterDetailFPB = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  const formatDate = (date) => {
    return date ? moment(date).format('YYYY-MM-DD HH:mm:ss') : null;
  };

  try {
    const [data] = await fpbModels.getMasterFPB(ent, param1);
    const [dataDetail] = await fpbModels.getDetailFPB(ent, param1);

    if (!data[0]) {
      return res.status(404).json({
        status: false,
        message: 'Master FPB not found',
      });
    }

    const modifiedDataMaster = {
      ...data[0],
      tgl_fpb: formatDate(data[0].tgl_fpb),
      tgl_berlaku: formatDate(data[0].tgl_berlaku),
      tgl_kirim: formatDate(data[0].tgl_kirim),
      tgl_update: formatDate(data[0].tgl_update),
      tgl_approval: formatDate(data[0].tgl_approval),
      tgl_approval2: formatDate(data[0].tgl_approval2),
      tgl_trxfpb: formatDate(data[0].tgl_trxfpb),
    };

    res.json({
      status: true,
      message: 'Get getMasterDetailFPB Success',
      data: {
        master: [modifiedDataMaster],
        detail: dataDetail,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListBarangFPB = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await fpbModels.getListBarangFPB(ent);

    res.json({
      status: true,
      message: 'Get getListBarangFPB Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDaftarSO = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;

  try {
    const [data] = await fpbModels.getDaftarSO(ent, param1, param2, param3, param4, param5, param6);
    const modiefiedData = data.map((item) => {
      return {
        ...item,
        tgl_dok: item.tgl_dok === null ? null : moment(item.tgl_dok).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getDaftarSO Succes',
      data: modiefiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReffSO = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await fpbModels.getReffSO(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getReffSO Succes',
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

  try {
    const [data] = await fpbModels.getDetailSoCabang(ent, param1);

    res.json({
      status: true,
      message: 'Get getDetailSoCabang Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getItemPusat = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fpbModels.getItemPusat(ent, param1);

    res.json({
      status: true,
      message: 'Get getItemPusat Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getPoGroup = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fpbModels.getPoGroup(ent, param1);

    res.json({
      status: true,
      message: 'Get getPoGroup Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getPpnAtasNama = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fpbModels.getPpnAtasNama(ent, param1);

    res.json({
      status: true,
      message: 'Get getPpnAtasNama Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getPoSupplier = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fpbModels.getPoSupplier(ent, param1);

    res.json({
      status: true,
      message: 'Get getPoSupplier Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanFPB = async (req, res) => {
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
      const [result] = await globalModels.getSp_GenerateUcode(ent, 'FP');

      pUcode = result[0]['@pUcode'];
      // Simpan data header
      headerResult = await fpbModels.postSimpanFPB(body, dbEnt, pUcode);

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

const getCekQuantityMaksimum = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;

  try {
    const [data] = await fpbModels.getCekQuantityMaksimum(ent, param1, param2, param3);

    res.json({
      status: true,
      message: 'Get getCekQuantityMaksimum Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const patchUpdateFPB = async (req, res) => {
  let dbPools;
  let connection;
  let pUcode;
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
    const result = await fpbModels.patchUpdateFPB(body, dbEnt);

    // Commit the transaction
    await connection.commit();

    return res.status(201).json({
      status: true,
      message: 'Update Data Supplier Success',
      data: result,
    });
  } catch (error) {
    console.error(error);
    if (connection) {
      await connection.rollback();
    }
    return res.status(500).json({
      status: false,
      message: 'Update Data Supplier Failed',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      await connection.release();
    }
  }
};

const getPoOutstanding = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fpbModels.getPoOutstanding(ent, param1);
    const modiefiedData = data.map((item) => {
      return {
        ...item,
        tgl_sp: item.tgl_sp === null ? null : moment().format('YYYY-MM-DD HH:mm:ss'),
        tgl_kirim: item.tgl_kirim === null ? null : moment().format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getPoOutstanding Succes',
      data: modiefiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListStokGudang = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fpbModels.getListStokGudang(ent, param1);

    res.json({
      status: true,
      message: 'Get getListStokGudang Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getApprovalPusatFPB = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2
  let connectionCabang; // Variabel untuk koneksi MySQL2

  const { body } = req;
  const ent = body.entitas;
  const entitas_pembeli = body.entitas_pembeli;
  try {
    // Membuat pool koneksi ke database cabang
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value"); // Jika entitas tidak valid
    }

    // Mendapatkan koneksi dari pool
    connection = await dbEnt.getConnection();
    const cekKoneksiCabang = await globalModels.getCekKoneksiCabang(entitas_pembeli);

    // Memulai transaksi
    await connection.query('START TRANSACTION');

    let headerResult;
    let mergedUcode = {};
    try {
      if (cekKoneksiCabang) {
        connectionCabang = await dbPools.pools[entitas_pembeli];
        const [pUcodeSOPusatResult] = await globalModels.getSp_GenerateUcode(ent, 'SO');
        const [pUcodePOPusatResult] = await globalModels.getSp_GenerateUcode(ent, 'SP');
        const [pUcodePPPusatResult] = await globalModels.getSp_GenerateUcode(ent, 'PP');
        const [pUcodeMBPusatResult] = await globalModels.getSp_GenerateUcode(ent, 'MB');
        const [pUcodePOCabangResult] = await globalModels.getSp_GenerateUcode(entitas_pembeli, 'SP');
        const [pUcodePPCabangResult] = await globalModels.getSp_GenerateUcode(entitas_pembeli, 'PP');

        const [pUcodeAuditSOPusatResult] = await globalModels.getSp_GenerateUcode(ent, 'AU');
        const [pUcodeAuditPPPusatResult] = await globalModels.getSp_GenerateUcode(ent, 'AU');
        const [pUcodeAuditPOPusatResult] = await globalModels.getSp_GenerateUcode(ent, 'AU');
        const [pUcodeAuditMBPusatResult] = await globalModels.getSp_GenerateUcode(ent, 'AU');
        const [pUcodeAuditFPBPusatResult] = await globalModels.getSp_GenerateUcode(ent, 'FP');
        const [pUcodeAuditPOCabangResult] = await globalModels.getSp_GenerateUcode(entitas_pembeli, 'AU');
        const [pUcodeAuditPPCabangResult] = await globalModels.getSp_GenerateUcode(entitas_pembeli, 'AU');
        mergedUcode = {
          pUcodeSOPusat: pUcodeSOPusatResult[0]['@pUcode'],
          pUcodePOPusat: pUcodePOPusatResult[0]['@pUcode'],
          pUcodeMBPusat: pUcodeMBPusatResult[0]['@pUcode'],
          pUcodePPPusat: pUcodePPPusatResult[0]['@pUcode'],
          pUcodePOCabang: pUcodePOCabangResult[0]['@pUcode'],
          pUcodePPCabang: pUcodePPCabangResult[0]['@pUcode'],
          pUcodeAuditSOPusat: pUcodeAuditSOPusatResult[0]['@pUcode'],
          pUcodeAuditPPPusat: pUcodeAuditPPPusatResult[0]['@pUcode'],
          pUcodeAuditPOPusat: pUcodeAuditPOPusatResult[0]['@pUcode'],
          pUcodeAuditMBPusat: pUcodeAuditMBPusatResult[0]['@pUcode'],
          pUcodeAuditFPBPusat: pUcodeAuditFPBPusatResult[0]['@pUcode'],
          pUcodeAuditPOCabang: pUcodeAuditPOCabangResult[0]['@pUcode'],
          pUcodeAuditPPCabang: pUcodeAuditPPCabangResult[0]['@pUcode'],
        };

        headerResult = await fpbModels.getApprovalPusatFPB(body, dbEnt, connectionCabang, mergedUcode);
      }
      await connection.query('COMMIT');
    } catch (error) {
      console.error('Error during transaction:', error);

      // Rollback transaksi jika terjadi kesalahan
      await connection.query('ROLLBACK');

      return res.status(500).json({
        status: false,
        message: 'Server Error POST during transaction',
        serverMessage: error.message,
      });
    }

    // Jika transaksi berhasil, kirimkan response

    return res.status(201).json({
      status: true,
      message: 'Simpan Header Detail FPB Success',
      pUcode: mergedUcode, // Data yang disimpan bisa dikembalikan atau tambahkan response yang lebih spesifik
      data: headerResult, // Data yang disimpan bisa dikembalikan atau tambahkan response yang lebih spesifik
    });
  } catch (error) {
    console.error('Error handling request:', error);

    return res.status(500).json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  } finally {
    // Pastikan koneksi dilepaskan setelah selesai
    if (connection) {
      connection.release();
    }
  }
};
const getSuppByKode = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await fpbModels.getSuppByKode(ent, param1);

    res.json({
      status: true,
      message: 'Get getSuppByKode Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postFlaggingApprovalFPB = async (req, res) => {
  let connection;
  const { body } = req;
  let entitas = body.entitas;
  try {
    const dbPools = await createBranchDBPools();

    const dbEnt = dbPools.pools[entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    const resultpostFlaggingApprovalFPB = await fpbModels.postFlaggingApprovalFPB(body, connection);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'postFlaggingApprovalFPB Berhasil',
      data: resultpostFlaggingApprovalFPB,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'postFlaggingApprovalFPB Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connection) {
      connection.release();
    }
  }
};
module.exports = {
  GetFPBList,
  getDetailDokFPB,
  getMasterDetailFPB,
  getListBarangFPB,
  getDaftarSO,
  getReffSO,
  getDetailSoCabang,
  getItemPusat,
  getPoGroup,
  getPpnAtasNama,
  getPoSupplier,
  postSimpanFPB,
  getCekQuantityMaksimum,
  patchUpdateFPB,
  getPoOutstanding,
  getListStokGudang,
  getApprovalPusatFPB,
  getSuppByKode,
  postFlaggingApprovalFPB,
};
