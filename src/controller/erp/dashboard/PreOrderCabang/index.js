const { initializeBranchConnections } = require('../../../../config/orm');
const { stringToBoolean } = require('../../../../lib');
const {
  DaftarBarang,
  HistoryPreOrderCabang,
  DataPOCabang,
  ListSubmitPreOrderCabang,
  TempPOCabang,
  MasterPreorder,
  SimpanPreOrderCabang,
  HargaMinimal,
  VtBatchPoCabang,
  KategoriPOCabang,
  ParamPoCabang,
} = require('../../../../models/erp/dashboard/PreOrderCabang');
const moment = require('moment');
const getDaftarBarang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DaftarBarang(ent, params);

    res.json({
      status: true,
      message: 'Get DaftarBarang Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getHistoryPreOrderCabang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await HistoryPreOrderCabang(ent, params);

    res.json({
      status: true,
      message: 'Get History Pre Order Cabang Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDataPOCabang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  const delphiParams = {
    entitas: params.entitas,
    cbJenisPreOrder: params.param1,
    edTglAktual: params.param2,
    edKode: params.param3,
    edNama: params.param4,
    chKategoriList: params.param5,
    cbKelompok: params.param6,
    cbMerek: params.param7,
    cbKustom8: params.param8,
    cbKustom7: params.param9,
    chBulan: params.param10,
    edUDTarget: params.param11,
    rgAppTarget: stringToBoolean(params.param12),
    chRealBulan: params.param13,
    edUDRealisasi: params.param14,
    rgRealTrx: stringToBoolean(params.param15),
    chSOBulan: params.param16,
    rgAppSO: params.param17,
    chPreBulan: params.param18,
    chpreTotOrder: stringToBoolean(params.param19),
    chpreTotAcc: stringToBoolean(params.param20),
    chpreTotTolak: stringToBoolean(params.param21),
    chpreTotReal: stringToBoolean(params.param22),
    wwCheckBox1: stringToBoolean(params.param23),
    chpreTotBatal: stringToBoolean(params.param24),
    chStokGudang: params.param25,
    chD1: stringToBoolean(params.param26),
    chD2: stringToBoolean(params.param27),
    chD3: stringToBoolean(params.param28),
    chD4: stringToBoolean(params.param29),
    chD5: stringToBoolean(params.param30),
    chD6: stringToBoolean(params.param31),
    rgSumData: stringToBoolean(params.param32),
    chAnalisaTarget: stringToBoolean(params.param33),
    chAnalisaJual: stringToBoolean(params.param34),
    chAnalisaAverage: stringToBoolean(params.param35),
    rgBarang: stringToBoolean(params.param36),
    chHitungTarget: stringToBoolean(params.param37),
    chHitungJual: stringToBoolean(params.param38),
    chHitungAverage: stringToBoolean(params.param39),
    cbBulanParam: params.param40,
  };
  try {
    const data = await DataPOCabang(ent, delphiParams);
    const [batchCount] = await VtBatchPoCabang(ent, delphiParams);

    res.json({
      status: true,
      message: 'Get DataPOCabang Succes',
      data: {
        vtBatch: batchCount[0]?.batch || 0,
        ...data
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getHargaMinimalPOCabang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await HargaMinimal(ent, params);
    const formattedData = data.map((item) => {
      return {
        ...item,
        tgl_revisi: item.tgl_revisi.toString('utf8'),
      };
    })

    res.json({
      status: true,
      message: 'Get Harga Minimal Success',
      data: formattedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListSubmitPreOrderCabang = async (req, res) => {
  const ent = req.query.entitas;
  let params = req.query;

  try {
    const [mProses] = await MasterPreorder(ent, params);
    if (params.param2 === 'all' && mProses.length > 0) {
      params.param2 = mProses[0].kode_preorder;
    }
    let data = [];
    if (mProses.length > 0) {
      const [rawData] = await ListSubmitPreOrderCabang(ent, params);
      data = rawData.map((item) => {
        return {
          ...item,
          tgl_revisi: item.tgl_revisi.toString('utf8'),
        };
      })

    }

    res.json({
      status: true,
      message: 'Get List Submit Pre Order Success',
      data: {
        mpreorder: mProses,
        dpreorder: data
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getKategoriPOCabang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await KategoriPOCabang(ent, params);

    res.json({
      status: true,
      message: 'Get Kategori Pre Order Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getTempPOCabang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await TempPOCabang(ent, params);

    res.json({
      status: true,
      message: 'Get Temp Pre Order Success',
      data: data.map((item) => {
        return {
          ...item,
          tgl_revisi: item.tgl_revisi.toString('utf8'),
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanPreOrderCabang = async (req, res) => {
  const { body } = req;
  const ent = body.entitas;
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }
    const result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanPreOrderCabang(body, dbEnt, t);
      return resPost;
    });

    res.status(200).json({
      status: true,
      message: 'Simpan PO Cabang Berhasil',
      ...result.data
    });
  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Simpan Pre Order Cabang gagal karena waktu proses terlalu lama'
        : 'Simpan Pre Order Cabang Gagal';
    
    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
};

const getParamPOCabang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await ParamPoCabang(ent, params);
    res.json({
      status: true,
      message: 'Get Param PO Cabang Success',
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
  getDaftarBarang,
  getHistoryPreOrderCabang,
  getDataPOCabang,
  getListSubmitPreOrderCabang,
  getTempPOCabang,
  postSimpanPreOrderCabang,
  getHargaMinimalPOCabang,
  getKategoriPOCabang,
  getParamPOCabang
};
