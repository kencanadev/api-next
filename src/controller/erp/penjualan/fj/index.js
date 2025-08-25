const fjModels = require("../../../../models/erp/penjualan/fj/index");
const globalModels = require("../../../../models/erp/global/index");
const axios = require("axios");
const moment = require("moment");
const { createBranchDBPools } = require("../../../../config/fasdbs");

const get_ListFJ = async (req, res) => {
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
    const param10 = req.query.param10;
    const param11 = req.query.param11;
    const param12 = req.query.param12;
    const param13 = req.query.param13;
    const param14 = req.query.param14;
    const param15 = req.query.param15;
    const param16 = req.query.param16;
    const param17 = req.query.param17;
    const param18 = req.query.param18;
    const param19 = req.query.param19;
    const param20 = req.query.param20;
    const param21 = req.query.param21;
    const param22 = req.query.param22;

    try {
        const [data] = await fjModels.get_ListFJ(
            ent,
            param1,
            param2,
            param3,
            param4,
            param5,
            param6,
            param7,
            param8,
            param9,
            param10,
            param11,
            param12,
            param13,
            param14,
            param15,
            param16,
            param17,
            param18,
            param19,
            param20,
            param21,
            param22
        );

        const modifiedData = data.map((item) => {
            return {
                ...item,
                tgl_fj: moment(item.tgl_fj).format("YYYY-MM-DD HH:mm:ss"),
                tgl_buku: moment(item.tgl_buku).format("YYYY-MM-DD HH:mm:ss"),
                tgl_kirim: moment(item.tgl_kirim).format("YYYY-MM-DD HH:mm:ss"),
                tgl_update: moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss"),
                tgl_trxfj: moment(item.tgl_trxfj).format("YYYY-MM-DD HH:mm:ss"),
            };
        });

        res.json({
            status: true,
            message: "Get data FJ success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error GET",
            serverMessage: error.message,
        });
    }
};

const get_ListFJ2 = async (req, res) => {
    try {
        // Decode Base64
        const param = JSON.parse(atob(req.query.cmd));
        // Masukkan request parameter
        const [data] = await fjModels.get_ListFJ2(param.entitas, param.where, param.limit);

        const modifiedData = data.map((item) => {
            return {
                ...item,
                tgl_fj: moment(item.tgl_fj).format("YYYY-MM-DD HH:mm:ss"),
                tgl_buku: moment(item.tgl_buku).format("YYYY-MM-DD HH:mm:ss"),
                tgl_kirim: moment(item.tgl_kirim).format("YYYY-MM-DD HH:mm:ss"),
                tgl_update: moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss"),
                tgl_trxfj: moment(item.tgl_trxfj).format("YYYY-MM-DD HH:mm:ss"),
            };
        });

        res.json({
            status: true,
            message: "Get data FJ success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error GET",
            serverMessage: error.message,
        });
    }
};

const get_HeaderFJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await fjModels.get_HeaderFJ(ent, param1);

        const modifiedData = data.map((item) => {
            return {
                ...item,
                tgl_fj: moment(item.tgl_fj).format("YYYY-MM-DD HH:mm:ss"),
                tgl_buku: moment(item.tgl_buku).format("YYYY-MM-DD HH:mm:ss"),
                tgl_kirim: moment(item.tgl_kirim).format("YYYY-MM-DD HH:mm:ss"),
                tgl_update: moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss"),
                tgl_trxfj: moment(item.tgl_trxfj).format("YYYY-MM-DD HH:mm:ss"),
                tgl_limpahan: moment(item.tgl_limpahan).format("YYYY-MM-DD HH:mm:ss"),
            };
        });

        res.json({
            status: true,
            message: "Get data header FJ success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error GET",
            serverMessage: error.message,
        });
    }
};

const get_DetailFJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await fjModels.get_DetailFJ(ent, param1);

        const modifiedData = data.map((item) => {
            return {
                ...item,
                tgl_sj: moment(item.tgl_sj).format("YYYY-MM-DD HH:mm:ss"),
            };
        });

        res.json({
            status: true,
            message: "Get data detail FJ success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error GET",
            serverMessage: error.message,
        });
    }
};

const get_SJ2FJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await fjModels.get_SJ2FJ(ent, param1);

        const modifiedData = data.map((item) => {
            return {
                ...item,
                tgl_dok: moment(item.tgl_dok).format("YYYY-MM-DD HH:mm:ss"),
            };
        });

        res.json({
            status: true,
            message: "Get data detail SJ 2 FJ success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error GET",
            serverMessage: error.message,
        });
    }
};

