const moment = require('moment');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');

const getListSJ = async (
    ent,
    param1, // jenis
    param2, // cetak
    param3, // no_sj
    param4, // tgl_sjStart
    param5, // tgl_sjEnd
    param6, // tgl_trxsjStart
    param7, // tgl_trxsjEnd
    param8, // nama_relasi
    param9, // alamat_kirim
    param10, // pengemudi
    param11, // nopol
    param12, // kode_gudang
    param13, // status
    param14, // grp
    param15, // kustom10
    param16, // no_do
    param17, // pilihan_grp
    param18, // kelas
    paramLimit, // Limit
) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    if (param1 === 'all') {
        var param1Modified = '%';
    } else {
        var param1Modified = param1;
    }
    if (param2 === 'all') {
        var param2Modified = '';
    } else if (param2 === 'Y') {
        var param2Modified = `AND IFNULL(t.cnt,0)=1`;
    } else if (param2 === 'N') {
        var param2Modified = `AND IFNULL(t.cnt,0)=0`;
    }
    if (param3 === 'all') {
        var param3Modified = '%';
    } else {
        var param3Modified = param3;
    }
    if (param4 === 'all') {
        var param4Modified = '2000-01-01';
    } else {
        var param4Modified = param4;
    }
    if (param5 === 'all') {
        var param5Modified = moment().endOf('month').format('YYYY-MM-DD');
    } else {
        var param5Modified = param5;
    }
    if (param6 === 'all') {
        var param6Modified = '2000-01-01';
    } else {
        var param6Modified = param6;
    }
    if (param7 === 'all') {
        var param7Modified = moment().endOf('month').format('YYYY-MM-DD');
    } else {
        var param7Modified = param7;
    }
    if (param8 === 'all') {
        var param8Modified = '%';
    } else {
        var param8Modified = param8;
    }
    if (param9 === 'all') {
        var param9Modified = '%';
    } else {
        var param9Modified = param9;
    }
    if (param10 === 'all') {
        var param10Modified = '%';
    } else {
        var param10Modified = param10;
    }
    if (param11 === 'all') {
        var param11Modified = '%';
    } else {
        var param11Modified = param11;
    }
    if (param12 === 'all') {
        var param12Modified = '%';
    } else {
        var param12Modified = param12;
    }
    if (param13 === 'all') {
        var param13Modified = '%';
    } else {
        var param13Modified = param13;
    }
    if (param14 === 'all') {
        var param14Modified = '%';
    } else {
        var param14Modified = param14;
    }
    if (param15 === 'all') {
        var param15Modified = '%';
    } else {
        var param15Modified = param15;
    }
    if (param16 === 'all') {
        var param16Modified = '%';
    } else {
        var param16Modified = param16;
    }
    if (param17 === 'all') {
        var param17Modified = '';
    } else if (param17 === 'Y') {
        var param17Modified = `AND k.grp LIKE '${param14Modified}%'`;
    } else if (param17 === 'N') {
        var param17Modified = `AND k.grp NOT LIKE '${param14Modified}%'`;
    }
    if (param18 === 'all') {
        var param18Modified = '';
    } else if (param18 === 'A') {
        var param18Modified = `AND (b.kelas BETWEEN "A" AND "F")`;
    } else if (param18 === 'G') {
        var param18Modified = `AND b.kelas="G"`;
    } else if (param18 === 'H') {
        var param18Modified = `AND b.kelas="H"`;
    }
    const selectSql = `
    SELECT 
    a.*,
    CONVERT(a.alamat_kirim,CHAR(255)) tujuan_kirim,
    c.nama_relasi, g.nama_gudang,
    t.cnt AS cetak_t, IF(t.status='Y','Y','N') AS status_t,
    h.cnt AS cetak_h, IF(h.status='Y','Y','N') AS status_h
  FROM tb_m_sj a
  LEFT OUTER JOIN tb_m_cust b ON b.kode_cust=a.kode_cust
  LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
  LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
  LEFT OUTER JOIN tb_cetakprinter t ON t.kode_dokumen=a.kode_sj AND t.dokumen='T'
  LEFT OUTER JOIN tb_cetakprinter h ON h.kode_dokumen=a.kode_sj AND h.dokumen='H'
  LEFT JOIN (
    SELECT d.kode_sj,i.grp,i.kustom10
    FROM tb_d_sj d
    LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
    GROUP BY d.kode_sj
    ) k ON (k.kode_sj=a.kode_sj)
  
   WHERE LEFT(a.kode_sj,2)='${param1Modified}' 
   ${param2Modified}
   AND IFNULL(h.cnt,0)=0 
   AND  no_sj LIKE '${param3Modified}%' 
   AND   tgl_sj BETWEEN '${param4Modified}' AND '${param5Modified} 23:59:59'
   AND   tgl_trxsj BETWEEN '${param6Modified}' AND '${param7Modified} 23:59:59'
   AND   nama_relasi LIKE '${param8Modified}%'
   AND   a.alamat_kirim LIKE '${param9Modified}%' 
   AND   pengemudi LIKE '${param10Modified}%' 
   AND   nopol LIKE '${param11Modified}%' 
   AND   a.kode_gudang LIKE '${param12Modified}%' 
   AND   a.status LIKE '${param13Modified}%' 
   ${param17Modified} 
   AND   k.kustom10 LIKE '${param15Modified}%' 
   AND   a.kode_sj IN ( SELECT DISTINCT a.kode_sj FROM tb_d_sj a LEFT JOIN tb_m_do b ON (b.kode_do=a.kode_do) 
   WHERE b.no_do LIKE '${param16Modified}%' )
   ${param18Modified}
   ORDER BY no_sj DESC
  LIMIT ${paramLimit}`;

    return dbEnt.query(selectSql);
};
const getListDetailSJ = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    let selectSql = `
    SELECT
        a.*,
        ifnull( a.qty_std, 0 ) AS qty_awal,
        udf_berat_item ( a.kode_item, 0 ) AS berat,
    DO
        .qty_sisa + a.qty_std AS sisa,
        a.qty_std * udf_berat_item ( a.kode_item, 0 ) AS totberat,
        b.kode_item,
        b.no_item,
        c.nama_dept,
        d.nama_kerja,
        e.no_do,
        e.tgl_do,
        i.catatan AS ket_pajak,
        b.no_item,
        b.kode_akun_hpp AS akun_hpp,
        b.kode_akun_persediaan AS akun_persediaan,
        h.nama_akun AS persediaan 
    FROM
        tb_d_sj a
        LEFT OUTER JOIN tb_d_do DO
    ON DO
        .kode_do = a.kode_do 
    AND DO
        .id_do = a.id_do 
    AND DO
        .kode_item = a.kode_item
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
        LEFT OUTER JOIN tb_m_dept c ON c.kode_dept = a.kode_dept
        LEFT OUTER JOIN tb_m_kerja d ON d.kode_kerja = a.kode_kerja
        LEFT OUTER JOIN tb_m_do e ON e.kode_do = a.kode_do
        LEFT OUTER JOIN tb_m_pajak i ON i.kode_pajak = a.kode_pajak
        LEFT OUTER JOIN tb_m_akun h ON h.kode_akun = b.kode_akun_persediaan 
    WHERE
        a.kode_sj = "${param1}"
    `;

    return dbEnt.query(selectSql);
};

