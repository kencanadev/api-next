const soModels = require("../../../../models/erp/penjualan/so/index");
const globalModels = require("../../../../models/erp/global/index");
const axios = require("axios");
const moment = require("moment");
const { createBranchDBPools } = require("../../../../config/fasdbs");
require("moment/locale/id");
moment.locale("id");

const getListSO = async (req, res) => {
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

    try {
        // Masukkan request parameter
        const [data] = await soModels.getListSO(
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
            param17
        );

        // const modifiedData = data.map((item) => {
        // 	const formattedTglButuh = moment(item.tgl_butuh).format(
        // 		"YYYY-MM-DD HH:mm:ss"
        // 	);
        // 	const formattedTglPp = moment(item.tgl_pp).format("YYYY-MM-DD HH:mm:ss");
        // 	return {
        // 		...item,
        // 		tgl_butuh: formattedTglButuh,
        // 		tgl_pp: formattedTglPp,
        // 	};
        // });

        res.json({
            status: true,
            message: "Get getListSO success",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error GET",
            serverMessage: error.message,
        });
    }
};

const patchUpdateCustBl = async (req, res) => {
    let connection;
    const dbPools = await createBranchDBPools();
    const { body } = req;
    const ent = body.entitas;
    const dbEnt = dbPools.pools[ent]; // Dapatkan dbEnt berdasarkan entitas
    try {
        if (!dbEnt) {
            throw new Error("Entitas tidak valid");
        }

        connection = await dbEnt.getConnection();

        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            headerResult = await soModels.patchUpdateCustBl(body, dbEnt);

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
            message: "Edit Perubahan Customer Blacklist Success",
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

const patchUpdateCustBl60 = async (req, res) => {
    let connection;

    const dbPools = await createBranchDBPools();
    const { body } = req;
    const ent = body.entitas;
    const dbEnt = dbPools.pools[ent]; // Dapatkan dbEnt berdasarkan entitas

    try {
        if (!dbEnt) {
            throw new Error("Entitas tidak valid");
        }

        connection = await dbEnt.getConnection();

        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            headerResult = await soModels.patchUpdateCustBl60(body, dbEnt);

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
            message: "Edit Perubahan Customer Blacklist 60 Success",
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

const getViewTtdSo = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;

    try {
        // Masukkan request parameter
        const [data] = await soModels.getViewTtdSo(ent, param1, param2);
        let entitas;
        if (ent === "99999") {
            entitas = "999";
        } else {
            entitas = ent;
        }
        const modifiedData = await Promise.all(
            data.map(async (item) => {
                const fileGambar_base64String = Buffer.from(item.filegambar).toString("base64");
                const fileGambarKuasa_base64String = Buffer.from(item.filegambar_kuasa).toString("base64");
                const fileGambarBPBLengkap_base64String = Buffer.from(item.filegambar_bpb_lengkap).toString("base64");

                const fileGambarDecryptData = Buffer.from(fileGambar_base64String, "base64").toString("utf-8");
                const fileGambarKuasaDecryptData = Buffer.from(fileGambarKuasa_base64String, "base64").toString(
                    "utf-8"
                );
                const fileGambarBPBLengkapDecryptData = Buffer.from(
                    fileGambarBPBLengkap_base64String,
                    "base64"
                ).toString("utf-8");

                const url = process.env.API_URL_UPLOAD;

                const fileGambarUrl = `${url}/${entitas}/${fileGambarDecryptData}`;
                const fileGambarKuasaUrl = `${url}/${entitas}/${fileGambarKuasaDecryptData}`;

                try {
                    const fileGambarResponse = await axios.get(fileGambarUrl, {
                        responseType: "arraybuffer",
                    });
                    const fileGambarKuasaResponse = await axios.get(fileGambarKuasaUrl, {
                        responseType: "arraybuffer",
                    });

                    const fileGambarData = Buffer.from(fileGambarResponse.data, "binary").toString("base64");
                    const fileGambarKuasaData = Buffer.from(fileGambarKuasaResponse.data, "binary").toString("base64");

                    const fileGambarBase64 = `data:${fileGambarResponse.headers["content-type"]};base64,${fileGambarData}`;
                    const fileGambarKuasaBase64 = `data:${fileGambarResponse.headers["content-type"]};base64,${fileGambarKuasaData}`;

                    if (fileGambarBPBLengkap_base64String === "") {
                        return {
                            ...item,
                            fileGambarBPBLengkapBase64_string: "",
                            fileGambarBPBLengkapDecodeBase64_string: "",
                            fileGambarBase64_string: fileGambar_base64String,
                            fileGambarDecodeBase64_string: fileGambarBase64,
                            fileGambarKuasaDataBase64_string: fileGambarKuasa_base64String,
                            fileGambarKuasaDecodeBase64_string: fileGambarKuasaBase64,
                        };
                    } else {
                        const fileGambarBPBLengkapUrl = `${url}/${entitas}/${fileGambarBPBLengkapDecryptData}`;
                        const fileGambarBPBLengkapResponse = await axios.get(fileGambarBPBLengkapUrl, {
                            responseType: "arraybuffer",
                        });
                        const fileGambarBPBLengkapData = Buffer.from(
                            fileGambarBPBLengkapResponse.data,
                            "binary"
                        ).toString("base64");
                        const fileGambarBPBLengkapBase64 = `data:${fileGambarBPBLengkapResponse.headers["content-type"]};base64,${fileGambarBPBLengkapData}`;
                        return {
                            ...item,
                            fileGambarBPBLengkapBase64_string: fileGambarBPBLengkap_base64String,
                            fileGambarBPBLengkapDecodeBase64_string: fileGambarBPBLengkapBase64,
                            fileGambarBase64_string: fileGambar_base64String,
                            fileGambarDecodeBase64_string: fileGambarBase64,
                            fileGambarKuasaDataBase64_string: fileGambarKuasa_base64String,
                            fileGambarKuasaDecodeBase64_string: fileGambarKuasaBase64,
                        };
                    }
                } catch (axiosError) {
                    if (axiosError.response && axiosError.response.status === 404) {
                        // Jika file gambar tidak ditemukan, berikan pesan yang jelas
                        return {
                            ...item,
                            fileGambarBPBLengkapBase64_string: fileGambarBPBLengkap_base64String,
                            fileGambarBPBLengkapDecodeBase64_string: "File gambar tidak ditemukan",
                            fileGambarBase64_string: fileGambar_base64String,
                            fileGambarDecodeBase64_string: "File gambar tidak ditemukan",
                            fileGambarKuasaDataBase64_string: fileGambarKuasa_base64String,
                            fileGambarKuasaDecodeBase64_string: "File gambar tidak ditemukan",
                        };
                    } else {
                        // Jika kesalahan lain, lemparkan kesalahan untuk ditangani oleh catch utama
                        throw axiosError;
                    }
                }
            })
        );
        res.json({
            status: true,
            message: "Get getViewTtdSo success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error GET",
            serverMessage: error.message,
        });
    }
};

const getListBarangSo = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;

    try {
        const [data] = await soModels.getListBarangSo(ent, param1, param2, param3, param4);
        res.json({
            status: true,
            message: "Get getListBarangSO success",
            data: data,
        });
    } catch (error) {
        return res.json({
            status: false,
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getListBarangSoBpb = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;
    const param5 = req.query.param5;
    try {
        const [data] = await soModels.getListBarangSoBpb(ent, param1, param2, param3, param4, param5);
        res.json({
            status: true,
            message: "Get getListBarangSOBPB success",
            data: data,
        });
    } catch (error) {
        return res.json({
            status: false,
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getHppBeratKontrak = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    try {
        const [data] = await soModels.getHppBeratKontrak(ent, param1, param2, param3);

        res.json({
            status: true,
            message: "Get HPP Berat Kontrak Succses",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getHargaJualCust = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    try {
        const [data] = await soModels.getHargaJualCust(ent, param1, param2);

        res.json({
            status: true,
            message: "Get getHargaJualCust Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getHargaSimulasiSO = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await soModels.getHargaSimulasiSO(ent, param1);

        res.json({
            status: true,
            message: "Get getHargaSimulasiSO Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getDaftarBPBDlg = async (req, res) => {
    const ent = req.query.entitas;

    try {
        const [data] = await soModels.getDaftarBPBDlg(ent);
        const modifiedData = data.map((item) => {
            return {
                ...item,
                tgl_bpb: moment(item.tgl_bpb).format("YYYY-MM-DD"),
                tgl_pemesanan: moment(item.tgl_pemesanan).format("YYYY-MM-DD HH:mm:ss"),
                tgl_kirim: moment(item.tgl_kirim).format("YYYY-MM-DD HH:mm:ss"),
                tgl_update: moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss"),
            };
        });
        res.json({
            status: true,
            message: "Get getDaftarBPBDlg Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getBpbMobileDetail = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await soModels.getBpbMobileDetail(ent, param1);

        res.json({
            status: true,
            message: "Get getBpbMobileDetail Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getKalkulatorHMS = async (req, res) => {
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
        const [data] = await soModels.getKalkulatorHMS(
            ent,
            param1,
            param2,
            param3,
            param4,
            param5,
            param6,
            param7,
            param8,
            param9
        );

        res.json({
            status: true,
            message: "Get getKalkulatorHMS Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getSimulatorHMS = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await soModels.getSimulatorHMS(ent, param1);

        res.json({
            status: true,
            message: "Get getSimulatorHMS Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getHargaPenjualan = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;
    try {
        const [data] = await soModels.getHargaPenjualan(ent, params);

        res.json({
            status: true,
            message: "Get getHargaPenjualan Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getLoadGambarBPB = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await soModels.getLoadGambarBPB(ent, param1);
        const modifiedData = await Promise.all(
            data.map(async (item) => {
                const url = process.env.API_URL_UPLOAD;
                const tgl_bpbFormattedDate = item.tgl_bpb === null ? null : moment(item.tgl_bpb).format("YYYY-MM-DD");
                const tgl_pemesananFormattedDate =
                    item.tgl_pemesanan === null ? null : moment(item.tgl_pemesanan).format("YYYY-MM-DD HH:mm:ss");
                const tgl_kirimFormattedDate =
                    item.tgl_kirim === null ? null : moment(item.tgl_kirim).format("YYYY-MM-DD HH:mm:ss");
                const tgl_updateFormattedDate =
                    item.tgl_update === null ? null : moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");

                const base64String = Buffer.from(`${param1}${ent}.zip`).toString("base64");
                const decryptedData = Buffer.from(base64String, "base64").toString("utf-8");
                const zipURL = `${url}/${ent}/${decryptedData}`;
                const zipResponse = await axios.get(zipURL, {
                    responseType: "arraybuffer",
                });
                const zipData = Buffer.from(zipResponse.data, "binary").toString("base64");
                const base64Zip = `data:${zipResponse.headers["content-type"]};base64,${zipData}`;
                return {
                    ...item,
                    tgl_bpb: tgl_bpbFormattedDate,
                    tgl_pemesanan: tgl_pemesananFormattedDate,
                    tgl_kirim: tgl_kirimFormattedDate,
                    tgl_update: tgl_updateFormattedDate,
                    base64_string: base64String,
                    decodeBase64_string: base64Zip,
                };
            })
        );
        res.json({
            status: true,
            message: "Get getGambarBPB Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getAllBpbImage = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await soModels.getAllBpbImage(ent, param1);

        res.json({
            status: true,
            message: "Get getAllBpbImage Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getListSOBPB = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;
    const param5 = req.query.param5;

    try {
        const [data] = await soModels.getListSOBPB(ent, param1, param2, param3, param4, param5);
        const modifiedData = data.map((item) => {
            const tgl_bpbModified = item.tgl_bpb === null ? null : moment(item.tgl_bpb).format("YYYY-MM-DD HH:ss:mm");
            const tgl_pemesananModified =
                item.tgl_pemesanan === null ? null : moment(item.tgl_pemesanan).format("YYYY-MM-DD HH:ss:mm");
            const tgl_kirimModified =
                item.tgl_kirim === null ? null : moment(item.tgl_kirim).format("YYYY-MM-DD HH:ss:mm");
            const tgl_updateModified =
                item.tgl_update === null ? null : moment(item.tgl_update).format("YYYY-MM-DD HH:ss:mm");

            return {
                ...item,
                tgl_bpb: tgl_bpbModified,
                tgl_pemesanan: tgl_pemesananModified,
                tgl_kirim: tgl_kirimModified,
                tgl_update: tgl_updateModified,
            };
        });
        res.json({
            status: true,
            message: "Get getListSOBPB Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getHeaderSO = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await soModels.getHeaderSO(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_soFormattedDate = item.tgl_so === null ? null : moment(item.tgl_so).format("YYYY-MM-DD HH:mm:ss");
            const tgl_approvalFormattedDate =
                item.tgl_approval === null ? null : moment(item.tgl_approval).format("YYYY-MM-DD HH:mm:ss");
            const tgl_updateFormattedDate =
                item.tgl_update === null ? null : moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            const tgl_jatuh_tempoFormattedDate =
                item.tgl_jatuh_tempo === null ? null : moment(item.tgl_jatuh_tempo).format("YYYY-MM-DD HH:mm:ss");
            const tgl_BPBFormattedDate =
                item.tgl_BPB === null ? null : moment(item.tgl_BPB).format("YYYY-MM-DD HH:mm:ss");
            const tgl_dikirimFormattedDate =
                item.tgl_dikirim === null ? null : moment(item.tgl_dikirim).format("YYYY-MM-DD HH:mm:ss");
            const tgl_sjpabrikFormattedDate =
                item.tgl_sjpabrik === null ? null : moment(item.tgl_sjpabrik).format("YYYY-MM-DD HH:mm:ss");
            const tgl_sjfaxFormattedDate =
                item.tgl_sjfax === null ? null : moment(item.tgl_sjfax).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_so: tgl_soFormattedDate,
                tgl_approval: tgl_approvalFormattedDate,
                tgl_update: tgl_updateFormattedDate,
                tgl_jatuh_tempo: tgl_jatuh_tempoFormattedDate,
                tgl_BPB: tgl_BPBFormattedDate,
                tgl_dikirim: tgl_dikirimFormattedDate,
                tgl_sjpabrik: tgl_sjpabrikFormattedDate,
                tgl_sjfax: tgl_sjfaxFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getHeaderSO Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getDetailSO = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await soModels.getDetailSO(ent, param1);

        res.json({
            status: true,
            message: "Get getDetailSO Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const postSimpanSO = async (req, res) => {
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
            const [result] = await globalModels.getSp_GenerateUcode(ent, "SO");

            pUcode = result[0]["@pUcode"];
            // Simpan data header
            headerResult = await soModels.postSimpanSO(dbEnt, body, pUcode);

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
            message: "Simpan Header Detail SO Success",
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
const getOverQTYSO = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;

    try {
        const [data] = await soModels.getOverQTYSO(ent, param1, param2, param3, param4);

        res.json({
            status: true,
            message: "Get getOverQTYSO Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getSOListDetailBPB = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await soModels.getSOListDetailBPB(ent, param1);

        res.json({
            status: true,
            message: "Get getSOListDetailBPB Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getCekBatasBayar = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;

    try {
        const [data] = await soModels.getCekBatasBayar(ent, param1, param2, param3);

        res.json({
            status: true,
            message: "Get getCekBatasBayar Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getCekBatasBayarKatagori = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;

    try {
        const [data] = await soModels.getCekBatasBayarKatagori(ent, param1, param2, param3, param4);

        res.json({
            status: true,
            message: "Get getCekBatasBayarKatagori Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getCekCustOver75 = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;

    try {
        const [data] = await soModels.getCekCustOver75(ent, param1, param2);

        res.json({
            status: true,
            message: "Get getCekCustOver75 Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const patchUpdateCustNonAktif = async (req, res) => {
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
            headerResult = await soModels.patchUpdateCustNonAktif(body, dbEnt);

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
            message: "Edit Perubahan Customer Blacklist Success",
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
const patchUpdateBatalBPB = async (req, res) => {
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
            headerResult = await soModels.patchUpdateBatalBPB(body, dbEnt);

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
            message: "Edit Perubahan Customer Blacklist Success",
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
const getPreviewBPBImgae = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await soModels.getPreviewBPBImgae(ent, param1);

        res.json({
            status: true,
            message: "Get getPreviewBPBImgae Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getCekUangMuka = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;

    try {
        const [data] = await soModels.getCekUangMuka(ent, param1, param2);

        res.json({
            status: true,
            message: "Get getCekUangMuka Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getDetailDokSO = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await soModels.getDetailDokSO(ent, param1);

        res.json({
            status: true,
            message: "Get getDetailDokSO Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getListMasterSO = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await soModels.getListMasterSO(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_soModifedDate = item.tgl_so === null ? null : moment(item.tgl_so).format("YYYY-MM-DD HH:mm:ss");
            const tgl_approvalModifedDate =
                item.tgl_approval === null ? null : moment(item.tgl_approval).format("YYYY-MM-DD HH:mm:ss");
            const tgl_updateModifedDate =
                item.tgl_update === null ? null : moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            const tgl_jatuh_tempoModifedDate =
                item.tgl_jatuh_tempo === null ? null : moment(item.tgl_jatuh_tempo).format("YYYY-MM-DD HH:mm:ss");
            const tgl_BPBModifedDate =
                item.tgl_BPB === null ? null : moment(item.tgl_BPB).format("YYYY-MM-DD HH:mm:ss");
            const tgl_dikirimModifedDate =
                item.tgl_dikirim === null ? null : moment(item.tgl_dikirim).format("YYYY-MM-DD HH:mm:ss");
            const tgl_sjpabrikModifedDate =
                item.tgl_sjpabrik === null ? null : moment(item.tgl_sjpabrik).format("YYYY-MM-DD HH:mm:ss");
            const tgl_sjfaxModifedDate =
                item.tgl_sjfax === null ? null : moment(item.tgl_sjfax).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_so: tgl_soModifedDate,
                tgl_approval: tgl_approvalModifedDate,
                tgl_update: tgl_updateModifedDate,
                tgl_jatuh_tempo: tgl_jatuh_tempoModifedDate,
                tgl_BPB: tgl_BPBModifedDate,
                tgl_dikirim: tgl_dikirimModifedDate,
                tgl_sjpabrik: tgl_sjpabrikModifedDate,
                tgl_sjfax: tgl_sjfaxModifedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getListMasterSO Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getListDetailSO = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await soModels.getListDetailSO(ent, param1);

        res.json({
            status: true,
            message: "Get getListDetailSO Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const postBatalODSO = async (req, res) => {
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
            headerResult = await soModels.postBatalODSO(body, dbEnt);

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
            message: "post Update Batal OD SO Success",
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
const postUpdateAppBatalODSO = async (req, res) => {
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
            headerResult = await soModels.postUpdateAppBatalODSO(body, dbEnt);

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
            message: "post Update App Batal OD SO Success",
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
const postUpdateAlasanBatalODSO = async (req, res) => {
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
            headerResult = await soModels.postUpdateAlasanBatalODSO(body, dbEnt);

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
            message: "post Update Alasan Batal OD SO Success",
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
const postUpdateKembalikanBatalODSO = async (req, res) => {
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
            headerResult = await soModels.postUpdateKembalikanBatalODSO(body, dbEnt);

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
            message: "post Update Kembalikan Batal OD SO Success",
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

const getPrintDaftarSO = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;

    try {
        const [data] = await soModels.getPrintDaftarSO(ent, param1, param2);

        const [info] = await globalModels.getInfo(ent);
        let sumTotalMu = 0;
        let sumKirimMu = 0;
        let sumTotalPajakMu = 0;
        let sumDiskonDokMu = 0;
        let sumNettoMu = 0;

        const modifiedData = data.map((item, index) => {
            // lakukan pengecekan terhadap data null
            return {
                ...item,
                tgl_so: item.tgl_so === null ? null : moment(item.tgl_so).format("YYYY-MM-DD"),
                tgl_approval: item.tgl_approval === null ? null : moment(item.tgl_approval).format("YYYY-MM-DD"),
                tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format("YYYY-MM-DD"),
                tgl_jatuh_tempo:
                    item.tgl_jatuh_tempo === null ? null : moment(item.tgl_jatuh_tempo).format("YYYY-MM-DD"),
                tgl_BPB: item.tgl_BPB === null ? null : moment(item.tgl_BPB).format("YYYY-MM-DD"),
                tgl_dikirim: item.tgl_dikirim === null ? null : moment(item.tgl_dikirim).format("YYYY-MM-DD"),
                tgl_sjpabrik: item.tgl_sjpabrik === null ? null : moment(item.tgl_sjpabrik).format("YYYY-MM-DD"),
                tgl_sjfax: item.tgl_sjfax === null ? null : moment(item.tgl_sjfax).format("YYYY-MM-DD"),

                total_mu:
                    item.total_mu % 1 !== 0
                        ? new Intl.NumberFormat("en-US", {
                              maximumFractionDigits: 2,
                              minimumFractionDigits: 2,
                          }).format(item.total_mu)
                        : new Intl.NumberFormat("en-US", {
                              maximumFractionDigits: 2,
                          }).format(item.total_mu),
                kirim_mu:
                    item.kirim_mu % 1 !== 0
                        ? new Intl.NumberFormat("en-US", {
                              maximumFractionDigits: 2,
                              minimumFractionDigits: 2,
                          }).format(item.kirim_mu)
                        : new Intl.NumberFormat("en-US", {
                              maximumFractionDigits: 2,
                          }).format(item.kirim_mu),
                total_pajak_mu:
                    item.total_pajak_mu % 1 !== 0
                        ? new Intl.NumberFormat("en-US", {
                              maximumFractionDigits: 2,
                              minimumFractionDigits: 2,
                          }).format(item.total_pajak_mu)
                        : new Intl.NumberFormat("en-US", {
                              maximumFractionDigits: 2,
                          }).format(item.total_pajak_mu),
                diskon_dok_mu:
                    item.diskon_dok_mu % 1 !== 0
                        ? new Intl.NumberFormat("en-US", {
                              maximumFractionDigits: 2,
                              minimumFractionDigits: 2,
                          }).format(item.diskon_dok_mu)
                        : new Intl.NumberFormat("en-US", {
                              maximumFractionDigits: 2,
                          }).format(item.diskon_dok_mu),
                netto_mu:
                    item.netto_mu % 1 !== 0
                        ? new Intl.NumberFormat("en-US", {
                              maximumFractionDigits: 2,
                              minimumFractionDigits: 2,
                          }).format(item.netto_mu)
                        : new Intl.NumberFormat("en-US", {
                              maximumFractionDigits: 2,
                          }).format(item.netto_mu),
                line_num: index + 1,
            };
        });
        modifiedData.forEach((item) => {
            sumTotalMu += parseFloat(item.total_mu.replace(/,/g, ""));
            sumKirimMu += parseFloat(item.kirim_mu.replace(/,/g, ""));
            sumTotalPajakMu += parseFloat(item.total_pajak_mu.replace(/,/g, ""));
            sumDiskonDokMu += parseFloat(item.diskon_dok_mu.replace(/,/g, ""));
            sumNettoMu += parseFloat(item.netto_mu.replace(/,/g, ""));
        });
        const awal = moment(param1, "YYYY-MM-DD").format("DD MMM YYYY");
        const akhir = moment(param2, "YYYY-MM-DD").format("DD MMM YYYY");

        res.json({
            status: true,
            message: "Get getPrintDaftarSO Succes",
            periode: `Periode tgl ${awal} s/d ${akhir}`,
            nama_entitas: info[0].nama_divisi,
            sumTotalMu:
                sumTotalMu % 1 !== 0
                    ? new Intl.NumberFormat("en-US", {
                          maximumFractionDigits: 2,
                          minimumFractionDigits: 2,
                      }).format(sumTotalMu)
                    : new Intl.NumberFormat("en-US", {
                          maximumFractionDigits: 2,
                      }).format(sumTotalMu),
            sumKirimMu:
                sumKirimMu % 1 !== 0
                    ? new Intl.NumberFormat("en-US", {
                          maximumFractionDigits: 2,
                          minimumFractionDigits: 2,
                      }).format(sumKirimMu)
                    : new Intl.NumberFormat("en-US", {
                          maximumFractionDigits: 2,
                      }).format(sumKirimMu),
            sumTotalPajakMu:
                sumTotalPajakMu % 1 !== 0
                    ? new Intl.NumberFormat("en-US", {
                          maximumFractionDigits: 2,
                          minimumFractionDigits: 2,
                      }).format(sumTotalPajakMu)
                    : new Intl.NumberFormat("en-US", {
                          maximumFractionDigits: 2,
                      }).format(sumTotalPajakMu),
            sumDiskonDokMu:
                sumDiskonDokMu % 1 !== 0
                    ? new Intl.NumberFormat("en-US", {
                          maximumFractionDigits: 2,
                          minimumFractionDigits: 2,
                      }).format(sumDiskonDokMu)
                    : new Intl.NumberFormat("en-US", {
                          maximumFractionDigits: 2,
                      }).format(sumDiskonDokMu),
            sumNettoMu:
                sumNettoMu % 1 !== 0
                    ? new Intl.NumberFormat("en-US", {
                          maximumFractionDigits: 2,
                          minimumFractionDigits: 2,
                      }).format(sumNettoMu)
                    : new Intl.NumberFormat("en-US", {
                          maximumFractionDigits: 2,
                      }).format(sumNettoMu),
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const patchUpdateSO = async (req, res) => {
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
            headerResult = await soModels.patchUpdateSO(body, dbEnt);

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
            message: "Edit Simpan Header Detail SO Success",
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

const getModalSO = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;
    try {
        const [result] = await soModels.getQuModalSO(ent, params);
        res.json({
            status: true,
            message: "Get getModalSO Success",
            data: result,
        });
    } catch (error) {
        const errorMessage =
        error.message === 'Query timeout exceeded'
            ? 'Timeout: Get getModalSO gagal karena waktu proses terlalu lama'
            : 'Get getModalSO Gagal';

        res.json({
        status: false,
        message: errorMessage,
        error: error.message,
        });
    }
};

const getDeptSO = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;
    try {
        const [result] = await soModels.getDeptSO(ent, params);
        res.json({
            status: true,
            message: "Get getDeptSO Success",
            data: result,
        });
    } catch (error) {
        const errorMessage =
        error.message === 'Query timeout exceeded'
            ? 'Timeout: Get getDeptSO gagal karena waktu proses terlalu lama'
            : 'Get getDeptSO Gagal';

        res.json({
        status: false,
        message: errorMessage,
        error: error.message,
        });
    }
}

module.exports = {
    getListSO,
    patchUpdateCustBl,
    patchUpdateCustBl60,
    getViewTtdSo,
    getListBarangSo,
    getListBarangSoBpb,
    getHppBeratKontrak,
    getHargaJualCust,
    getHargaSimulasiSO,
    getDaftarBPBDlg,
    getBpbMobileDetail,
    getKalkulatorHMS,
    getSimulatorHMS,
    getHargaPenjualan,
    getLoadGambarBPB,
    getAllBpbImage,
    getListSOBPB,
    getHeaderSO,
    getDetailSO,
    postSimpanSO,
    getOverQTYSO,
    getSOListDetailBPB,
    getCekBatasBayar,
    getCekBatasBayarKatagori,
    getCekCustOver75,
    patchUpdateCustNonAktif,
    patchUpdateBatalBPB,
    getPreviewBPBImgae,
    getCekUangMuka,
    getDetailDokSO,
    getListMasterSO,
    getListDetailSO,
    postBatalODSO,
    postUpdateAppBatalODSO,
    postUpdateAlasanBatalODSO,
    postUpdateKembalikanBatalODSO,
    getPrintDaftarSO,
    patchUpdateSO,
    getModalSO,
    getDeptSO
};