const get_SJ2FJHeader = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await fjModels.get_SJ2FJHeader(ent, param1);

        const modifiedData = data.map((item) => {
            return {
                ...item,
                tgl_sj: moment(item.tgl_sj).format("YYYY-MM-DD HH:mm:ss"),
                tgl_update: moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss"),
                tgl_trxsj: moment(item.tgl_trxsj).format("YYYY-MM-DD HH:mm:ss"),
            };
        });

        res.json({
            status: true,
            message: "Get data SJ2FJ header success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error GET",
            serverMessage: error.message,
        });
    }
};

const get_SJ2FJDetail = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await fjModels.get_SJ2FJDetail(ent, param1);

        const modifiedData = data.map((item) => {
            return {
                ...item,
            };
        });

        res.json({
            status: true,
            message: "Get data SJ2FJ detail success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error GET",
            serverMessage: error.message,
        });
    }
};
const postSimpanFJ = async (req, res) => {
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
            const [result] = await globalModels.getSp_GenerateUcode(ent, "FJ");

            pUcode = result[0]["@pUcode"];
            // Simpan data header
            headerResult = await fjModels.postSimpanFJ(
                dbEnt,
                body,
                // dbPoolSales,
                pUcode
            );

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
            message: "Simpan Header Detail SPM Success",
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

const getHistoryBayarFJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await fjModels.getHistoryBayarFJ(ent, param1);

        const modifiedData = data.map((item) => {
            const tgl_dokumenFormattedDate = moment(item.tgl_dokumen).format("YYYY-MM-DD HH:mm:ss");
            const tgl_tempoFormattedDate =
                item.tgl_tempo === null
                    ? null
                    : moment(item.tgl_tempo).format("YYYY-MM-DD HH:mm:ss");
            const tgl_realFormattedDate =
                item.tgl_real === null ? null : moment(item.tgl_real).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_dokumen: tgl_dokumenFormattedDate,
                tgl_tempo: tgl_tempoFormattedDate,
                tgl_real: tgl_realFormattedDate,
            };
        });

        res.json({
            status: true,
            message: "Get getHistoryBayarFJ success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error GET",
            serverMessage: error.message,
        });
    }
};
const getDetailJurnal = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await fjModels.getDetailJurnal(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_dokumenFormattedDate = moment(item.tgl_dokumen).format("YYYY-MM-DD HH:mm:ss");
            const tgl_valutaFormattedDate =
                item.tgl_valuta === null
                    ? null
                    : moment(item.tgl_valuta).format("YYYY-MM-DD HH:mm:ss");
            const tgl_rekonsilFormattedDate =
                item.tgl_rekonsil === null
                    ? null
                    : moment(item.tgl_rekonsil).format("YYYY-MM-DD HH:mm:ss");
            const tgl_updateFormattedDate =
                item.tgl_update === null
                    ? null
                    : moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_dokumen: tgl_dokumenFormattedDate,
                tgl_valuta: tgl_valutaFormattedDate,
                tgl_update: tgl_updateFormattedDate,
                tgl_rekonsil: tgl_rekonsilFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getDetailJurnal Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const patchUpdateFJ = async (req, res) => {
    let connection; // Variabel untuk koneksi MySQL2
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
            headerResult = await fjModels.patchUpdateFJ(dbEnt, body);

            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            // Rollback the transaction if there's an error in header or detail
            await connection.query("ROLLBACK");

            return res.json({
                status: false,
                // message: 'Gagal Melakukan Update',
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Edit Header Detail FJ Success",
            data: body,
        });
    } catch (error) {
        console.error(error);
        return res.json({
            status: false,
            // message: 'Gagal Melakukan Update',
            serverMessage: error.message,
        });
    } finally {
        // Always ensure to release the connection back to the pool after usage
        if (connection) {
            connection.release();
        }
    }
};
const patchUpdateBDFJ = async (req, res) => {
    let connection; // Variabel untuk koneksi MySQL2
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
            headerResult = await fjModels.patchUpdateBDFJ(dbEnt, body);

            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            // Rollback the transaction if there's an error in header or detail
            await connection.query("ROLLBACK");

            return res.json({
                status: false,
                message: "Gagal Melakukan Update",
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Edit Header Detail FJ Success",
            data: body,
        });
    } catch (error) {
        console.error(error);
        return res.json({
            status: false,
            message: "Gagal Melakukan Update",
            serverMessage: error.message,
        });
    } finally {
        // Always ensure to release the connection back to the pool after usage
        if (connection) {
            connection.release();
        }
    }
};
const patchGantiSalesmanFJ1 = async (req, res) => {
    let connection; // Variabel untuk koneksi MySQL2
    const dbPools = await createBranchDBPools();
    const { body } = req;
    const ent = Array.isArray(body) ? body[0].entitas : body.entitas;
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
            headerResult = await fjModels.patchGantiSalesmanFJ1(dbEnt, body);

            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            // Rollback the transaction if there's an error in header or detail
            await connection.query("ROLLBACK");

            return res.json({
                status: false,
                message: "Gagal Melakukan Update",
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Edit Header Detail FJ Success",
            data: body,
        });
    } catch (error) {
        console.error(error);
        return res.json({
            status: false,
            message: "Gagal Melakukan Update",
            serverMessage: error.message,
        });
    } finally {
        // Always ensure to release the connection back to the pool after usage
        if (connection) {
            connection.release();
        }
    }
};
const patchGantiSalesmanFJ2 = async (req, res) => {
    let connection; // Variabel untuk koneksi MySQL2
    const dbPools = await createBranchDBPools();
    const { body } = req;
    const ent = Array.isArray(body) ? body[0].entitas : body.entitas;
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
            headerResult = await fjModels.patchGantiSalesmanFJ2(dbEnt, body);

            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            // Rollback the transaction if there's an error in header or detail
            await connection.query("ROLLBACK");

            return res.json({
                status: false,
                message: "Gagal Melakukan Update",
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Edit Header Detail FJ Success",
            data: body,
        });
    } catch (error) {
        console.error(error);
        return res.json({
            status: false,
            message: "Gagal Melakukan Update",
            serverMessage: error.message,
        });
    } finally {
        // Always ensure to release the connection back to the pool after usage
        if (connection) {
            connection.release();
        }
    }
};

