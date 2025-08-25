const { AnalisaHasilPenagihan } = require('../../../../models/erp/finance/ANALISAHASILPENAGIHAN');

const getAnalisaHasilPenagihan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await AnalisaHasilPenagihan(ent, params);

    res.json({
      status: true,
      message: 'Get AnalisaHasilPenagihan Succes',
      data: data.map((item) => {
        return {
          ...item,
          tgl_faktur: item.tgl_faktur === null ? null : item.tgl_faktur.toString('utf8'),
          tgl_dokumen: item.tgl_dokumen === null ? null : item.tgl_dokumen.toString('utf8'),
          tgl_ttp: item.tgl_ttp === null ? null : item.tgl_ttp.toString('utf8'),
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

module.exports = {
  getAnalisaHasilPenagihan,
};