const getCustomerDialogSJ = async (ent, param1, param2, param3) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    let selectSql = `
    SELECT
    IF
        (
            a.kelas = 'N',
            'NOO',
        IF
            (
                a.kelas = 'G',
                'BlackList-G',
            IF
                (
                    a.kelas = 'M',
                    'Batal NOO',
                IF
                    (
                        a.kelas = 'L',
                        'Tidak Digarap',
                    IF
                    ( a.aktif = 'Y', 'Aktif', 'Non Aktif' ))))) AS status_warna,
        a.kode_cust,
        a.kode_relasi,
        a.kode_mu,
        a.no_cust,
        a.kode_termin,
        a.harga_def,
        a.diskon_def,
        a.kode_pajak,
        CAST(
            CONCAT(
                TRIM(
                IFNULL( a.alamat_kirim1, '' )),
            IF
                (
                    IFNULL( a.alamat_kirim1, '' )= '',
                    '',
                CHAR ( 13 )),
                TRIM(
                IFNULL( a.alamat_kirim2, '' )),
            IF
                (
                    IFNULL( a.alamat_kirim2, '' )= '',
                    '',
                CHAR ( 13 )),
            IF
                (
                    IFNULL( a.kecamatan_kirim, '' )= '',
                    '',
                    CONCAT(
                        'KEC.',
                        TRIM(
                        IFNULL( a.kecamatan_kirim, '' )))),
            IF
                (
                    IFNULL( a.kelurahan_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( a.kecamatan_kirim, '' )= '', '', ' ' ),
                        'KEL.',
                        TRIM(
                        IFNULL( a.kelurahan_kirim, '' )))),
            IF
                (
                    IFNULL( a.kecamatan_kirim, '' )= '' 
                    AND IFNULL( a.kelurahan_kirim, '' )= '',
                    '',
                CHAR ( 13 )),
            IF
                (
                    IFNULL( a.kota_kirim, '' )= '',
                    '',
                    TRIM(
                    IFNULL( a.kota_kirim, '' ))),
            IF
                (
                    IFNULL( a.propinsi_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( a.kota_kirim, '' )= '', '', ', ' ),
                        TRIM(
                        IFNULL( a.propinsi_kirim, '' )))),
            IF
                (
                    IFNULL( a.negara_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( a.propinsi_kirim, '' )= '', '', ', ' ),
                        TRIM(
                        IFNULL( a.negara_kirim, '' )))),
            IF
                (
                    IFNULL( a.kodepos_kirim, '' )= '' 
                    OR IFNULL( a.kodepos_kirim, '' )= '-',
                    '',
                    CONCAT(
                        CHAR ( 13 ),
                        'KODEPOS ',
                        TRIM(
                        IFNULL( a.kodepos_kirim, '' )))) 
            ) AS BINARY 
        ) AS alamat_kirim1,
        a.catatan,
        a.aktif,
        a.tipe,
        a.kelas,
        a.kode_akun_piutang,
        ak.nama_akun nama_akun_piutang,
        ak.no_akun no_akun_piutang,
        concat( no_cust, '-', nama_relasi ) AS subledger,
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
        t.nama_sales AS nama_sales_lama,
        a.bayar_tunai AS cetak_tunai
    FROM
        tb_m_cust a
        LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
        LEFT JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
        LEFT JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
        LEFT JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
        LEFT JOIN tb_m_area ar ON ar.kode_area = a.kode_area
        LEFT JOIN tb_m_sales f ON f.kode_sales = ar.kode_sales
        LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales
        LEFT JOIN tb_m_sales t ON t.kode_sales = a.kode_sales_lama
        LEFT JOIN tb_m_akun ak ON ak.kode_akun = a.kode_akun_piutang
    WHERE
            `;
    let conditions = [];
    if (param1 !== 'all') {
        conditions.push(`nama_relasi LIKE '${param1}%'`);
    }

    if (param2 !== 'all') {
        conditions.push(`no_cust LIKE "${param2}%"`);
    }
    if (param3 !== 'all') {
        conditions.push(`f.nama_sales like "${param3}%"`);
    }
    if (!conditions.length) {
        selectSql += '1'; // If all parameters are 'all', then query for all records
    } else {
        selectSql += conditions.join(' AND ');
    }
    selectSql += `
    AND a.kode_cust IN (
        SELECT DISTINCT
            kode_cust 
        FROM
            tb_m_do a
            LEFT JOIN tb_d_do b ON ( b.kode_do = a.kode_do ) 
        WHERE
            b.id_do > 0 
            AND b.qty_sisa > 0 
            AND status <> "Tertutup" 
        )
    ORDER BY
	b.nama_relasi`;
    return dbEnt.query(selectSql);
};

const getAlamatKirimSJ = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    const selectSql = `
    SELECT
        a.utama,
        CAST(
            CONCAT(
                TRIM(
                IFNULL( alamat_kirim1, '' )),
            IF
                (
                    IFNULL( alamat_kirim1, '' )= '',
                    '',
                CHAR ( 13 )),
                TRIM(
                IFNULL( alamat_kirim2, '' )),
            IF
                (
                    IFNULL( alamat_kirim2, '' )= '',
                    '',
                CHAR ( 13 )),
            IF
                (
                    IFNULL( kecamatan_kirim, '' )= '',
                    '',
                    CONCAT(
                        'KEC.',
                        TRIM(
                        IFNULL( kecamatan_kirim, '' )))),
            IF
                (
                    IFNULL( kelurahan_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( kecamatan_kirim, '' )= '', '', ' ' ),
                        'KEL.',
                        TRIM(
                        IFNULL( kelurahan_kirim, '' )))),
            IF
                (
                    IFNULL( kecamatan_kirim, '' )= '' 
                    AND IFNULL( kelurahan_kirim, '' )= '',
                    '',
                CHAR ( 13 )),
            IF
                (
                    IFNULL( kota_kirim, '' )= '',
                    '',
                    TRIM(
                    IFNULL( kota_kirim, '' ))),
            IF
                (
                    IFNULL( propinsi_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( kota_kirim, '' )= '', '', ', ' ),
                        TRIM(
                        IFNULL( propinsi_kirim, '' )))),
            IF
                (
                    IFNULL( negara_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( propinsi_kirim, '' )= '', '', ', ' ),
                        TRIM(
                        IFNULL( negara_kirim, '' )))),
            IF
                (
                    IFNULL( kodepos_kirim, '' )= '',
                    '',
                    CONCAT(
                        CHAR ( 13 ),
                        'KODEPOS ',
                        TRIM(
                        IFNULL( kodepos_kirim, '' )))) 
            ) AS BINARY 
        ) AS alamat_lengkap,
        kota_kirim AS kota,
        kecamatan_kirim AS kecamatan 
    FROM
        tb_d_alamatkirim a 
    WHERE
        a.kode_cust ="${param1}"
    ORDER BY
        a.utama,
        a.id_cust
    `;
    return dbEnt.query(selectSql);
};

