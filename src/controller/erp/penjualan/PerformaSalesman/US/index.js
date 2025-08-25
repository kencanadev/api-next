const { quSalesman, quSalesman3, ListUangSaku, quList, quListUangSaku, quUangSakuReg } = require('../../../../../models/erp/penjualan/PerformaSalesman/US');

const getVariable = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'SALESMAN') {
      [data] = await quSalesman(ent, params);
    } else if (params.param1 === 'SALESMAN-3') {
      [data] = await quSalesman3(ent, params);
    }

    res.json({
      status: true,
      message: 'Get Variable Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListUangSaku = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListUangSaku(ent, params);

    res.json({
      status: true,
      message: 'Get Lis tUang Saku Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getPrepareData = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'quList1') {
      [data] = await quList(ent, params);
    } else if(params.param1 === 'quListUangSaku') {
      [data] = await quListUangSaku(ent, params);
    } else if (params.param1 === 'quUangSakuReg') {
      [data] = await quUangSakuReg(ent, params);
    }

    res.json({
      status: true,
      message: 'Get Prepare Data Succes',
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
  getVariable,
  getListUangSaku,
  getPrepareData,
};
