const { createBranchDBPools } = require("../../../../../config/fasdbs");
const kpiSalesmanModels = require("../../../../../models/erp/dashboard/kpi/salesman/index");
const moment = require("moment");
const getListNilaiKPI = async (req, res) => {
    const ent = req.query.entitas;

    try {
        const [data] = await kpiSalesmanModels.getListNilaiKPI(ent);

        res.json({
            status: true,
            message: "Get getListNilaiKPI Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const postSimpanNilaiKPI = async (req, res) => {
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
            headerResult = await kpiSalesmanModels.postSimpanNilaiKPI(
                body,
                dbEnt
                // dbPoolSales
            );
            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error.message);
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
            message: "post Simpan Nilai KPI Success",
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

const getTabelCall = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;

    try {
        const [data] = await kpiSalesmanModels.getTabelCall(ent, param1);

        res.json({
            status: true,
            message: "Get getTabelCall Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const postSimpanTabelCall = async (req, res) => {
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
            headerResult = await kpiSalesmanModels.postSimpanTabelCall(
                body,
                dbEnt
                // dbPoolSales
            );
            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error.message);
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
            message: "post Simpan Tabel Call Success",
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

const getKPIRealisasiKunjungan = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;

    try {
        const [data] = await kpiSalesmanModels.getKPIRealisasiKunjungan(ent, param1, param2, param3);

        res.json({
            status: true,
            message: "Get getKPIRealisasiKunjungan Succes",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const getDetailKPIRealisasiKunjungan = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;

    try {
        const [data] = await kpiSalesmanModels.getDetailKPIRealisasiKunjungan(ent, param1, param2);
        const groupedData = data.reduce((acc, curr) => {
            const key = `${curr.nama_sales}_${curr.kode_sales}`;
            if (!acc[key]) {
                acc[key] = {
                    tahun: curr.tahun,
                    nama_sales: curr.nama_sales,
                    kode_sales: curr.kode_sales,
                    total_target: 0,
                    total_realisasi: 0,
                    total_persen: 0,
                };
            }
            const monthSuffix = curr.bulan;
            acc[key][`target${monthSuffix}`] = curr.target;
            acc[key][`realisasi${monthSuffix}`] = curr.realisasi;
            acc[key][`persen${monthSuffix}`] = curr.persen;
            acc[key][`kpi${monthSuffix}`] = curr.kpi;
            acc[key].total_target += parseFloat(curr.target);
            acc[key].total_realisasi += parseFloat(curr.realisasi);
            acc[key].total_persen = ((acc[key].total_realisasi / acc[key].total_target) * 100).toFixed(4);
            return acc;
        }, {});

        const result = Object.values(groupedData).map((item) => {
            for (let month = 1; month <= 12; month++) {
                if (!item[`target${month}`]) {
                    item[`target${month}`] = "0";
                    item[`realisasi${month}`] = "0";
                    item[`persen${month}`] = "0";
                    item[`kpi${month}`] = "0";
                }
            }
            return item;
        });
        res.json({
            status: true,
            message: "Get getDetailKPIRealisasiKunjungan Succes",
            data: result,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
const hitungRealisasiKunjungan = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        let isHitungRealisasiKunjunganSuccessful;
        for (let bulan = 1; bulan <= 12; bulan++) {
            isHitungRealisasiKunjunganSuccessful = await kpiSalesmanModels.hitungRealisasiKunjungan(ent, param1, bulan);
        }
        if (isHitungRealisasiKunjunganSuccessful) {
            const [realisasiKunjunganData] = await kpiSalesmanModels.getRealisasiKunjunganData(ent, param1);

            const isInsertKpiSalesSuccessful = await kpiSalesmanModels.insertKpiSales(
                ent,
                param1,
                realisasiKunjunganData
            );
            if (isInsertKpiSalesSuccessful) {
                res.json({
                    status: true,
                    message: "Successfully calculated and inserted KPI sales data",
                    data: realisasiKunjunganData,
                });
            } else {
                res.status(500).json({
                    message: "Failed to insert KPI sales data",
                });
            }
        } else {
            res.status(500).json({
                message: "Failed to calculate realisasi kunjungan",
            });
        }
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const hitungEfektifCall = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    try {
        let isHitungRealisasiEfektifSuccessful;
        for (let bulan = 1; bulan <= 12; bulan++) {
            isHitungRealisasiEfektifSuccessful = await kpiSalesmanModels.hitungEfektifCall(ent, param1, bulan);
        }
        if (isHitungRealisasiEfektifSuccessful) {
            const [realisasiEfektifData] = await kpiSalesmanModels.getEfektifCallData(ent, param1);

            const insertKpiEfektifCallSales = await kpiSalesmanModels.insertKpiEfektifCallSales(
                ent,
                param1,
                realisasiEfektifData
            );
            if (insertKpiEfektifCallSales) {
                res.json({
                    status: true,
                    message: "Successfully calculated and inserted KPI sales Efektif Call data",
                    data: realisasiEfektifData,
                });
            } else {
                res.status(500).json({
                    message: "Failed to insert KPI sales Efektif Call data",
                });
            }
        } else {
            res.status(500).json({
                message: "Failed to calculate realisasi Efektif",
            });
        }
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getSummaryRealisasiKunjungan = async (req, res) => {
    const ent = req.query.entitas;
    const param1 = req.query.param1;
    const param2 = req.query.param2;
    const param3 = req.query.param3;
    const param4 = req.query.param4;
    const param5 = req.query.param5;

    try {
        const [header] = await kpiSalesmanModels.getSummaryHeaderRealisasiKunjungan(
            ent,
            param1,
            param2,
            param3,
            param4,
            param5
        );
        const [detail] = await kpiSalesmanModels.getSummaryDetailRealisasiKunjungan(
            ent,
            param1,
            param2,
            param3,
            param4,
            param5
        );

        const modiefiedDataDetail = detail.map((item) => {
            return {
                ...item,
                tanggal: item.tanggal.toString("utf8"),
            };
        });
        const mergeData = {
            header: header,
            detail: modiefiedDataDetail,
        };
        res.json({
            status: true,
            message: "Get getSummaryRealisasiKunjungan Succes",
            data: mergeData,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};
module.exports = {
    getListNilaiKPI,
    postSimpanNilaiKPI,
    getTabelCall,
    postSimpanTabelCall,
    getKPIRealisasiKunjungan,
    hitungRealisasiKunjungan,
    hitungEfektifCall,
    getDetailKPIRealisasiKunjungan,
    getSummaryRealisasiKunjungan,
};