const getMasterSJ = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    const selectSql = `
    SELECT
        a.*,
        b.kode_mu,
        b.kode_pajak,
        b.no_cust,
        c.nama_gudang,
        d.nama_relasi,
        f.kurs 
    FROM
        tb_m_sj a
        LEFT OUTER JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        LEFT OUTER JOIN tb_m_gudang c ON c.kode_gudang = a.kode_gudang
        LEFT OUTER JOIN tb_m_relasi d ON d.kode_relasi = b.kode_relasi
        LEFT OUTER JOIN tb_m_kurs f ON f.kode_mu = b.kode_mu 
    WHERE
        a.kode_sj ="${param1}"
   `;
    return dbEnt.query(selectSql);
};
const getDaftarSPMDlg = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    if (param1 === 'all') {
        var param1Modified = '%';
    } else {
        var param1Modified = param1;
    }
    const currentDateTime = moment().format('YYYY-MM-DD');
    const selectSql = `
    SELECT
        a.kode_do kode_dok,
        a.no_do no_dok,
        DATE ( a.tgl_do ) tgl_dok,
        c.nama_relasi,
        "" nama_termin,
        "" nama_sales,
        trim( a.alamat_kirim ) alamat,
        a.via,
        a.kode_gudang,
        a.nopol 
    FROM
        tb_m_do a
        LEFT OUTER JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi 
    WHERE
        a.kode_cust LIKE "${param1Modified}%" 
        AND a.status <> "Tertutup" 
        AND a.tgl_do <= "${currentDateTime} 23:59:59" 
    ORDER BY
        a.no_do,
        a.tgl_do
   `;

    return dbEnt.query(selectSql);
};

const getMasterDaftarSPMDlg = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT DISTINCT
        a.*,
        b.kode_mu,
        b.kode_pajak,
        d.kurs,
        c.nama_relasi,
        o.kode_so
    FROM
        tb_m_do a
        LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        LEFT JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
        LEFT JOIN tb_m_kurs d ON d.kode_mu = b.kode_mu 
        LEFT JOIN tb_d_do o ON o.kode_do = a.kode_do
    WHERE
        a.kode_do = "${param1}"
   `;
    return dbEnt.query(selectSql);
};
const getDetailDaftarSPMDlg = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.*,
        b.no_item,
        b.nama_item,
        b.nama_cetak,
        b.grp,
        b.tipe,
        b.status,
        udf_berat_item ( a.kode_item, 0 ) AS berat,
        ( a.qty_sisa ) AS jml_mak,
        d.tgl_do,
        d.no_do 
    FROM
        tb_d_do a
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
        LEFT OUTER JOIN tb_m_do d ON d.kode_do = a.kode_do 
    WHERE
        a.qty_sisa > 0 
        AND a.kode_do = "${param1}"
   `;
    return dbEnt.query(selectSql);
};

