const { initializeBranchConnections } = require("../../../../config/orm");
const { ListDivisiPenjualan, SimpanDivisiPenjualan, HapusDivisiPenjualan } = require("../../../../models/erp/master/DaftarDivisiPenjualan");

const getDivisiPenjualan = async (req, res) => {
    const ent = req.query.entitas;
    try {
        const [data] = await ListDivisiPenjualan(ent);
        res.json({
            status: true,
            message: "Get Divisi Penjualan Success",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
}

const postSimpanDivisiPenjualan = async (req, res) => {
    const { body } = req;
    const entitas = body.entitas;
    try {
        const dbPools = await initializeBranchConnections();
        const dbEnt = dbPools.pools[entitas];

        if (!dbEnt) {
            throw new Error("Invalid 'ent' value");
        }
        body.state = "create";
        result = await dbEnt.transaction(async (t) => {
        const resPost = await SimpanDivisiPenjualan(body, dbEnt, t);
        return resPost;
        });
        res.json({
            status: true,
            message: "Simpan Divisi Penjualan Success",
            data: result,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
}

module.exports = {
    getDivisiPenjualan,
    postSimpanDivisiPenjualan,
}