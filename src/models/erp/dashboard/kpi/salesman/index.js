const { createBranchDBPools } = require("../../../../../config/fasdbs");
const { initializeBranchConnections } = require("../../../../../config/orm");

const getListNilaiKPI = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        * 
    FROM
        tb_kpi_kunjung 
    ORDER BY
        ach
   `;
    return dbEnt.query(selectSql);
};
const postSimpanNilaiKPI = async (body, dbEnt) => {
    let connection;
    let headerResult;
    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();
        const deleteAchQuery = `DELETE FROM tb_kpi_kunjung`;
        await connection.query(deleteAchQuery);
        for (const data of body.data) {
            const SqlQueryHeader = `INSERT INTO tb_kpi_kunjung ( ach, nilai ) VALUES (?, ?)`;
            const headerValues = ["ach", "nilai"];
            const headerValuesMapped = headerValues.map((a) => {
                return data[a] !== undefined ? data[a] : null;
            });
            headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
        }
        await connection.commit();
        return headerResult;
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        throw error;
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const getTabelCall = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        * 
    FROM
        tb_kpi_call 
    WHERE
        tahun = "${param1}"
   `;
    return dbEnt.query(selectSql);
};
const postSimpanTabelCall = async (body, dbEnt) => {
    let connection;
    let headerResult;
    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        for (const data of body.data) {
            const deleteAchQuery = `DELETE FROM tb_kpi_call WHERE tahun = ?`;
            await connection.query(deleteAchQuery, [data.tahun]);

            const SqlQueryHeader = `INSERT INTO tb_kpi_call ( tahun, c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12, e1, e2, e3, e4, e5, e6, e7, e8, e9, e10, e11, e12 ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
            const headerValues = [
                "tahun",
                "c1",
                "c2",
                "c3",
                "c4",
                "c5",
                "c6",
                "c7",
                "c8",
                "c9",
                "c10",
                "c11",
                "c12",
                "e1",
                "e2",
                "e3",
                "e4",
                "e5",
                "e6",
                "e7",
                "e8",
                "e9",
                "e10",
                "e11",
                "e12",
            ];
            const headerValuesMapped = headerValues.map((a) => {
                return data[a] !== undefined ? data[a] : null;
            });
            headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
        }
        await connection.commit();
        return headerResult;
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        throw error;
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const getKPIRealisasiKunjungan = async (ent, param1, param2, param3) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const salesCodes = param3.split(";");

    const whrsales = salesCodes.map((code) => `(a.kode_sales = "${code}")`).join(" OR ");

    const setCollation = `SET Collation_Connection = 'latin1_general_ci';`;
    const setWarning = `SET SQL_WARNINGS = 0;`;
    const selectSql = `
    SELECT
        SUM( a.target ) AS target,
        SUM( a.realisasi ) AS realisasi,
        SUM( a.realisasi )/ SUM( a.target )* 100 AS persen,
        AVG( a.kpi ) AS kpi 
    FROM
        tb_kpi_sales_kunjung a
        LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales 
    WHERE
        a.tahun = "${param1}"
        AND a.bulan = "${param2}"
        AND (${whrsales})
   `;
    return dbEnt
        .query(setCollation)
        .then(() => dbEnt.query(setWarning))
        .then(() => dbEnt.query(selectSql));
};
const getDetailKPIRealisasiKunjungan = async (ent, param1, param2) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const salesCodes = param2.split(";");

    const whrsales = salesCodes.map((code) => `(s.kode_sales = "${code}")`).join(" OR ");

    const setCollation = `SET Collation_Connection = 'latin1_general_ci';`;
    const setWarning = `SET SQL_WARNINGS = 0;`;
    const selectSql = `
    SELECT
        a.tahun,
        a.bulan,
        a.kode_sales,
        s.nama_sales,
        a.target,
        a.realisasi,
        a.persen,
        a.kpi 
    FROM
        tb_kpi_sales_kunjung a
        LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales 
    WHERE
        a.tahun = ${param1}  
        AND (${whrsales})
    ORDER BY s.nama_sales
   `;
    return dbEnt
        .query(setCollation)
        .then(() => dbEnt.query(setWarning))
        .then(() => dbEnt.query(selectSql));
};
const hitungRealisasiKunjungan = async (ent, tahun, bulan) => {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    let connection;
    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        const setCollation = `SET Collation_Connection = 'latin1_general_ci';`;
        const setWarning = `SET SQL_WARNINGS = 0;`;
        const setTahun = `SET @tahun = ?;`;
        const setBulan = `SET @bulan = ?;`;

        await connection.query(setCollation);
        await connection.query(setWarning);
        await connection.query(setTahun, [tahun]);
        await connection.query(setBulan, [bulan]);

        const deleteSql = `DELETE FROM tb_kpi_sales_kunjung WHERE tahun = @tahun AND bulan = @bulan;`;
        await connection.query(deleteSql);

        const insertSql = `
            INSERT INTO tb_kpi_sales_kunjung
            SELECT #a.*,
            @tahun AS tahun,
            @bulan AS bulan,
            a.kode_sales,
            a.target_call AS target,
            a.realisasi_call AS realisasi,
            ROUND((a.realisasi_call/a.target_call)*100) AS persen,
            #  udf_getkpi_call(ROUND((a.realisasi_call/a.target_call)*100)) AS kpi
            udf_getkpi_call(a.realisasi_call) AS kpi
            FROM
            (
            SELECT s.kode_sales,s.nama_sales,kt.hari,
            IFNULL((CASE 
            WHEN @bulan=1 THEN IFNULL(b.c1,0)
            WHEN @bulan=2 THEN IFNULL(b.c2,0)
            WHEN @bulan=3 THEN IFNULL(b.c3,0)
            WHEN @bulan=4 THEN IFNULL(b.c4,0)
            WHEN @bulan=5 THEN IFNULL(b.c5,0)
            WHEN @bulan=6 THEN IFNULL(b.c6,0)
            WHEN @bulan=7 THEN IFNULL(b.c7,0)
            WHEN @bulan=8 THEN IFNULL(b.c8,0)
            WHEN @bulan=9 THEN IFNULL(b.c9,0)
            WHEN @bulan=10 THEN IFNULL(b.c10,0)
            WHEN @bulan=11 THEN IFNULL(b.c11,0)
            WHEN @bulan=12 THEN IFNULL(b.c12,0)
            END),0) AS target_call,
            IFNULL(kt.kunjung,0) AS realisasi_call,
            IFNULL((CASE 
            WHEN @bulan=1 THEN IFNULL(b.e1,0)
            WHEN @bulan=2 THEN IFNULL(b.e2,0)
            WHEN @bulan=3 THEN IFNULL(b.e3,0)
            WHEN @bulan=4 THEN IFNULL(b.e4,0)
            WHEN @bulan=5 THEN IFNULL(b.e5,0)
            WHEN @bulan=6 THEN IFNULL(b.e6,0)
            WHEN @bulan=7 THEN IFNULL(b.e7,0)
            WHEN @bulan=8 THEN IFNULL(b.e8,0)
            WHEN @bulan=9 THEN IFNULL(b.e9,0)
            WHEN @bulan=10 THEN IFNULL(b.e10,0)
            WHEN @bulan=11 THEN IFNULL(b.e11,0)
            WHEN @bulan=12 THEN IFNULL(b.e12,0)
            END),0) AS target_efektif,
            IFNULL(ko.kunjung,0) AS realisasi_efektif     
            FROM tb_m_sales s
            LEFT JOIN tb_kpi_call b ON b.tahun=@tahun
            #============== Rencana Kunjungan Salesman yg dikunjungi ================
            LEFT JOIN
            (SELECT
                k.kode_sales,  
                COUNT(DISTINCT a.tanggal) AS hari,
                SUM(a.kunjung = "Y") AS kunjung
            FROM tb_dsp_rks a
            LEFT JOIN tb_msp_rks k ON k.kode_rks = a.kode_rks
            LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
            WHERE a.validasi="Y" AND YEAR(a.tanggal)=@tahun AND MONTH(a.tanggal)=@bulan
            GROUP BY k.kode_sales
            ) kt ON (kt.kode_sales=s.kode_sales)
            #============== Aktif Outlet bulan realisasi ==================
            LEFT JOIN
            (SELECT
                a.kode_sales, 
                COUNT(DISTINCT c.kode_cust) AS kunjung
            FROM tb_m_fj a
            LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
            WHERE YEAR(a.tgl_fj)=@tahun AND MONTH(a.tgl_fj)=@bulan
            GROUP BY a.kode_sales
            ) ko ON (ko.kode_sales=s.kode_sales) 
            WHERE s.internal="N" AND s.jabatan="Salesman" AND kt.kode_sales IS NOT NULL
            ORDER BY s.nama_sales
            ) a
            ;
        `;
        const [result] = await connection.query(insertSql);

        await connection.commit();
        return true;
    } catch (error) {
        if (connection) await connection.rollback();
        throw error;
    } finally {
        if (connection) await connection.release();
    }
};
const getRealisasiKunjunganData = async (ent, tahun) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `SELECT kode_sales, bulan, kpi FROM tb_kpi_sales_kunjung WHERE tahun = ${tahun} ORDER BY kode_sales;`;
    return dbEnt.query(selectSql);
};
const insertKpiSales = async (ent, tahun, data) => {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    let connection;
    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        for (const record of data) {
            const { kode_sales, bulan, kpi } = record;
            const insertSql = `
                INSERT INTO tb_kpi_sales
                SET tahun = ?,
                    bulan = ?,
                    kode_sales = ?,
                    kpi2 = ?
                    ON DUPLICATE KEY UPDATE
                    kpi2 = ?;
                    `;
            await connection.query(insertSql, [tahun, bulan, kode_sales, kpi, kpi]);
        }

        await connection.commit();
        return true;
    } catch (error) {
        if (connection) await connection.rollback();
        throw error;
    } finally {
        if (connection) await connection.release();
    }
};
const hitungEfektifCall = async (ent, tahun, bulan) => {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    let connection;
    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        const setCollation = `SET Collation_Connection = 'latin1_general_ci';`;
        const setWarning = `SET SQL_WARNINGS = 0;`;
        const setTahun = `SET @tahun = ?;`;
        const setBulan = `SET @bulan = ?;`;

        await connection.query(setCollation);
        await connection.query(setWarning);
        await connection.query(setTahun, [tahun]);
        await connection.query(setBulan, [bulan]);

        const deleteSql = `DELETE FROM tb_kpi_sales_efektifcall WHERE tahun = @tahun AND bulan = @bulan;`;
        await connection.query(deleteSql);

        const insertSql = `
        INSERT INTO tb_kpi_sales_efektifcall SELECT#a.*,
        @tahun AS tahun,
        @bulan AS bulan,
        a.kode_sales,
        a.target_efektif AS target,
        a.realisasi_efektif AS realisasi,
        ROUND(( a.realisasi_efektif / a.target_efektif )* 100 ) AS persen,#  udf_getkpi_efektifcall(ROUND((a.realisasi_efektif/a.target_efektif)*100)) AS kpi
        udf_getkpi_efektifcall ( a.realisasi_efektif ) AS kpi 
        FROM
        (
            SELECT
            s.kode_sales,
                s.nama_sales,
                kt.hari,
                IFNULL((
                    CASE
                            
                            WHEN @bulan = 1 THEN
                            IFNULL( b.c1, 0 ) 
                            WHEN @bulan = 2 THEN
                            IFNULL( b.c2, 0 ) 
                            WHEN @bulan = 3 THEN
                            IFNULL( b.c3, 0 ) 
                            WHEN @bulan = 4 THEN
                            IFNULL( b.c4, 0 ) 
                            WHEN @bulan = 5 THEN
                            IFNULL( b.c5, 0 ) 
                            WHEN @bulan = 6 THEN
                            IFNULL( b.c6, 0 ) 
                            WHEN @bulan = 7 THEN
                            IFNULL( b.c7, 0 ) 
                            WHEN @bulan = 8 THEN
                            IFNULL( b.c8, 0 ) 
                            WHEN @bulan = 9 THEN
                            IFNULL( b.c9, 0 ) 
                            WHEN @bulan = 10 THEN
                            IFNULL( b.c10, 0 ) 
                            WHEN @bulan = 11 THEN
                            IFNULL( b.c11, 0 ) 
                            WHEN @bulan = 12 THEN
                            IFNULL( b.c12, 0 ) 
                        END 
                        ),
                        0 
                        ) AS target_call,
                    IFNULL( kt.kunjung, 0 ) AS realisasi_call,
                    IFNULL((
                        CASE
                                
                        WHEN @bulan = 1 THEN
                        IFNULL( b.e1, 0 ) 
                        WHEN @bulan = 2 THEN
                        IFNULL( b.e2, 0 ) 
                                WHEN @bulan = 3 THEN
                                IFNULL( b.e3, 0 ) 
                                WHEN @bulan = 4 THEN
                                IFNULL( b.e4, 0 ) 
                                WHEN @bulan = 5 THEN
                                IFNULL( b.e5, 0 ) 
                                WHEN @bulan = 6 THEN
                                IFNULL( b.e6, 0 ) 
                                WHEN @bulan = 7 THEN
                                IFNULL( b.e7, 0 ) 
                                WHEN @bulan = 8 THEN
                                IFNULL( b.e8, 0 ) 
                                WHEN @bulan = 9 THEN
                                IFNULL( b.e9, 0 ) 
                                WHEN @bulan = 10 THEN
                                IFNULL( b.e10, 0 ) 
                                WHEN @bulan = 11 THEN
                                IFNULL( b.e11, 0 ) 
                                WHEN @bulan = 12 THEN
                                IFNULL( b.e12, 0 ) 
                            END 
                            ),
                            0 
                            ) AS target_efektif,
                            IFNULL( ko.kunjung, 0 ) AS realisasi_efektif 
                    FROM
                    tb_m_sales s
                        LEFT JOIN tb_kpi_call b ON b.tahun = @tahun #============== Rencana Kunjungan Salesman yg dikunjungi ================
                        LEFT JOIN (
                        SELECT
                        k.kode_sales,
                        COUNT( DISTINCT a.tanggal ) AS hari,
                        SUM( a.kunjung = "Y" ) AS kunjung 
                        FROM
                        tb_dsp_rks a
                            LEFT JOIN tb_msp_rks k ON k.kode_rks = a.kode_rks
                            LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust 
                        WHERE
                            a.validasi = "Y" 
                            AND YEAR ( a.tanggal )= @tahun 
                            AND MONTH ( a.tanggal )= @bulan 
                        GROUP BY
                            k.kode_sales 
                        ) kt ON ( kt.kode_sales = s.kode_sales ) #============== Aktif Outlet bulan realisasi ==================
                        LEFT JOIN (
                        SELECT
                            a.kode_sales,
                            COUNT( DISTINCT c.kode_cust ) AS kunjung 
                        FROM
                            tb_m_fj a
                            LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust 
                        WHERE
                        YEAR ( a.tgl_fj )= @tahun 
                        AND MONTH ( a.tgl_fj )= @bulan 
                        GROUP BY
                        a.kode_sales 
                        ) ko ON ( ko.kode_sales = s.kode_sales ) 
                        WHERE
                        s.internal = "N" 
                        AND s.jabatan = "Salesman" 
                        AND kt.kode_sales IS NOT NULL 
                        ORDER BY
                        s.nama_sales 
            ) a;
            `;
        const [result] = await connection.query(insertSql);

        await connection.commit();
        return true;
    } catch (error) {
        if (connection) await connection.rollback();
        throw error;
    } finally {
        if (connection) await connection.release();
    }
};
const getEfektifCallData = async (ent, tahun) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const selectSql = `SELECT kode_sales,bulan,kpi FROM tb_kpi_sales_efektifcall WHERE tahun=${tahun} ORDER BY kode_sales;`;
    return dbEnt.query(selectSql);
};

const insertKpiEfektifCallSales = async (ent, tahun, data) => {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    let connection;
    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        for (const record of data) {
            const { kode_sales, bulan, kpi } = record;

            const insertSql = `
                INSERT INTO tb_kpi_sales
                SET tahun = ?,
                    bulan = ?,
                    kode_sales = ?,
                    kpi3 = ?
                    ON DUPLICATE KEY UPDATE
                    kpi3 = ?;
                    `;
            await connection.query(insertSql, [tahun, bulan, kode_sales, kpi, kpi]);
        }

        await connection.commit();
        return true;
    } catch (error) {
        if (connection) await connection.rollback();
        throw error;
    } finally {
        if (connection) await connection.release();
    }
};

const getSummaryHeaderRealisasiKunjungan = async (ent, param1, param2, param3) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const setCollation = `SET Collation_Connection = 'latin1_general_ci';`;
    const setWarning = `SET SQL_WARNINGS = 0;`;
    const setTahun = `SET @tahun = ${param1};`;
    const setBulan = `SET @bulan = ${param2};`;
    const setTglAwal = `SET @tgl_awal = DATE ( CONCAT_WS( '-', @tahun, @bulan, 1 ));`;
    const setTglAkhir = `SET @tgl_akhir = TIMESTAMP ( LAST_DAY( @tgl_awal ), '23:59:59' );`;
    const setKodeSales = `SET @kode_sales = "${param3}";`;
    const selectSql = `
    SELECT
        b.kode_sales,
        a.hr_kerja,
        a.rencana,
        a.realisasi,
        a.luar_rencana,
        a.tot_kunjung,
        a.noo,
        da.jm_so,
        da.jm_ku,
        da.jm_fj,
        (
        CASE
                
                WHEN @bulan = 1 THEN
                t.c1 
                WHEN @bulan = 2 THEN
                t.c2 
                WHEN @bulan = 3 THEN
                t.c3 
                WHEN @bulan = 4 THEN
                t.c4 
                WHEN @bulan = 5 THEN
                t.c5 
                WHEN @bulan = 6 THEN
                t.c6 
                WHEN @bulan = 7 THEN
                t.c7 
                WHEN @bulan = 8 THEN
                t.c8 
                WHEN @bulan = 9 THEN
                t.c9 
                WHEN @bulan = 10 THEN
                t.c10 
                WHEN @bulan = 11 THEN
                t.c11 
                WHEN @bulan = 12 THEN
                t.c12 
            END 
            ) AS target_call 
        FROM
            tb_m_sales b
            LEFT JOIN (
            SELECT
                b.kode_sales,
                a.tanggal,
                a.kode_rks,
                COUNT( DISTINCT a.tanggal ) AS hr_kerja,
                SUM( a.rencana = 'Y' ) AS rencana,
                SUM( a.rencana = 'Y' AND a.kunjung = 'Y' AND a.validasi = 'Y' ) AS realisasi,
                SUM( a.rencana = 'T' AND a.kunjung = 'Y' AND a.validasi = 'Y' ) AS luar_rencana,
                SUM( a.kunjung = 'Y' AND a.validasi = 'Y' ) AS tot_kunjung,
                SUM( a.baru = 'Y' ) AS noo 
            FROM
                tb_dsp_rks a
                LEFT JOIN tb_msp_rks b ON b.kode_rks = a.kode_rks 
            WHERE
                a.tanggal BETWEEN @tgl_awal 
                AND @tgl_akhir 
            GROUP BY
                a.kode_rks 
            ) a ON a.kode_sales = b.kode_sales
            LEFT JOIN tb_kpi_call t ON t.tahun = @tahun
            LEFT JOIN (
            SELECT
                SUM( jm_so ) AS jm_so,
                SUM( jm_ku ) AS jm_ku,
                SUM( jm_fj ) AS jm_fj 
            FROM
                (
                SELECT DISTINCTROW
                    d.tanggal,
                    d.kode_cust,
                    d.rencana,
                    d.kunjung,
                    IFNULL( d.jm_so, 0 ) AS jm_so,
                    IFNULL( d.jm_ku, 0 ) AS jm_ku,
                    IFNULL( d.jm_fj, 0 ) AS jm_fj 
                    FROM-- gabungan hks dan non hks
                    (
                        (
                        SELECT
                            a.tanggal,
                            a.kode_cust,
                            c.kode_area,
                            e.nama_relasi,
                            a.rencana,
                            a.kunjung,
                            IFNULL( so.jml, 0 ) AS jm_so,
                            IFNULL( ku.jml, 0 ) AS jm_ku,
                            IFNULL( fj.jml, 0 ) AS jm_fj,
                            a.ket1,
                            a.ket2,
                            a.ket tujuan,
                            g.kode_sales,
                            c.kelas 
                        FROM
                            tb_dsp_rks a
                            LEFT JOIN tb_msp_hks b ON b.kode_rks = a.kode_rks
                            LEFT JOIN tb_msp_rks g ON g.kode_rks = a.kode_rks
                            LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
                            LEFT JOIN tb_m_relasi e ON e.kode_relasi = c.kode_relasi # Order Penjualan ==================
                            LEFT JOIN (
                            SELECT DATE
                                ( a.tgl_bpb ) AS tanggal,
                                b.kode_cust,
                                COUNT( a.kode_so ) AS jml 
                            FROM
                                tb_m_so a
                                LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust 
                            WHERE
                                a.tgl_bpb BETWEEN @tgl_awal 
                                AND @tgl_akhir 
                                AND a.kode_sales = @kode_sales 
                            GROUP BY
                                tanggal,
                                b.kode_cust 
                            ) so ON so.tanggal = a.tanggal 
                            AND so.kode_cust = a.kode_cust # PPI ==============================
                            LEFT JOIN (
                            SELECT DATE
                                ( b.tgl_ttp ) AS tanggal,
                                d.kode_cust,
                                c.kode_sales,
                                COUNT( a.kode_fj ) AS jml 
                            FROM
                                tb_d_penerimaan a
                                LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
                                LEFT JOIN tb_m_fj c ON c.kode_fj = a.kode_fj
                                LEFT JOIN tb_m_cust d ON d.kode_cust = c.kode_cust 
                            WHERE
                                b.tgl_ttp BETWEEN @tgl_awal 
                                AND @tgl_akhir 
                                AND c.kode_sales = @kode_sales 
                            GROUP BY
                                tanggal,
                                d.kode_cust 
                            ) ku ON ku.tanggal = a.tanggal 
                            AND ku.kode_cust = a.kode_cust # Faktur ============================
                            LEFT JOIN (
                            SELECT DATE
                                ( a.tgl_fj ) AS tanggal,
                                a.kode_cust,
                                a.kode_sales,
                                COUNT( DISTINCT a.kode_cust ) AS jml 
                            FROM
                                tb_m_fj a 
                            WHERE
                                a.tgl_fj BETWEEN @tgl_awal 
                                AND @tgl_akhir 
                                AND a.kode_sales = @kode_sales 
                            GROUP BY
                                tanggal,
                                a.kode_cust,
                                a.kode_sales 
                            ) AS fj ON fj.tanggal = a.tanggal 
                            AND fj.kode_cust = a.kode_cust 
                            AND fj.kode_sales = g.kode_sales 
                        WHERE
                            a.validasi = "Y" 
                            AND a.tanggal BETWEEN @tgl_awal 
                            AND @tgl_akhir 
                            AND g.kode_sales = @kode_sales 
                        GROUP BY
                            tanggal,
                            a.kode_cust 
                        ) -- end rekap hks
                        UNION-- rekap hasil non hks
                        (
                        SELECT
                            a.tanggal,
                            a.kode_cust,
                            a.kode_area,
                            b.nama_relasi,
                            'T' AS rencana,
                            'T' AS kunjung,
                            SUM(
                            IFNULL( a.jm_so, 0 )) AS jm_so,
                            SUM(
                            IFNULL( a.jm_ku, 0 )) AS jm_ku,
                            SUM(
                            IFNULL( a.jm_fj, 0 )) AS jm_fj,
                            '' AS ket1,
                            '' AS ket2,
                            '' AS tujuan,
                            a.kode_sales,
                            bc.kelas 
                        FROM
                            (# Order Penjualan ==================
                                (
                                SELECT
                                    a.* 
                                FROM
                                    (
                                    SELECT DATE
                                        ( a.tgl_bpb ) AS tanggal,
                                        b.kode_cust,
                                        a.kode_sales,
                                        b.kode_area,
                                        COUNT( a.kode_so ) AS jm_so,
                                        0 AS jm_ku,
                                        0 AS jm_fj 
                                    FROM
                                        tb_m_so a
                                        LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust 
                                    WHERE
                                        a.tgl_bpb BETWEEN @tgl_awal 
                                        AND @tgl_akhir 
                                        AND a.kode_sales = @kode_sales 
                                    GROUP BY
                                        tanggal,
                                        b.kode_cust 
                                    ) a 
                                WHERE
                                    a.kode_cust NOT IN (
                                    SELECT
                                        m.kode_cust 
                                    FROM
                                        tb_dsp_rks m
                                        LEFT OUTER JOIN tb_msp_rks n ON n.kode_rks = m.kode_rks 
                                    WHERE
                                        n.kode_sales = @kode_sales 
                                        AND m.validasi = "Y" 
                                        AND DATE ( m.tanggal ) = a.tanggal 
                                    ) 
                                GROUP BY
                                    a.tanggal,
                                    a.kode_cust 
                                ORDER BY
                                    a.tanggal,
                                    a.kode_cust 
                                ) UNION ALL# PPI ==============================
                                (
                                SELECT
                                    a.* 
                                FROM
                                    (
                                    SELECT DATE
                                        ( b.tgl_ttp ) AS tanggal,
                                        d.kode_cust,
                                        c.kode_sales,
                                        d.kode_area,
                                        0 AS jm_so,
                                        COUNT( a.kode_fj ) AS jm_ku,
                                        0 AS jm_fj 
                                    FROM
                                        tb_d_penerimaan a
                                        LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
                                        LEFT JOIN tb_m_fj c ON c.kode_fj = a.kode_fj
                                        LEFT JOIN tb_m_cust d ON d.kode_cust = c.kode_cust 
                                    WHERE
                                        b.tgl_ttp BETWEEN @tgl_awal 
                                        AND @tgl_akhir 
                                        AND c.kode_sales = @kode_sales 
                                    GROUP BY
                                        tanggal,
                                        d.kode_cust 
                                    ) a 
                                WHERE
                                    a.kode_cust NOT IN (
                                    SELECT
                                        m.kode_cust 
                                    FROM
                                        tb_dsp_rks m
                                        LEFT JOIN tb_msp_rks n ON n.kode_rks = m.kode_rks 
                                    WHERE
                                        n.kode_sales = @kode_sales 
                                        AND m.validasi = "Y" 
                                        AND DATE ( m.tanggal ) = a.tanggal 
                                    ) 
                                GROUP BY
                                    a.tanggal,
                                    a.kode_cust 
                                ORDER BY
                                    a.tanggal,
                                    a.kode_cust 
                                ) UNION ALL# Faktur ============================
                                (
                                SELECT
                                    a.* 
                                FROM
                                    (
                                    SELECT DATE
                                        ( a.tgl_fj ) AS tanggal,
                                        a.kode_cust,
                                        a.kode_sales,
                                        b.kode_area,
                                        0 AS jm_so,
                                        0 AS jm_ku,
                                        COUNT( DISTINCT a.kode_cust ) AS jm_fj 
                                    FROM
                                        tb_m_fj a
                                        LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust 
                                    WHERE
                                        a.tgl_fj BETWEEN @tgl_awal 
                                        AND @tgl_akhir 
                                        AND a.kode_sales = @kode_sales 
                                    GROUP BY
                                        tanggal,
                                        b.kode_cust 
                                    ) a
                                    LEFT OUTER JOIN (
                                    SELECT
                                        mr.kode_sales,
                                        d.kode_cust,
                                        d.tanggal 
                                    FROM
                                        tb_dsp_rks d
                                        LEFT JOIN tb_msp_hks mh ON mh.kode_rks = d.kode_rks
                                        LEFT JOIN tb_msp_rks mr ON mh.kode_rks = d.kode_rks 
                                    WHERE
                                        d.validasi = "Y" 
                                        AND d.tanggal BETWEEN @tgl_awal 
                                        AND @tgl_akhir 
                                        AND mr.kode_sales = @kode_sales 
                                    ) b ON b.kode_sales = a.kode_sales 
                                    AND b.kode_cust = a.kode_cust 
                                    AND b.tanggal = a.tanggal 
                                WHERE
                                    b.kode_cust IS NULL 
                                GROUP BY
                                    a.tanggal,
                                    a.kode_cust 
                                ORDER BY
                                    a.tanggal,
                                    a.kode_cust 
                                ) 
                            ) a
                            LEFT JOIN tb_m_cust bc ON bc.kode_cust = a.kode_cust
                            LEFT JOIN tb_m_relasi b ON b.kode_relasi = bc.kode_relasi 
                        GROUP BY
                            tanggal,
                            kode_cust 
                        ) -- end rekap hasil non hks
                        
                    ) d -- end gabungan hks dan non hks
                    LEFT JOIN tb_m_sales s ON s.kode_sales = d.kode_sales
                    LEFT JOIN tb_m_area_sub sa ON sa.kode_sub_area = s.kode_sales
                    LEFT JOIN tb_m_area a ON a.kode_area = d.kode_area 
                ORDER BY
                    d.tanggal,
                    d.rencana DESC,
                    d.kunjung DESC,
                    d.nama_relasi 
                ) a 
            ) da ON TRUE 
    WHERE
        b.kode_sales = @kode_sales;
   `;
    return dbEnt
        .query(setCollation)
        .then(() => dbEnt.query(setWarning))
        .then(() => dbEnt.query(setTahun))
        .then(() => dbEnt.query(setBulan))
        .then(() => dbEnt.query(setTglAwal))
        .then(() => dbEnt.query(setTglAkhir))
        .then(() => dbEnt.query(setKodeSales))
        .then(() => dbEnt.query(selectSql));
};

const getSummaryDetailRealisasiKunjungan = async (ent, param1, param2, param3) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const setCollation = `SET Collation_Connection = 'latin1_general_ci';`;
    const setWarning = `SET SQL_WARNINGS = 0;`;
    const setTahun = `SET @tahun = ${param1};`;
    const setBulan = `SET @bulan = ${param2};`;
    const setTglAwal = `SET @tgl_awal = DATE ( CONCAT_WS( '-', @tahun, @bulan, 1 ));`;
    const setTglAkhir = `SET @tgl_akhir = TIMESTAMP ( LAST_DAY( @tgl_awal ), '23:59:59' );`;
    const setKodeSales = `SET @kode_sales = "${param3}";`;
    const selectSql = `
    SELECT DISTINCTROW
        DATE_FORMAT( d.tanggal, '%d-%m-%Y' ) AS tanggal,
        0 AS noid,
    d.kode_cust, d.nama_relasi, CAST(d.rencana AS CHAR(3)) AS rencana, CAST(d.kunjung AS CHAR(3)) AS kunjung,
    IFNULL(d.jm_so,0) AS jm_so,IFNULL(d.jm_ku,0) AS jm_fj, 
    d.ket1, d.ket2, d.tujuan, d.kode_sales,
    s.nama_sales,s.jabatan, CONCAT('[',a.area,'] ',a.lokasi) rayon, d.kelas,
    CONCAT(
    CAST(CASE DATE_FORMAT(d.tanggal,'%w')
            WHEN 0 THEN 'Minggu'
            WHEN 1 THEN 'Senin'
            WHEN 2 THEN 'Selasa'
            WHEN 3 THEN 'Rabu'
            WHEN 4 THEN 'Kamis'
            WHEN 5 THEN 'Jumat'
            WHEN 6 THEN 'Sabtu'
    END AS CHAR(10)),', ',DATE_FORMAT(d.tanggal,'%e'),' ',
    CAST(CASE DATE_FORMAT(d.tanggal,'%m')
        WHEN  1 THEN 'Jan'
        WHEN  2 THEN 'Peb'
        WHEN  3 THEN 'Mar'
        WHEN  4 THEN 'Apr'
        WHEN  5 THEN 'Mei'
        WHEN  6 THEN 'Jun'
        WHEN  7 THEN 'Jul'
        WHEN  8 THEN 'Aug'
        WHEN  9 THEN 'Sep'
        WHEN 10 THEN 'Okt'
        WHEN 11 THEN 'Nop'
        WHEN 12 THEN 'Des'
    END AS CHAR(10)),' ',
    DATE_FORMAT(d.tanggal,'%Y')) AS tgl
    FROM
    -- gabungan hks dan non hks
    (
        (
        SELECT    
            a.tanggal, a.kode_cust, c.kode_area, e.nama_relasi,
        a.rencana, a.kunjung, 
        IFNULL(so.jml,0) AS jm_so, IFNULL(ku.jml,0) AS jm_ku, IFNULL(fj.jml,0) AS jm_fj,
        a.ket1, a.ket2, a.ket tujuan, g.kode_sales,c.kelas
        FROM tb_dsp_rks a
        LEFT JOIN tb_msp_hks b ON b.kode_rks = a.kode_rks
        LEFT JOIN tb_msp_rks g ON g.kode_rks = a.kode_rks
        LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust	  
        LEFT JOIN tb_m_relasi e ON e.kode_relasi = c.kode_relasi
        # Order Penjualan ==================
        LEFT JOIN
        (SELECT
            DATE(a.tgl_bpb) AS tanggal,b.kode_cust, 
            COUNT(a.kode_so) AS jml
        FROM tb_m_so a
        LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        WHERE a.tgl_bpb BETWEEN @tgl_awal AND @tgl_akhir
            AND a.kode_sales = @kode_sales
        GROUP BY tanggal, b.kode_cust
        ) so ON so.tanggal = a.tanggal AND so.kode_cust = a.kode_cust	
        # PPI ==============================  	
        LEFT JOIN
        (SELECT
            DATE(b.tgl_ttp) AS tanggal, d.kode_cust, c.kode_sales,
            COUNT(a.kode_fj) AS jml
        FROM tb_d_penerimaan a
        LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
        LEFT JOIN tb_m_fj c ON c.kode_fj = a.kode_fj
        LEFT JOIN tb_m_cust d ON d.kode_cust = c.kode_cust
        WHERE b.tgl_ttp BETWEEN @tgl_awal AND @tgl_akhir
            AND c.kode_sales = @kode_sales
        GROUP BY tanggal, d.kode_cust
        ) ku ON ku.tanggal = a.tanggal AND ku.kode_cust = a.kode_cust
            # Faktur ============================	
        LEFT JOIN
        (SELECT
            DATE(a.tgl_fj) AS tanggal, a.kode_cust, a.kode_sales,
            COUNT(DISTINCT a.kode_cust) AS jml
        FROM tb_m_fj a
        WHERE a.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir AND a.kode_sales = @kode_sales
        GROUP BY tanggal, a.kode_cust, a.kode_sales
        ) AS fj ON fj.tanggal = a.tanggal AND fj.kode_cust = a.kode_cust AND fj.kode_sales = g.kode_sales
        WHERE a.validasi="Y" AND a.tanggal BETWEEN @tgl_awal AND @tgl_akhir AND g.kode_sales = @kode_sales
        GROUP BY tanggal, a.kode_cust
        ) 
    -- end rekap hks
    UNION
    -- rekap hasil non hks
        (
        SELECT
            a.tanggal, a.kode_cust, a.kode_area, 
        b.nama_relasi, 'T' AS rencana, 'T' AS kunjung, 
        SUM(IFNULL(a.jm_so,0)) AS jm_so, SUM(IFNULL(a.jm_ku,0)) AS jm_ku, SUM(IFNULL(a.jm_fj,0)) AS jm_fj,
        '' AS ket1, '' AS ket2, '' AS tujuan,a.kode_sales,bc.kelas 
        FROM
        (	
        # Order Penjualan ==================
        (SELECT a.* FROM
        (SELECT
            DATE(a.tgl_bpb) AS tanggal, b.kode_cust, a.kode_sales, b.kode_area, 
            COUNT(a.kode_so) AS jm_so, 0 AS jm_ku, 0 AS jm_fj 
        FROM tb_m_so a
        LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        WHERE a.tgl_bpb BETWEEN @tgl_awal AND @tgl_akhir AND a.kode_sales = @kode_sales
        GROUP BY tanggal, b.kode_cust) a
        WHERE a.kode_cust NOT IN (SELECT m.kode_cust FROM tb_dsp_rks m
                    LEFT OUTER JOIN tb_msp_rks n ON n.kode_rks = m.kode_rks
                    WHERE n.kode_sales = @kode_sales AND m.validasi="Y" AND DATE(m.tanggal) = a.tanggal)
        GROUP BY a.tanggal, a.kode_cust
        ORDER BY a.tanggal, a.kode_cust)
        
        UNION ALL
            # PPI ==============================
        (SELECT a.* FROM
        (SELECT
            DATE(b.tgl_ttp) AS tanggal, d.kode_cust, c.kode_sales, d.kode_area, 
            0 AS jm_so, COUNT(a.kode_fj) AS jm_ku, 0 AS jm_fj
        FROM tb_d_penerimaan a
        LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
        LEFT JOIN tb_m_fj c ON c.kode_fj = a.kode_fj
        LEFT JOIN tb_m_cust d ON d.kode_cust = c.kode_cust
        WHERE b.tgl_ttp BETWEEN @tgl_awal AND @tgl_akhir AND c.kode_sales = @kode_sales
        GROUP BY tanggal, d.kode_cust) a 	  
        WHERE a.kode_cust NOT IN (SELECT m.kode_cust FROM tb_dsp_rks m
                    LEFT JOIN tb_msp_rks n ON n.kode_rks = m.kode_rks
                    WHERE n.kode_sales = @kode_sales AND m.validasi="Y" AND DATE(m.tanggal) = a.tanggal) 
        GROUP BY a.tanggal, a.kode_cust
        ORDER BY a.tanggal, a.kode_cust)	
        
        UNION ALL
        # Faktur ============================
        (SELECT a.* FROM
        (SELECT
            DATE(a.tgl_fj) AS tanggal, a.kode_cust, a.kode_sales, b.kode_area,
            0 AS jm_so, 0 AS jm_ku, COUNT(DISTINCT a.kode_cust) AS jm_fj
        FROM tb_m_fj a
        LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        WHERE a.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir AND a.kode_sales = @kode_sales
        GROUP BY tanggal, b.kode_cust) a
        LEFT OUTER JOIN
        (SELECT mr.kode_sales,d.kode_cust,d.tanggal
            FROM tb_dsp_rks d
                LEFT JOIN tb_msp_hks mh ON mh.kode_rks = d.kode_rks
                LEFT JOIN tb_msp_rks mr ON mh.kode_rks = d.kode_rks
            WHERE d.validasi="Y" AND d.tanggal BETWEEN @tgl_awal AND @tgl_akhir AND mr.kode_sales = @kode_sales
            ) b ON b.kode_sales=a.kode_sales AND b.kode_cust=a.kode_cust AND b.tanggal=a.tanggal
        WHERE b.kode_cust IS NULL         
        GROUP BY a.tanggal, a.kode_cust
        ORDER BY a.tanggal, a.kode_cust)
        ) a
        LEFT JOIN tb_m_cust bc ON bc.kode_cust = a.kode_cust	
        LEFT JOIN tb_m_relasi b ON b.kode_relasi = bc.kode_relasi	
        GROUP BY tanggal,kode_cust
        )
    -- end rekap hasil non hks
    ) d
    -- end gabungan hks dan non hks
    LEFT JOIN tb_m_sales s ON s.kode_sales=d.kode_sales
    LEFT JOIN tb_m_area_sub sa ON sa.kode_sub_area=s.kode_sales
    LEFT JOIN tb_m_area a ON a.kode_area=d.kode_area
    ORDER BY d.tanggal, d.rencana DESC, d.kunjung DESC, d.nama_relasi
    `;
    return dbEnt
        .query(setCollation)
        .then(() => dbEnt.query(setWarning))
        .then(() => dbEnt.query(setTahun))
        .then(() => dbEnt.query(setBulan))
        .then(() => dbEnt.query(setTglAwal))
        .then(() => dbEnt.query(setTglAkhir))
        .then(() => dbEnt.query(setKodeSales))
        .then(() => dbEnt.query(selectSql));
};
module.exports = {
    getListNilaiKPI,
    postSimpanNilaiKPI,
    getTabelCall,
    postSimpanTabelCall,
    getKPIRealisasiKunjungan,
    hitungRealisasiKunjungan,
    getRealisasiKunjunganData,
    insertKpiSales,
    hitungEfektifCall,
    getEfektifCallData,
    insertKpiEfektifCallSales,
    getDetailKPIRealisasiKunjungan,
    getSummaryHeaderRealisasiKunjungan,
    getSummaryDetailRealisasiKunjungan,
};
