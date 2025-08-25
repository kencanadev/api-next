const { createBranchDBPools } = require('../../../../config/fasdbs');
const moment = require('moment');
const bukuSubledgerModels = require('../../../../models/erp/finance/BS/index');
const getListBukuSubledger = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;

  try {
    const [BSList] = await bukuSubledgerModels.getListBukuSubledger(
      ent,
      param1,
      param2,
      param3,
      param4,
      param5,
      param6,
    );
    const [TotalBS] = await bukuSubledgerModels.getListTotalBukuSubledger(ent, param1, param2, param5);
    const modifiedBBList = BSList.map((item) => {
      return {
        ...item,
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
        tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    const modifiedTotalBS = TotalBS.map((item) => {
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
    const mergeData = {
      saldo: modifiedTotalBS,
      master: modifiedBBList,
    };
    res.json({
      status: true,
      message: 'Get getListBukuSubledger Succes',
      data: mergeData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = { getListBukuSubledger };
