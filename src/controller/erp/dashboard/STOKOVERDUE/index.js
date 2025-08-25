const {
  buDetailRefreshClick,
  quListTgl,
  buDetailRefreshRekapClick,
} = require('../../../../models/erp/dashboard/STOKOVERDUE');

const getStokOverdue = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param12 !== 'HEADER') {
      data = await buDetailRefreshClick(ent, params);
      if (params.param1 === 'PABRIK') {
        data = data.filter((item) => item.gudang === 'PABRIK');
      } else if (params.param1 === 'UTAMA') {
        data = data.filter((item) => item.gudang === 'CABANG');
      } else if (params.param1 === 'BS') {
        data = data.filter((item) => item.gudang === 'BS');
      }
    } else {
      data = await buDetailRefreshClick(ent, params);
    }

    res.json({
      status: true,
      message: 'Get getStokOverdue Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getRekapStokOverdue = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let finalData;
  try {
    let data = await buDetailRefreshRekapClick(ent, params);
    if (params.param14 === 'PABRIK') {
      console.log('DATA', data);
      finalData = data.filter((item) => item.gudang === 'PABRIK');
      console.log('FINALLLLLLLL', finalData);
    } else if (params.param14 === 'UTAMA') {
      finalData = data.filter((item) => item.gudang === 'CABANG');
    } else if (params.param14 === 'BS') {
      finalData = data.filter((item) => item.gudang === 'BS');
    } else {
      finalData = data;
    }
    let line = 0;
    finalData.forEach((row) => {
      line += 1;
      row.num = line;
      row.line_color = line % 2 === 0 ? 0 : 1;
    });
    res.json({
      status: true,
      message: 'Get RekapStokOverdue Succes',
      data: finalData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = { getStokOverdue, getRekapStokOverdue };
