const { createBranchDBPools } = require('../../../../config/fasdbs');
const MasterSupplierModels = require('../../../../models/erp/master/supplier/index');
const globalModels = require('../../../../models/erp/global/index');
const moment = require('moment');
const getListSupplier = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;
    const param5 = req.query.param5;
    const param6 = req.query.param6;

    try {
        const [data] = await MasterSupplierModels.getListSupplier(ent, param1, param2, param3, param4, param5, param6);

        res.json({
            status: true,
            message: 'Get getListSupplier Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};
const postSimpanSupplier = async (req, res) => {
    let dbPools;
    let connection;
    let pUcode;
    const { body } = req;
    const ent = body.entitas;

    try {
        dbPools = await createBranchDBPools();
        const dbEnt = dbPools.pools[ent];

        if (!dbEnt) {
            throw new Error('Invalid \'ent\' value');
        }

        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Generate unique customer code
        const [result] = await globalModels.getSp_GenerateUcode(ent, 'SP');
        pUcode = result[0]['@pUcode'];

        // Insert customer data
        await MasterSupplierModels.postSimpanSupplier(body, dbEnt, pUcode);

        // Commit the transaction
        await connection.commit();

        return res.status(201).json({
            status: true,
            message: 'Simpan Data Customer Success',
            kode_dokumen: pUcode,
        });
    } catch (error) {
        console.error(error);
        if (connection) {
            await connection.rollback();
        }
        return res.status(500).json({
            status: false,
            message: 'Simpan Data Customer Failed',
            serverMessage: error.message,
        });
    } finally {
        if (connection) {
            await connection.release();
        }
    }
};
const getListJenisVendor = async (req, res) => {
    const ent = req.query.entitas;

    try {
        const [data] = await MasterSupplierModels.getListJenisVendor(ent);

        res.json({
            status: true,
            message: 'Get getListJenisVendor Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};

const getAkuHutangSupplier = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await MasterSupplierModels.getAkuHutangSupplier(ent, param1);

        res.json({
            status: true,
            message: 'Get getAkuHutangSupplier Succes',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};

const generateNoSupplier = async (req, res) => {
    const ent = req.query.entitas;

    try {
        const [data] = await MasterSupplierModels.generateNoSupplier(ent);
        if (data.length > 0) {
            let S = data[0].strnum.trim(); // Mengakses data dengan benar
            let C = '';

            for (let n = 0; n < S.length; n++) {
                const char = S[S.length - 1 - n];
                if (char >= '0' && char <= '9') {
                    C = char + C;
                } else {
                    break;
                }
            }

            if (C !== '') {
                S = S.slice(0, S.length - C.length);
                const newC = (parseInt(C) + 1).toString().padStart(C.length, '0');
                C = newC;
            } else {
                C = '0001';
            }

            const newNoCust = S + C; // Simpan nilai no_cust baru

            // Lakukan sesuatu dengan nilai S + C, misalnya menyimpan ke database atau digunakan lebih lanjut

            res.json({
                status: true,
                message: 'Get generateNoSupplier Success',
                data: newNoCust, // Kembalikan nilai no_cust baru dalam respon JSON
            });
        } else {
            res.json({
                status: false,
                message: 'No data found',
            });
        }
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};

const getDetailSupplier = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await MasterSupplierModels.getDetailSupplier(ent, param1);
        const [rekening] = await MasterSupplierModels.getRekeningSupplier(ent, param1);
        const [kategori] = await MasterSupplierModels.getKategoriSupplier(ent, param1);
        const [item] = await MasterSupplierModels.getItemSupp(ent, param1);
        const modifiedData = data.map((item) => {
            const modifiedItem = {
                ...item,
                tgl_supp: item.tgl_supp === null ? null : moment(item.tgl_supp).format('YYYY-MM-DD HH:mm:ss'),
                tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
            };
            return modifiedItem;
        });
        const modifiedRekening = rekening.map((item) => {
            const modifiedItem = {
                ...item,

                tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
            };
            return modifiedItem;
        });
        const modifiedItem = item.map((item) => {
            return {
                ...item,
                tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
            };
        });
        const modifiedKategori = kategori.map((item) => {
            return {
                ...item,
                tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
            };
        });
        const mergeData = {
            master: modifiedData[0],
            rekening: modifiedRekening,
            item: modifiedItem,
            kategori: modifiedKategori,
        };
        res.json({
            status: true,
            message: 'Get getDetailSupplier Succes',
            data: mergeData,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
};
const patchUpdateSupplier = async (req, res) => {
    let dbPools;
    let connection;
    let pUcode;
    const { body } = req;
    const ent = body.entitas;

    try {
        dbPools = await createBranchDBPools();
        const dbEnt = dbPools.pools[ent];

        if (!dbEnt) {
            throw new Error('Invalid \'ent\' value');
        }

        connection = await dbEnt.getConnection();
        await connection.beginTransaction();
        // Insert customer data
        const result = await MasterSupplierModels.patchUpdateSupplier(body, dbEnt);

        // Commit the transaction
        await connection.commit();

        return res.status(201).json({
            status: true,
            message: 'Update Data Supplier Success',
            data: result,
        });
    } catch (error) {
        console.error(error);
        if (connection) {
            await connection.rollback();
        }
        return res.status(500).json({
            status: false,
            message: 'Update Data Supplier Failed',
            serverMessage: error.message,
        });
    } finally {
        if (connection) {
            await connection.release();
        }
    }
};

module.exports = {
    getListSupplier,
    postSimpanSupplier,
    getListJenisVendor,
    getAkuHutangSupplier,
    generateNoSupplier,
    getDetailSupplier,
    patchUpdateSupplier,
};
