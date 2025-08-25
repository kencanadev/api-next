const ppModels = require("../../../../models/erp/pengadaan/pp/index");
const globalModels = require("../../../../models/erp/global/index");
const axios = require("axios");
const moment = require("moment");

const {
    dbPool,
    dbPool999,
    dbPoolSales,
    xdbPool911,
    dbPoolFasdbs,
    dbPool100,
    dbPool114,
    dbPool102,
    dbPool103,
    dbPool104,
    dbPool105,
    dbPool106,
    dbPool107,
    dbPool109,
    dbPool110,
    dbPool111,
    dbPool112,
    dbPool113,
    dbPool116,
    dbPool118,
    dbPool119,
    dbPool120,
    dbPool121,
    dbPool122,
    dbPool300,
    dbPool302,
    dbPool303,
    dbPool800,
    dbPool898,
    dbPool201,
} = require("../../../../../src/config/database");
const { createBranchDBPools } = require("../../../../config/fasdbs");

const dbPools = {
    99999: dbPool999,
    911: xdbPool911,
    100: dbPool100,
    102: dbPool102,
    114: dbPool114,
    103: dbPool103,
    104: dbPool104,
    105: dbPool105,
    106: dbPool106,
    107: dbPool107,
    109: dbPool109,
    110: dbPool110,
    111: dbPool111,
    112: dbPool112,
    113: dbPool113,
    116: dbPool116,
    118: dbPool118,
    119: dbPool119,
    120: dbPool120,
    121: dbPool121,
    122: dbPool122,
    300: dbPool300,
    302: dbPool302,
    303: dbPool303,
    800: dbPool800,
    898: dbPool898,
    999: dbPool999,
    201: dbPool201,
};

