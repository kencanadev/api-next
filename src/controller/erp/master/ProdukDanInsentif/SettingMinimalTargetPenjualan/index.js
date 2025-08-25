const { initializeBranchConnections } = require("../../../../../config/orm");
const { ListMinimalTargetPenjualan, SimpanMinimalTargetPenjualan, HapusMinimalTargetPenjualan } = require("../../../../../models/erp/master/ProdukDanInsentif/SettingMinimalTargetPenjualan");

const getListMinimalTargetPenjualan = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;

    try {
        const [data] = await ListMinimalTargetPenjualan(ent, params);

        res.json({
            status: true,
            message: 'Get getListMinimalTargetPenjualan Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    };
};

const postSimpanMinimalTargetPenjualan = async (req, res) => {
    const { body } = req;
    const entitas = body.entitas;

    try {
        const dbPools = await initializeBranchConnections();
        const dbEnt = dbPools.pools[entitas];
        body.state = 'create';

        if (!dbEnt) {
            throw new Error("Invalid 'ent' value")
        }
        await dbEnt.transaction(async (t) => {
            const resPost = await SimpanMinimalTargetPenjualan(body, dbEnt, t);
            return resPost;
        });
        res.status(200).json({
            status: true,
            message: "Create MinimalTargetPenjualan Success",
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    };
};

module.exports = { 
    getListMinimalTargetPenjualan,
    postSimpanMinimalTargetPenjualan,
 };