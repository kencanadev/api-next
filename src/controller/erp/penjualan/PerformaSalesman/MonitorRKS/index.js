const { initializeBranchConnections } = require("../../../../../config/orm");
const { quBuatRKS, quHKS, quEdit, quEditTampilChange } = require("../../../../../models/erp/penjualan/PerformaSalesman/MonitorRKS");

const getCustomerTidakMasukRKS = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;
    try {
        const [data] = await quBuatRKS(ent, params);
        res.json({
            status: true,
            message: 'Get getCustomerTidakMasukRKS Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
}

const getRKSTidakTerkunjungi = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;
    try {
        const [data] = await quHKS(ent, params);
        res.json({
            status: true,
            message: 'Get getRKSTidakTerkunjungi Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
}

const getEditRKSdiDataCustomer = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;
    try {
        const [data] = await quEdit(ent, params);
        res.json({
            status: true,
            message: 'Get getEditRKSdiDataCustomer Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
}

const postEditTampilCustomerRKS = async (req, res) => {
    const { body } = req;
    const entitas = body.entitas;

    try {
        const dbPools = await initializeBranchConnections();
        const dbEnt = dbPools.pools[entitas];
        const result = await dbEnt.transaction(async (t) => {
            const resPost = await quEditTampilChange(body, dbEnt, t);
            return resPost;
        });
        res.status(200).json({
            status: true,
            message: 'Edit Tampil RKS Berhasil',
            data: result,
        });
    } catch (error) {
        res.status(500).json({
            status: false,
            message: 'Edit Tampil RKS Gagal',
            error: error.message,
        });
    }
}

module.exports = { 
    getCustomerTidakMasukRKS,
    getRKSTidakTerkunjungi,
    getEditRKSdiDataCustomer,
    postEditTampilCustomerRKS,
};