const getDetailSPMDlg = async (ent, param1, param2) => {
    const dbPools = await initializeBranchConnections();
    // Mendapatkan tanggal saat ini
    const currentDate = moment().format('YYYY-MM-DD');
    // Mendapatkan tahun saat ini
    const currentYear = moment().format('YYYY');
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    if (param1 === 'all') {
        var param1Modified = "''";
    } else {
        var param1Modified = param1;
    }
    const selectSql = `
    SELECT
        a.*,
        a.berat as berat,
        b.no_item,
        b.nama_item,
        b.nama_cetak,
        b.grp,
        b.tipe,
        b.status,
        b.berat as berat_item,
        d.tgl_do,
        d.no_do,
        s.no_so,
        d.kode_jual,
        (
        IF
            (
                a.satuan = b.satuan,
            IF
                ( ISNULL( c.kode_do ), a.qty_sisa, a.qty_sisa + c.qty_std ),
            IF
                (
                    a.satuan = b.satuan2,
                IF
                    (
                        ISNULL( c.kode_do ),
                        a.qty_sisa * b.std2 / b.konversi2,
                        a.qty_sisa * b.std2 / b.konversi2 + c.qty_std 
                    ),
                IF
                    (
                        ISNULL( c.kode_do ),
                        a.qty_sisa * b.std3 / b.konversi3,
                        a.qty_sisa * b.std3 / b.konversi3 + c.qty_std 
                    ))) 
        ) AS jml_mak 
    FROM
        tb_d_do a
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
        LEFT OUTER JOIN tb_m_do d ON d.kode_do = a.kode_do
        LEFT OUTER JOIN tb_m_so s ON s.kode_so = a.kode_so
        LEFT OUTER JOIN tb_d_sj c ON c.kode_sj = ${param1Modified} 
        AND c.kode_do = a.kode_do 
        AND c.id_do = a.id_do 
        AND c.kode_item = a.kode_item 
    WHERE
        a.id_do > 0 
        AND a.qty_sisa > 0 
        AND d.status <> "Tertutup" 
        AND YEAR ( d.tgl_do )= ${currentYear} 
        AND d.tgl_do <= "${currentDate} 23:59:59" 
        AND d.kode_cust = "${param2}" 
    ORDER BY
        no_do
   `;
    return dbEnt.query(selectSql);
};
const postSimpanSJ = async (body, dbEnt, pUcode) => {
    let connection;
    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Query untuk menyimpan header SJ
        const SqlQueryHeader = `
            INSERT INTO tb_m_sj (
                kode_sj,
                no_sj,
                tgl_sj,
                no_reff,
                kode_gudang,
                kode_cust,
                alamat_kirim,
                via,
                fob,
                pengemudi,
                nopol,
                total_rp, 
                total_diskon_rp, 
                total_pajak_rp, 
                netto_rp,
                total_berat,
                keterangan,
                status,
                userid,
                tgl_update,
                dokumen,
                kode_jual,
                kirim,
                nota,
                fdo,
                tgl_trxsj,
                cetak_tunai
            )
            VALUES (?, ?, ?, ?,?,?,?,?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        // Menyiapkan nilai-nilai untuk header SJ
        const headerValues = [
            pUcode,
            'no_sj',
            'tgl_sj',
            'no_reff',
            'kode_gudang',
            'kode_cust',
            'alamat_kirim',
            'via',
            'fob',
            'pengemudi',
            'nopol',
            'total_rp',
            'total_diskon_rp',
            'total_pajak_rp',
            'netto_rp',
            'total_berat',
            'keterangan',
            'status',
            'userid',
            'tgl_update',
            'dokumen',
            'kode_jual',
            'kirim',
            'nota',
            'fdo',
            'tgl_trxsj',
            'cetak_tunai',
        ];

        // Memetakan nilai-nilai untuk header SJ
        const headerValuesMapped = headerValues.map((a) => {
            return a === pUcode ? pUcode : body[a] !== undefined ? body[a] : null;
        });
        // Menjalankan query untuk menyimpan header SJ
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

        // Iterasi untuk menyimpan setiap detail SJ
        for (const detail of body.detail) {
            // Query untuk menyimpan detail SJ
            const SqlQueryDetail = `
        INSERT INTO tb_d_sj (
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
            qty_sisa,
            qty_retur,
            kode_mu,
            kurs,
            kurs_pajak,
            harga_mu,
            hpp,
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
            diskon_dok_mu,
            kirim_mu,
            no_kontrak,
            no_mbref,
            no_lpb
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ,? ,?, ?, ?)
    `;
            // Menyiapkan nilai-nilai untuk setiap detail SJ
            const detailValues = [
                pUcode,
                'id_sj',
                'kode_do',
                'id_do',
                'kode_so',
                'id_so',
                'kode_item',
                'diskripsi',
                'satuan',
                'qty',
                'sat_std',
                'qty_std',
                'qty_sisa',
                'qty_retur',
                'kode_mu',
                'kurs',
                'kurs_pajak',
                'harga_mu',
                'hpp',
                'diskon',
                'diskon_mu',
                'potongan_mu',
                'kode_pajak',
                'pajak',
                'include',
                'pajak_mu',
                'jumlah_mu',
                'jumlah_rp',
                'kode_dept',
                'kode_kerja',
                'diskon_dok_mu',
                'kirim_mu',
                'no_kontrak',
                'no_mbref',
                'no_lpb',
            ];

            // Memetakan nilai-nilai untuk setiap detail SJ
            const detailValuesMapped = detailValues.map((a) => {
                return a === pUcode ? pUcode : detail[a] !== undefined ? detail[a] : null;
            });

            // Menjalankan query untuk menyimpan detail SJ
            const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

            if (!detailResult) {
                throw new Error('Gagal menyimpan detail SJ');
            }
        }

        // Jika ada data jurnal yang perlu disimpan
        for (const jurnal of body.jurnal) {
            // Query untuk menyimpan detail jurnal
            const SqlQueryJurnal = `
            INSERT INTO tb_d_jurnal 
            (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            // Menyiapkan nilai-nilai untuk detail jurnal
            const jurnalValues = [
                pUcode,
                'id_dokumen',
                'dokumen',
                'tgl_dokumen',
                'kode_akun',
                'kode_subledger',
                'kurs',
                'debet_rp',
                'kredit_rp',
                'jumlah_rp',
                'jumlah_mu',
                'catatan',
                'no_warkat',
                'tgl_valuta',
                'persen',
                'kode_dept',
                'kode_kerja',
                'approval',
                'posting',
                'rekonsiliasi',
                'tgl_rekonsil',
                'userid',
                'tgl_update',
                'audit',
                'kode_kry',
                'kode_jual',
                'no_kontrak_um',
            ];
            // Memetakan nilai-nilai untuk detail jurnal
            const jurnalValuesMapped = jurnalValues.map((a) => {
                return a === pUcode ? pUcode : jurnal[a] !== undefined ? jurnal[a] : null;
            });

            // Menjalankan query untuk menyimpan detail jurnal
            const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);

            if (!jurnalResult) {
                throw new Error('Gagal menyimpan detail jurnal');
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
const patchEditSimpanSJ = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        // Delete detail SJ berdasarkan kode SJ
        const SqlDeleteDetail = `DELETE FROM tb_d_sj WHERE kode_sj = '${body.kode_sj}'`;
        const deleteResult = await connection.query(SqlDeleteDetail);
        if (!deleteResult) {
            throw new Error('Gagal menghapus detail');
        }
        //     // Delete detail jurnal SJ berdasarkan kode SJ
        const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = '${body.kode_sj}'`;
        const deleteResultJurnal = await connection.query(SqlDeleteDetailJurnal);
        if (!deleteResultJurnal) {
            throw new Error('Gagal menghapus detail jurnal');
        }

        // Update header SJ
        const SqlQueryHeader = `
      UPDATE tb_m_sj 
      SET
        no_sj = ?,
        tgl_sj = ?,
        no_reff = ?,
        kode_gudang = ?,
        kode_cust = ?,
        alamat_kirim = ?,
        via = ?,
        fob = ?,
        pengemudi = ?,
        nopol = ?,
        total_rp = ?,
        total_diskon_rp = ?,
        total_pajak_rp = ?,
        netto_rp = ?,
        total_berat = ?,
        keterangan = ?,
        status = ?,
        userid = ?,
        tgl_update = ?,
        dokumen = ?,
        kode_jual = ?,
        kirim = ?,
        nota = ?,
        fdo = ?,
        tgl_trxsj = ?,
        cetak_tunai = ?
      WHERE kode_sj = ?;
    `;

        const headerValues = [
            'no_sj',
            'tgl_sj',
            'no_reff',
            'kode_gudang',
            'kode_cust',
            'alamat_kirim',
            'via',
            'fob',
            'pengemudi',
            'nopol',
            'total_rp',
            'total_diskon_rp',
            'total_pajak_rp',
            'netto_rp',
            'total_berat',
            'keterangan',
            'status',
            'userid',
            'tgl_update',
            'dokumen',
            'kode_jual',
            'kirim',
            'nota',
            'fdo',
            'tgl_trxsj',
            'cetak_tunai',
            'kode_sj',
        ]; // Memetakan nilai-nilai untuk header SJ
        const headerValuesMapped = headerValues.map((a) => {
            return body[a] !== undefined ? body[a] : null;
        });
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
        if (headerResult.affectedRows === 0) {
            throw new Error('Gagal memperbarui header SJ');
        }

        // Iterasi untuk menyimpan setiap detail SJ
        for (const detail of body.detail) {
            const SqlQueryDetail = `
        INSERT INTO tb_d_sj (
          kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan,
          qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak,
          harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include,
          pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu,
          no_kontrak, no_mbref, no_lpb
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

            const detailValues = [
                'kode_sj',
                'id_sj',
                'kode_do',
                'id_do',
                'kode_so',
                'id_so',
                'kode_item',
                'diskripsi',
                'satuan',
                'qty',
                'sat_std',
                'qty_std',
                'qty_sisa',
                'qty_retur',
                'kode_mu',
                'kurs',
                'kurs_pajak',
                'harga_mu',
                'hpp',
                'diskon',
                'diskon_mu',
                'potongan_mu',
                'kode_pajak',
                'pajak',
                'include',
                'pajak_mu',
                'jumlah_mu',
                'jumlah_rp',
                'kode_dept',
                'kode_kerja',
                'diskon_dok_mu',
                'kirim_mu',
                'no_kontrak',
                'no_mbref',
                'no_lpb',
            ];
            const detailValuesMapped = detailValues.map((a) => {
                return detail[a] !== undefined ? detail[a] : null;
            });
            const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);
            if (detailResult.affectedRows === 0) {
                throw new Error('Gagal menyimpan detail SJ');
            }
        }

        // Iterasi untuk menyimpan setiap detail jurnal SJ
        for (const jurnal of body.jurnal) {
            const SqlQueryJurnal = `
        INSERT INTO tb_d_jurnal 
        (
          kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs,
          debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen,
          kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid,
          tgl_update, audit, kode_kry, kode_jual, no_kontrak_um
        ) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

            const jurnalValues = [
                'kode_dokumen',
                'id_dokumen',
                'dokumen',
                'tgl_dokumen',
                'kode_akun',
                'kode_subledger',
                'kurs',
                'debet_rp',
                'kredit_rp',
                'jumlah_rp',
                'jumlah_mu',
                'catatan',
                'no_warkat',
                'tgl_valuta',
                'persen',
                'kode_dept',
                'kode_kerja',
                'approval',
                'posting',
                'rekonsiliasi',
                'tgl_rekonsil',
                'userid',
                'tgl_update',
                'audit',
                'kode_kry',
                'kode_jual',
                'no_kontrak_um',
            ];
            const jurnalValuesMapped = jurnalValues.map((a) => {
                return jurnal[a] !== undefined ? jurnal[a] : null;
            });
            const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);
            if (jurnalResult.affectedRows === 0) {
                throw new Error('Gagal menyimpan detail jurnal');
            }
        }
        await connection.commit();
        return {
            success: true,
            message: 'Data SJ berhasil diperbarui.',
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
const statusIsPakai = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        IFNULL( SUM( qty_std ) = ( SUM( qty_sisa ) - SUM( qty_retur )), 1 ) AS isPakai 
    FROM
        tb_d_sj 
    WHERE
        LEFT ( kode_do, 2 ) = "DO" 
        AND kode_sj = '${param1}'
   `;
    return dbEnt.query(selectSql);
};

const getDetailJurnalSJ = async (ent, param1) => {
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
            (
                a.tipe = 'Piutang',
                rcd.nama_relasi,
            concat( sl.no_subledger + '-' + sl.nama_subledger, sl.nama_subledger ))) AS nama_subledger,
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
        m.kode_dokumen = "${param1}"
   `;
    return dbEnt.query(selectSql);
};

const getHppSJ = async (ent, param1, param2, param3) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    if (param3 === 'all') {
        var param3Modified = '%';
    } else {
        var param3Modified = param3;
    }
    const selectSql = `
    SELECT
	ifnull( udf_hppgudang ( '${param1}','${param2}', '${param3Modified}' ), 0 ) AS hpp
   `;
    return dbEnt.query(selectSql);
};
const getTimbangSJ = async (ent, param1, param2, param3) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    selectSql = `
    SELECT
        * 
    FROM
        (
        SELECT
            'header' AS tipe,
            a.dokumen,
            a.kode_dokumen,
            a.id_dokumen,
            tgl_timbang,
            a.kode_ikat,
            a.kode_item,
            a.diskripsi,
            a.kuantitas,
            a.berat,
            a.hitung,
            a.sisa_ku,
            a.sisa_berat,
            a.tgl_timbang_mb,
            a.kode_gudang,
            a.panjang,
            a.kondisi,
            a.keterangan,
            a.finalisasi,
            a.rencek,
            a.manual_timbang,
            DATE_FORMAT( a.tgl_timbang, '%d-%m-%Y' ) AS tanggal,
            DATE_FORMAT( a.tgl_timbang, '%h:%i' ) AS jam,
        IF
            ( IFNULL( i.nama_cetak, '' )= '', i.nama_item, i.nama_cetak ) AS nama_item 
        FROM
            tb_timbang a
            LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item 
        WHERE
        a.dokumen = "${param1}" 
        AND a.hitung = '${param2}' 
        AND a.kode_dokumen = '${param3}'  UNION ALL
        SELECT
            'detail' AS tipe,
            '' AS dokumen,
            '' AS kode_dokumen,
            a.id_dokumen AS id_dokumen,
            '' AS tgl_timbang,
            '' AS kode_ikat,
            'JUMLAH' AS kode_item,
            '' AS diskripsi,
            SUM( a.kuantitas ) AS kuantitas,
            SUM( a.berat ) AS berat,
            '' AS hitung,
            '' AS sisa_ku,
            '' AS sisa_berat,
            '' AS tgl_timbang_mb,
            '' AS kode_gudang,
            '' AS panjang,
            '' AS kondisi,
            '' AS keterangan,
            '' AS finalisasi,
            '' AS rencek,
            '' AS manual_timbang,
            '' AS tanggal,
            '' AS jam,
            '' AS nama_item 
        FROM
            tb_timbang a
            LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item 
        WHERE
            a.dokumen = "${param1}" 
            AND a.hitung = '${param2}' 
            AND a.kode_dokumen = '${param3}' 
        GROUP BY
            kode_item,id_dokumen 
        ) a 
    ORDER BY
        a.id_dokumen,
        a.tipe desc;
   `;

    return dbEnt.query(selectSql);
};

const getRPDSJ = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.*,
        b.tgl_sj,
        b.tgl_trxsj,
        b.no_sj,
    IF
        ( b.cetak_tunai = 'Y', '', b.alamat_kirim ) AS alamat_kirim,
        b.keterangan,
        b.via,
        b.fob,
        b.total_berat,
        b.pengemudi,
        b.nopol,
        b.total_rp,
        b.netto_rp,
        b.total_diskon_rp,
        b.cetak_tunai,
        g.nama_gudang,
        y.no_do,
    CASE
            
            WHEN f.kode_fj IS NULL THEN
            c.no_so ELSE f.no_fj 
        END AS no_so,
    CASE
            
            WHEN f.kode_fj IS NULL THEN
            c.no_so ELSE f.no_fj 
        END AS no_reff,
        d.no_cust,
        CONCAT( "Sales : ", sl.nama_sales ) nama_sales,
        CAST(
        IF
            (
                b.cetak_tunai = 'Y',
                'T U N A I',
                CONCAT(
                    r.nama_relasi,
                    CHAR ( 13 ),
                    TRIM(
                    IFNULL( r.alamat, '' )),
                IF
                    (
                        IFNULL( r.alamat, '' )= '',
                        '',
                    CHAR ( 13 )),
                    TRIM(
                    IFNULL( r.alamat2, '' )),
                IF
                    (
                        IFNULL( r.alamat2, '' )= '',
                        '',
                    CHAR ( 13 )),
                IF
                    (
                        IFNULL( r.kecamatan, '' )= '',
                        '',
                        CONCAT(
                            'KEC.',
                            TRIM(
                            IFNULL( r.kecamatan, '' )))),
                IF
                    (
                        IFNULL( r.kelurahan, '' )= '',
                        '',
                        CONCAT(
                        IF
                            ( IFNULL( r.kecamatan, '' )= '', '', ' ' ),
                            'KEL.',
                            TRIM(
                            IFNULL( r.kelurahan, '' )))),
                IF
                    (
                        IFNULL( r.kecamatan, '' )= '' 
                        AND IFNULL( r.kelurahan, '' )= '',
                        '',
                    CHAR ( 13 )),
                IF
                    (
                        IFNULL( r.kota, '' )= '',
                        '',
                        TRIM(
                        IFNULL( r.kota, '' ))),
                IF
                    (
                        IFNULL( r.propinsi, '' )= '',
                        '',
                        CONCAT(
                        IF
                            ( IFNULL( r.kota, '' )= '', '', ', ' ),
                            TRIM(
                            IFNULL( r.propinsi, '' )))),
                IF
                    (
                        IFNULL( r.negara, '' )= '',
                        '',
                        CONCAT(
                        IF
                            ( IFNULL( r.propinsi, '' )= '', '', ', ' ),
                            TRIM(
                            IFNULL( r.negara, '' )))),
                IF
                    (
                        IFNULL( r.kodepos, '' )= '' 
                        OR IFNULL( r.kodepos, '' )= '-',
                        '',
                        CONCAT(
                            CHAR ( 13 ),
                            'KODEPOS ',
                            TRIM(
                            IFNULL( r.kodepos, '' )))) 
                )) AS BINARY 
        ) AS relasi,
        r.nama_relasi,
        r.hp2,
        sl.kode_sales,
        tr.tempo,
    IF
        (
            LOCATE( 'Net', tr.nama_termin )> 1,
            CONCAT( tr.nama_termin, ' Hari' ),
        IF
            (
                tr.tempo = 0,
                tr.nama_termin,
            CONCAT( tr.tempo, ' Hari' ))) AS nama_termin,
        tr.nama_termin AS nama_termin2,
        i.no_item,
        udf_berat_item ( a.kode_item, 0 ) AS berat,
        LEFT ( a.kode_so, 2 ) AS cst,
        ( udf_berat_item ( a.kode_item, 0 ) * a.qty_std ) AS berat2,
        ( a.diskon_mu + a.potongan_mu )* a.kurs AS jml_potongan,
        IFNULL( t.brutto_mu, 0 ) AS brutto,
        IFNULL( t.diskon_dok_mu, 0 ) AS diskon_doku_mu,
        IFNULL( t.dpp_mu, 0 )- IFNULL( t.diskon_dok_mu, 0 ) AS dpp_mu,
        IFNULL( t.total_pajak_mu, 0 ) AS pajak_dok_mu,
    CASE
            
            WHEN f.kode_fj IS NULL THEN
            IFNULL( c.kirim_mu, 0 ) ELSE f.kirim_mu 
        END AS kirim_doku_mu,
        IFNULL( t.brutto_mu, 0 ) - IFNULL( t.diskon_dok_mu, 0 ) + IFNULL( t.pajak_mu, 0 ) + IFNULL(( CASE WHEN f.kode_fj IS NULL THEN IFNULL( c.kirim_mu, 0 ) ELSE f.kirim_mu END ), 0 ) AS netto_mu,
        a.harga_mu *
    IF
        ( a.satuan = a.sat_std, 1, a.qty * a.qty_std ) AS harga_jual,
        a.potongan_mu *
    IF
        ( a.satuan = a.sat_std, 1, a.qty * a.qty_std ) AS pot_jual,
        b.kode_cust,
        b.cetak_tunai 
    FROM
        tb_d_sj a
        LEFT JOIN tb_m_sj b ON b.kode_sj = a.kode_sj
        LEFT JOIN tb_m_gudang g ON g.kode_gudang = b.kode_gudang
        LEFT JOIN tb_m_do Y ON y.kode_do = a.kode_do
        LEFT JOIN tb_m_so c ON c.kode_so = a.kode_so
        LEFT JOIN tb_m_fj f ON f.kode_fj = a.kode_so
        LEFT JOIN tb_m_cust d ON d.kode_cust = b.kode_cust
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = d.kode_relasi
        LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item
        LEFT JOIN tb_m_termin tr ON tr.kode_termin = c.kode_termin
        LEFT JOIN tb_m_sales sl ON ( sl.kode_sales = c.kode_sales )
        LEFT JOIN (
        SELECT
            kode_sj,
            SUM( a.jumlah_mu ) brutto_mu,
            SUM( a.pajak_mu ) total_pajak_mu,
            SUM( IF ( a.include = 'I', 0, IF ( a.include = 'E', a.pajak_mu, 0 )) ) AS pajak_mu,
            SUM(
            IF
                (
                    a.include = 'I',
                    a.jumlah_mu - a.pajak_mu,
                IF
                ( a.include = 'E', a.jumlah_mu, 0 )) 
            ) AS dpp_mu,
            SUM( IFNULL( b.diskon_dok_mu, c.diskon_dok_mu ) * ( a.jumlah_mu / IFNULL( b.total_mu, c.total_mu )) ) AS diskon_dok_mu 
        FROM
            tb_d_sj a
            LEFT JOIN tb_m_so b ON b.kode_so = a.kode_so
            LEFT JOIN tb_m_fj c ON c.kode_fj = a.kode_so 
        WHERE
            a.kode_sj = "${param1}"
        GROUP BY
            kode_sj 
        ) t ON t.kode_sj = a.kode_sj 
    WHERE
        a.kode_sj = "${param1}"
   `;
    return dbEnt.query(selectSql);
};

