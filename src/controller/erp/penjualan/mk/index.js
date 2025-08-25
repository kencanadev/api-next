const { createBranchDBPools } = require('../../../../config/fasdbs');
const mkModels = require('../../../../models/erp/penjualan/mk/index');
const globalModels = require('../../../../models/erp/global/index');
const moment = require('moment');
const getListMK = async (req, res) => {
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
        const [data] = await mkModels.getListMK(ent, param1, param2, param3, param4, param5, param6, param7, param8);
        const modifiedData = data.map((item) => {
            const tgl_mkFormattedDate = item.tgl_mk === null ? null : moment(item.tgl_mk).format('YYYY-MM-DD HH:mm:ss');
            const tgl_updateFormattedDate =
                item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
            return {
                ...item,
                tgl_mk: tgl_mkFormattedDate,
                tgl_update: tgl_updateFormattedDate,
            };
        });
        res.json({
            status: true,
            message: 'Get getListMK Succes',
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};
const getListDetailDocMK = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await mkModels.getListDetailDocMK(ent, param1);

        res.json({
            status: true,
            message: 'Get getListDetailDocMK Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};
const getListCustomerMKDlg = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;

    try {
        const [data] = await mkModels.getListCustomerMKDlg(ent, param1, param2, param3);
        const modifiedData = data.map((item) => {
            const tgl_salesModified =
                item.tgl_sales === null ? null : moment(item.tgl_sales).format('YYYY-MM-DD HH:mm:ss');
            return {
                ...item,
                tgl_sales: tgl_salesModified,
            };
        });
        res.json({
            status: true,
            message: 'Get getListCustomerMKDlg Succes',
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};
const getMasterMK = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await mkModels.getMasterMK(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_mkModified = item.tgl_mk === null ? null : moment(item.tgl_mk).format('YYYY-MM-DD HH:mm:ss');
            const tgl_updateModified =
                item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
            const netto_muModified = item.netto_mu === null ? null : parseFloat(item.netto_mu);
            return {
                ...item,
                tgl_update: tgl_updateModified,
                tgl_mk: tgl_mkModified,
                netto_mu: netto_muModified,
            };
        });
        res.json({
            status: true,
            message: 'Get getListMasterMK Succes',
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};
const getDetailMK = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await mkModels.getDetailMK(ent, param1);
        const modifiedData = data.map((item) => {
            const pajak_fjModified = item.pajak_fj === null ? null : parseFloat(item.pajak_fj);
            const disc_per_itemModified = item.disc_per_item === null ? null : parseFloat(item.disc_per_item);
            const kursModified = item.kurs === null ? null : parseFloat(item.kurs);
            const kurs_pajakModified = item.kurs_pajak === null ? null : parseFloat(item.kurs_pajak);
            const harga_muModified = item.harga_mu === null ? null : parseFloat(item.harga_mu);
            const diskon_muModified = item.diskon_mu === null ? null : parseFloat(item.diskon_mu);
            const potongan_muModified = item.potongan_mu === null ? null : parseFloat(item.potongan_mu);
            const pajakModified = item.pajak === null ? null : parseFloat(item.pajak);
            const pajak_muModified = item.pajak_mu === null ? null : parseFloat(item.pajak_mu);
            const jumlah_muModified = item.jumlah_mu === null ? null : parseFloat(item.jumlah_mu);
            const jumlah_rpModified = item.jumlah_rp === null ? null : parseFloat(item.jumlah_rp);
            const hppModified = item.hpp === null ? null : parseFloat(item.hpp);
            return {
                ...item,
                pajak_fj: pajak_fjModified,
                disc_per_item: disc_per_itemModified,
                kurs: kursModified,
                kurs_pajak: kurs_pajakModified,
                harga_mu: harga_muModified,
                diskon_mu: diskon_muModified,
                potongan_mu: potongan_muModified,
                pajak: pajakModified,
                pajak_mu: pajak_muModified,
                jumlah_mu: jumlah_muModified,
                jumlah_rp: jumlah_rpModified,
                hpp: hppModified,
            };
        });
        res.json({
            status: true,
            message: 'Get getListDetailMK Succes',
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};
const getJurnalMK = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await mkModels.getJurnalMK(ent, param1);
        const modifiedData = data.map((item) => {
            const tgl_dokumenModified =
                item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss');
            const tgl_valutaModified =
                item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('YYYY-MM-DD HH:mm:ss');
            const tgl_rekonsilModified =
                item.tgl_rekonsil === null ? null : moment(item.tgl_rekonsil).format('YYYY-MM-DD HH:mm:ss');
            const tgl_updateModified =
                item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
            return {
                ...item,
                tgl_dokumen: tgl_dokumenModified,
                tgl_valuta: tgl_valutaModified,
                tgl_rekonsil: tgl_rekonsilModified,
                tgl_update: tgl_updateModified,
            };
        });
        res.json({
            status: true,
            message: 'Get getJurnalMK Succes',
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};

const getListFJDialog = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;

    try {
        const [data] = await mkModels.getListFJDialog(ent, param1, param2, param3);
        const modifiedData = data.map((item) => {
            const tglModified = item.tgl === null ? null : moment(item.tgl).format('YYYY-MM-DD HH:mm:ss');
            return {
                ...item,
                tgl: tglModified,
            };
        });
        res.json({
            status: true,
            message: 'Get getListFJDialog Succes',
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};
const getListTTBDialog = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;

    try {
        const [data] = await mkModels.getListTTBDialog(ent, param1, param2, param3, param4);

        const modifiedData = data.map((item) => {
            const tglModified = item.tgl === null ? null : moment(item.tgl).format('YYYY-MM-DD');
            return {
                ...item,
                tgl: tglModified,
            };
        });
        res.json({
            status: true,
            message: 'Get getListFJDialog Succes',
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};
const getListDialogTTBMK = async (req, res) => {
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
        const [data] = await mkModels.getListDialogTTBMK(
            ent,
            param1,
            param2,
            param3,
            param4,
            param5,
            param6,
            param7,
            param8,
        );
        const modifiedData = data.map((item) => {
            return {
                ...item,
                // jumlah_mu: parseFloat(item.jumlah_mu),
                kurs: parseFloat(item.kurs),
                kurs_pajak: parseFloat(item.kurs_pajak),
                harga_mu: parseFloat(item.harga_mu),
                diskon_mu: parseFloat(item.diskon_mu),
                potongan_mu: parseFloat(item.potongan_mu),
                pajak: parseFloat(item.pajak),
                pajak_mu: parseFloat(item.pajak_mu),
                jumlah_mu: parseFloat(item.jumlah_mu),
                jumlah_rp: parseFloat(item.jumlah_rp),
                hpp: parseFloat(item.hpp),
                pajak_fj: parseFloat(item.pajak_fj),
                disc_per_item: parseFloat(item.disc_per_item),
                kirim_per_item: parseFloat(item.kirim_per_item),
                harga_mu_fj: parseFloat(item.harga_mu_fj),
                potongan_mu_fj: parseFloat(item.potongan_mu_fj),
                pajak_d_fj: parseFloat(item.pajak_d_fj),
                tgl_ttb: item.tgl_ttb === null ? null : moment(item.tgl_ttb).format('YYYY-MM-DD HH:mm:ss'),
            };
        });
        res.json({
            status: true,
            message: 'Get getListDialogTTBMK Succes',
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};

const getListDetailJurnalMK = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await mkModels.getListDetailJurnalMK(ent, param1);
        const modifiedData = data.map((item) => {
            return {
                ...item,
                tgl_dokumen: item.tgl_dokumen === null ? null : moment(item.tgl_dokumen).format('YYYY-MM-DD HH:mm:ss'),
                tgl_valuta: item.tgl_valuta === null ? null : moment(item.tgl_valuta).format('YYYY-MM-DD HH:mm:ss'),
                tgl_rekonsil:
                    item.tgl_rekonsil === null ? null : moment(item.tgl_rekonsil).format('YYYY-MM-DD HH:mm:ss'),
                tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
                kurs: item.kurs === null ? null : parseFloat(item.kurs),
                debet_rp: item.debet_rp === null ? null : parseFloat(item.debet_rp),
                kredit_rp: item.kredit_rp === null ? null : parseFloat(item.kredit_rp),
                jumlah_rp: item.jumlah_rp === null ? null : parseFloat(item.jumlah_rp),
                jumlah_mu: item.jumlah_mu === null ? null : parseFloat(item.jumlah_mu),
                persen: item.persen === null ? null : parseFloat(item.persen),
            };
        });
        res.json({
            status: true,
            message: 'Get getListDetailJurnalMK Succes',
            data: modifiedData,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};

const getCekIsTunai = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await mkModels.getCekIsTunai(ent, param1);

        res.json({
            status: true,
            message: 'Get getCekIsTunai Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};

const getNamaLedger = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await mkModels.getNamaLedger(ent, param1);

        res.json({
            status: true,
            message: 'Get getNamaLedger Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};
const getCekAkunPajak = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await mkModels.getCekAkunPajak(ent, param1);

        res.json({
            status: true,
            message: 'Get getCekAkunPajak Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};

const getAkunAntarCabang = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await mkModels.getAkunAntarCabang(ent, param1);

        res.json({
            status: true,
            message: 'Get getAkunAntarCabang Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};

const postSimpanMK = async (req, res) => {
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
        await connection.query('START TRANSACTION');

        let headerResult;
        try {
            const [result] = await globalModels.getSp_GenerateUcode(ent, 'MK');
            pUcode = result[0]['@pUcode'];

            // Simpan data header
            headerResult = await mkModels.postSimpanMK(
                body,
                dbEnt,
                // dbPoolSales,
                pUcode,
            );

            // Commit the transaction if everything is successful
            await connection.query('COMMIT');
        } catch (error) {
            console.error(error);
            // Rollback the transaction if there's an error in header or detail
            await connection.query('ROLLBACK');

            return res.json({
                status: false,
                message: error.message,
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: 'Simpan Header Detail MK Success',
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

const patchUpdateMK = async (req, res) => {
    let connection;
    const dbPools = await createBranchDBPools();
    const { body } = req;
    const ent = body.entitas;
    const dbEnt = dbPools.pools[ent];
    try {
        if (!dbEnt) {
            throw new Error('Entitas tidak valid');
        }

        connection = await dbEnt.getConnection();

        await connection.query('START TRANSACTION');

        let headerResult;
        try {
            headerResult = await mkModels.patchUpdateMK(body, dbEnt);

            await connection.query('COMMIT');
        } catch (error) {
            console.error(error);

            await connection.query('ROLLBACK');

            return res.json({
                status: false,
                message: error.message,
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: 'Edit Simpan Header Detail MK Success',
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
module.exports = {
    getListMK,
    getListDetailDocMK,
    getListCustomerMKDlg,
    getMasterMK,
    getDetailMK,
    getJurnalMK,
    getListFJDialog,
    getListTTBDialog,
    getListDialogTTBMK,
    getListDetailJurnalMK,
    getCekIsTunai,
    getNamaLedger,
    getCekAkunPajak,
    getAkunAntarCabang,
    postSimpanMK,
    patchUpdateMK,
};
