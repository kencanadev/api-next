const {
  StokRekap,
  StokPabrik,
  PendukungPusat,
  quData,
  getUserCabang,
  HITUNGRATARATA,
  StokGudang,
  StokTTb,
  StokBS,
} = require('../../../../models/erp/dashboard/DSSTOK');

const getListStok = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'REKAP') {
      data = await StokRekap(ent, params);
    } else if (params.param1 === 'PABRIK') {
      data = await StokPabrik(ent, params);
    } else if (params.param1 === 'INTERNAL') {
      data = await StokGudang(ent, params);
    } else if (params.param1 === 'TTB') {
      data = await StokTTb(ent, params);
    } else if (params.param1 === 'BS') {
      data = await StokBS(ent, params);
    } else if (params.param1 === 'PUSAT') {
      [data] = await PendukungPusat(ent, params);
    } else if (params.param1 === 'PENDUKUNG') {
      if (params.param2 === 'DATA') {
        [data] = await quData(ent, {
          param1: params.param3,
          param2: params.param4,
          param3: params.param5,
          param4: params.param6,
        });
      } else if (params.param2 === 'USERCABANG') {
        [data] = await getUserCabang({
          param1: params.param3,
        });
      } else if (params.param2 === 'HITUNGRATA-RATA') {
        [data] = await HITUNGRATARATA(ent, {
          param1: params.param3,
        });
      }
    }
    res.json({
      status: true,
      message: 'Get ListStok Succes',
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
  getListStok,
};