const getListGantiSalesman = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;
    const param5 = req.query.param5;

    try {
        const [data] = await fjModels.getListGantiSalesman(
            ent,
            param1,
            param2,
            param3,
            param4,
            param5
        );
        const modifiedData = data.map((item) => {
            const tgl_fjFormattedDate = moment(item.tgl_fj).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_fj: tgl_fjFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getListGantiSalesman Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListSalesmanTransaksidanAktualFJ = async (req, res) => {
    const ent = req.query.entitas;
    try {
        const [data] = await fjModels.getListSalesmanTransaksidanAktualFJ(ent);

        res.json({
            status: true,
            message: "Get getListSalesmanTransaksidanAktualFJ Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const patchUpdateTerminCetakFJ = async (req, res) => {
    let connection; // Variabel untuk koneksi MySQL2
    const dbPools = await createBranchDBPools();
    const { body } = req;
    const ent = Array.isArray(body) ? body[0].entitas : body.entitas;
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
            headerResult = await fjModels.patchUpdateTerminCetakFJ(dbEnt, body);

            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            // Rollback the transaction if there's an error in header or detail
            await connection.query("ROLLBACK");

            return res.json({
                status: false,
                message: "Gagal Melakukan Update",
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Update Termin Cetak FJ Success",
            data: body,
        });
    } catch (error) {
        console.error(error);
        return res.json({
            status: false,
            message: "Gagal Melakukan Update",
            serverMessage: error.message,
        });
    } finally {
        // Always ensure to release the connection back to the pool after usage
        if (connection) {
            connection.release();
        }
    }
};

const getPenyesuaianStock = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;
    const param5 = req.query.param5;
    try {
        const [data] = await fjModels.getPenyesuaianStock(
            ent,
            param1,
            param2,
            param3,
            param4,
            param5
        );

        res.json({
            status: true,
            message: "Get getPenyesuaianStock Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
module.exports = {
    get_ListFJ,
    get_ListFJ2,
    get_HeaderFJ,
    get_DetailFJ,
    get_SJ2FJ,
    get_SJ2FJHeader,
    get_SJ2FJDetail,
    postSimpanFJ,
    getHistoryBayarFJ,
    getDetailJurnal,
    patchUpdateFJ,
    patchUpdateBDFJ,
    patchGantiSalesmanFJ1,
    patchGantiSalesmanFJ2,
    getListGantiSalesman,
    getListSalesmanTransaksidanAktualFJ,
    patchUpdateTerminCetakFJ,
    getPenyesuaianStock,
};
