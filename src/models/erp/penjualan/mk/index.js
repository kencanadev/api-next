const { createBranchDBPools } = require("../../../../config/fasdbs");
const moment = require("moment");
const { initializeBranchConnections } = require("../../../../config/orm");
const getListMK = async (ent, param1, param2, param3, param4, param5, param6, param7, param8) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let conditions = [];
    const currentDate = moment().format("YYYY-MM-DD");
    selectSql = `
    SELECT
        a.*,
        b.no_ttb,
        c.no_cust,
        r.nama_relasi AS nama_cust,
    IF
        (
            a.kena_pajak = 'I',
            a.netto_mu - a.total_pajak_mu,
        IF
        ( a.kena_pajak = 'E', a.total_mu, 0 )) AS dpp_mu,
        a.netto_mu AS netto_mk,
        d.netto_mu AS netto_fj 
    FROM
        tb_m_mk a
        LEFT JOIN tb_m_ttb b ON ( b.kode_ttb = a.kode_ttb )
        LEFT JOIN tb_m_cust c ON ( c.kode_cust = a.kode_cust )
        LEFT JOIN tb_m_relasi r ON ( r.kode_relasi = c.kode_relasi )
        LEFT JOIN tb_m_fj d ON ( d.no_fj = a.no_reff ) 
    WHERE
        LEFT ( a.kode_mk, 2 )= "MK" 
        AND 
   `;
    if (param1 !== "all") {
        conditions.push(`a.no_MK LIKE '${param1}%'`);
    }
    if (param2 !== "all") {
        conditions.push(`a.tgl_MK BETWEEN "${param2}"`);
    } else {
        conditions.push(`a.tgl_MK BETWEEN "2000-01-01"`);
    }
    if (param3 !== "all") {
        conditions.push(`"${param3} 23:59:59" `);
    } else {
        conditions.push(`"${currentDate} 23:59:59"`);
    }
    if (param4 !== "all") {
        conditions.push(`a.no_reff LIKE '${param4}%'`);
    }
    if (param5 !== "all") {
        conditions.push(`b.no_ttb LIKE '${param5}%'`);
    }
    if (param6 !== "all") {
        conditions.push(`no_cust LIKE '${param6}%'`);
    }
    if (param7 !== "all") {
        conditions.push(`nama_relasi LIKE '${param7}%'`);
    }
    if (!conditions.length) {
        selectSql += "1"; // If all parameters are 'all', then query for all records
    } else {
        selectSql += conditions.join(" AND ");
    }
    selectSql += `
    ORDER BY
        no_mk DESC 
        LIMIT ${param8}`;
    return dbEnt.query(selectSql);
};
const getListDetailDocMK = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.*,
        i.no_item,
        i.nama_item 
    FROM
        tb_d_mk a
        LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item 
    WHERE
        a.kode_mk = '${param1}';
   `;
    return dbEnt.query(selectSql);
};
const getListCustomerMKDlg = async (ent, param1, param2, param3) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let conditions = [];
    selectSql = `
    SELECT DISTINCT
    IF
        (
            a.kelas = "N",
            "NOO",
        IF
            (
                a.kelas = "G",
                "BlackList-G",
            IF
                (
                    a.kelas = "M",
                    "Batal NOO",
                IF
                ( a.aktif = "Y", "Aktif", "Non Aktif" )))) AS status_warna,
        a.kode_cust,
        a.kode_mu,
        a.no_cust,
        a.kode_termin,
        a.harga_def,
        a.kode_relasi,
        a.diskon_def,
        a.kode_pajak,
        CONCAT(
            IFNULL( a.alamat_kirim1, "" ),
        IF
            (
                IFNULL( a.alamat_kirim1, "" )= "",
                "",
            CHAR ( 13 )),
            IFNULL( a.alamat_kirim2, "" ),
        IF
            (
                IFNULL( a.alamat_kirim2, "" )= "",
                "",
            CHAR ( 13 )),
            UPPER(
            IFNULL( a.kota_kirim, "" )),
        IF
            (
                IFNULL( a.kota_kirim, "" )= "",
                "",
            CHAR ( 13 )),
            UPPER(
            IFNULL( a.propinsi_kirim, "" )),
        IF
            (
                IFNULL( a.propinsi_kirim, "" )= "",
                "",
            CHAR ( 13 )),
            UPPER(
            IFNULL( a.negara_kirim, "" )) 
        ) AS alamat_kirim1,
        a.catatan,
        a.aktif,
        a.tipe,
        a.kelas,
        a.kode_akun_piutang,
        ak.nama_akun nama_akun_piutang,
        ak.no_akun no_akun_piutang,
        CONCAT( no_cust, "-", nama_relasi ) AS subledger,
        b.nama_relasi,
        b.alamat,
        c.nama_termin,
        c.hari,
        c.persen,
        c.tempo,
        c.cod,
        d.kurs,
        d.kurs_pajak,
        e.nilai AS nilai_pajak,
        f.kode_sales,
        f.no_sales,
        f.nama_sales,
        f.hp2 AS wa_sales,
        a.tipe,
        a.kode_akun_beban,
        a.beban_dikirim,
        a.beban_diambil,
        s.kode_sales AS kode_salesman,
        s.no_sales AS no_salesman,
        s.nama_sales AS nama_salesman,
        s.hp2 AS wa_salesman,
        a.tgl_sales,
        a.kode_sales_lama,
        t.nama_sales AS nama_sales_lama 
    FROM
        tb_d_ttb d
        LEFT JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
        LEFT JOIN tb_d_sj ds ON ds.kode_sj = d.kode_sj
        LEFT JOIN tb_d_fj dft ON dft.kode_fj = ds.kode_so
        LEFT JOIN tb_m_fj mft ON mft.kode_fj = dft.kode_fj
        LEFT JOIN tb_d_fj dfk ON dfk.kode_sj = ds.kode_sj
        LEFT JOIN tb_m_fj mfk ON mfk.kode_fj = dfk.kode_fj
        LEFT JOIN tb_m_cust a ON a.kode_cust = m.kode_cust
        LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
        LEFT JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
        LEFT JOIN tb_m_kurs k ON k.kode_mu = a.kode_mu
        LEFT JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
        LEFT JOIN tb_m_area ar ON ar.kode_area = a.kode_area
        LEFT JOIN tb_m_sales f ON f.kode_sales = ar.kode_sales
        LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales
        LEFT JOIN tb_m_sales t ON t.kode_sales = a.kode_sales_lama
        LEFT JOIN tb_m_akun ak ON ak.kode_akun = a.kode_akun_piutang 
    WHERE
        d.qty_sisa > 0 
        AND (
            (
            IFNULL( mft.netto_mu, 0 )>= IFNULL( mft.lunas_mu, 0 )+ IFNULL( mft.memo_mu, 0 )+ IFNULL( mft.uang_muka_mu, 0 )) 
            OR (
            IFNULL( mfk.netto_mu, 0 )>= IFNULL( mfk.lunas_mu, 0 )+ IFNULL( mfk.memo_mu, 0 )+ IFNULL( mfk.uang_muka_mu, 0 )) 
        OR ( LEFT ( mft.kode_fj, 2 )= "FT" )) 
        AND `;
    if (param1 !== "all") {
        conditions.push(`a.no_cust like "${param1}%"`);
    }
    if (param2 !== "all") {
        conditions.push(`b.nama_relasi like "${param2}%"`);
    }
    if (param3 !== "all") {
        conditions.push(`f.nama_sales like "${param3}%"`);
    }
    if (conditions.length > 0) {
        selectSql += conditions.join(" AND ");
    } else {
        selectSql += "1"; // If all parameters are 'all', then query for all records
    }
    selectSql += `
    ORDER BY
        nama_relasi`;
    return dbEnt.query(selectSql);
};
const getMasterMK = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.*,
        h.no_fj,
        i.no_ttb,
        b.diskon_def,
        b.kode_pajak,
        b.no_cust,
        b.tipe,
        c.nama_relasi,
        c.alamat,
        e.nilai AS nilai_pajak,
        f.nama_sales 
    FROM
        tb_m_mk a
        LEFT OUTER JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
        LEFT OUTER JOIN tb_m_pajak e ON e.kode_pajak = b.kode_pajak
        LEFT OUTER JOIN tb_m_sales f ON f.kode_sales = a.kode_sales
        LEFT OUTER JOIN tb_m_akun g ON a.kode_akun_diskon_dok = a.kode_akun_diskon_dok
        LEFT JOIN tb_m_fj h ON ( h.kode_fj = a.kode_fj )
        LEFT JOIN tb_m_ttb i ON ( i.kode_ttb = a.kode_ttb ) 
    WHERE
        a.kode_mk = '${param1}';
   `;
    return dbEnt.query(selectSql);
};
const getDetailMK = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        f.qty_std qty_fj,
        f.pajak_mu pajak_fj,
        CONVERT ((
                IFNULL( g.diskon_dok_mu, 0 )*(
                IFNULL( f.jumlah_mu, 0 )/ IFNULL( g.total_mu, 0 ))),
        DECIMAL ( 8, 4 )) disc_per_item,--  convert((ifnull(g.diskon_dok_mu,0)*(ifnull(f.jumlah_mu,0)/ifnull(g.total_mu,0))/f.qty_std)*a.qty,decimal(8,4)) disc_per_whl_item,
        a.*,
        e.no_ttb,
        b.no_item,
        b.kode_item,
        c.nama_dept,
        d.nama_kerja 
    FROM
        tb_d_mk a
        LEFT JOIN tb_m_ttb e ON e.kode_ttb = a.kode_ttb
        LEFT JOIN tb_d_fj f ON ( f.kode_fj = a.kode_fj AND f.id_fj = a.id_fj )
        LEFT JOIN tb_m_fj g ON ( g.kode_fj = f.kode_fj )
        LEFT JOIN tb_m_item b ON b.kode_item = a.kode_item
        LEFT JOIN tb_m_dept c ON c.kode_dept = a.kode_dept
        LEFT JOIN tb_m_kerja d ON d.kode_kerja = a.kode_kerja 
    WHERE
        a.kode_mk = '${param1}';
   `;
    return dbEnt.query(selectSql);
};
const getJurnalMK = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT m.*,
    a.no_akun AS no_akun, a.nama_akun AS nama_akun, a.tipe, 
    IF(a.tipe='Kas', 
        a.kode_mu, 
        (SELECT kode_mu FROM tb_perusahaan)) AS kode_mu,
    d.nama_dept,
    k.nama_kerja,
    IF(a.tipe='Hutang',
        sd.no_supp,
        IF(a.tipe='Piutang',
        cd.no_cust,
        sl.no_subledger)) AS no_subledger,
    IF(a.tipe='Hutang',
        rsd.nama_relasi,
        IF(a.tipe='Piutang',
        rcd.nama_relasi,
        sl.nama_subledger)) AS nama_subledger,
    udf_issubledger(m.kode_akun) AS isledger
    FROM tb_d_jurnal m
    LEFT OUTER JOIN tb_m_akun a ON a.kode_akun=m.kode_akun
    LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust=m.kode_subledger
    LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi=cd.kode_relasi
    LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp=m.kode_subledger
    LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi=sd.kode_relasi
    LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger=m.kode_subledger
    LEFT OUTER JOIN tb_m_dept d ON d.kode_dept=m.kode_dept
    LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja=m.kode_kerja
    WHERE m.kode_dokumen='${param1}';

   `;
    return dbEnt.query(selectSql);
};