const getJamOperasionalSJ = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        * 
    FROM
        tb_jam_operasional 
    WHERE
        kode_cust = '${param1}'
   `;
    return dbEnt.query(selectSql);
};

const getIsCetakSPM = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        d.kode_sj,
        c.kode_dokumen 
    FROM
        tb_d_sj d
        LEFT JOIN tb_cetakprinter c ON c.kode_dokumen = d.kode_do 
    WHERE
        ( LEFT ( d.kode_do, 2 )= "DO" OR LEFT ( d.kode_do, 2 )= "DT" ) 
        AND c.kode_dokumen IS NOT NULL 
        AND d.kode_sj = '${param1}'
   `;
    return dbEnt.query(selectSql);
};

const getListDetailDokSJ = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT a.*,
        b.no_item,b.nama_item,
        d.no_do,
        b.satuan sat,
        b.berat
    FROM tb_d_sj a
        LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item
        LEFT OUTER JOIN tb_m_do   d ON d.kode_do=a.kode_do
    WHERE  a.kode_sj='${param1}';
   `;
    return dbEnt.query(selectSql);
};

const getHitungPajak = async (ent, param1, param2) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    let selectSql = ``;
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    if (param1 === 'Tunai') {
        selectSql = `
            SELECT
                total_mu,
                diskon_dok_mu,
                diskon_dok 
            FROM
                tb_m_fj 
            WHERE
                kode_fj = "${param2}"
        `;
    } else {
        selectSql = `
            SELECT
                total_mu,
                diskon_dok_mu,
                diskon_dok
            FROM
                tb_m_so 
            WHERE
                kode_so = "${param2}";
        `;
    }
    return dbEnt.query(selectSql);
};

const getListPenerimaanBarangKontrak = async (ent, param1, param2, param3, paramLimit) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const setTanggal = ` SET @tanggal = (ADDDATE(ADDDATE(ADDDATE(DATE(IFNULL("${param1} 23:59:59",NOW())), 
                       INTERVAL 23 HOUR), 
                       INTERVAL 59 MINUTE), 
                       INTERVAL 59 SECOND)); `;
    const setKodeItem = `SET @kode_item = "${param2}";`;
    const setKodeGudang = `SET @kode_gudang = "${param3}";`;
    const selectSql = `
    SELECT
        a.kode_lpb,
        a.id_lpb,
        CAST( MAX( tgl_lpb ) AS DATETIME ) AS tanggal,
        no_reff AS no_kontrak,#nama_item AS diskripsi,
    #kode_item,
        a.nama_item,
        a.kode_item,
        SUM( qty_masuk ) AS qty_masuk,
        SUM( qty_keluar ) AS qty_keluar,
        SUM( qty_sisa ) AS qty_sisa,
        SUM( a.qty_sisa ) AS sisa_kontrak,
        DATEDIFF(
            @tanggal,
        MAX( tgl_lpb )) AS umur_beli,
        "" AS diskon,
        0.00 AS potongan_mu,
        0.00 AS harga_akhir,
        b.no_item,
        b.harga2 AS harga1,
        b.harga2,
        b.harga3,
        b.harga4,
        b.harga5,
        udf_berat_item ( a.kode_item, 0 ) AS berat,
        b.satuan,
        b.satuan2,
        b.satuan3,
        b.std2,
        b.konversi2,
        b.std3,
        b.konversi3,
        b.tipe,
        b.grp,
        b.kustom10,
        b.STATUS,
        b.margin,
        b.ambil1,
        b.ambil2,
        b.min_qty,
        b.pot_qty,
        b.potkg_qty,
        b.min_qty2,
        b.pot_qty2,
        b.potkg_qty2,
        b.berlaku_ms,
        b.bunga,
        b.min_tunai,
        b.min_kredit,
        b.kustom2,
        b.kustom3,
        b.franco,
        b.tempo_supp,
        b.marginonly 
    FROM
        (#===================================================================== 
    # LPB IN Cabang
        SELECT
            b.kode_lpb,
            b.id_lpb,
            a.no_reff,
            i.nama_item,
            b.kode_item,
            MAX( a.tgl_lpb ) AS tgl_lpb,
            SUM(
            IFNULL( b.qty_std, 0 )) AS qty_masuk,
            0 AS qty_keluar,
            SUM(
            IFNULL( b.qty_std, 0 )) AS qty_sisa 
        FROM
            tb_m_lpb a
            LEFT JOIN tb_d_lpb b ON b.kode_lpb = a.kode_lpb
            LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
            LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang 
        WHERE
            a.kontrak = "Y" 
            AND (
                IFNULL( a.fdo, "" )<> "" 
            OR ( IFNULL( b.kode_fpac, "" )<> "" AND DATE_FORMAT( a.tgl_lpb, "%Y%m" ) >= "202005" )) 
            AND g.jenis <> "I" 
            AND a.tgl_lpb <= @tanggal ##  AND i.nama_item LIKE @nama_item
    ##  AND g.nama_gudang LIKE @nama_gudang
            
            AND i.kode_item = @kode_item 
            AND g.kode_gudang = @kode_gudang 
        GROUP BY
            a.no_reff,
            b.kode_item 
        HAVING
            DATE_FORMAT( tgl_lpb, "%Y%m" ) >= "202005" UNION ALL# MB Masuk MANUAL
        SELECT
            "" AS kode_lpb,
            "" AS id_lpb,
            db.no_kontrak AS no_reff,
            i.no_item,
            i.nama_item,
            b.kode_item,#NULL AS tgl_lpb,
            SUM(
            IFNULL( b.qty_std, 0 )) AS qty_masuk,
            0 AS qty_keluar,
            SUM(
            IFNULL( b.qty_std, 0 )) AS qty_sisa 
        FROM
            tb_m_mb a
            LEFT JOIN tb_d_mb b ON b.kode_mb = a.kode_mb
            LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
            LEFT JOIN tb_m_mb mb ON mb.no_mb = b.no_mbref
            LEFT JOIN tb_d_mb db ON db.kode_mb = mb.kode_mb 
            AND db.kode_item = b.kode_item
            LEFT JOIN tb_m_lpb p ON p.no_reff = b.no_kontrak
            LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_tujuan 
        WHERE
            mb.kontrak = "Y" 
            AND IFNULL( a.no_reff, "" )<> "" 
            AND IFNULL( b.no_mbref, "" )<> "" 
            AND a.kode_tujuan = mb.kode_gudang 
            AND a.tgl_mb <= @tanggal ##  AND i.nama_item LIKE @nama_item
    ##  AND g.nama_gudang LIKE @nama_gudang
            
            AND i.kode_item = @kode_item 
            AND g.kode_gudang = @kode_gudang 
        GROUP BY
            db.no_kontrak,
            b.kode_item UNION ALL# SJ OUT Cabang MANUAL
        SELECT
            "" AS kode_lpb,
            "" AS id_lpb,
            a.no_kontrak AS no_reff,
            i.nama_item,
            a.kode_item,
            NULL AS tgl_lpb,
            0 AS qty_masuk,
            SUM(
            IFNULL( a.qty_std, 0 )) AS qty_keluar,
            SUM(
            IFNULL( a.qty_std, 0 ))*- 1 AS qty_sisa 
        FROM
            tb_d_sj a
            LEFT JOIN tb_m_sj b ON b.kode_sj = a.kode_sj
            LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item
            LEFT JOIN tb_m_gudang g ON g.kode_gudang = b.kode_gudang 
        WHERE
            IFNULL( a.no_kontrak, "" )<> "" 
            AND g.jenis = "P" 
            AND b.tgl_sj <= @tanggal ##  AND i.nama_item LIKE @nama_item
    ##  AND g.nama_gudang LIKE @nama_gudang
            
            AND i.kode_item = @kode_item 
            AND g.kode_gudang = @kode_gudang 
        GROUP BY
            a.no_kontrak,
            a.kode_item UNION ALL# MB OUT Cabang
        SELECT
            "" AS kode_lpb,
            "" AS id_lpb,
            no_reff,
            nama_item,
            kode_item,
            tgl_lpb,
            0 AS qty_masuk,
            SUM(
            IFNULL( qty_keluar, 0 )) AS qty_keluar,
            SUM(
            IFNULL( qty_sisa, 0 )) AS qty_sisa 
        FROM
            (
            SELECT DISTINCT
                a.no_mb,
                b.no_kontrak AS no_reff,
                i.nama_item,
                b.kode_item,
                NULL AS tgl_lpb,
                IFNULL( b.qty_std, 0 ) AS qty_keluar,
                IFNULL( b.qty_std, 0 )*- 1 AS qty_sisa 
            FROM
                tb_m_mb a
                LEFT JOIN tb_d_mb b ON b.kode_mb = a.kode_mb
                LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
                LEFT JOIN tb_m_lpb p ON p.no_reff = b.no_kontrak
                LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang 
            WHERE
                a.kontrak = "Y" 
                AND IFNULL( b.no_kontrak, "" )<> "" 
                AND ( IFNULL( p.fdo, "" )<> "" OR IFNULL( p.pengemudi, "" )= "Auto FPAC" ) 
                AND a.tgl_mb <= @tanggal ##  AND i.nama_item LIKE @nama_item
    ##  AND g.nama_gudang LIKE @nama_gudang
                
                AND i.kode_item = @kode_item 
                AND g.kode_gudang = @kode_gudang 
            ) a 
        GROUP BY
            no_reff,
            kode_item UNION ALL# MPB OUT Cabang
        SELECT
            "" AS kode_lpb,
            "" AS id_lpb,
            p.no_reff AS no_reff,
            i.nama_item,
            b.kode_item,
            NULL AS tgl_lpb,
            0 AS qty_masuk,
            SUM(
            IFNULL( b.qty_std, 0 )) AS qty_keluar,
            SUM(
            IFNULL( b.qty_std, 0 ))*- 1 AS qty_sisa 
        FROM
            tb_m_mpb a
            LEFT JOIN tb_d_mpb b ON b.kode_mpb = a.kode_mpb
            LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
            LEFT JOIN tb_m_lpb p ON p.kode_lpb = b.kode_lpb
            LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang 
        WHERE
            p.kontrak = "Y" 
            AND ( IFNULL( p.fdo, "" )<> "" OR IFNULL( p.pengemudi, "" )= "Auto FPAC" ) 
            AND a.tgl_mpb <= @tanggal ##  AND i.nama_item LIKE @nama_item
    ##  AND g.nama_gudang LIKE @nama_gudang
            
            AND i.kode_item = @kode_item 
            AND g.kode_gudang = @kode_gudang 
        GROUP BY
            p.no_reff,
            b.kode_item UNION ALL# PS Kontrak Cabang
        SELECT
            "" AS kode_lpb,
            "" AS id_lpb,
            b.no_kontrak AS no_reff,
            i.nama_item,
            b.kode_item,
            NULL AS tgl_lpb,
            SUM(
            IFNULL( b.qty_std, 0 )) AS qty_masuk,
            0 AS qty_keluar,
            SUM(
            IFNULL( b.qty_std, 0 )) AS qty_sisa 
        FROM
            tb_m_ps a
            LEFT JOIN tb_d_ps b ON b.kode_ps = a.kode_ps
            LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
            LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang 
        WHERE
            IFNULL( b.no_kontrak, "" )<> "" 
            AND a.tgl_ps <= @tanggal ##  AND i.nama_item LIKE @nama_item
    ##  AND g.nama_gudang LIKE @nama_gudang
            
            AND i.kode_item = @kode_item 
            AND g.kode_gudang = @kode_gudang 
        GROUP BY
            b.no_kontrak,
            b.kode_item UNION ALL# Tabel Temporary
        SELECT
            "" AS kode_lpb,
            "" AS id_lpb,
            a.no_kontrak AS no_reff,
            b.nama_item,
            a.kode_item,
            NULL AS tgl_lpb,
            0 AS qty_masuk,
            a.qty AS qty_keluar,
            IFNULL( SUM( a.qty *- 1 ), 0 ) AS qty_sisa 
        FROM
            tb_kontrak_sampah a
            LEFT JOIN tb_m_item b ON b.kode_item = a.kode_item 
        GROUP BY
            a.no_kontrak,
            a.kode_item 
        ) a
        LEFT JOIN tb_m_item b ON b.kode_item = a.kode_item 
    GROUP BY
        no_reff,
        nama_item 
    HAVING
        qty_sisa > 0 
    ORDER BY
        no_kontrak 
        LIMIT ${paramLimit}
   `;
    return dbEnt
        .query(setTanggal)
        .then(() => dbEnt.query(setKodeItem))
        .then(() => dbEnt.query(setKodeGudang))
        .then(() => dbEnt.query(selectSql));
};

const getListPenerimaanBarangMBIn = async (ent, param1, param2) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const setKodeGudang = `SET @kodegudang = "${param1}";`;
    const setKodeItem = `SET @kodeitem = "${param2}";`;
    const setJenis = `SET @jenis =(
	SELECT
		jenis 
	FROM
		tb_m_gudang 
	WHERE
		kode_gudang = @kodegudang 
		LIMIT 1 
	);`;
    const selectSql = `
    SELECT
        CAST(
        b.nopol AS CHAR ( 25 )) diskon,
        CAST( 0 AS DECIMAL ) potongan_mu,
        CAST( 0 AS DECIMAL ) harga_akhir,
        a.kode_item,
        a.no_item,
        a.harga1,
        a.harga2,
        a.harga3,
        a.harga4,
        a.harga5,
        udf_berat_item ( a.kode_item, 0 ) AS berat,
        a.nama_item,
        a.satuan,
        a.satuan2,
        a.satuan3,
        a.std2,
        a.konversi2,
        a.std3,
        a.konversi3,
        a.tipe,
        a.grp,
        a.kustom10,
        a.STATUS,
        a.margin,
        a.ambil1,
        a.ambil2,
        ROUND( b.stok, 2 ) AS min_qty,
        a.pot_qty,
        a.potkg_qty,
        a.min_qty2,
        a.pot_qty2,
        a.potkg_qty2,
        a.berlaku_ms,
        a.bunga,
        a.min_tunai,
        a.min_kredit,
        b.no_mbref AS kustom2,
        DATE_FORMAT( b.tgl, "%d-%m-%Y" ) AS kustom3,
        a.franco,
        a.tempo_supp,
        a.marginonly 
    FROM
        (
        SELECT
            b.no_mbref,
            b.tgl,
            b.nopol,
            b.kode_item,
            SUM( b.stok ) AS stok 
        FROM
            (#IN MB
            SELECT
                m.no_mb AS no_mbref,
                DATE ( m.tgl_mb ) AS tgl,
                m.nopol,
                d.kode_item,
                IFNULL( d.qty_std, 0 ) AS stok 
            FROM
                tb_d_mb d
                LEFT JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
                LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item 
            WHERE
                YEAR ( m.tgl_mb )>= 2022 
                AND m.kode_tujuan = @kodegudang 
                AND IFNULL( d.no_mbref, "" )= "" 
                AND d.kode_item LIKE @kodeitem 
                OR (
                    YEAR ( m.tgl_mb )>= 2022 
                    AND m.kode_tujuan = @kodegudang 
                    AND IFNULL( d.no_mbref, "" )<> "" 
                    AND d.kode_item LIKE @kodeitem 
                    AND @jenis <> "P" 
                ) UNION ALL#OUT MB
            SELECT
                m.no_mb AS no_mbref,
                DATE ( m.tgl_mb ) AS tgl,
                m.nopol,
                d.kode_item,
                IFNULL( d.qty_std, 0 )*- 1 AS stok 
            FROM
                tb_d_mb d
                LEFT JOIN tb_m_mb m ON m.no_mb = d.no_mbref
                LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item 
            WHERE
                YEAR ( m.tgl_mb )>= 2022 
                AND m.kode_tujuan = @kodegudang 
                AND IFNULL( d.no_mbref, "" )<> "" 
                AND d.kode_item LIKE @kodeitem UNION ALL#OUT SJ
            SELECT
                m.no_mb AS no_mbref,
                DATE ( m.tgl_mb ) AS tgl,
                m.nopol,
                d.kode_item,
                IFNULL( d.qty_std, 0 )*- 1 AS stok 
            FROM
                tb_d_sj d
                LEFT JOIN tb_m_sj p ON p.kode_sj = d.kode_sj
                LEFT JOIN tb_m_mb m ON m.no_mb = d.no_mbref
                LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item 
            WHERE
                YEAR ( m.tgl_mb )>= 2022 
                AND p.kode_gudang = @kodegudang 
                AND IFNULL( d.no_mbref, "" )<> "" 
                AND d.kode_item LIKE @kodeitem UNION ALL#OUT PS
            SELECT
                m.no_mb AS no_mbref,
                DATE ( m.tgl_mb ) AS tgl,
                m.nopol,
                d.kode_item,
                IFNULL( d.qty_std, 0 ) AS stok 
            FROM
                tb_d_ps d
                LEFT JOIN tb_m_ps p ON p.kode_ps = d.kode_ps
                LEFT JOIN tb_m_mb m ON m.no_mb = d.no_mbref 
            WHERE
                YEAR ( m.tgl_mb )>= 2022 
                AND p.kode_gudang = @kodegudang 
                AND IFNULL( d.no_mbref, "" )<> "" 
                AND d.kode_item LIKE @kodeitem 
                AND IFNULL( d.qty_std, 0 )< 0 
            ) b 
        GROUP BY
            b.no_mbref,
            b.tgl,
            b.nopol,
            b.kode_item 
        HAVING
            stok > 0 
        ) b
        LEFT JOIN tb_m_item a ON a.kode_item = b.kode_item 
    WHERE
        STATUS <> "Non Aktif" 
        AND tipe = "Persediaan" 
        AND a.kode_item = "${param2}" 
    ORDER BY
        kustom2
   `;
    return dbEnt
        .query(setKodeGudang)
        .then(() => dbEnt.query(setKodeItem))
        .then(() => dbEnt.query(setJenis))
        .then(() => dbEnt.query(selectSql));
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
    getHitungPajak,
    getListPenerimaanBarangKontrak,
    getListPenerimaanBarangMBIn,
};
