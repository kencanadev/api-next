const { createBranchDBPools } = require('../../../config/fasdbs');
const moment = require('moment');
const { initializeBranchConnections } = require('../../../config/orm');
const getListReportMK = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  const currentDate = new Date().toISOString().slice(0, 10);
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `
    SELECT
        a.* 
    FROM
        tb_m_mk a 
    WHERE
        LEFT ( a.kode_mk, 2 )= "MK" 
         
   
   `;
  if (param1 !== 'all' && param2 !== 'all') {
    selectSql += ` AND a.tgl_MK BETWEEN "${param1}" AND "${param2} 23:59:59"`;
  } else {
    selectSql += ` AND a.tgl_MK BETWEEN "2000-01-01"  and "${currentDate} 23:59:59"`;
  }

  selectSql += ` ORDER BY
        no_mk DESC`;
  return dbEnt.query(selectSql);
};
const getListReportFormDetailPiutangCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  currentDate = new Date().toISOString().slice(0, 10);
  const setCustomer = `SET @Customer = '${param1}'`;
  const setTAkhir = `SET @TAkhir = '${currentDate} 23:59:59'`;

  const selectSql = `
    SELECT
        a.*,
        (
            TIMESTAMPDIFF(
                DAY,
                DATE (
                    NOW()),(
                ADDDATE( DATE ( a.tgl_fj ), INTERVAL a.batas DAY ))))*- 1 AS odb 
    FROM
        (
            (
            SELECT
            IF
                ( IFNULL( a.nama_om, '' )= '', s2.nama_om, a.nama_om ) AS nama_om,
            IF
                ( IFNULL( a.nama_spv, '' )= '', s2.nama_spv, a.nama_spv ) AS nama_spv,
                CONCAT( "[ ", s.no_cust, " ] - ", r.nama_relasi ) relasi,
                r.nama_relasi,
                s2.nama_sales AS sales_penjual,
                s.no_cust,
                a.kode_cust,
                a.no_fj,
                a.tgl_fj,
                a.tgl_dokumen,
                ROUND( SUM( a.kurang ), 2 ) AS sisa_piutang,
                0 AS sisa_warkat,
                NULL AS bg_tempo,
                NULL AS umur_warkat,
                ADDDATE( DATE ( a.tgl_fj ), INTERVAL t.tempo DAY ) AS jatuh_tempo,
                ADDDATE( DATE ( a.tgl_fj ), INTERVAL tt.tempo DAY ) AS jatuh_tempo_cetak,
                TIMESTAMPDIFF(
                    DAY,
                    DATE (
                    NOW()),
                DATE ( a.tgl_fj )) * - 1 AS umur,
                (
                    TIMESTAMPDIFF(
                        DAY,
                        DATE (
                            NOW()),(
                        ADDDATE( DATE ( a.tgl_fj ), INTERVAL t.tempo DAY ))))*- 1 AS od,
                (
                    TIMESTAMPDIFF(
                        DAY,
                        DATE (
                            NOW()),(
                        ADDDATE( DATE ( a.tgl_fj ), INTERVAL tt.tempo DAY ))))*- 1 AS od_cetak,
                sl.no_sales,
                sl.nama_sales,
                CONCAT( "[ ", sl.no_sales, " ] - ", sl.nama_sales ) AS sales,
                sa.area,
                CONCAT( "[ ", sa.area, " ] - ", sa.lokasi ) AS rayon,
                t.tempo,
                tt.tempo AS tempo_cetak,
                t.nama_termin,
                tt.nama_termin AS nama_termin_cetak,
                (
                SELECT
                    si.batas_bayar 
                FROM
                    tb_d_fj d
                    LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
                    LEFT JOIN tb_m_insentif si ON si.grp_item = i.grp 
                    AND si.kel_item = i.kustom10 
                WHERE
                    d.kode_fj = a.kode_fj 
                    AND si.tanggal <= a.tgl_fj 
                ORDER BY
                    si.tanggal DESC 
                    LIMIT 1 
                ) AS batas,
                (
                SELECT
                    TRIM( i.grp ) 
                FROM
                    tb_d_fj df
                    LEFT JOIN tb_m_item i ON i.kode_item = df.kode_item 
                WHERE
                    df.kode_fj = a.kode_fj 
                    LIMIT 1 
                ) AS grp,
                (
                SELECT
                    TRIM( i.kustom10 ) 
                FROM
                    tb_d_fj df
                    LEFT JOIN tb_m_item i ON i.kode_item = df.kode_item 
                WHERE
                    df.kode_fj = a.kode_fj 
                    LIMIT 1 
                ) AS kustom10 
            FROM
                (
                SELECT
                    a.kode_fj,
                    a.kode_cust,
                    a.kode_sales,
                    a.kode_termin,
                    a.kode_termin_cetak_fj,
                    a.no_fj,
                    a.tgl_trxfj AS tgl_fj,
                    a.tgl_fj AS tgl_dokumen,
                    a.nama_om,
                    a.nama_spv,
                    a.kode_penjual,
                IF
                    (
                        DATEDIFF( @TAkhir, a.tgl_trxfj )>= 0,
                        (
                            IFNULL( a.netto_mu, 0 ) - IFNULL( a.uang_muka_mu, 0 ) -
                            IFNULL(( SELECT SUM( netto_mu ) FROM tb_m_mk WHERE tgl_mk <= @TAkhir AND kode_fj = a.kode_fj ), 0 ) - 
                            (
                            IF
                                (
                                    IFNULL((
                                        SELECT
                                            SUM( aa.bayar_mu ) 
                                        FROM
                                            tb_d_penerimaan aa
                                            LEFT JOIN tb_m_keuangan bb ON ( bb.kode_dokumen = aa.kode_dokumen ) 
                                        WHERE
                                            aa.kode_fj = a.kode_fj 
                                            AND bb.tgl_dokumen <= @TAkhir 
                                        AND
                                        IF
                                            ( DATE ( @TAkhir )>= DATE ( bb.tgl_pengakuan ), IFNULL( bb.kosong, '' )<> 'T', TRUE ) 
                                            ),
                                        0 
                                    ) > 0,
                                    IFNULL((
                                        SELECT
                                            SUM( aa.bayar_mu ) 
                                        FROM
                                            tb_d_penerimaan aa
                                            LEFT JOIN tb_m_keuangan bb ON ( bb.kode_dokumen = aa.kode_dokumen ) 
                                        WHERE
                                            aa.kode_fj = a.kode_fj 
                                            AND bb.tgl_dokumen <= @TAkhir 
                                        AND
                                        IF
                                            ( DATE ( @TAkhir )>= DATE ( bb.tgl_pengakuan ), IFNULL( bb.kosong, '' )<> 'T', TRUE ) 
                                            ),
                                        0 
                                    ),
                                IF
                                ( t.cod = 'Y', IFNULL( a.lunas_mu, 0 ), 0 )))),
                        0 
                    ) AS kurang 
                FROM
                    tb_m_fj a
                    LEFT JOIN tb_m_cust s ON ( s.kode_cust = a.kode_cust )
                    LEFT JOIN tb_m_relasi r ON ( r.kode_relasi = s.kode_relasi )
                    LEFT JOIN tb_m_termin t ON ( t.kode_termin = a.kode_termin ) 
                WHERE
                    ( a.tgl_trxfj <= @TAkhir ) 
                    AND ( s.no_cust = @Customer ) 
                ) AS a
                LEFT JOIN tb_m_cust s ON s.kode_cust = a.kode_cust
                LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
                LEFT JOIN tb_m_sales sl ON sl.kode_sales = a.kode_sales
                LEFT JOIN tb_m_termin t ON t.kode_termin = a.kode_termin
                LEFT JOIN tb_m_area sa ON sa.kode_area = s.kode_area
                LEFT OUTER JOIN tb_m_sales s2 ON s2.kode_sales = a.kode_penjual
                LEFT JOIN tb_m_termin tt ON tt.kode_termin = a.kode_termin_cetak_fj 

                
            WHERE
                ( a.kurang > 0 ) 
                AND ( a.tgl_fj <= @Takhir ) 
                AND LOWER( s.tipe )<> "cabang"
                AND ( s.no_cust = @Customer ) 
            GROUP BY
                a.no_fj 
            ) UNION ALL
            (
            SELECT
                a.nama_om,
                a.nama_spv,
                CONCAT( "[ ", s.no_cust, " ] - ", r.nama_relasi ) relasi,
                r.nama_relasi,
                s2.nama_sales AS sales_penjual,
                s.no_cust,
                a.kode_cust,
                a.no_fj,
                a.tgl_fj,
                a.tgl_dokumen,
                0 AS sisa_piutang,
                ROUND( SUM( a.kurang ), 2 ) AS sisa_warkat,
                CAST( a.tgl_valuta AS DATE ) AS bg_tempo,
                TIMESTAMPDIFF(
                    DAY,
                    DATE ( a.tgl_valuta ),
                DATE ( a.tgl_fj )) * - 1 AS umur_warkat,
                ADDDATE( DATE ( a.tgl_fj ), INTERVAL t.tempo DAY ) AS jatuh_tempo,
                ADDDATE( DATE ( a.tgl_fj ), INTERVAL tt.tempo DAY ) AS jatuh_tempo_cetak,
                TIMESTAMPDIFF(
                    DAY,
                    DATE (
                    NOW()),
                DATE ( a.tgl_fj )) * - 1 AS umur,
                (
                    TIMESTAMPDIFF(
                        DAY,
                        DATE (
                            NOW()),(
                        ADDDATE( DATE ( a.tgl_fj ), INTERVAL t.tempo DAY ))))*- 1 AS od,
                (
                    TIMESTAMPDIFF(
                        DAY,
                        DATE (
                            NOW()),(
                        ADDDATE( DATE ( a.tgl_fj ), INTERVAL tt.tempo DAY ))))*- 1 AS od_cetak,
                sl.no_sales,
                sl.nama_sales,
                CONCAT( "[ ", sl.no_sales, " ] - ", sl.nama_sales ) AS sales,
                sa.area,
                CONCAT( "[ ", sa.area, " ] - ", sa.lokasi ) AS rayon,
                t.tempo,
                tt.tempo AS tempo_cetak,
                t.nama_termin,
                tt.nama_termin AS nama_termin_cetak,
                (
                SELECT
                    si.batas_bayar 
                FROM
                    tb_d_fj d
                    LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
                    LEFT JOIN tb_m_insentif si ON si.grp_item = i.grp 
                    AND si.kel_item = i.kustom10 
                WHERE
                    d.kode_fj = a.kode_fj 
                    AND si.tanggal <= a.tgl_fj 
                ORDER BY
                    si.tanggal DESC 
                    LIMIT 1 
                ) AS batas,#  i.grp,i.kustom10
                (
                SELECT
                    TRIM( i.grp ) 
                FROM
                    tb_d_fj df
                    LEFT JOIN tb_m_item i ON i.kode_item = df.kode_item 
                WHERE
                    df.kode_fj = a.kode_fj 
                    LIMIT 1 
                ) AS grp,
                (
                SELECT
                    TRIM( i.kustom10 ) 
                FROM
                    tb_d_fj df
                    LEFT JOIN tb_m_item i ON i.kode_item = df.kode_item 
                WHERE
                    df.kode_fj = a.kode_fj 
                    LIMIT 1 
                ) AS kustom10 
            FROM
                (
                SELECT
                    c.kode_fj,
                    c.kode_cust,
                    c.kode_sales,
                    c.kode_termin,
                    c.kode_termin_cetak_fj,
                    c.no_fj,
                    c.tgl_trxfj AS tgl_fj,
                    c.tgl_fj AS tgl_dokumen,
                    a.tgl_valuta,
                    c.nama_om,
                    c.nama_spv,
                    c.kode_penjual,
                IF
                    ( DATEDIFF( @TAkhir, c.tgl_trxfj ) >= 0, IFNULL( b.bayar_mu, 0 ), 0 ) AS kurang 
                FROM
                    tb_m_keuangan a
                    LEFT JOIN tb_d_penerimaan b ON ( b.kode_dokumen = a.kode_dokumen )
                    LEFT JOIN tb_m_fj c ON ( c.kode_fj = b.kode_fj )
                    LEFT JOIN tb_m_cust s ON ( s.kode_cust = c.kode_cust )
                    LEFT JOIN tb_m_relasi r ON ( r.kode_relasi = s.kode_relasi )
                    LEFT JOIN tb_m_termin t ON ( t.kode_termin = c.kode_termin ) 
                WHERE
                    a.dokumen = "PU" 
                    AND (
                        a.kosong = "B" 
                        OR ( a.kosong = "T" AND tgl_pengakuan > @TAkhir ) 
                        OR ( a.kosong = "C" AND tgl_pengakuan > @TAkhir ) 
                    ) 
                    AND ( a.tgl_dokumen <= @TAkhir ) 
                    AND ( s.no_cust = @Customer ) 
                ) AS a
                LEFT JOIN tb_m_cust s ON ( s.kode_cust = a.kode_cust )
                LEFT JOIN tb_m_relasi r ON ( r.kode_relasi = s.kode_relasi )
                LEFT JOIN tb_m_sales sl ON ( sl.kode_sales = a.kode_sales )
                LEFT JOIN tb_m_termin t ON t.kode_termin = a.kode_termin
                LEFT JOIN tb_m_area sa ON sa.kode_area = s.kode_area
                LEFT JOIN tb_m_sales s2 ON ( s2.kode_sales = a.kode_penjual )
                LEFT JOIN tb_m_termin tt ON tt.kode_termin = a.kode_termin_cetak_fj 

                
            WHERE
                ( a.kurang > 0 ) 
                AND ( a.tgl_fj <= @Takhir ) 
                AND LOWER( s.tipe )<> "cabang" 
                AND ( s.no_cust = @Customer ) 
            GROUP BY
                a.no_fj,
                a.tgl_valuta 
            ) 
        ) a 
    WHERE
        ( a.sisa_piutang > 0 OR a.sisa_warkat > 0 ) 
        AND ( a.no_cust = @Customer ) 
        AND ( a.tgl_fj <= @Takhir ) 
    ORDER BY
        a.no_sales,
        a.nama_relasi,
        a.jatuh_tempo 
   `;
  return dbEnt
    .query(setCustomer)
    .then(() => dbEnt.query(setTAkhir))
    .then(() => dbEnt.query(selectSql));
};
const getListPemasukkanLainBM = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        m.*,
        a.no_akun AS no_akun_debet,
        a.nama_akun AS nama_akun_debet,
        concat( a.no_akun, ' - ', a.nama_akun ) AS ket_debet,
        a.kode_mu,
        ( CASE WHEN kosong = '0' THEN 'Baru' WHEN kosong = '1' THEN 'Cair' WHEN kosong = '2' THEN 'Tolak' ELSE NULL END ) AS status_warkat,
        ifnull( c.filegambar, '' ) AS gambar1,
        ifnull( d.filegambar, '' ) AS gambar2 
    FROM
        tb_m_keuangan m
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun_debet
        LEFT OUTER JOIN tb_images c ON c.kode_dokumen = m.kode_dokumen 
        AND c.id_dokumen = 1
        LEFT OUTER JOIN tb_images d ON d.kode_dokumen = m.kode_dokumen 
        AND d.id_dokumen = 2 
    WHERE
        m.dokumen = "BM" 
        AND 
     
   `;
  if (param1 !== 'all') {
    conditions.push(`tgl_dokumen BETWEEN "${param1}" AND "${param2} 23:59:59"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
    ORDER BY
        no_dokumen
    Limit 
        ${param3};
    `;
  return dbEnt.query(selectSql);
};

const getListReportHistoryBayarCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setCustomer = `SET @Customer = '${param1}';`;
  const selectSql = `
    SELECT
        *,
        TIMESTAMPDIFF(
            DAY,
        IF
            ( st = "Tolak" OR st = "Cair", tgl_real, tgl_dokumen ),
        DATE ( tgl_fj )) * - 1 AS umur,#  TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(tgl_fj), INTERVAL tempo DAY)))*-1
    #       AS od,
        ((
                TIMESTAMPDIFF(
                    DAY,
                IF
                    ( st = "Tolak" OR st = "Cair", tgl_real, tgl_dokumen ),
                DATE ( tgl_fj )) * - 1 
                ) - tempo 
        ) AS od,
    IF
        ( st = "Warkat" OR st = "Tolak" OR st = "Memo Kredit", 0, bayar ) AS realisasi 
    FROM
        (
            (
            SELECT
            IF
                (
                    b.kosong = "B",
                    "Warkat",
                IF
                    (
                        b.kosong = "T",
                        "Tolak",
                    IF
                        (
                            b.kosong = "C",
                            "Cair",
                        IF
                        ( TRIM( IFNULL( b.no_warkat, "" ))<> "", "Transfer", "Tunai" )))) AS st,
                b.no_dokumen,
                b.tgl_dokumen,
            CASE
                    
                    WHEN DAYNAME( b.tgl_dokumen ) = "Sunday" THEN
                    'MINGGU' 
                    WHEN DAYNAME( b.tgl_dokumen ) = "Monday" THEN
                    'SENIN' 
                    WHEN DAYNAME( b.tgl_dokumen ) = "Tuesday" THEN
                    'SELASA' 
                    WHEN DAYNAME( b.tgl_dokumen ) = "Wednesday" THEN
                    'RABU' 
                    WHEN DAYNAME( b.tgl_dokumen ) = "Thursday" THEN
                    'KAMIS' 
                    WHEN DAYNAME( b.tgl_dokumen ) = "Friday" THEN
                    'JUMAT' 
                    WHEN DAYNAME( b.tgl_dokumen ) = "Saturday" THEN
                    'SABTU' 
                END AS hari,
                c.nama_sales,
                b.no_warkat,
                CAST(
                IF
                    ((
                            b.kosong <> "B" 
                            AND b.kosong <> "C" 
                            AND b.kosong <> "T" 
                            ) 
                        OR b.kosong IS NULL,
                        NULL,
                    DATE ( tgl_valuta )) AS DATETIME 
                ) tgl_tempo,
                CAST(
                IF
                    ((
                            b.kosong <> "C" 
                            AND b.kosong <> "T" 
                            ) 
                        OR b.kosong IS NULL,
                        NULL,
                    DATE ( tgl_pengakuan )) AS DATETIME 
                ) tgl_real,
                d.no_fj,
                d.tgl_trxfj AS tgl_fj,
                d.netto_mu,
                a.bayar_mu bayar,
                t.tempo 
            FROM
                tb_d_penerimaan a
                LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
                LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
                LEFT JOIN tb_m_cust s ON s.kode_cust = d.kode_cust
                LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
                LEFT JOIN tb_m_sales c ON c.kode_sales = b.kode_sales
                LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin 
                WHERE# (LOWER(s.tipe)<>"cabang") AND
                ( s.no_cust = @Customer ) 
            ORDER BY
                b.tgl_dokumen 
            ) UNION ALL
            (
            SELECT
                "Memo Kredit" AS st,
                a.no_mk AS no_dokumen,
                a.tgl_mk AS tgl_dokumen,
            CASE
                    
                    WHEN DAYNAME( a.tgl_mk ) = "Sunday" THEN
                    'MINGGU' 
                    WHEN DAYNAME( a.tgl_mk ) = "Monday" THEN
                    'SENIN' 
                    WHEN DAYNAME( a.tgl_mk ) = "Tuesday" THEN
                    'SELASA' 
                    WHEN DAYNAME( a.tgl_mk ) = "Wednesday" THEN
                    'RABU' 
                    WHEN DAYNAME( a.tgl_mk ) = "Thursday" THEN
                    'KAMIS' 
                    WHEN DAYNAME( a.tgl_mk ) = "Friday" THEN
                    'JUMAT' 
                    WHEN DAYNAME( a.tgl_mk ) = "Saturday" THEN
                    'SABTU' 
                END AS hari,
                c.nama_sales,
                NULL AS no_warkat,
                NULL tgl_tempo,
                NULL tgl_real,
                d.no_fj,
                d.tgl_trxfj AS tgl_fj,
                d.netto_mu,
                a.netto_mu bayar,
                t.tempo 
            FROM
                tb_m_mk a
                LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
                LEFT JOIN tb_m_cust s ON s.kode_cust = a.kode_cust
                LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
                LEFT JOIN tb_m_sales c ON c.kode_sales = a.kode_sales
                LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin 
                WHERE# (LOWER(s.tipe)<>"cabang") AND
                ( s.no_cust = @Customer ) 
            ORDER BY
                a.tgl_mk 
            ) 
        ) a 
    ORDER BY
        tgl_dokumen DESC 
        LIMIT 1000;
   `;
  return dbEnt.query(setCustomer).then(() => dbEnt.query(selectSql));
};

const getListReportPHU = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        m.kode_dokumen,
        m.dokumen,
        m.no_dokumen,
        m.tgl_dokumen,
        m.kosong,
        m.no_warkat,
        m.tgl_valuta,
        m.kode_supp,
        abs( m.jumlah_mu ) jumlah_mu,
        m.catatan,
        m.STATUS,
        m.tgl_pengakuan,
        r.nama_relasi AS nama_supp,
        cast(
        CASE
                ifnull( kosong, '' ) 
                WHEN '' THEN
                'Tunai' 
                WHEN 'W' THEN
                'Warkat' 
                WHEN 'C' THEN
                'Cair' 
                WHEN 'T' THEN
                'Tolak' 
            END AS CHAR ( 10 )) pembayaran,
        cast(
        CASE
                ifnull( kosong, '' ) 
                WHEN '' THEN
                'Pembayaran Tunai' 
                WHEN 'W' THEN
                'Pembayaran dg Warkat' 
                WHEN 'C' THEN
                'Pencairan Warkat' 
                WHEN 'T' THEN
                'Penolakan Warkat' 
            END AS CHAR ( 20 )) ket_byr 
    FROM
        tb_m_keuangan m
        LEFT OUTER JOIN tb_m_supp s ON s.kode_supp = m.kode_supp
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi 
    WHERE
        dokumen = "BB" 
        AND 
   `;
  if (param1 !== 'all') {
    conditions.push(`tgl_dokumen BETWEEN "${param1}" AND "${param2} 23:59:59"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
    ORDER BY
        no_dokumen;
    `;
  return dbEnt.query(selectSql);
};

const getListReportJU = async (ent, param1, param2, param3, param4, param5, param6, paramLimit) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
        SELECT
        *
        FROM
        tb_m_keuangan
        WHERE (dokumen = "JU"
            OR dokumen = "LR")
        AND 
   `;
  if (param1 !== 'all') {
    conditions.push(`no_dokumen LIKE "${param1}"`);
  }
  if (param2 !== 'all') {
    conditions.push(`tgl_dokumen BETWEEN "${param2}" AND "${param3} 23:59:59"`);
  }
  if (param4 !== 'all') {
    conditions.push(`catatan LIKE '${param4}%'`);
  }
  if (param5 !== 'all') {
    conditions.push(`tgl_trxdokumen BETWEEN "${param5}" AND "${param6} 23:59:59"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }

  selectSql += `
            ORDER BY no_dokumen
        ${paramLimit === 'all' ? '' : `LIMIT ${paramLimit}`}`;
  return dbEnt.query(selectSql);
};