const getListFJDialog = async (ent, param1, param2, param3) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let conditions = [];
    selectSql = `
    SELECT DISTINCT
        IFNULL( c.kode_fj, e.kode_fj ) kode,
        IFNULL( c.no_fj, e.no_fj ) no_fj,
        IFNULL( c.tgl_fj, e.tgl_fj ) tgl,
        IFNULL( c.kena_pajak, e.kena_pajak ) kena_pajak,
        IFNULL( c.kode_sales, e.kode_sales ) kode_sales 
    FROM
        tb_d_ttb a
        LEFT JOIN tb_d_fj b ON ( b.kode_sj = a.kode_sj AND b.id_sj = a.id_sj )
        LEFT JOIN tb_m_fj c ON ( c.kode_fj = b.kode_fj )
        LEFT JOIN tb_d_fj d ON ( d.kode_fj = a.kode_so AND d.id_fj = a.id_so )
        LEFT JOIN tb_m_fj e ON ( e.kode_fj = d.kode_fj ) 
    WHERE
     a.qty_sisa > 0 
     AND 
   `;
    if (param1 !== "all") {
        conditions.push(`(c.kode_cust = "${param1}" OR e.kode_cust = "${param1}")`);
    }
    if (param2 !== "all") {
        conditions.push(`(c.no_fj LIKE "${param2}%" OR e.no_fj LIKE "${param2}%")`);
    }
    if (param3 !== "all") {
        conditions.push(`DATE_FORMAT(c.tgl_fj, '%d-%m-%Y') = "${param3}"`);
    }
    if (!conditions.length) {
        selectSql += "1"; // If all parameters are 'all', then query for all records
    } else {
        selectSql += conditions.join(" AND ");
    }
    selectSql += `
    ORDER BY
        kode;`;
    return dbEnt.query(selectSql);
};

