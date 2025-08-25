const moment = require('moment');
const mbModels = require('../../../../models/erp/persediaan/mb/index');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const globalModels = require('../../../../models/erp/global/index');
const { initializeBranchConnections } = require('../../../../config/orm');
const getListMB = async (req, res) => {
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
  // console.log(ent);
  try {
    const [data] = await mbModels.getListMB(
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
    );
    const modifiedData = data.map((item) => {
      const tgl_mbFormattedDate = moment(item.tgl_mb).format('YYYY-MM-DD HH:mm:ss');
      const tgl_valutaFormattedDate = moment(item.tgl_valuta).format('YYYY-MM-DD HH:mm:ss');
      const tgl_updateFormattedDate = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_mb: tgl_mbFormattedDate,
        tgl_valuta: tgl_valutaFormattedDate,
        tgl_update: tgl_updateFormattedDate,
      };
    });
    res.json({
      status: true,
      message: 'Get getListMB Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListKendaraanMB = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await mbModels.getListKendaraanMB(ent);

    res.json({
      status: true,
      message: 'Get getListKendaraanMB Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
// const postSimpanMb = async (req, res) => {
//   let connection;
//   const dbPools = await createBranchDBPools();
//   const { body } = req;
//   const ent = body.entitas;
//   const dbEnt = dbPools.pools[ent];

//   try {
//     if (!dbEnt) {
//       throw new Error("Invalid 'ent' value");
//     }
//     connection = await dbEnt.getConnection();

//     await connection.query('START TRANSACTION');

//     try {
//       const generatePucode = async () => {
//         const [result] = await globalModels.getSp_GenerateUcode(ent, 'MB');
//         return result;
//       };

//       const data = await mbModels.postSimpanMb(body, dbEnt, generatePucode);

//       await connection.query('COMMIT');

//       return res.status(201).json({
//         status: true,
//         message: 'Simpan Header Detail MB Success',
//         data: data,
//       });
//     } catch (error) {
//       await connection.query('ROLLBACK');
//       return res.json({
//         status: false,
//         message: error.message,
//         serverMessage: error.message,
//       });
//     }
//   } catch (error) {
//     return res.json({
//       status: false,
//       message: error.message,
//       serverMessage: error.message,
//     });
//   } finally {
//     if (connection) {
//       await connection.release();
//     }
//   }
// };

const postSimpanMb = async (req, res) => {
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
      const resPost = await mbModels.postSimpanMb(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan MB Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan MB Gagal',
      error: error.message,
    });
  }
};
const getMasterDetailMB = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [dataMaster] = await mbModels.getMasterMB(ent, param1);
    const [dataDetail] = await mbModels.getDetailMB(ent, param1);
    const mergedData = dataMaster.map((item) => {
      const tgl_mbModifiedDate = item.tgl_mb === null ? null : moment(item.tgl_mb).format('YYYY-MM-DD HH:mm:ss');
      const tgl_valutaModifiedDate =
        item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('YYYY-MM-DD HH:mm:ss');
      const tgl_updateModifiedDate =
        item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      const tgl_finalisasiModifiedDate =
        item.tgl_finalisasi === null ? null : moment(item.tgl_finalisasi).format('YYYY-MM-DD HH:mm:ss');
      const tgl_pengajuanModifiedDate =
        item.tgl_pengajuan === null ? null : moment(item.tgl_pengajuan).format('YYYY-MM-DD HH:mm:ss');
      const tgl_update_appModifiedDate =
        item.tgl_update_app === null ? null : moment(item.tgl_update_app).format('YYYY-MM-DD HH:mm:ss');
      const total_beratModified = item.total_berat === null ? null : Math.ceil(item.total_berat * 100) / 100;
      const modifiedDataDetail = dataDetail.map((detail) => {
        const beratModified = detail.berat === null ? null : Math.round(detail.berat * 100) / 100; // Hasilnya akan menjadi 6.68
        return {
          ...detail,
          berat: beratModified,
        };
      });
      return {
        ...item,
        total_berat: total_beratModified,
        tgl_mb: tgl_mbModifiedDate,
        tgl_valuta: tgl_valutaModifiedDate,
        tgl_update: tgl_updateModifiedDate,
        tgl_finalisasi: tgl_finalisasiModifiedDate,
        tgl_pengajuan: tgl_pengajuanModifiedDate,
        tgl_update_app: tgl_update_appModifiedDate,
        detailMB: modifiedDataDetail,
      };
    });

    res.json({
      status: true,
      message: 'Get getMasterDetailMB Succes',
      data: mergedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const patchUpdateMB = async (req, res) => {
  let connection;
  const dbPools = await createBranchDBPools();
  const { body } = req;
  const ent = body.entitas;
  const dbEnt = await dbPools.pools[ent];
  try {
    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      headerResult = await mbModels.patchUpdateMB(body, dbEnt);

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
      message: 'Edit Simpan Header Detail MB Success',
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
      await connection.release();
    }
  }
};

const getListDetailItemKontrakDlgMBLKG = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await mbModels.getListDetailItemKontrakDlgMBLKG(ent, param1);

    res.json({
      status: true,
      message: 'Get getListDetailItemKontrakDlgMBLKG Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListBarangMB = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;

  try {
    const [data] = await mbModels.getListBarangMB(ent, param1, param2, param3);

    res.json({
      status: true,
      message: 'Get getListBarangMB Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getFBMKodeGroupMB = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await mbModels.getFBMKodeGroupMB(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getFBMKodeGroupMB Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListSOKirimLangsungMB = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;

  try {
    const [data] = await mbModels.getListSOKirimLangsungMB(ent, param1, param2, param3);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_dok: item.tgl_dok === null ? null : moment(item.tgl_dok).format('YYYY-MM-DD'),
        tgl_bpb: item.tgl_bpb === null ? null : moment(item.tgl_bpb).format('YYYY-MM-DD'),
        tgl_dikirim: item.tgl_dikirim === null ? null : moment(item.tgl_dikirim).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListSOKirimLangsungMB Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListBarangKontrak = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await mbModels.getListBarangKontrak(ent, param1, param2);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_so: item.tgl_so === null ? null : moment(item.tgl_so).format('YYYY-MM-DD HH:mm:ss'),
        tgl_bpb: item.tgl_bpb === null ? null : moment(item.tgl_bpb).format('YYYY-MM-DD HH:mm:ss'),
        tgl_jatuh_tempo:
          item.tgl_jatuh_tempo === null ? null : moment(item.tgl_jatuh_tempo).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListBarangKontrak Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListBarangNonKontrak = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;

  try {
    const [data] = await mbModels.getListBarangNonKontrak(ent, param1, param2, param3);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_so: item.tgl_so === null ? null : moment(item.tgl_so).format('YYYY-MM-DD HH:mm:ss'),
        tgl_bpb: item.tgl_bpb === null ? null : moment(item.tgl_bpb).format('YYYY-MM-DD HH:mm:ss'),
        tgl_jatuh_tempo:
          item.tgl_jatuh_tempo === null ? null : moment(item.tgl_jatuh_tempo).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListBarangNonKontrak Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListRefMBIn = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await mbModels.getListRefMBIn(ent, param1, param2);
    const modifiedData = data.map((item) => {
      if (Buffer.isBuffer(item.kustom3)) {
        return {
          ...item,
          kustom3: item.kustom3.toString(),
        };
      }
      return item;
    });
    res.json({
      status: true,
      message: 'Get getListRefMBIn Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailSOKirimLangsungMB = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await mbModels.getDetailSOKirimLangsungMB(ent, params);

    res.json({
      status: true,
      message: 'Get DetailSOKirimLangsungMB Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};



const getDetailBatalMBKL = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [mr] = await mbModels.getMR(ent, params);
    const [dr] = await mbModels.getDR(ent, params);
    res.json({
      status: true,
      message: 'Get DetailBatalMBKL Succes',
      data: {
        mr: mr,
        dr: dr,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getTtbUtuhLangsung = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [master] = await mbModels.getMasterTtbUtuhLangsung(ent, params);
    const [tempGudang] = await mbModels.getTempGudang(ent, params);
    const [detail] = await mbModels.getDetailTtbUtuhLangsung(ent, params);
    res.json({
      status: true,
      message: 'Get Ttb Utuh Langsung Success',
      data: {
        master,
        tempGudang,
        detail
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postBatalMBKL = async (req, res) => {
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
      const resPost = await mbModels.BatalMBKL(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Batal MBKL Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Batal MBKL Gagal',
      error: error.message,
    });
  }
};

module.exports = {
  getListMB,
  getListKendaraanMB,
  postSimpanMb,
  getMasterDetailMB,
  patchUpdateMB,
  getListDetailItemKontrakDlgMBLKG,
  getListBarangMB,
  getFBMKodeGroupMB,
  getListSOKirimLangsungMB,
  getListBarangKontrak,
  getListBarangNonKontrak,
  getListRefMBIn,
  getDetailSOKirimLangsungMB,
  getDetailBatalMBKL,
  getTtbUtuhLangsung,
  postBatalMBKL,
};
