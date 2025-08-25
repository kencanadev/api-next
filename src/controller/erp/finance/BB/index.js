const pembukuanBukuBesarModels = require('../../../../models/erp/finance/BB/index');
const moment = require('moment');
const getListBukuBesar = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;

  try {
    const [data] = await pembukuanBukuBesarModels.getListBukuBesar(ent, param1, param2, param3, param4);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
        debet:
          item.debet % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.debet)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.debet),
        kredit:
          item.kredit % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.kredit)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.kredit),
      };
    });
    res.json({
      status: true,
      message: 'Get getListBukuBesar Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getTotalBukuBesar = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await pembukuanBukuBesarModels.getTotalBukuBesar(ent, param1, param2);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        saldoawal:
          item.saldoawal % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.saldoawal)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.saldoawal),
      };
    });
    res.json({
      status: true,
      message: 'Get getTotalBukuBesar Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

module.exports = { getListBukuBesar, getTotalBukuBesar };