const getListTTBDialog = async (ent, param1, param2, param3, param4) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let conditions = [];
    selectSql = `
    SELECT DISTINCT
        c.kode_ttb kode,
        c.no_ttb no_ttb,
        c.tgl_ttb tgl 
    FROM
        tb_d_ttb a
        LEFT JOIN tb_d_fj b ON ( b.kode_sj = a.kode_sj AND b.id_sj = a.id_sj )
        LEFT JOIN tb_m_ttb c ON ( c.kode_ttb = a.kode_ttb )
        LEFT JOIN tb_d_fj d ON ( d.kode_fj = a.kode_so AND d.id_fj = a.id_so ) 
    WHERE
        a.qty_sisa > 0 
        AND status <> "Tertutup" 
    AND
    IF
        ( LEFT ( d.kode_fj, 2 ) = "FT", c.status_faktur <> "Y", c.status_faktur = "Y" ) 
    AND
    
   `;
    if (param1 !== "all") {
        conditions.push(` kode_cust = '${param1}'`);
    }
    if (param2 !== "all") {
        conditions.push(`( b.kode_fj LIKE "${param2}%" OR d.kode_fj LIKE "${param2}%" )`);
    }
    if (param3 !== "all") {
        conditions.push(`(c.no_ttb LIKE "${param3}%")`);
    }
    if (param4 !== "all") {
        conditions.push(`DATE_FORMAT(c.tgl_ttb, '%d-%m-%Y') = "${param4}"`);
    }
    if (!conditions.length) {
        selectSql += "1"; // If all parameters are 'all', then query for all records
    } else {
        selectSql += conditions.join(" AND ");
    }
    selectSql += `
    ORDER BY
        no_ttb`;
    return dbEnt.query(selectSql);
};

