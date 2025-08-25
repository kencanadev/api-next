const { SettingApplication } = require("../../../models/erp/sistem/settingAplikasi");

const getSettingApplication = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await SettingApplication(ent, params);

    res.json({
      status: true,
      message: 'Get SettingApplication Succes',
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
  getSettingApplication,
};