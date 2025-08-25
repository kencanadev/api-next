const hrisModels = require('../../../../models/erp/hris/index.js');
const getListEmployeeHris = async (req, res) => {
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;
  try {
    const [data] = await hrisModels.getListEmployeeHRIS(param1, param2, param3, param4, param5, param6);
    res.json({
      status: true,
      message: 'Get getListEmployee Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterGradeHRIS = async (req, res) => {
  try {
    const [data] = await hrisModels.getMasterGradeHRIS();

    res.json({
      status: true,
      message: 'Get getMasterGradeHRIS Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterLocationsHRIS = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await hrisModels.getMasterLocationsHRIS();

    res.json({
      status: true,
      message: 'Get getMasterLocations Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getMasterPositionsHRIS = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await hrisModels.getMasterPositionsHRIS();

    res.json({
      status: true,
      message: 'Get getMasterPositionsHRIS Succes',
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
  getListEmployeeHris,
  getMasterGradeHRIS,
  getMasterLocationsHRIS,
  getMasterPositionsHRIS,
};