const getListDialogTTBMK = async (ent, param1, param2, param3, param4, param5, param6, param7, param8) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let conditions = [];
    selectSql = `
    SELECT
        a.*,
        c.no_ttb,
        c.tgl_ttb,
        c.kode_jual,
        IFNULL( b.kode_fj, f.kode_fj ) kode_fj,
        CONVERT ( IFNULL( b.id_fj, f.id_fj ), CHAR )* 1 id_fj,
        IFNULL( b.qty_std, f.qty_std ) qty_fj,
        IFNULL( b.pajak_mu, f.pajak_mu ) pajak_fj,
        CONVERT (
            IFNULL((
                    IFNULL( IFNULL( d.diskon_dok_mu, g.diskon_dok_mu ), 0 )* (
                    IFNULL( IFNULL( b.jumlah_mu, f.jumlah_mu ), 0 )/ IFNULL( IFNULL( d.total_mu, g.total_mu ), 0 ))),
                0 
            ),
        DECIMAL ( 8, 4 )) disc_per_item,
        CONVERT (
            IFNULL((
                    IFNULL( IFNULL( d.kirim_mu, g.kirim_mu ), 0 )* (
                    IFNULL( IFNULL( b.jumlah_mu, f.jumlah_mu ), 0 )/ IFNULL( IFNULL( d.total_mu, g.total_mu ), 0 ))),
                0 
            ),
        DECIMAL ( 8, 4 )) kirim_per_item,
        IFNULL( d.no_fj, g.no_fj ) no_fj,
        e.no_item,
        IFNULL( b.harga_mu, f.harga_mu ) harga_mu_fj,
        IFNULL( b.diskon, f.diskon ) diskon_fj,
        IFNULL( b.potongan_mu, f.potongan_mu ) potongan_mu_fj,
        IFNULL( b.kode_pajak, f.kode_pajak ) kode_pajak_fj,
        IFNULL( b.pajak, f.pajak ) pajak_d_fj,
        IFNULL( b.include, f.include ) include_fj,# (IFNULL(b.qty_std,f.qty_std)-h.qty_std+a.qty_std) qty_tes1,
    # (IFNULL(b.qty_std,f.qty_std)-h.qty_std+i.qty_ttb) qty_tes2,
    IF
        ((
                IFNULL( b.qty_std, f.qty_std )- h.qty_std + a.qty_std 
                )< 0,
        IF
            ((
                    IFNULL( b.qty_std, f.qty_std )- h.qty_std + i.qty_ttb 
                    )> a.qty_sisa,
                a.qty_sisa,(
                    IFNULL( b.qty_std, f.qty_std )- h.qty_std + i.qty_ttb 
                )),
        ( IFNULL( b.qty_std, f.qty_std )- h.qty_std + a.qty_std )) AS qty_mk,
    IF
        ((
                IFNULL( b.qty_std, f.qty_std )- h.qty_std + a.qty_std 
                )< 0,
        IF
            ((
                    IFNULL( b.qty_std, f.qty_std )- h.qty_std + i.qty_ttb 
                    )> a.qty_sisa,
                a.qty_sisa,(
                    IFNULL( b.qty_std, f.qty_std )- h.qty_std + i.qty_ttb 
                )),
            ( IFNULL( b.qty_std, f.qty_std )- h.qty_std + a.qty_std )) * (
        IFNULL( b.harga_mu, f.harga_mu ) - IFNULL( b.potongan_mu, f.potongan_mu ) - IFNULL( b.diskon_mu, f.diskon_mu )) jumlah_mu_fj 
    FROM
        tb_d_ttb a
        LEFT JOIN tb_d_fj b ON ( b.kode_sj = a.kode_sj AND b.id_sj = a.id_sj )
        LEFT JOIN tb_m_ttb c ON ( c.kode_ttb = a.kode_ttb )
        LEFT JOIN tb_m_fj d ON ( d.kode_fj = b.kode_fj )
        LEFT JOIN tb_m_item e ON e.kode_item = a.kode_item
        LEFT JOIN tb_d_fj f ON ( f.kode_fj = a.kode_so AND f.id_fj = a.id_so )
        LEFT JOIN tb_m_fj g ON ( g.kode_fj = f.kode_fj )
        LEFT JOIN tb_d_sj h ON ( h.kode_sj = a.kode_sj AND h.id_sj = a.id_sj )
        LEFT JOIN ( SELECT kode_sj, SUM( qty_std ) AS qty_ttb FROM tb_d_ttb GROUP BY kode_sj ) i ON i.kode_sj = a.kode_sj 
    WHERE
   `;
    if (param1 !== "all") {
        conditions.push(` c.kode_cust = '${param1}'`);
    }
    if (param2 !== "all") {
        conditions.push(` ( b.kode_fj = '${param2}' OR f.kode_fj = '${param2}' )`);
    }
    if (param3 !== "all") {
        conditions.push(` a.kode_ttb = '${param3}'`);
    }
    if (param4 !== "all") {
        conditions.push(` e.grp LIKE '${param4}%'`);
    }
    if (param5 !== "all") {
        conditions.push(` e.kustom10 LIKE '${param5}%'`);
    }
    if (param6 !== "all") {
        conditions.push(` e.kustom4 LIKE '${param6}%'`);
    }
    if (param7 !== "all") {
        conditions.push(` e.no_item LIKE '${param7}%'`);
    }
    if (param8 !== "all") {
        conditions.push(` a.diskripsi LIKE '${param8}%'`);
    }
    if (!conditions.length) {
        selectSql += "1"; // If all parameters are 'all', then query for all records
    } else {
        selectSql += conditions.join(" AND ");
    }
    selectSql += `
    AND a.qty_sisa > 0 
    AND
    IF
        ((
                IFNULL( b.qty_std, f.qty_std )- h.qty_std + a.qty_std 
                )<= 0,
        IF
            ((
                    IFNULL( b.qty_std, f.qty_std )- h.qty_std + i.qty_ttb 
                    )> a.qty_sisa,
                a.qty_sisa,(
                    IFNULL( b.qty_std, f.qty_std )- h.qty_std + i.qty_ttb 
                )),
        ( IFNULL( b.qty_std, f.qty_std )- h.qty_std + a.qty_std )) > 0 
        AND ( c.STATUS <> "Tertutup" OR c.STATUS <> "Tertutup" )`;
    return dbEnt.query(selectSql);
};

