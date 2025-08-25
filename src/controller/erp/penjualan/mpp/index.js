const { initializeBranchConnections } = require("../../../../config/orm");
const { CustomerMPP, FakturMPP, BarangMPP, ListMPP, SimpanMPP, HapusMPP } = require("../../../../models/erp/penjualan/mpp");

const getListMPP = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;
    try {
        const [data] = await ListMPP(ent, params);
        res.json({
            status: true,
            message: "Get List MPP Success",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            status: false,
            message: "Get List MPP Gagal",
            error: error.message,
        });
    }
};

const getCustomerMPP = async (req, res) => {
    const ent = req.query.entitas;
    try {
        const [data] = await CustomerMPP(ent);
        const formattedData = data.map((item) => {
            return {
                ...item,
                alamat_kirim1: item.alamat_kirim1.toString('utf8'),
            };
        })
        res.json({
            status: true,
            message: "Get getCustomerMPP Success",
            data: formattedData,
        });
    } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Get Customer MPP gagal karena waktu proses terlalu lama'
        : 'Get Customer MPP Gagal';
    
    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
    }
};

const getFakturMPP = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;
    try {
        const [data] = await FakturMPP(ent, params);
        res.json({
            status: true,
            message: "Get Faktur MPP Success",
            data: data,
        });
    } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Get Faktur MPP gagal karena waktu proses terlalu lama'
        : 'Get Faktur MPP Gagal';
    
    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
    }
};

const getBarangMPP = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;
    try {
        const [data] = await BarangMPP(ent, params);
        res.json({
            status: true,
            message: "Get Faktur MPP Success",
            data: data,
        });
    } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Get Barang MPP gagal karena waktu proses terlalu lama'
        : 'Get Barang MPP Gagal';
    
    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
    }
};

const postSimpanMPP = async (req, res) => {
    const { body } = req;
    const ent = body.entitas;
    try {
        body.isNew = true;
        const dbPools = await initializeBranchConnections();
        const dbEnt = dbPools.pools[ent];

        if (!dbEnt) {
            throw new Error("Invalid 'ent' value");
        }

        const result = await dbEnt.transaction(async (t) => {
            const resPost = await SimpanMPP(body, dbEnt, t);
            return resPost;
        });

        res.status(200).json({
            status: true,
            message: "Simpan MPP Berhasil",
            data: result,
        });
    } catch (error) {
        const errorMessage =
        error.message === 'Query timeout exceeded'
            ? 'Timeout: Simpan MPP gagal karena waktu proses terlalu lama'
            : 'Simpan MPP Gagal';
        
        res.json({
        status: false,
        message: errorMessage,
        error: error.message,
        });
    }
};
const patchUpdateMPP = async (req, res) => {
    const { body } = req;
    const ent = body.entitas;
    try {
        body.isNew = false;
        const dbPools = await initializeBranchConnections();
        const dbEnt = dbPools.pools[ent];

        if (!dbEnt) {
            throw new Error("Invalid 'ent' value");
        }

        const result = await dbEnt.transaction(async (t) => {
            const resPost = await SimpanMPP(body, dbEnt, t);
            return resPost;
        });

        res.status(200).json({
            status: true,
            message: "Simpan MPP Berhasil",
            data: result,
        });
    } catch (error) {
        const errorMessage =
        error.message === 'Query timeout exceeded'
            ? 'Timeout: Update MPP gagal karena waktu proses terlalu lama'
            : 'Update MPP Gagal';
        
        res.json({
        status: false,
        message: errorMessage,
        error: error.message,
        });
    }
};

const postHapusMPP = async (req, res) => {
    const { body } = req;
    const ent = body.entitas;
    try {
        body.isNew = false;
        const dbPools = await initializeBranchConnections();
        const dbEnt = dbPools.pools[ent];

        if (!dbEnt) {
            throw new Error("Invalid 'ent' value");
        }

        const result = await dbEnt.transaction(async (t) => {
            const resPost = await HapusMPP(body, dbEnt, t);
            return resPost;
        });

        res.status(200).json({
            status: true,
            message: "Hapus MPP Berhasil",
        });
    } catch (error) {
        const errorMessage =
        error.message === 'Query timeout exceeded'
            ? 'Timeout: Hapus MPP gagal karena waktu proses terlalu lama'
            : 'Hapus MPP Gagal';
        
        res.json({
        status: false,
        message: errorMessage,
        error: error.message,
        });
    }
};

module.exports = { 
    getListMPP,
    getCustomerMPP,
    getFakturMPP,
    getBarangMPP,
    postSimpanMPP,
    patchUpdateMPP,
    postHapusMPP
};