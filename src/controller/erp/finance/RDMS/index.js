const rdmsModel = require('../../../../models/erp/finance/RDMS');
const moment = require('moment');
const getListRekapitulasiSaldo = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await rdmsModel.getListRekapitulasiSaldo(ent, params);
    res.json({
      status: true,
      message: 'Get getListRekapitulasiSaldo Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListDetailMutasi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [bbList] = await rdmsModel.getBBList(ent, params);
    const [totalBB] = await rdmsModel.getTotalBB(ent, params);
    const modifiedBBList = bbList.map((item) => {
      return {
        tgl_dokumen: item.tgl_dokumen,
        dokumen: item.dokumen,
        no_dokumen: item.no_dokumen,
        catatan: item.catatan,
        debet: item.debet,
        kredit: item.kredit,
        balance: parseFloat(totalBB[0].saldoawal) + parseFloat(item.debet) - parseFloat(item.kredit),
      };
    });
    const data = [
      {
        tgl_dokumen: '',
        dokumen: '',
        no_dokumen: '',
        catatan: `Saldo Sampai Dengan ${moment(params.param3).subtract(1, 'days').format('DD MMMM YYYY')} `,
        debet: '',
        kredit: '',
        balance: totalBB[0].saldoawal,
      },
      ...modifiedBBList,
    ];
    res.json({
      status: true,
      message: 'Get getListDetailMutasi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = { getListRekapitulasiSaldo, getListDetailMutasi };