const getListDetailJurnalMK = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        m.*,
        a.no_akun AS no_akun,
        a.nama_akun AS nama_akun,
        a.tipe,
    IF
        (
            a.tipe = 'Kas',
            a.kode_mu,
        ( SELECT kode_mu FROM tb_perusahaan )) AS kode_mu,
        d.nama_dept,
        k.nama_kerja,
    IF
        (
            a.tipe = 'Hutang',
            sd.no_supp,
        IF
        ( a.tipe = 'Piutang', cd.no_cust, sl.no_subledger )) AS no_subledger,
    IF
        (
            a.tipe = 'Hutang',
            rsd.nama_relasi,
        IF
        ( a.tipe = 'Piutang', rcd.nama_relasi, sl.nama_subledger )) AS nama_subledger,
        udf_issubledger ( m.kode_akun ) AS isledger 
    FROM
        tb_d_jurnal m
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun
        LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
        LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
        LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_subledger
        LEFT OUTER JOIN tb_m_dept d ON d.kode_dept = m.kode_dept
        LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja = m.kode_kerja 
    WHERE
        m.kode_dokumen = '${param1}' 
   `;
    return dbEnt.query(selectSql);
};

const getCekIsTunai = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
    IF
        ((
                IFNULL( netto_mu, 0 )<= IFNULL( lunas_mu, 0 )+ IFNULL( memo_mu, 0 )+ IFNULL( uang_muka_mu, 0 )),
            "Y",
            "T" 
        ) AS lunas 
    FROM
        tb_m_fj 
    WHERE
        kode_fj = "${param1}";
   `;
    return dbEnt.query(selectSql);
};