const getListReportBukuBesarFinance = async (ent, param1, param2, param3, param4) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        d.kode_dokumen,
        d.dokumen,
        d.tgl_dokumen,
        (
        CASE
                
                WHEN m.no_dokumen IS NOT NULL THEN
                m.no_dokumen 
                WHEN mlpb.no_lpb IS NOT NULL THEN
                mlpb.no_lpb 
                WHEN mfb.no_fb IS NOT NULL THEN
                mfb.no_fb 
                WHEN rb.no_mpb IS NOT NULL THEN
                rb.no_mpb 
                WHEN mfj.no_fj IS NOT NULL THEN
                mfj.no_fj 
                WHEN mmk.no_mk IS NOT NULL THEN
                mmk.no_mk 
                WHEN mlkb.no_lkb IS NOT NULL THEN
                mlkb.no_lkb 
                WHEN mlpsb.no_lpsb IS NOT NULL THEN
                mlpsb.no_lpsb 
                WHEN mps.no_ps IS NOT NULL THEN
                mps.no_ps 
                WHEN sj.no_sj IS NOT NULL THEN
                sj.no_sj 
                WHEN ttb.no_ttb IS NOT NULL THEN
                ttb.no_ttb 
                WHEN mb.no_mb IS NOT NULL THEN
                mb.no_mb ELSE '' 
            END 
            ) AS no_dokumen,
            m.STATUS,
            cast(
            IF
                (
                    ifnull( d.catatan, "" )<> "",
                    d.catatan,
                IF
                    (
                        ifnull( m.catatan, "" )<> "",
                        m.catatan,
                    udf_catatan ( d.dokumen ))) AS CHAR ( 160 )) AS catatan,
            d.debet_rp AS debet,
            d.kredit_rp AS kredit,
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
        IF
            (
                a.tipe = 'Hutang',
                concat( sd.no_supp, '-', rsd.nama_relasi ),
            IF
                (
                    a.tipe = 'Piutang',
                    concat( cd.no_cust, '-', rcd.nama_relasi ),
                concat( sl.no_subledger, '-', sl.nama_subledger ))) AS subledger,
            dp.no_dept,
            dp.nama_dept,
            k.no_kerja,
            p.nama_kry,
            d.kode_jual 
        FROM
            tb_d_jurnal d
            LEFT JOIN tb_m_keuangan m ON m.kode_dokumen = d.kode_dokumen
            LEFT JOIN tb_m_lpb mlpb ON mlpb.kode_lpb = d.kode_dokumen
            LEFT JOIN tb_m_fb mfb ON mfb.kode_fb = d.kode_dokumen
            LEFT JOIN tb_m_mpb rb ON rb.kode_mpb = d.kode_dokumen
            LEFT JOIN tb_m_fj mfj ON mfj.kode_fj = d.kode_dokumen
            LEFT JOIN tb_m_mk mmk ON mmk.kode_mk = d.kode_dokumen
            LEFT JOIN tb_m_lkb mlkb ON mlkb.kode_lkb = d.kode_dokumen
            LEFT JOIN tb_m_lpsb mlpsb ON mlpsb.kode_lpsb = d.kode_dokumen
            LEFT JOIN tb_m_ps mps ON mps.kode_ps = d.kode_dokumen
            LEFT JOIN tb_m_sj sj ON sj.kode_sj = d.kode_dokumen
            LEFT JOIN tb_m_ttb ttb ON ttb.kode_ttb = d.kode_dokumen
            LEFT JOIN tb_m_mb mb ON mb.kode_mb = d.kode_dokumen
            LEFT JOIN tb_m_dept dp ON dp.kode_dept = d.kode_dept
            LEFT JOIN tb_m_kerja k ON k.kode_kerja = d.kode_kerja
            LEFT JOIN tb_m_kry p ON p.kode_kry = d.kode_kry
            LEFT JOIN tb_m_akun a ON a.kode_akun = d.kode_akun
            LEFT JOIN tb_m_cust cd ON cd.kode_cust = d.kode_subledger
            LEFT JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
            LEFT JOIN tb_m_supp sd ON sd.kode_supp = d.kode_subledger
            LEFT JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
            LEFT JOIN tb_m_subledger sl ON sl.kode_subledger = d.kode_subledger 
        WHERE
            d.kode_akun = "${param1}" AND
   `;

  if (param2 !== 'all') {
    conditions.push(`( d.kode_jual LIKE "%${param2}%") `);
  }

  if (param3 !== 'all') {
    conditions.push(`d.tgl_dokumen BETWEEN "${param3}"`);
  } else {
    conditions.push(`d.tgl_dokumen BETWEEN "2000-01-01"`);
  }
  if (param4 !== 'all') {
    conditions.push(`"${param4} 23:59:59"`);
  } else {
    conditions.push(`"${moment().format('YYYY-MM-DD')} 23:59:59"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
    ORDER BY
        tgl_dokumen;
    `;
  return dbEnt.query(selectSql);
};

const getListReportPengeluaranLainBKK = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        m.*,
        a.no_akun AS no_akun_kredit,
        a.nama_akun AS nama_akun_kredit,
        CONCAT( a.no_akun, ' - ', a.nama_akun ) AS ket_kredit,
        a.kode_mu,
        ( CASE WHEN kosong = '0' THEN 'Baru' WHEN kosong = '1' THEN 'Cair' WHEN kosong = '2' THEN 'Tolak' ELSE NULL END ) AS status_warkat,
        b.no_fk,
        ifnull( c.filegambar, '' ) AS gambar1,
        ifnull( d.filegambar, '' ) AS gambar2 
    FROM
        tb_m_keuangan m
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun_kredit
        LEFT OUTER JOIN tb_m_fk b ON b.kode_fk = m.kode_fk
        LEFT OUTER JOIN tb_images c ON c.kode_dokumen = m.kode_dokumen 
        AND c.id_dokumen = 1
        LEFT OUTER JOIN tb_images d ON d.kode_dokumen = m.kode_dokumen 
        AND d.id_dokumen = 2 
    WHERE
        m.dokumen = "BK" 
        AND 
   `;
  if (param1 !== 'all') {
    conditions.push(`tgl_dokumen BETWEEN "${param1}"`);
  } else {
    conditions.push(`tgl_dokumen BETWEEN "2000-01-01"`);
  }
  if (param2 !== 'all') {
    conditions.push(`"${param2} 23:59:59"`);
  } else {
    conditions.push(`"${moment().format('YYYY-MM-DD')} 23:59:59"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
    ORDER BY
        no_dokumen;
    `;
  return dbEnt.query(selectSql);
};

const getListReportFPB = async (ent, param1, param2, param3, param4, param5, param6) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
    SELECT
        * 
    FROM
        (
        SELECT
            a.*,
            CONCAT( a.no_fpb, " [", a.STATUS, "]" ) AS nofpb,
            b.no_supp,
            c.nama_relasi,
            b.tipe,
            CONCAT( b.no_supp, ' - ', c.nama_relasi ) AS nama_supplier,
            t.nama_termin 
        FROM
            tb_m_fpb a
            LEFT OUTER JOIN tb_m_supp b ON b.kode_supp = a.kode_supp
            LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
            LEFT JOIN tb_d_fpb d ON d.kode_fpb = a.kode_fpb
            LEFT OUTER JOIN tb_m_termin t ON t.kode_termin = a.kode_termin 
        GROUP BY
            a.kode_fpb 
        ) a 
    WHERE
        (
            a.tgl_fpb BETWEEN "${param1}" 
        AND "${param2} 23:59:59") 
        AND a.tipe LIKE "%${param3}%" 
    AND
   `;

  if (param4 == 1) {
    conditions.push(`a.nama_relasi like "%${param5}%"`);
  } else if (param4 == 2) {
    conditions.push(`a.nama_relasi not like "%${param5}%"`);
  } else if (param4 == 3) {
    conditions.push(`a.nama_relasi = "${param5}"`);
  } else if (param4 == 4) {
    conditions.push(`a.nama_relasi <> "${param5}"`);
  } else if (param4 == 5) {
    conditions.push(`a.nama_relasi like "${param5}%"`);
  } else if (param4 == 6) {
    conditions.push(`a.nama_relasi not like "${param5}%"`);
  } else if (param4 == 7) {
    conditions.push(`a.nama_relasi like "%${param5}" `);
  } else if (param4 == 8) {
    conditions.push(`a.nama_relasi not like "%${param5}" `);
  }
  let whrNamarelasi;
  if (param6 !== 'all') {
    const namaRelasi = param6.split(';');
    whrNamarelasi = namaRelasi.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');
    conditions.push(`(${whrNamarelasi})`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }

  selectSql += `
    ORDER BY
        no_dokumen;
    `;
  return dbEnt.query(selectSql);
};

const getListReportFPAC = async (ent, param1, param2, param3, param4, param5, param6) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
    SELECT *
    FROM
    (
    SELECT 
      a.*,CONCAT(a.no_fpac," [",a.status,"]")AS nofpac,
      b.no_supp, c.nama_relasi, b.tipe,
      CONCAT(b.no_supp, ' - ',c.nama_relasi) AS nama_supplier,
      t.nama_termin
    FROM tb_m_fpac a
    LEFT OUTER JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
    LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
    LEFT JOIN tb_d_fpac d ON d.kode_fpac=a.kode_fpac
    LEFT OUTER JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
    
    GROUP BY a.kode_fpac
    ) a
    WHERE
        (
            a.tgl_fpac BETWEEN "${param1}" 
        AND "${param2} 23:59:59") 
        AND a.tipe LIKE "%${param3}%" 
    AND
   `;

  if (param4 == 1) {
    conditions.push(`a.nama_relasi like "%${param5}%"`);
  } else if (param4 == 2) {
    conditions.push(`a.nama_relasi not like "%${param5}%"`);
  } else if (param4 == 3) {
    conditions.push(`a.nama_relasi = "${param5}"`);
  } else if (param4 == 4) {
    conditions.push(`a.nama_relasi <> "${param5}"`);
  } else if (param4 == 5) {
    conditions.push(`a.nama_relasi like "${param5}%"`);
  } else if (param4 == 6) {
    conditions.push(`a.nama_relasi not like "${param5}%"`);
  } else if (param4 == 7) {
    conditions.push(`a.nama_relasi like "%${param5}" `);
  } else if (param4 == 8) {
    conditions.push(`a.nama_relasi not like "%${param5}" `);
  }
  let whrNamarelasi;
  if (param6 !== 'all') {
    const namaRelasi = param6.split(';');
    whrNamarelasi = namaRelasi.map((code) => `a.nama_relasi = "${code}"`).join(' OR ');
    conditions.push(`(${whrNamarelasi})`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  return dbEnt.query(selectSql);
};

const getListReportPPI = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];

  selectSql = `
    SELECT m.* , 
    DATE(IF((m.kosong<>"B" AND m.kosong<>"C" AND m.kosong<>"T") OR m.kosong IS NULL,NULL,tgl_valuta)) jatuh_Tempo,
    #tgl_valuta as jatuh_tempo,
    IF(m.status ="Tertutup","Sudah Cair","Belum Cair") AS cair,
    IF(m.kosong="B","Warkat",IF(m.kosong="T","Tolak",IF(m.kosong="C","Cair",
        IF(TRIM(IFNULL(m.no_warkat,""))<>"","Transfer","Tunai")))) AS Jenis,
    r.nama_relasi AS nama_cust,
    l.nama_sales 
    FROM tb_m_keuangan m 
    LEFT JOIN tb_m_cust s ON s.kode_cust=m.kode_cust
    LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
    LEFT JOIN tb_m_sales l ON l.kode_sales=m.kode_sales
    LEFT JOIN tb_m_akun a ON a.kode_akun=m.kode_akun_debet
    LEFT JOIN tb_images g ON g.kode_dokumen= m.kode_dokumen AND g.id_dokumen=1
    LEFT JOIN tb_images h ON h.kode_dokumen= m.kode_dokumen AND h.id_dokumen=2
    LEFT JOIN tb_images i ON i.kode_dokumen= m.kode_dokumen AND i.id_dokumen=3
    where  m.dokumen="PU" AND
   `;

  if (params.param1 !== 'all') {
    conditions.push(`m.no_dokumen like "${params.param1}%"`);
  }

  if (params.param2 !== 'all') {
    conditions.push(`m.tgl_dokumen between "${params.param2}"`);
    if (params.param3 !== 'all') {
      conditions.push(`"${params.param3} 23:59:59"`);
    } else {
      conditions.push(`"${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59"`);
    }
  }
  if (params.param4 !== 'all') {
    conditions.push(`m.tgl_trxdokumen between "${params.param4}"`);
    if (params.param5 !== 'all') {
      conditions.push(`"${params.param5} 23:59:59"`);
    } else {
      conditions.push(`"${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59"`);
    }
  }
  if (params.param6 !== 'all') {
    conditions.push(`m.no_ttp like "${params.param6}%"`);
  }

  if (params.param7 == 0) {
    conditions.push(
      `(ifnull(kosong,0)<>"B" and ifnull(kosong,0)<>"C" and ifnull(kosong,0)<>"T") and trim(ifnull(no_warkat,""))=""`,
    );
  } else if (params.param7 == 1) {
    conditions.push(
      '(ifnull(kosong,0)<>"B" and ifnull(kosong,0)<>"C" and ifnull(kosong,0)<>"T") and trim(ifnull(no_warkat,""))<>""',
    );
  } else if (params.param7 == 2) {
    conditions.push('(kosong="B" or kosong="C" or kosong="T")');
  }

  if (params.param8 !== 'all') {
    conditions.push(`m.no_warkat like "${params.param8}%"`);
  }

  if (params.param9 !== 'all') {
    conditions.push(`m.tgl_valuta between "${params.param9}"`);
    if (params.param10 !== 'all') {
      conditions.push(`"${param10} 23:59:59"`);
    } else {
      conditions.push(`"${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59"`);
    }
  }
  if (params.param11 !== 'all') {
    conditions.push(`m.tgl_pengakuan between "${params.param11}"`);
    if (params.param12 !== 'all') {
      conditions.push(`"${params.param12} 23:59:59"`);
    } else {
      conditions.push(`"${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59"`);
    }
  }
  if (params.param13 == 0) {
    conditions.push('kosong="B"');
  } else if (params.param13 == 1) {
    conditions.push('kosong="C"');
  } else if (params.param13 == 2) {
    conditions.push('kosong="T"');
  }

  if (params.param14 !== 'all') {
    conditions.push(`s.no_cust like "${params.param14}%"`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`r.nama_relasi like "${params.param15}%"`);
  }
  if (params.param16 !== 'all') {
    conditions.push(`l.nama_sales like "${params.param16}%"`);
  }
  if (params.param16 !== 'all') {
    conditions.push(`m.kode_dokumen in 
      ( 
        select distinct 
        a.kode_dokumen 
        from 
        tb_d_penerimaan a 
        left join tb_m_fj b on (b.kode_fj=a.kode_fj) 
        where 
        b.no_fj like '${params.param16}%' 
        )`);
  }

  if (params.param17 !== 'all') {
    conditions.push(`l.nama_sales LIKE "${params.param17}%"`);
  }
  if (params.param18 !== 'all') {
    conditions.push(`IFNULL(mbl.nama_sales,l.nama_sales) LIKE "${params.param18}%"`);
  }
  if (params.param19 !== 'all') {
    conditions.push(`a.nama_akun LIKE "${params.param19}%"`);
  }
  if (params.param20 == 1) {
    conditions.push(`IF( (IFNULL(kosong,0)<>"B" AND IFNULL(kosong,0)<>"C" AND IFNULL(kosong,0)<>"T") AND TRIM(IFNULL(no_warkat,""))="",  
    (IFNULL(g.filegambar,"")="" ), 
     IF ((IFNULL(kosong,0)<>"B" AND IFNULL(kosong,0)<>"C" AND IFNULL(kosong,0)<>"T") AND TRIM(IFNULL(no_warkat,""))<>"", 
       (IFNULL(g.filegambar,"")="" OR IFNULL(h.filegambar,"")=""), 
        IF((kosong="B" OR kosong="C" OR kosong="T"), 
             (IFNULL(g.filegambar,"")="" OR IFNULL(i.filegambar,"")=""), 
             (IFNULL(g.filegambar,"")="" OR IFNULL(i.filegambar,"")="")  
          ) 
        ) 
   )`);
  }
  if (params.param21 == 1) {
    conditions.push(`validasi1<>"Y" and validasi2<>"Y" and validasi3<>"Y"`);
  }
  if (params.param22 == 1) {
    conditions.push(`validasi1="Y"`);
  }
  if (params.param23 == 1) {
    conditions.push(`validasi2="Y"`);
  }
  if (params.param24 == 1) {
    conditions.push(`validasi3="Y"`);
  }

  if (params.param25 === 'A') {
    conditions.push('(s.kelas BETWEEN "A" AND "F")');
  } else if (params.param25 === 'G') {
    conditions.push('s.kelas="G"');
  } else if (params.param25 === 'H') {
    conditions.push('s.kelas="H"');
  }

  if (params.param26 === 'PPI MANUAL') {
    conditions.push(`IFNULL(m.kode_akun_diskon,"")<>"MOBAPP"`);
  } else if (params.param26 === 'PPI Otomatis') {
    conditions.push(`IFNULL(m.kode_akun_diskon,"")="MOBAPP"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
    ORDER BY
        m.tgl_trxdokumen DESC;
    `;
  return dbEnt.query(selectSql);
};
const getListReportBOKDashboard = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
          SELECT m.*,
  CASE WHEN n.kode_fk IS NULL AND k.kode_fk IS NULL THEN 'Terbuka'
       WHEN n.kode_fk IS NOT NULL AND k.kode_fk IS NULL THEN 'Proses'
       ELSE 'Tertutup' END AS st,
  #IF(k.kode_fk IS NULL,'Terbuka','Tertutup') AS st,
  'N' AS isdel
  FROM  tb_m_fk m
  LEFT JOIN tb_m_keuangan_master n ON n.kode_fk=m.kode_fk
  LEFT JOIN tb_m_keuangan k ON k.kode_fk=m.kode_fk WHERE
  tgl_fk between "${params.param1}" and "${params.param2} 23:59:59" AND m.batal = 'N' AND
     `;

  if (params.param3 !== 'all') {
    conditions.push(`no_fk LIKE '${params.param3}%' `);
  }
  if (params.param4 !== 'all') {
    conditions.push(`nopol LIKE '${params.param4}%' `);
  }
  if (params.param5 !== 'all') {
    conditions.push(`tujuan LIKE '${params.param5}%' `);
  }
  if (params.param6 !== 'all') {
    conditions.push(`pengemudi LIKE '${params.param6}%' `);
  }
  if (params.param7 !== 'all') {
    conditions.push(`keterangan LIKE '${params.param7}%' `);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` ORDER BY nopol,tgl_fk,no_fk`;

  return dbEnt.query(selectSql);
};

const getListReportFDOPenerimaraanBarangKontrakOutstanding = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `
        SELECT 
  c.nama_relasi,a.no_reff,d.diskripsi,
  d.qty AS barang_jadi,d.qty_fdo AS realisasi,d.qty-d.qty_fdo AS sisa
FROM tb_m_lpb a
LEFT JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
LEFT JOIN tb_d_lpb d ON d.kode_lpb=a.kode_lpb
WHERE a.kontrak='Y' AND (d.qty-d.qty_fdo)>0
ORDER BY c.nama_relasi,a.no_reff,d.diskripsi
   `;
  return dbEnt.query(selectSql);
};
module.exports = {
  getListReportMK,
  getListReportFormDetailPiutangCustomer,
  getListPemasukkanLainBM,
  getListReportHistoryBayarCustomer,
  getListReportPHU,
  getListReportJU,
  getListReportBukuBesarFinance,
  getListReportPengeluaranLainBKK,
  getListReportFPB,
  getListReportFPAC,
  getListReportPPI,
  getListReportBOKDashboard,
  getListReportFDOPenerimaraanBarangKontrakOutstanding,
};
