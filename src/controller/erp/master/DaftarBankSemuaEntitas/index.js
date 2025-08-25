const { ListEntitasBank, ListBank } = require("../../../../models/erp/master/DaftarBankSemuaEntitas");

const getEntitasBank = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;
    try {
        const [data] = await ListEntitasBank(ent, params);

        res.json({
            status: true,
            message: 'Get getEntitasBank Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};

const getListBankSemuaEntitas = async (req, res) => {
    const entitas = req.query.entitas;
    const params = req.query;
    try {
        const data = await ListBank(entitas, params);

        res.json({
            status: true,
            message: 'Get getListBankSemuaEntitas Succes',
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
    getEntitasBank,
    getListBankSemuaEntitas,
};