const getNamaLedger = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        nama_relasi AS subledger 
    FROM
        tb_m_cust a
        LEFT OUTER JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi 
    WHERE
        a.kode_cust = "${param1}";
   `;
    return dbEnt.query(selectSql);
};

const getCekAkunPajak = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.kode_akun_pajakjual AS kode_akun,
        b.no_akun,
        b.nama_akun,
        b.tipe,
    IF
        ( a.kode_akun_pajakjual IN ( SELECT DISTINCT kode_akun FROM tb_m_subledger ), "Y", "N" ) AS isledger 
    FROM
        tb_m_pajak a
        LEFT OUTER JOIN tb_m_akun b ON b.kode_akun = a.kode_akun_pajakjual 
    WHERE
        a.kode_pajak = "${param1}"
   `;
    return dbEnt.query(selectSql);
};

const getAkunAntarCabang = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.kode_Akun_piutang AS Kode_akun_piutang,
        b.No_akun AS No_piutang,
        b.Nama_akun AS Nama_Piutang 
    FROM
        Tb_m_Cust a
        LEFT OUTER JOIN Tb_m_akun b ON a.kode_akun_piutang = b.kode_akun 
    WHERE
        a.kode_cust = "${param1}";
   `;
    return dbEnt.query(selectSql);
};
const postSimpanMK = async (body, dbEnt, pUcode) => {
    let connection;
    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Query untuk menyimpan header
        const SqlQueryHeader = `
            INSERT INTO tb_m_mk (
            kode_mk,
            no_mk,
            tgl_mk,
            no_reff,
            kode_sales,
            kode_cust,
            kode_ttb,
            kode_fj,
            kode_mu,
            kurs,
            kurs_pajak,
            kena_pajak,
            diskon_dok,
            total_mu,
            diskon_dok_mu,
            total_diskon_mu,
            total_pajak_mu,
            netto_mu,
            total_rp,
            diskon_dok_rp,
            total_diskon_rp,
            total_pajak_rp,
            netto_rp,
            kode_akun_diskon_dok,
            keterangan,
            status,
            userid,
            tgl_update,
            kode_jual 
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)
        `;

        // Menyiapkan nilai-nilai untuk header
        const headerValues = [
            pUcode,
            "no_mk",
            "tgl_mk",
            "no_reff",
            "kode_sales",
            "kode_cust",
            "kode_ttb",
            "kode_fj",
            "kode_mu",
            "kurs",
            "kurs_pajak",
            "kena_pajak",
            "diskon_dok",
            "total_mu",
            "diskon_dok_mu",
            "total_diskon_mu",
            "total_pajak_mu",
            "netto_mu",
            "total_rp",
            "diskon_dok_rp",
            "total_diskon_rp",
            "total_pajak_rp",
            "netto_rp",
            "kode_akun_diskon_dok",
            "keterangan",
            "status",
            "userid",
            "kode_jual",
        ];

        // Memetakan nilai-nilai untuk header
        const headerValuesMapped = headerValues.map((a) => {
            return a === pUcode ? pUcode : body[a] !== undefined ? body[a] : null;
        });
        // Menjalankan query untuk menyimpan header
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

        // Iterasi untuk menyimpan setiap detail
        for (const detail of body.detail) {
            // Query untuk menyimpan detail
            const SqlQueryDetail = `
            INSERT INTO tb_d_mk (
                kode_mk,
                id_mk,
                kode_ttb,
                id_ttb,
                kode_fj,
                id_fj,
                kode_sj,
                id_sj,
                kode_do,
                id_do,
                kode_so,
                id_so,
                kode_item,
                diskripsi,
                satuan,
                qty,
                sat_std,
                qty_std,
                kode_mu,
                kurs,
                kurs_pajak,
                harga_mu,
                diskon,
                diskon_mu,
                potongan_mu,
                kode_pajak,
                pajak,
                include,
                pajak_mu,
                jumlah_mu,
                jumlah_rp,
                kode_dept,
                kode_kerja,
                hpp 
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
            // Menyiapkan nilai-nilai untuk setiap detail
            const detailValues = [
                pUcode,
                "id_mk",
                "kode_ttb",
                "id_ttb",
                "kode_fj",
                "id_fj",
                "kode_sj",
                "id_sj",
                "kode_do",
                "id_do",
                "kode_so",
                "id_so",
                "kode_item",
                "diskripsi",
                "satuan",
                "qty",
                "sat_std",
                "qty_std",
                "kode_mu",
                "kurs",
                "kurs_pajak",
                "harga_mu",
                "diskon",
                "diskon_mu",
                "potongan_mu",
                "kode_pajak",
                "pajak",
                "include",
                "pajak_mu",
                "jumlah_mu",
                "jumlah_rp",
                "kode_dept",
                "kode_kerja",
                "hpp",
            ];

            // Memetakan nilai-nilai untuk setiap detail
            const detailValuesMapped = detailValues.map((a) => {
                return a === pUcode ? pUcode : detail[a] !== undefined ? detail[a] : null;
            });

            // Menjalankan query untuk menyimpan detail
            const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

            if (!detailResult) {
                throw new Error("Gagal menyimpan detail MK");
            }
        }

        // Jika ada data jurnal yang perlu disimpan
        for (const jurnal of body.jurnal) {
            // Query untuk menyimpan detail jurnal
            const SqlQueryJurnal = `
            INSERT INTO tb_d_jurnal 
            (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?)
            `;

            // Menyiapkan nilai-nilai untuk detail jurnal
            const jurnalValues = [
                pUcode,
                "id_dokumen",
                "dokumen",
                "tgl_dokumen",
                "kode_akun",
                "kode_subledger",
                "kurs",
                "debet_rp",
                "kredit_rp",
                "jumlah_rp",
                "jumlah_mu",
                "catatan",
                "no_warkat",
                "tgl_valuta",
                "persen",
                "kode_dept",
                "kode_kerja",
                "approval",
                "posting",
                "rekonsiliasi",
                "tgl_rekonsil",
                "userid",
                "audit",
                "kode_kry",
                "kode_jual",
                "no_kontrak_um",
            ];
            // Memetakan nilai-nilai untuk detail jurnal
            const jurnalValuesMapped = jurnalValues.map((a) => {
                return a === pUcode ? pUcode : jurnal[a] !== undefined ? jurnal[a] : null;
            });

            // Menjalankan query untuk menyimpan detail jurnal
            const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);

            if (!jurnalResult) {
                throw new Error("Gagal menyimpan detail jurnal");
            }
        }

        // Commit transaksi jika semua query berhasil
        await connection.commit();

        return headerResult;
    } catch (error) {
        // Rollback transaksi jika terjadi kesalahan
        if (connection) {
            await connection.rollback();
        }
        throw error;
    } finally {
        // Selalu melepas koneksi setelah transaksi selesai
        if (connection) {
            connection.release();
        }
    }
};

