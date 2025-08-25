const spmModels = require("../../../../models/erp/penjualan/spm/index");
const moment = require("moment");
const globalModels = require("../../../../models/erp/global/index");
const { createBranchDBPools } = require("../../../../config/fasdbs");
const getListSPM = async (req, res) => {
    const ent = req.query.entitas;
    const paramLimit = req.query.paramLimit;
    const params = [
        req.query.param1,
        req.query.param2,
        req.query.param3,
        req.query.param4,
        req.query.param5,
        req.query.param6,
        req.query.param7,
        req.query.param8,
        req.query.param9,
        req.query.param10,
        req.query.param11,
        req.query.param12,
        req.query.param13,
        req.query.param14,
        req.query.param15,
    ];

    try {
        const [data] = await spmModels.getListSPM(ent, paramLimit, ...params);
        const [info] = await globalModels.getInfo(ent);
        const modifiedData = data.map((item, index) => {
            const tgl_kirimFormattedDate = moment(item.tgl_kirim).format("YYYY-MM-DD");
            const tgl_doFormattedDate = moment(item.tgl_do).format("YYYY-MM-DD HH:mm:ss");
            const tgl_updateFormattedDate = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_kirim: tgl_kirimFormattedDate,
                tgl_do: tgl_doFormattedDate,
                tgl_update: tgl_updateFormattedDate,
                line_num: index + 1,
            };
        });
        res.json({
            status: true,
            message: "Get List SPM-DO Succses",
            data_NamaPrsh: info[0].nama_divisi,
            data_Tanggal:
                params[1] === "all"
                    ? moment().format("LL") + " s/d " + moment().endOf("month").format("LL")
                    : moment(params[1]).format("LL") +
                      " s/d " +
                      (params[2] === "all"
                          ? moment(params[1]).endOf("month").format("LL")
                          : moment(params[2]).format("LL")),
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error,
        });
    }
};
const getFakturTunai = async (req, res) => {
    const entitas = req.query.entitas;
    try {
        const [data] = await spmModels.getFakturTunai(entitas);
        const modifiedData = data.map((item) => {
            const tgl_kirimFormattedDate = moment(item.tgl_kirim).format("YYYY-MM-DD");
            const tgl_dokFormattedDate = moment(item.tgl_dok).format("YYYY-MM-DD");
            const tgl_dikirimFormattedDate = moment(item.tgl_dikirim).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_kirim: tgl_kirimFormattedDate,
                tgl_dok: tgl_dokFormattedDate,
                tgl_dikirim: tgl_dikirimFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get List Faktur Tunai Succses",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getKreditSO = async (req, res) => {
    const entitas = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await spmModels.getKreditSO(entitas, param1);
        const modifiedData = data.map((item) => {
            const tgl_kirimFormattedDate = moment(item.tgl_kirim).format("YYYY-MM-DD");
            const tgl_dokFormattedDate = moment(item.tgl_dok).format("YYYY-MM-DD");
            const tgl_bpbFormattedDate = moment(item.tgl_bpb).format("YYYY-MM-DD");
            const tgl_dikirimFormattedDate = moment(item.tgl_dikirim).format("YYYY-MM-DD");
            return {
                ...item,
                tgl_kirim: tgl_kirimFormattedDate,
                tgl_dok: tgl_dokFormattedDate,
                tgl_bpb: tgl_bpbFormattedDate,
                tgl_dikirim: tgl_dikirimFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get List Faktur Kredit SO  Succses",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error,
        });
    }
};
const getKreditSO_Detail = async (req, res) => {
    const entitas = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await spmModels.getKreditSO_Detail(entitas, param1);
        const modifiedData = data.map((item) => {
            const tgl_soFormattedDate = moment(item.tgl_so).format("YYYY-MM-DD HH:mm:ss");
            const tgl_jatuh_tempoFormattedDate = moment(item.tgl_jatuh_tempo).format("YYYY-MM-DD  HH:mm:ss");
            const tgl_bpbFormattedDate = moment(item.tgl_bpb).format("YYYY-MM-DD");
            return {
                ...item,
                tgl_so: tgl_soFormattedDate,
                tgl_jatuh_tempo: tgl_jatuh_tempoFormattedDate,
                tgl_bpb: tgl_bpbFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get Detail Kredit SO  Succses",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getCustSPM = async (req, res) => {
    const entitas = req.query.entitas;
    try {
        const [data] = await spmModels.getCustSPM(entitas);
        const modifiedData = data.map((item) => {
            if (Buffer.isBuffer(item.alamat_kirim1)) {
                const alamat_kirim1 = item.alamat_kirim1.toString("utf8");
                const tgl_salesModified =
                    item.tgl_sales === null ? null : moment(item.tgl_sales).format("YYYY-MM-DD HH:mm:ss");
                return {
                    ...item,
                    alamat_kirim1: alamat_kirim1,
                    tgl_sales: tgl_salesModified,
                };
            }
            return item;
        });
        res.json({
            status: true,
            message: "Get Detail Kredit SO  Succses",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error,
        });
    }
};
const getDataCustomerSPM = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await spmModels.getDataCustomerSPM(ent, param1);
        const modifiedData = data.map((item) => {
            if (Buffer.isBuffer(item.alamat_lengkap)) {
                const alamat_lengkapModified = item.alamat_lengkap.toString("utf8");
                return {
                    ...item,
                    alamat_lengkap: alamat_lengkapModified,
                };
            }
            return item;
        });
        res.json({
            status: true,
            message: "Get Data Customer SPM Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error,
        });
    }
};
const postSimpanSPM = async (req, res) => {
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
            if (body.jenis_transaksi === "tunai") {
                const [result] = await globalModels.getSp_GenerateUcode(ent, "DT");
                pUcode = result[0]["@pUcode"];
            } else if (body.jenis_transaksi === "kredit") {
                const [result] = await globalModels.getSp_GenerateUcode(ent, "DO");
                pUcode = result[0]["@pUcode"];
            }
            // Simpan data header
            headerResult = await spmModels.postSimpanSPM(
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
                message: "Server Error POST",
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
            message: "Server Error POST",
            serverMessage: error.message,
        });
    } finally {
        if (connection) {
            await connection.release();
        }
    }
};
const patchEditSimpanSPM = async (req, res) => {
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
            headerResult = await spmModels.patchEditSimpanSPM(body, dbEnt);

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
            message: "Edit Simpan Header Detail SPM Success",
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
const getListHeaderDO = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await spmModels.getListHeaderDO(ent, param1);

        const modifiedData = data.map((item) => {
            const tgl_doFormattedDate = moment(item.tgl_do).format("YYYY-MM-DD HH:mm:ss");
            const tgl_kirimFormattedDate = moment(item.tgl_kirim).format("YYYY-MM-DD  HH:mm:ss");
            const tgl_updateFormattedDate = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_do: tgl_doFormattedDate,
                tgl_kirim: tgl_kirimFormattedDate,
                tgl_update: tgl_updateFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getListHeaderDO Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getDetailDO = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await spmModels.getDetailDO(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_soFormattedDate = moment(item.tgl_so).format("YYYY-MM-DD HH:mm:ss");
            const tgl_jatuh_tempoFormattedDate = moment(item.tgl_jatuh_tempo).format("YYYY-MM-DD  HH:mm:ss");
            const tgl_bpbFormattedDate = moment(item.tgl_bpb).format("YYYY-MM-DD");
            return {
                ...item,
                tgl_so: tgl_soFormattedDate,
                tgl_jatuh_tempo: tgl_jatuh_tempoFormattedDate,
                tgl_bpb: tgl_bpbFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get Data Customer SPM Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error,
        });
    }
};
const getListFakturTunaiSPMDO = async (req, res) => {
    const ent = req.query.entitas;
    try {
        const [data] = await spmModels.getListFakturTunaiSPMDO(ent);
        const modifiedData = data.map((item) => {
            const tgl_dokFormattedDate = moment(item.tgl_dok).format("YYYY-MM-DD HH:mm:ss");
            const tgl_dikirimFormattedDate = moment(item.tgl_dikirim).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_dok: tgl_dokFormattedDate,
                tgl_dikirim: tgl_dikirimFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get Data Customer SPM Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error,
        });
    }
};
const getDetailTunaiPOS = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await spmModels.getDetailTunaiPOS(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_fjFormattedDate = moment(item.tgl_fj).format("YYYY-MM-DD HH:mm:ss");
            const tgl_jatuh_tempoFormattedDate = moment(item.tgl_jatuh_tempo).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_fj: tgl_fjFormattedDate,
                tgl_jatuh_tempo: tgl_jatuh_tempoFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getDetailTunaiPOS  Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getNomorDOTunai = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await spmModels.getNomorDOTunai(ent, param1);

        res.json({
            status: true,
            message: "Get getNomorDOTunai Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getDetailListSPM = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await spmModels.getDetailListSPM(ent, param1);

        res.json({
            status: true,
            message: "Get getDetailListSPM Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const patchOutStandingSPM = async (req, res) => {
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
            headerResult = await spmModels.patchOutStandingSPM(body, dbEnt);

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
            message: "Edit Simpan Header OutStanding SPM Success",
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

const getDetailNoSJFJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;

    try {
        const [data] = await spmModels.getDetailNoSJFJ(ent, param1, param2);

        res.json({
            status: true,
            message: "Get getDetailNoSJFJ Succes",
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
    getListSPM,
    getFakturTunai,
    getKreditSO,
    getKreditSO_Detail,
    getCustSPM,
    getDataCustomerSPM,
    postSimpanSPM,
    patchEditSimpanSPM,
    getListHeaderDO,
    getDetailDO,
    getListFakturTunaiSPMDO,
    getDetailTunaiPOS,
    getNomorDOTunai,
    getDetailListSPM,
    patchOutStandingSPM,
    getDetailNoSJFJ,
};
