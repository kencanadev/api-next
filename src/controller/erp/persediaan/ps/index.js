const moment = require("moment");
const psModels = require("../../../../models/erp/persediaan/ps/index");
const { createBranchDBPools } = require("../../../../config/fasdbs");
const globalModels = require("../../../../models/erp/global/index");
const getListPenyesuaianStock = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;
    const param5 = req.query.param5;
    const param6 = req.query.param6;
    const param7 = req.query.param7;

    try {
        const [data] = await psModels.getListPenyesuaianStock(
            ent,
            param1,
            param2,
            param3,
            param4,
            param5,
            param6,
            param7
        );

        res.json({
            total: data.length,
            status: true,
            message: "Get getPenyesuaianStock Succes",
            data: data,
            total: data.length,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getListPenyesuaianStockFilter = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;
    const param5 = req.query.param5;
    const param6 = req.query.param6;
    const param7 = req.query.param7;
    const param8 = req.query.param8;

    try {
        const [data] = await psModels.getListPenyesuaianStockFilter(
            ent,
            param1,
            param2,
            param3,
            param4,
            param5,
            param6,
            param7,
            param8
        );

        res.json({
            total: data.length,
            status: true,
            message: "Get getListPenyesuaianStockFilter Succes",
            data: data,
            total: data.length,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getListMBPS = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;

    try {
        const [data] = await psModels.getListMBPS(ent, param1, param2);

        res.json({
            status: true,
            message: "Get getListMBPS Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const postSimpanPS = async (req, res) => {
    let connection; // Variabel untuk koneksi MySQL2
    let pUcode;
    const dbPools = await createBranchDBPools();
    const { body } = req;
    const ent = body.entitas;
    const dbEnt = dbPools.pools[ent]; // Dapatkan dbEnt berdasarkan entitas

    try {
        if (!dbEnt) {
            throw new Error("Entitas tidak valid");
        }

        connection = await dbEnt.getConnection();

        // Begin a transaction by executing a SQL statement
        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            const [result] = await globalModels.getSp_GenerateUcode(ent, "PS");

            pUcode = result[0]["@pUcode"];
            // Simpan data header
            headerResult = await psModels.postSimpanPS(dbEnt, body, pUcode);

            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            // Rollback the transaction if there's an error in header or detail
            await connection.query("ROLLBACK");

            return res.json({
                status: false,
                message: error,
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Simpan Header Detail PS Success",
            kode_dokumen: pUcode,
            data: body,
        });
    } catch (error) {
        console.error(error);
        return res.json({
            status: false,
            message: error.message,
            serverMessage: error.message,
        });
    } finally {
        // Always ensure to release the connection back to the pool after usage
        if (connection) {
            connection.release();
        }
    }
};
const getHPPPS = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;

    try {
        const [data] = await psModels.getHPPPS(ent, param1, param2, param3);

        res.json({
            status: true,
            message: "Get getHPPPS Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getDetailDokPS = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [dataPODetail] = await psModels.getDetailDokPS(ent, param1);
        const [dataJurnal] = await psModels.getJurnalDokPS(ent, param1);
        const modifiedDataJurnal = dataJurnal.map((item) => {
            return {
                ...item,
                tgl_dokumen:
                    item.tgl_dokumen === null
                        ? null
                        : moment(item.tgl_dokumen).format("YYYY-MM-DD HH:mm:ss"),
                tgl_valuta:
                    item.tgl_valuta === null
                        ? null
                        : moment(item.tgl_valuta).format("YYYY-MM-DD HH:mm:ss"),
                tgl_rekonsil:
                    item.tgl_rekonsil === null
                        ? null
                        : moment(item.tgl_rekonsil).format("YYYY-MM-DD HH:mm:ss"),
                tgl_update:
                    item.tgl_update === null
                        ? null
                        : moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss"),
            };
        });
        const data = { detail: dataPODetail, jurnal: modifiedDataJurnal };
        res.json({
            status: true,
            message: "Get getDetailDokPS Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const patchUpdatePS = async (req, res) => {
    let connection;
    const dbPools = await createBranchDBPools();
    const { body } = req;
    const ent = body.entitas;
    const dbEnt = await dbPools.pools[ent];
    try {
        if (!dbEnt) {
            throw new Error("Invalid 'ent' value");
        }

        connection = await dbEnt.getConnection();

        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            headerResult = await psModels.patchUpdatePS(body, dbEnt);

            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            await connection.query("ROLLBACK");

            return res.json({
                status: false,
                message: "Server Error POST",
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Edit Simpan Header Detail PS Success",
            data: body,
        });
    } catch (error) {
        console.error(error);

        return res.json({
            status: false,
            message: "Server Error POST",
            serverMessage: error.message,
        });
    } finally {
        if (connection) {
            await connection.release();
        }
    }
};

const getMasterDetailJurnalPS = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [master] = await psModels.getMasterPS(ent, param1);
        const [detail] = await psModels.getDetailPS(ent, param1);
        const [jurnal] = await psModels.getJurnalPS(ent, param1);
        const modifiedDataMaster = master.map((item) => {
            return {
                ...item,
                tgl_ps:
                    item.tgl_ps === null ? null : moment(item.tgl_ps).format("YYYY-MM-DD HH:mm:ss"),
                tgl_buku:
                    item.tgl_buku === null
                        ? null
                        : moment(item.tgl_buku).format("YYYY-MM-DD HH:mm:ss"),
                tgl_update:
                    item.tgl_update === null
                        ? null
                        : moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss"),
            };
        });

        const modifiedDataDetail = detail.map((item) => {
            return {
                ...item,
                tgl_ps:
                    item.tgl_ps === null ? null : moment(item.tgl_ps).format("YYYY-MM-DD HH:mm:ss"),
                tgl_buku:
                    item.tgl_buku === null
                        ? null
                        : moment(item.tgl_buku).format("YYYY-MM-DD HH:mm:ss"),
                tgl_update:
                    item.tgl_update === null
                        ? null
                        : moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss"),
            };
        });
        const [getDept] = await globalModels.getDept(ent);
        const modifiedDataJurnal = jurnal.map((item) => {
            const modDep = getDept.find((dept) => dept.kode_dept === item.kode_dept);

            return {
                ...item,
                department: modDep?.no_dept + "-" + modDep?.nama_dept ?? "",
                tgl_dokumen:
                    item.tgl_dokumen === null
                        ? null
                        : moment(item.tgl_dokumen).format("YYYY-MM-DD HH:mm:ss"),
                tgl_valuta:
                    item.tgl_valuta === null
                        ? null
                        : moment(item.tgl_valuta).format("YYYY-MM-DD HH:mm:ss"),
                tgl_rekonsil:
                    item.tgl_rekonsil === null
                        ? null
                        : moment(item.tgl_rekonsil).format("YYYY-MM-DD HH:mm:ss"),
                tgl_update:
                    item.tgl_update === null
                        ? null
                        : moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss"),
            };
        });
        const combinedData = {
            master: modifiedDataMaster,
            detail: modifiedDataDetail,
            jurnal: modifiedDataJurnal,
        };
        res.json({
            status: true,
            message: "Get getDetailJurnaPS Succes",
            data: combinedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
module.exports = {
    getListPenyesuaianStock,
    getListMBPS,
    postSimpanPS,
    getHPPPS,
    getDetailDokPS,
    patchUpdatePS,
    getMasterDetailJurnalPS,
    getListPenyesuaianStockFilter
};