const getListPP = async (req, res) => {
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
        const [data] = await ppModels.getListPP(ent, param1, param2, param3, param4, param5, param6, param7, param8);

        const modifiedData = data.map((item) => {
            const formattedDate = moment(item.tgl_pp).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate2 = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate3 = moment(item.tgl_approval).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_pp: formattedDate,
                tgl_update: formattedDate2,
                tgl_approval: formattedDate3,
            };
        });

        res.json({
            status: true,
            message: "Get getListPP Success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListPPFilter = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;
    const param5 = req.query.param5;
    const param6 = req.query.param6;
    const param7 = req.query.param7;
    const param8 = req.query.param8;
    const param9 = req.query.param9;
    try {
        const [data] = await ppModels.getListPPFilter(ent, param1, param2, param3, param4, param5, param6, param7, param8, param9);

        const modifiedData = data.map((item) => {
            const formattedDate = moment(item.tgl_pp).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate2 = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate3 = moment(item.tgl_approval).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_pp: formattedDate,
                tgl_update: formattedDate2,
                tgl_approval: formattedDate3,
            };
        });

        res.json({
            status: true,
            message: "Get getListPP Success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListPPHeader = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await ppModels.getListPPHeader(ent, param1);

        const modifiedData = data.map((item) => {
            const formattedDate = moment(item.tgl_pp).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate2 = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate3 = moment(item.tgl_approval).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_pp: formattedDate,
                tgl_update: formattedDate2,
                tgl_approval: formattedDate3,
            };
        });

        res.json({
            status: true,
            message: "Get getListPPHeader Success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListPPDetail = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await ppModels.getListPPDetail(ent, param1);

        const modifiedData = data.map((item) => {
            const formattedDate = moment(item.tgl_pp).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate2 = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate3 = moment(item.tgl_approval).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate4 = moment(item.tgl_butuh).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_pp: formattedDate,
                tgl_update: formattedDate2,
                tgl_approval: formattedDate3,
                tgl_butuh: formattedDate4,
            };
        });

        res.json({
            status: true,
            message: "Get getListPPDetail Success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListPPHeaderDetail = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await ppModels.getListPPHeader(ent, param1);
        const [detail] = await ppModels.getListPPDetail(ent, param1);

        const modifiedData = data.map((item) => {
            const formattedDate = moment(item.tgl_pp).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate2 = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate3 = moment(item.tgl_approval).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_pp: formattedDate,
                tgl_update: formattedDate2,
                tgl_approval: formattedDate3,
                detail: detail,
            };
        });

        res.json({
            status: true,
            message: "Get getListPPHeader Success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const postSimpanPP = async (req, res) => {
    let connection; // Variabel untuk koneksi MySQL2

    const { body } = req;
    const ent = body.entitas;

    try {
        const dbPools = await createBranchDBPools();
        const dbEnt = dbPools.pools[ent];

        if (!dbEnt) {
            throw new Error("Invalid 'ent' value");
        }

        connection = await dbEnt.getConnection();

        // Begin a transaction by executing a SQL statement
        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            const [result] = await globalModels.getSp_GenerateUcode(ent, "PP");

            pUcode = result[0]["@pUcode"];
            // Simpan data header
            headerResult = await ppModels.postSimpanPP(body, dbEnt, dbPoolSales, pUcode);

            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            // Rollback the transaction if there's an error in header or detail
            await connection.query("ROLLBACK");

            return res.json({
                status: false,
                message: "Server Error POST",
                serverMessage: error.message,
            });
        }
        // const modifiedData = body.map((item) => {
        //     return {
        //         ...item,
        //         kode_pp: pUcode,
        //     };
        // });
        return res.status(201).json({
            status: true,
            message: "Simpan Header Detail PP Success",
            kode_dokumen: pUcode,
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
        // Always ensure to release the connection back to the pool after usage
        if (connection) {
            connection.release();
        }
    }
};

const patchEditSimpanPP = async (req, res) => {
    let connection;

    const { body } = req;
    const ent = body.entitas;

    try {
        const dbPools = await createBranchDBPools();
        const dbEnt = dbPools.pools[ent];

        if (!dbEnt) {
            throw new Error("Invalid 'ent' value");
        }

        connection = await dbEnt.getConnection();

        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            headerResult = await ppModels.patchEditSimpanPP(body, dbEnt, dbPoolSales);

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
            message: "Edit Simpan Header Detail PP Success",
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
            connection.release();
        }
    }
};

const get_DetailPP_Print = async (req, res) => {
    try {
        // Masukkan request parameter
        const [data] = await ppModels.get_DetailPP_Print(req.query.entitas, req.query.param1);

        const modifiedData = data.map((item) => {
            const formattedDate = moment(item.tgl_pp).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate2 = moment(item.tgl_butuh).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_pp: formattedDate,
                tgl_butuh: formattedDate2,
            };
        });

        res.json({
            status: true,
            message: "Get get_DetailPP_Print success",
            entitas: req.query.entitas,
            nama_entitas: data[0].nama_prsh,
            alamat1: data[0].alamat1,
            alamat2: data[0].alamat2,
            alamat3: data[0].alamat3,
            no_dokumen: data[0].no_pp,
            tgl_dokumen: data[0].tgl_pp,
            dokumen: data[0].dokumen,
            keterangan: data[0].keterangan,
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error GET",
            serverMessage: error.message,
        });
    }
};

const get_DaftarPP_Print = async (req, res) => {
    try {
        // Masukkan request parameter
        const [data] = await ppModels.get_DaftarPP_Print(req.query.entitas, req.query.param1, req.query.param2);

        const modifiedData = data.map((item) => {
            const formattedDate = moment(item.tgl_pp).format("YYYY-MM-DD HH:mm:ss");
            const formattedDate2 = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_pp: formattedDate,
                tgl_update: formattedDate2,
            };
        });

        res.json({
            status: true,
            message: "Get get_DaftarPP_Print success",
            entitas: req.query.entitas,
            nama_entitas: data[0].nama_prsh,
            alamat1: data[0].alamat1,
            alamat2: data[0].alamat2,
            alamat3: data[0].alamat3,
            tgl_awal: data[0].tgl_awal,
            tgl_akhir: data[0].tgl_akhir,

            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error GET",
            serverMessage: error.message,
        });
    }
};
const patchSimpanDetailPP = async (req, res) => {
    let connection;

    const { body } = req;
    const ent = body.entitas;

    try {
        const dbPools = await createBranchDBPools();
        const dbEnt = dbPools.pools[ent];

        if (!dbEnt) {
            throw new Error("Invalid 'ent' value");
        }

        connection = await dbEnt.getConnection();

        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            headerResult = await ppModels.patchSimpanDetailPP(body, dbEnt);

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
            message: "Edit Simpan Header Detail PP Success",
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
            connection.release();
        }
    }
};
module.exports = {
    getListPP,
    getListPPHeader,
    getListPPDetail,
    getListPPHeaderDetail,
    postSimpanPP,
    patchEditSimpanPP,
    get_DetailPP_Print,
    get_DaftarPP_Print,
    patchSimpanDetailPP,
    getListPPFilter,
};
