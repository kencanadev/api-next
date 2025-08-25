const moment = require("moment");

const sjModel = require("../../../../models/erp/persediaan/sj/index");
const globalModels = require("../../../../models/erp/global/index");
const { createBranchDBPools } = require("../../../../config/fasdbs");
const getListSJ = async (req, res) => {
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
    const paramLimit = req.query.paramLimit;

    try {
        const [data] = await sjModel.getListSJ(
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
            paramLimit
        );
        const modifiedData = data.map((item) => {
            const tgl_sjFormattedDate = moment(item.tgl_sj).format("YYYY-MM-DD HH:mm:ss");
            const tgl_updateFormattedDate = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            const tgl_trxsjFormattedDate = moment(item.tgl_trxsj).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_sj: tgl_sjFormattedDate,
                tgl_update: tgl_updateFormattedDate,
                tgl_trxsj: tgl_trxsjFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getListSJ Success",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getListDetailSJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await sjModel.getListDetailSJ(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_doFormattedDate = moment(item.tgl_do).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_do: tgl_doFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getListDetailSJ Relasi Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getCustomerDialogSJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    try {
        const [data] = await sjModel.getCustomerDialogSJ(ent, param1, param2, param3);
        const modifiedData = data.map((item) => {
            if (Buffer.isBuffer(item.alamat_kirim1)) {
                const alamat_kirim1 = item.alamat_kirim1.toString("utf8");
                return {
                    ...item,
                    alamat_kirim1: alamat_kirim1,
                };
            }
        });

        res.json({
            status: true,
            message: "Get getCustomerDialogSJ Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getAlamatKirimSJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        const [data] = await sjModel.getAlamatKirimSJ(ent, param1);
        const modifiedData = data.map((item) => {
            if (Buffer.isBuffer(item.alamat_lengkap)) {
                const alamat_lengkap = item.alamat_lengkap.toString("utf8");
                return {
                    ...item,
                    alamat_lengkap: alamat_lengkap,
                };
            }
            return item;
        });
        res.json({
            status: true,
            message: "Get getAlamatKirimSJ Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getMasterSJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await sjModel.getMasterSJ(ent, param1);

        const modifiedData = data.map((item) => {
            const tgl_sjFormattedDate = moment(item.tgl_sj).format("YYYY-MM-DD HH:mm:ss");
            const tgl_trxsjFormattedDate =
                item.tgl_trxsj === null ? null : moment(item.tgl_faktur).format("YYYY-MM-DD");
            const tgl_updateFormattedDate = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_sj: tgl_sjFormattedDate,
                tgl_trxsj: tgl_trxsjFormattedDate,
                tgl_update: tgl_updateFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getMasterSJ Relasi Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getDaftarSPMDlg = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await sjModel.getDaftarSPMDlg(ent, param1);

        const modifiedData = data.map((item) => {
            const tgl_dokFormattedDate = moment(item.tgl_dok).format("YYYY-MM-DD");
            return {
                ...item,
                tgl_dok: tgl_dokFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getDaftarSPMDlg  Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getMasterDaftarSPMDlg = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await sjModel.getMasterDaftarSPMDlg(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_doFormattedDate = moment(item.tgl_do).format("YYYY-MM-DD HH:mm:ss");
            const tgl_kirim = moment(item.tgl_kirim).format("YYYY-MM-DD");
            const tgl_update = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            const jenis_spm = item.kode_do.slice(0, 2) === "DO" ? "Kredit" : "Tunai";

            return {
                ...item,
                tgl_do: tgl_doFormattedDate,
                tgl_update: tgl_update,
                tgl_kirim: tgl_kirim,
                jenis_spm: jenis_spm,
            };
        });
        const [hitungPajak] = await sjModel.getHitungPajak(ent, modifiedData[0].jenis_spm, modifiedData[0].kode_so);
        // const formattedDiskonMu =
        //     hitungPajak[0].diskon_mu === null
        //         ? 0
        //         : new Intl.NumberFormat("en-US", {
        //               maximumFractionDigits: hitungPajak[0].diskon_mu % 1 >= 0.5 ? 2 : 0,
        //               minimumFractionDigits: hitungPajak[0].diskon_mu % 1 >= 0.5 ? 2 : 0,
        //           }).format(hitungPajak[0].diskon_mu);
        res.json({
            status: true,
            message: "Get getMasterDaftarSPMDlg Succes",
            data: modifiedData.map((item) => {
                return {
                    ...item,
                    total_mu:
                        hitungPajak[0].total_mu % 1 >= 0.5
                            ? new Intl.NumberFormat("en-US", {
                                  maximumFractionDigits: 2,
                                  minimumFractionDigits: 2,
                              }).format(hitungPajak[0].total_mu)
                            : new Intl.NumberFormat("en-US", {
                                  maximumFractionDigits: 2,
                              }).format(hitungPajak[0].total_mu),
                    diskon_dok_mu:
                        hitungPajak[0].diskon_dok_mu % 1 >= 0.5
                            ? new Intl.NumberFormat("en-US", {
                                  maximumFractionDigits: 2,
                                  minimumFractionDigits: 2,
                              }).format(hitungPajak[0].diskon_dok_mu)
                            : new Intl.NumberFormat("en-US", {
                                  maximumFractionDigits: 2,
                              }).format(hitungPajak[0].diskon_dok_mu),
                    diskon_dok:
                        hitungPajak[0].diskon_dok === null
                            ? 0
                            : new Intl.NumberFormat("en-US", {
                                  maximumFractionDigits: hitungPajak[0].diskon_dok % 1 >= 0.5 ? 2 : 0,
                                  minimumFractionDigits: hitungPajak[0].diskon_dok % 1 >= 0.5 ? 2 : 0,
                              }).format(hitungPajak[0].diskon_dok),
                };
            }),
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getDetailDaftarSPMDlg = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await sjModel.getDetailDaftarSPMDlg(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_doFormattedDate = moment(item.tgl_do).format("YYYY-MM-DD HH:mm:ss");
            const tgl_kirim = moment(item.tgl_kirim).format("YYYY-MM-DD");
            const tgl_update = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_do: tgl_doFormattedDate,
                tgl_update: tgl_update,
                tgl_kirim: tgl_kirim,
            };
        });
        res.json({
            status: true,
            message: "Get getDetailDaftarSPMDlg Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getDetailSPMDlg = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;

    try {
        const [data] = await sjModel.getDetailSPMDlg(ent, param1, param2);
        const modifiedData = data.map((item) => {
            const tgl_doFormattedDate = moment(item.tgl_do).format("YYYY-MM-DD HH:mm:ss");
            const berat = parseFloat(item.berat.toFixed(2));
            return {
                ...item,
                berat: berat,
                tgl_do: tgl_doFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getDetailSPMDlg Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const postSimpanSJ = async (req, res) => {
    let pUcode;
    let connection;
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
            const [result] = await globalModels.getSp_GenerateUcode(ent, "SJ");
            pUcode = result[0]["@pUcode"];

            // Simpan data header
            headerResult = await sjModel.postSimpanSJ(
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
const patchEditSimpanSJ = async (req, res) => {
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
            headerResult = await sjModel.patchEditSimpanSJ(body, dbEnt);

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
            message: "Edit Simpan Header Detail MPB Success",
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

const statusIsPakai = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await sjModel.statusIsPakai(ent, param1);
        const modifiedData = data.map((item) => {
            const isPakaiModified = item.isPakai === 1 ? true : false;
            return {
                isPakai: isPakaiModified,
            };
        });
        res.json({
            status: true,
            message: "Get statusIsPakai Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getDetailJurnalSJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        // tgl_update;
        const [data] = await sjModel.getDetailJurnalSJ(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_dokumenFormattedDate = moment(item.tgl_dokumen).format("YYYY-MM-DD HH:mm:ss");
            const tgl_valutaFormattedDate =
                item.tgl_valuta === null ? null : moment(item.tgl_faktur).format("YYYY-MM-DD");
            const tgl_rekonsilFormattedDate =
                item.tgl_rekonsil === null ? null : moment(item.tgl_faktur).format("YYYY-MM-DD");
            const tgl_updateFormattedDate = moment(item.tgl_update).format("YYYY-MM-DD HH:mm:ss");
            return {
                ...item,
                tgl_dokumen: tgl_dokumenFormattedDate,
                tgl_rekonsil: tgl_rekonsilFormattedDate,
                tgl_update: tgl_updateFormattedDate,
                tgl_valuta: tgl_valutaFormattedDate,
            };
        });
        res.json({
            status: true,
            message: "Get getDetailJurnalSJ Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getHppSJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;

    try {
        const [data] = await sjModel.getHppSJ(ent, param1, param2, param3);

        res.json({
            status: true,
            message: "Get getHppSJ Succes",
            data: data[0],
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getTimbangSJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;

    try {
        const [data] = await sjModel.getTimbangSJ(ent, param1, param2, param3);
        const modifiedData = data.map((item) => {
            if (Buffer.isBuffer(item.tanggal)) {
                const tanggalFormatted =
                    item.tanggal === null ? null : moment(item.tanggal, "DD-MM-YYYY").format("DD-MM-YYYY");
                const jamFormatted = item.jam === null ? null : moment(item.jam, "HH:mm").format("HH:mm");
                const tgl_timbangFormatted = moment(item.tgl_timbang).format("YYYY-MM-DD HH:mm:ss");
                const sisa_kuFormatted = Buffer.from(item.sisa_ku).toString();
                const sisa_beratFormatted = Buffer.from(item.sisa_berat).toString();
                const panjangFormatted = Buffer.from(item.panjang).toString();
                return {
                    ...item,
                    tgl_timbang: tgl_timbangFormatted,
                    tanggal: tanggalFormatted,
                    jam: jamFormatted,
                    sisa_ku: sisa_kuFormatted,
                    sisa_berat: sisa_beratFormatted,
                    panjang: panjangFormatted,
                };
            }
            return item;
        });
        res.json({
            status: true,
            message: "Get getTimbangSJ Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getRPDSJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [info] = await globalModels.getInfo(ent);
        const [data] = await sjModel.getRPDSJ(ent, param1);
        const modifiedData = data.map((item, index) => {
            //   if (Buffer.isBuffer(item.relasi) && Buffer.isBuffer(item.nama_termin)) {
            //     const relasi = item.relasi.toString("utf8");
            //     const nama_termin = item.nama_termin.toString("utf8");
            //     return {
            //     //   ...item,
            //       relasi: relasi,
            //       nama_termin: nama_termin,
            //     };
            //   }
            const tgl_sjFormattedDated = moment(item.tgl_sj).format("YYYY-MM-DD HH:mm:ss");
            const tgl_trxsjFormattedDated = moment(item.tgl_trxsj).format("YYYY-MM-DD HH:mm:ss");
            const namaRelasiFormatted = Buffer.from(item.relasi).toString();
            const nama_terminFormatted = item.nama_termin.toString("utf8");

            return {
                // ...item,
                line_num: index + 1,
                no_item: item.no_item,
                diskripsi: item.diskripsi,
                qty: item.qty,
                satuan: item.satuan,
                berat2: item.berat2,
                keterangan: item.keterangan,
                // tgl_sj: tgl_sjFormattedDated,
                // tgl_trxsj: tgl_trxsjFormattedDated,
                // relasi: namaRelasiFormatted,
                // nama_termin: nama_terminFormatted,
            };
        });
        res.json({
            status: true,
            message: "Get getRPDSJ Succes",
            header_Entitas: ent,
            header_NamaEntitas: info[0].nama_prsh,
            header_Alamat1: info[0].alamat1,
            header_Alamat2: info[0].alamat2,
            header_Alamat3: info[0].alamat3,
            header_kodeSj: data[0].kode_sj,
            header_NoSj: data[0].no_sj,
            header_TglDokumen: moment(data[0].tgl_sj).format("YYYY-MM-DD HH:mm:ss"),
            header_TglKirim: moment(data[0].tgl_trxsj).format("YYYY-MM-DD HH:mm:ss"),
            header_fob: data[0].fob,
            header_namaGudang: data[0].nama_gudang,
            header_pengemudi: data[0].pengemudi,
            header_nopol: data[0].nopol,
            header_relasi: data[0].cetak_tunai === "Y" ? "TUNAI" : data[0].nama_relasi,
            header_alamatKirim: data[0].alamat_kirim,
            header_totalLine: modifiedData.length,
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getJamOperasionalSJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await sjModel.getJamOperasionalSJ(ent, param1);

        res.json({
            status: true,
            message: "Get getJamOperasionalSJ Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getIsCetakSPM = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await sjModel.getIsCetakSPM(ent, param1);

        res.json({
            status: true,
            message: "Get getIsCetakSPM Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListDetailDokSJ = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await sjModel.getListDetailDokSJ(ent, param1);

        res.json({
            status: true,
            message: "Get getListDetailDokSJ Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListPenerimaanBarangKontrak = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const paramLimit = req.query.paramLimit;

    try {
        const [data] = await sjModel.getListPenerimaanBarangKontrak(ent, param1, param2, param3, paramLimit);
        const modifiedData = data.map((item) => {
            return {
                ...item,
                id_lpb: item.id_lpb.toString("utf8"),
                tanggal: item.tanggal === null ? null : moment(item.tanggal).format("YYYY-MM-DD HH:mm:ss"),
            };
        });
        res.json({
            status: true,
            message: "Get getListPenerimaanBarangKontrak Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getListPenerimaanBarangMBIn = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;

    try {
        const [data] = await sjModel.getListPenerimaanBarangMBIn(ent, param1, param2);
        const modifiedData = data.map((item) => {
            return {
                ...item,
                kustom3: item.kustom3.toString("utf8"),
            };
        });
        res.json({
            status: true,
            message: "Get getListPenerimaanBarangMBIn Succes",
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
module.exports = {
    getListSJ,
    getListDetailSJ,
    getCustomerDialogSJ,
    getAlamatKirimSJ,
    getMasterSJ,
    getDaftarSPMDlg,
    getMasterDaftarSPMDlg,
    getDetailDaftarSPMDlg,
    getDetailSPMDlg,
    postSimpanSJ,
    patchEditSimpanSJ,
    statusIsPakai,
    getDetailJurnalSJ,
    getHppSJ,
    getTimbangSJ,
    getRPDSJ,
    getJamOperasionalSJ,
    getIsCetakSPM,
    getListDetailDokSJ,
    getListPenerimaanBarangKontrak,
    getListPenerimaanBarangMBIn,
};