const patchUpdateMK = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        // Delete detail MK berdasarkan kode MK
        const SqlDeleteDetail = `DELETE FROM tb_d_mk WHERE kode_mk = '${body.kode_mk}'`;
        const deleteResult = await connection.query(SqlDeleteDetail);
        if (!deleteResult) {
            throw new Error("Gagal menghapus detail");
        }
        //     // Delete detail jurnal MK berdasarkan kode MK
        const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = '${body.kode_mk}'`;
        const deleteResultJurnal = await connection.query(SqlDeleteDetailJurnal);
        if (!deleteResultJurnal) {
            throw new Error("Gagal menghapus detail jurnal");
        }

        // Update header MK
        const SqlQueryHeader = `
        UPDATE tb_m_mk 
        SET 
        no_mk = ?,
        tgl_mk = ?,
        no_reff = ?,
        kode_sales = ?,
        kode_cust = ?,
        kode_ttb = ?,
        kode_fj = ?,
        kode_mu = ?,
        kurs = ?,
        kurs_pajak = ?,
        kena_pajak = ?,
        diskon_dok = ?,
        total_mu = ?,
        diskon_dok_mu = ?,
        total_diskon_mu = ?,
        total_pajak_mu = ?,
        netto_mu = ?,
        total_rp = ?,
        diskon_dok_rp = ?,
        total_diskon_rp = ?,
        total_pajak_rp = ?,
        netto_rp = ?,
        kode_akun_diskon_dok = ?,
        keterangan = ?,
        status = ?,
        userid = ?,
        tgl_update = NOW(),
        kode_jual = ? 
        WHERE
            kode_mk = ?
    `;

        const headerValues = [
            "no_mk",
            "tgl_mk",
            "no_reff",
            "kode_sales",
            "kode_cust",
            "kode_ttb",
            "kode_fj",
            "kode_mu",
            "kurs",
            "kurs_pajak",
            "kena_pajak",
            "diskon_dok",
            "total_mu",
            "diskon_dok_mu",
            "total_diskon_mu",
            "total_pajak_mu",
            "netto_mu",
            "total_rp",
            "diskon_dok_rp",
            "total_diskon_rp",
            "total_pajak_rp",
            "netto_rp",
            "kode_akun_diskon_dok",
            "keterangan",
            "status",
            "userid",
            "kode_jual",
            "kode_mk",
        ]; // Memetakan nilai-nilai untuk header MK

        const headerValuesMapped = headerValues.map((a) => {
            return body[a] !== undefined ? body[a] : null;
        });
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
        if (headerResult.affectedRows === 0) {
            throw new Error("Gagal memperbarui header MK");
        }

        // Iterasi untuk menyimpan setiap detail
        for (const detail of body.detail) {
            // Query untuk menyimpan detail
            const SqlQueryDetail = `
            INSERT INTO tb_d_mk (
                kode_mk,
                id_mk,
                kode_ttb,
                id_ttb,
                kode_fj,
                id_fj,
                kode_sj,
                id_sj,
                kode_do,
                id_do,
                kode_so,
                id_so,
                kode_item,
                diskripsi,
                satuan,
                qty,
                sat_std,
                qty_std,
                kode_mu,
                kurs,
                kurs_pajak,
                harga_mu,
                diskon,
                diskon_mu,
                potongan_mu,
                kode_pajak,
                pajak,
                include,
                pajak_mu,
                jumlah_mu,
                jumlah_rp,
                kode_dept,
                kode_kerja,
                hpp 
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
            // Menyiapkan nilai-nilai untuk setiap detail
            const detailValues = [
                "kode_mk",
                "id_mk",
                "kode_ttb",
                "id_ttb",
                "kode_fj",
                "id_fj",
                "kode_sj",
                "id_sj",
                "kode_do",
                "id_do",
                "kode_so",
                "id_so",
                "kode_item",
                "diskripsi",
                "satuan",
                "qty",
                "sat_std",
                "qty_std",
                "kode_mu",
                "kurs",
                "kurs_pajak",
                "harga_mu",
                "diskon",
                "diskon_mu",
                "potongan_mu",
                "kode_pajak",
                "pajak",
                "include",
                "pajak_mu",
                "jumlah_mu",
                "jumlah_rp",
                "kode_dept",
                "kode_kerja",
                "hpp",
            ];

            // Memetakan nilai-nilai untuk setiap detail
            const detailValuesMapped = detailValues.map((a) => {
                return detail[a] !== undefined ? detail[a] : null;
            });

            // Menjalankan query untuk menyimpan detail
            const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

            if (!detailResult) {
                throw new Error("Gagal menyimpan detail MK");
            }
        }

        // Jika ada data jurnal yang perlu disimpan
        for (const jurnal of body.jurnal) {
            // Query untuk menyimpan detail jurnal
            const SqlQueryJurnal = `
            INSERT INTO tb_d_jurnal 
            (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?)
            `;

            // Menyiapkan nilai-nilai untuk detail jurnal
            const jurnalValues = [
                "kode_dokumen",
                "id_dokumen",
                "dokumen",
                "tgl_dokumen",
                "kode_akun",
                "kode_subledger",
                "kurs",
                "debet_rp",
                "kredit_rp",
                "jumlah_rp",
                "jumlah_mu",
                "catatan",
                "no_warkat",
                "tgl_valuta",
                "persen",
                "kode_dept",
                "kode_kerja",
                "approval",
                "posting",
                "rekonsiliasi",
                "tgl_rekonsil",
                "userid",
                "audit",
                "kode_kry",
                "kode_jual",
                "no_kontrak_um",
            ];
            // Memetakan nilai-nilai untuk detail jurnal
            const jurnalValuesMapped = jurnalValues.map((a) => {
                return jurnal[a] !== undefined ? jurnal[a] : null;
            });

            // Menjalankan query untuk menyimpan detail jurnal
            const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);

            if (!jurnalResult) {
                throw new Error("Gagal menyimpan detail jurnal");
            }
        }
        await connection.commit();
        return {
            success: true,
            message: "Data MK berhasil diperbarui.",
            headerResult,
        };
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
