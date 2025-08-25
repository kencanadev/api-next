const { AnalisaPiutangOverDue, AnalisaPembayaranHutang } = require('../../../../models/erp/finance/ANALISA');

const getAnalisaPiutangOverDue = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await AnalisaPiutangOverDue(ent, params);

    res.json({
      status: true,
      message: 'Get AnalisaPiutangOverDue Succes',
      length: data.length,
      data: data.map((item) => {
        return {
          ...item,
          tgl_fj: item.tgl_fj.toString('utf8'),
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
const getAnalisaPembayaranHutang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await AnalisaPembayaranHutang(ent, params);

    res.json({
      status: true,
      message: 'Get AnalisaPembayaranHutang Succes',
      length: data.length,
      data: data.map((item) => {
        return {
          ...item,
          tgl_faktur: item.tgl_faktur.toString('utf8'),
          tgl_dokumen: item.tgl_dokumen.toString('utf8'),
          tgl_ref: item.tgl_ref.toString('utf8'),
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
  getAnalisaPiutangOverDue,
  getAnalisaPembayaranHutang,
};
