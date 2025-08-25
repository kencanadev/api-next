const financeModels = require("../../../models/erp/finance/index");
const globalModels = require("../../../models/erp/global/index");
const axios = require("axios");
const mysql = require("mysql2"); // Import MySQL2
const moment = require("moment");
const winston = require("winston");
const path = require("path");

const formattedDate = moment().format("DD-MM-YYYY");
const logDirectory = path.join(__dirname, "..", "..", "..", "middleware", "logs");

winston.add(
    new winston.transports.File({
        filename: path.join(logDirectory, `${formattedDate}.log`),
    })
);

const { createBranchDBPools } = require("../../../config/fasdbs");

const getDetailReimbursement = async (req, res) => {
    const { body } = req;
    try {
        const [data] = await financeModels.getDetailReimbursement(body);

        res.json({
            status: true,
            message: "Get Detail Reimbursement Succses",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const patchDetailReimbursement = async (req, res) => {
    try {
        const { body } = req;

        if (!Array.isArray(body)) {
            return res.status(400).json({
                status: false,
                message: "Invalid input format. Expected an array of objects.",
            });
        }

        const responseData = [];

        for (const item of body) {
            await financeModels.patchDetailReimbursement(item);
            responseData.push(item);
        }

        return res.status(201).json({
            status: true,
            message: "Update Detail Reimbursement Success",
            data: responseData,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            status: false,
            message: "Server Error PATCH",
            serverMessage: error.message,
        });
    }
};

const patchExportId = async (req, res) => {
    try {
        const { body } = req;
        await financeModels.patchExportId(body);

        return res.status(201).json({
            status: true,
            message: "Update ExportId Success",
            data: body,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            status: false,
            message: "Server Error PATCH",
            serverMessage: error.message,
        });
    }
};

const patchTglCair = async (req, res) => {
    try {
        const { body } = req;

        if (!Array.isArray(body)) {
            return res.status(400).json({
                status: false,
                message: "Invalid input format. Expected an array of objects.",
            });
        }

        const responseData = [];

        for (const item of body) {
            await financeModels.patchTglCair(item);
            responseData.push(item);
        }

        return res.status(201).json({
            status: true,
            message: "Update patchTglCair Success",
            data: responseData,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            status: false,
            message: "Server Error PATCH",
            serverMessage: error.message,
        });
    }
};

const getReimburs = async (req, res) => {
    const API_HRIS = process.env.URL_HRIS;
    const X_SFAPI_Account = process.env.X_SFAPI_Account;
    const X_SFAPI_AppName = process.env.X_SFAPI_AppName;
    const X_SFAPI_RSAKey = process.env.X_SFAPI_RSAKey;

    const start_date = req.query.start_date;
    const end_date = req.query.end_date;
    const entitas = req.query.entitas;
    // console.log(start_date);

    try {
        const headers = {
            "X-SFAPI-Account": X_SFAPI_Account,
            "X-SFAPI-AppName": X_SFAPI_AppName,
            "X-SFAPI-RSAKey": X_SFAPI_RSAKey,
            "Content-Type": "application/json", // Example of adding Content-Type header
            // Add other headers as needed
        };

        // console.log(headers);

        // const data = {
        //   to: body.key,
        //   priority: "high",
        //   soundName: "default",
        //   notification: {
        //     title: body.judul,
        //     body: body.pesan,
        //   },
        //   // Add other data as needed
        // };

        const response = await axios.get(`${API_HRIS}/sfapi/`, {
            params: {
                endpoint: "kencanagroup_FULL_SFReimbursementData",
                start_date: start_date,
                end_date: end_date,
                entitas: entitas,
            },
            headers: headers, // Pass headers directly in the axios request
        });
        // Process the response data
        const responseData = {
            status: true,
            message: "Get List Reimburs Sukses",
            data: response.data.RESULT, // Extract the data property from the response
        };

        res.json(responseData);
    } catch (error) {
        res.status(error.response?.status || 500).json({
            error: error.message,
            message: "Server Error",
            serverMessage: error,
        });
    }
};

const postSimpanReimbursement = async (req, res) => {
    let connection; // Variabel untuk koneksi MySQL2

    const { body } = req;
    const ent = body.entitas;
    const dbPools = await createBranchDBPools();
    const dbEnt = await dbPools.pools[ent];
    try {
        if (!dbEnt) {
            throw new Error("Entitas tidak valid");
        }

        connection = await dbEnt.getConnection();

        // Begin a transaction by executing a SQL statement
        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            // Simpan data header
            headerResult = await financeModels.postSimpanReimbursement(body, dbEnt);

            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            // Rollback the transaction if there's an error in header or detail
            await connection.query("ROLLBACK");

            winston.error(`Error : ${error.message}`);
            return res.status(500).json({
                status: false,
                message: "Server Error POST",
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Simpan Header Detail Reimbursement Success",
            data: body,
        });
    } catch (error) {
        console.error(error);

        winston.error(`Error : ${error.message}`);
        return res.status(500).json({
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

const postSimpanReimbursementLoan = async (req, res) => {
    let connection; // Variabel untuk koneksi MySQL2

    const { body } = req;
    const ent = body.entitas;
    const dbPools = await createBranchDBPools();
    const dbEnt = await dbPools.pools[ent];

    try {
        if (!dbEnt) {
            throw new Error("Entitas tidak valid");
        }

        connection = await dbEnt.getConnection();

        // Begin a transaction by executing a SQL statement
        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            // Simpan data header
            headerResult = await financeModels.postSimpanReimbursementLoan(body, dbEnt);

            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            // Rollback the transaction if there's an error in header or detail
            await connection.query("ROLLBACK");

            winston.error(`Error : ${error.message}`);
            return res.status(500).json({
                status: false,
                message: "Server Error POST",
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Simpan Header Detail postSimpanReimbursementLoan Success",
            data: body,
        });
    } catch (error) {
        console.error(error);

        winston.error(`Error : ${error.message}`);
        return res.status(500).json({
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

const postSimpanReimbursementLoanDuty = async (req, res) => {
    let connection; // Variabel untuk koneksi MySQL2

    const { body } = req;
    const ent = body.entitas;
    const dbPools = await createBranchDBPools();
    const dbEnt = await dbPools.pools[ent];

    try {
        if (!dbEnt) {
            throw new Error("Invalid 'ent' value");
        }

        connection = await dbEnt.getConnection();

        // Begin a transaction by executing a SQL statement
        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            // Simpan data header
            headerResult = await financeModels.postSimpanReimbursementLoanDuty(body, dbEnt);

            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            // Rollback the transaction if there's an error in header or detail
            await connection.query("ROLLBACK");

            winston.error(`Error : ${error.message}`);
            return res.status(500).json({
                status: false,
                message: "Server Error POST",
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Simpan Header Detail postSimpanReimbursementLoanDuty Success",
            data: body,
        });
    } catch (error) {
        console.error(error);

        winston.error(`Error : ${error.message}`);
        return res.status(500).json({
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

const getLoanDuty = async (req, res) => {
    const API_HRIS = process.env.URL_HRIS;
    const X_SFAPI_Account = process.env.X_SFAPI_Account;
    const X_SFAPI_AppName = process.env.X_SFAPI_AppName;
    const X_SFAPI_RSAKey = process.env.X_SFAPI_RSAKey;

    const start_date = req.query.start_date;
    const end_date = req.query.end_date;
    const entitas = req.query.entitas;
    const endpoint = req.query.endpoint;

    // console.log(start_date);

    try {
        const headers = {
            "X-SFAPI-Account": X_SFAPI_Account,
            "X-SFAPI-AppName": X_SFAPI_AppName,
            "X-SFAPI-RSAKey": X_SFAPI_RSAKey,
            "Content-Type": "application/json", // Example of adding Content-Type header
            // Add other headers as needed
        };

        // console.log(headers);

        // const data = {
        //   to: body.key,
        //   priority: "high",
        //   soundName: "default",
        //   notification: {
        //     title: body.judul,
        //     body: body.pesan,
        //   },
        //   // Add other data as needed
        // };

        const response = await axios.get(`${API_HRIS}/sfapi/`, {
            params: {
                endpoint: endpoint,
                start_date: start_date,
                end_date: end_date,
                entitas: entitas,
            },
            headers: headers, // Pass headers directly in the axios request
        });
        // Process the response data
        const responseData = {
            status: true,
            message: "Get List Loan dan Duty Sukses",
            data: response.data.RESULT, // Extract the data property from the response
        };

        res.json(responseData);
    } catch (error) {
        res.status(error.response?.status || 500).json({
            error: error.message,
            message: "Server Error",
            serverMessage: error,
        });
    }
};
const getListPHU = async (req, res) => {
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
    try {
        const data = await financeModels.getListPHU(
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
            param15
        );
        const modifiedData = data.map((item) => {
            const tgl_dokumenFormattedDate =
                item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format("YYYY-MM-DD HH:mm:ss");
            const tgl_valutaFormattedDate =
                item.tgl_valuta === null ? null : moment(item.tgl_valuta).format("YYYY-MM-DD HH:mm:ss");
            const tgl_pengakuanFormattedDate =
                item.tgl_pengakuan === null ? null : moment(item.tgl_pengakuan).format("YYYY-MM-DD HH:mm:ss");
            const tgl_trxdokumenFormattedDate =
                item.tgl_trxdokumen === null ? null : moment(item.tgl_trxdokumen).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_dokumen: tgl_dokumenFormattedDate,
                tgl_valuta: tgl_valutaFormattedDate,
                tgl_pengakuan: tgl_pengakuanFormattedDate,
                tgl_trxdokumen: tgl_trxdokumenFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getListPHU Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getDetaiDataFaktur = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;

    try {
        const [data] = await financeModels.getDetaiDataFaktur(ent, param1, param2);
        const modifiedData = data.map((item) => {
            const tgl_fbFormattedDate = moment(item.tgl_fb).format("YYYY-MM-DD");
            const tgl_jtFormattedDate = moment(item.tgl_jt).format("YYYY-MM-DD");
            return {
                ...item,
                tgl_fb: tgl_fbFormattedDate,
                tgl_jt: tgl_jtFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getDetaiDataFaktur Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getDetaiDataJurnal = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await financeModels.getDetaiDataJurnal(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_dokumenFormattedDate = moment(item.tgl_dokumen).format("YYYY-MM-DD HH:mm:ss");
            const tgl_valutaFormattedDate =
                item.tgl_valuta === null ? null : moment(item.tgl_valuta).format("YYYY-MM-DD HH:mm:ss");
            const tgl_rekonsilFormattedDate =
                item.tgl_rekonsil === null ? null : moment(item.tgl_rekonsil).format("YYYY-MM-DD HH:mm:ss");
            const tgl_updateFormattedDate = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_dokumen: tgl_dokumenFormattedDate,
                tgl_valuta: tgl_valutaFormattedDate,
                tgl_rekonsil: tgl_rekonsilFormattedDate,
                tgl_update: tgl_updateFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getDetaiDataJurnal Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getDaftarAkunPHU = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await financeModels.getDaftarAkunPHU(ent, param1);

        res.json({
            status: true,
            message: "Get getDaftarAkunPHU Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getDaftarSupplierPHU = async (req, res) => {
    const ent = req.query.entitas;

    try {
        const [data] = await financeModels.getDaftarSupplierPHU(ent);

        res.json({
            status: true,
            message: "Get getDaftarSupplierPHU Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getDaftarUangMukaPHU = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await financeModels.getDaftarUangMukaPHU(ent, param1);

        res.json({
            status: true,
            message: "Get getDaftarUangMukaPHU Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getDetailNoFakturPHU = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;

    try {
        const [data] = await financeModels.getDetailNoFakturPHU(ent, param1, param2, param3, param4);
        const modifiedData = data.map((item) => {
            const tgl_fbFormattedDate = item.tgl_fb === null ? null : moment(item.tgl_fb).format("YYYY-MM-DD HH:mm:ss");
            const tgl_jtFormattedDate = item.tgl_jt === null ? null : moment(item.tgl_jt).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_fb: tgl_fbFormattedDate,
                tgl_jt: tgl_jtFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getDetailNoFakturPHU Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListAkunKeuangan = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await financeModels.getListAkunKeuangan(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_dokumenFormattedDate =
                item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format("YYYY-MM-DD HH:mm:ss");
            const tgl_valutaFormattedDate =
                item.tgl_valuta === null ? null : moment(item.tgl_valuta).format("YYYY-MM-DD HH:mm:ss");
            const tgl_updateFormattedDate =
                item.tgl_update === null ? null : moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            const tgl_approvedFormattedDate =
                item.tgl_approved === null ? null : moment(item.tgl_approved).format("YYYY-MM-DD HH:mm:ss");
            const tgl_pengakuanFormattedDate =
                item.tgl_pengakuan === null ? null : moment(item.tgl_pengakuan).format("YYYY-MM-DD HH:mm:ss");
            const tgl_TTPFormattedDate = item.tgl_TTP === null ? null : moment(item.tgl_TTP).format("YYYY-MM-DD");
            const tgl_setorgiroFormattedDate =
                item.tgl_setorgiro === null ? null : moment(item.tgl_setorgiro).format("YYYY-MM-DD HH:mm:ss");
            const tgl_trxdokumenFormattedDate =
                item.tgl_trxdokumen === null ? null : moment(item.tgl_trxdokumen).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_dokumen: tgl_dokumenFormattedDate,
                tgl_valuta: tgl_valutaFormattedDate,
                tgl_update: tgl_updateFormattedDate,
                tgl_approved: tgl_approvedFormattedDate,
                tgl_pengakuan: tgl_pengakuanFormattedDate,
                tgl_TTP: tgl_TTPFormattedDate,
                tgl_setorgiro: tgl_setorgiroFormattedDate,
                tgl_trxdokumen: tgl_trxdokumenFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getListAkunKeuangan Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const postSimpanPHU = async (req, res) => {
    const dbPools = await createBranchDBPools();
    let pUcode;
    let connection;
    const { body } = req;
    const ent = body.entitas;
    const dbEnt = await dbPools.pools[ent];
    try {
        if (!dbEnt) {
            throw new Error("Invalid 'ent' value");
        }
        connection = await dbEnt.getConnection();

        // Begin a transaction by executing a SQL statement
        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            const [result] = await globalModels.getSp_GenerateUcode(ent, "BB");

            pUcode = result[0]["@pUcode"];

            // Simpan data header
            headerResult = await financeModels.postSimpanPHU(
                body,
                dbEnt,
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
                message: error.message,
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Simpan Header Detail SJ Success",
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
            await connection.release();
        }
    }
};
const patchUpdatePHU = async (req, res) => {
    let connection;
    const dbPools = await createBranchDBPools();
    const { body } = req;
    const ent = body.entitas;
    const dbEnt = dbPools.pools[ent];
    try {
        if (!dbEnt) {
            throw new Error("Entitas tidak valid");
        }

        connection = await dbEnt.getConnection();

        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            headerResult = await financeModels.patchUpdatePHU(body, dbEnt);

            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            await connection.query("ROLLBACK");

            return res.json({
                status: false,
                message: error.message,
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Edit Simpan Header Detail PHU Success",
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
        if (connection) {
            connection.release();
        }
    }
};
const getListEditPHU = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;

    try {
        const [master] = await financeModels.getListMasterEdit(ent, param2);
        const [detail] = await financeModels.getListDetailEdit(ent, param1, param2, param3);
        const [jurnal] = await financeModels.getListJurnalEdit(ent, param2, param4);

        const modifiedMaster = master.map((item) => {
            const tgl_dokumenFormattedDate =
                item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format("YYYY-MM-DD HH:mm:ss");
            const tgl_valutaFormattedDate =
                item.tgl_valuta === null ? null : moment(item.tgl_valuta).format("YYYY-MM-DD HH:mm:ss");
            const tgl_updateFormattedDate =
                item.tgl_update === null ? null : moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            const tgl_approvedFormattedDate =
                item.tgl_approved === null ? null : moment(item.tgl_approved).format("YYYY-MM-DD HH:mm:ss");
            const tgl_pengakuanFormattedDate =
                item.tgl_pengakuan === null ? null : moment(item.tgl_pengakuan).format("YYYY-MM-DD HH:mm:ss");
            const tgl_TTPFormattedDate = item.tgl_TTP === null ? null : moment(item.tgl_TTP).format("YYYY-MM-DD");
            const tgl_setorgiroFormattedDate =
                item.tgl_setorgiro === null ? null : moment(item.tgl_setorgiro).format("YYYY-MM-DD HH:mm:ss");
            const tgl_trxdokumenFormattedDate =
                item.tgl_trxdokumen === null ? null : moment(item.tgl_trxdokumen).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_dokumen: tgl_dokumenFormattedDate,
                tgl_valuta: tgl_valutaFormattedDate,
                tgl_update: tgl_updateFormattedDate,
                tgl_approved: tgl_approvedFormattedDate,
                tgl_pengakuan: tgl_pengakuanFormattedDate,
                tgl_TTP: tgl_TTPFormattedDate,
                tgl_setorgiro: tgl_setorgiroFormattedDate,
                tgl_trxdokumen: tgl_trxdokumenFormattedDate,
            };
        });
        const modifiedDetail = detail.map((item) => {
            return {
                ...item,
                tgl_fb: item.tgl_fb === null ? null : moment(item.tgl_fb).format("YYYY-MM-DD HH:mm:ss"),
                tgl_jt: item.tgl_jt === null ? null : moment(item.tgl_jt).format("YYYY-MM-DD HH:mm:ss"),
            };
        });
        const modifiedJurnal = jurnal.map((item) => {
            return {
                ...item,
                tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format("YYYY-MM-DD HH:mm:ss"),
                tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format("YYYY-MM-DD HH:mm:ss"),
                tgl_rekonsil:
                    item.tgl_rekonsil === null ? null : moment(item.tgl_rekonsil).format("YYYY-MM-DD HH:mm:ss"),
                tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss"),
            };
        });
        const mergedData = { master: modifiedMaster, detail: modifiedDetail, jurnal: modifiedJurnal };
        res.json({
            status: true,
            message: "Get getListEditPHU Succes",
            data: mergedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getNoWarkat = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;

    try {
        const [data] = await financeModels.getNoWarkat(ent, param1, param2);

        res.json({
            status: true,
            message: "Get getNoWarkat Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const postStatusWarkatPHU = async (req, res) => {
    let connection;
    const dbPools = await createBranchDBPools();
    const { body } = req;
    const ent = body.entitas;
    const dbEnt = dbPools.pools[ent];
    try {
        if (!dbEnt) {
            throw new Error("Entitas tidak valid");
        }

        connection = await dbEnt.getConnection();

        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            headerResult = await financeModels.postStatusWarkatPHU(body, dbEnt);

            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            await connection.query("ROLLBACK");

            return res.json({
                status: false,
                message: error.message,
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Edit Simpan Header Detail PHU Success",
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
        if (connection) {
            connection.release();
        }
    }
};

const patchFakturPHU = async (req, res) => {
    const entitas = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    try {
        await financeModels.updatePelunasanFaktur(entitas, param1, param2);
        await financeModels.updateStatusFaktur(entitas, param1);

        res.status(200).json({
            status: true,
            message: "Update Pelunasan dan Status Faktur Berhasil",
        });
    } catch (error) {
        res.status(500).json({
            status: false,
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
module.exports = {
    getDetailReimbursement,
    patchDetailReimbursement,
    getReimburs,
    patchExportId,
    patchTglCair,
    postSimpanReimbursement,
    postSimpanReimbursementLoan,
    postSimpanReimbursementLoanDuty,
    getLoanDuty,
    getListPHU,
    getDetaiDataFaktur,
    getDetaiDataJurnal,
    getDaftarAkunPHU,
    getDaftarSupplierPHU,
    getDaftarUangMukaPHU,
    getDetailNoFakturPHU,
    getListAkunKeuangan,
    postSimpanPHU,
    patchUpdatePHU,
    getListEditPHU,
    getNoWarkat,
    postStatusWarkatPHU,
    patchFakturPHU,
};
