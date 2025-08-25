const moment = require("moment");
const { createBranchDBPools } = require("../../../../config/fasdbs");
const { initializeBranchConnections } = require("../../../../config/orm");
const getListSPM = async (
    ent,
    paramLimit,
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
    param15
) => {
    // list Param
    // paramLimit = limit;
    // param1 = no_spm
    // param2 = tanggal Mulai
    // param3 = tanggal akhir
    // param4 = no_reff
    // param5 = nama_customer
    // param6 = alamat_pengiriman
    // param7 = jenis_transaksi
    // param8 = nama kategori
    // param9 = kategori atau non kategori
    // param10 = kustom10
    // param11 = kode_gudang
    // param12 = status dokumen
    // param13 = cetak dokumen
    // param14 = pembatalan_kirim
    // param15 = klasifikasi customer
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    let selectSql = `
    SELECT
        a.*,
        CONVERT (
            a.alamat_kirim,
        CHAR ( 255 )) tujuan_kirim,
    IF
        ( LEFT ( a.kode_do, 2 )= 'DT', 'Tunai', 'Non Tunai' ) isTunai,
        c.nama_relasi,
    IF
        ( ifnull( b.kota_kirim, '' ) = '', c.kota, b.kota_kirim ) AS kota_kirim,
        g.nama_gudang,
        IFNULL(
            ak.nama_kirim,
        CONCAT( aw.kode_wilayah, ' ', aw.kecamatan )) AS nama_kirim,
        ifnull( i.tonase, 0 ) AS tonase,
        t.cnt AS cetak_t,
    IF
        ( t.status = 'Y', 'Y', 'N' ) AS status_t,
        h.cnt AS cetak_h,
    IF
        ( h.status = 'Y', 'Y', 'N' ) AS status_h,
    IF
        ( ifnull( j.btl, 0 )> 0, 'Y', 'N' ) AS status_batal,
    IF
        ( EXISTS ( SELECT t.kode_dokumen FROM tb_timbang_do t WHERE t.kode_dokumen = a.kode_do ), 'Y', 'N' ) AS timbang 
    FROM
        tb_m_do a
        LEFT OUTER JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
        LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang
        LEFT OUTER JOIN tb_m_areakirim ak ON ak.kode_kirim = a.kode_kirim
        LEFT OUTER JOIN tb_m_wilayah aw ON aw.kode_wilayah = a.kode_kirim
        LEFT OUTER JOIN tb_cetakprinter t ON t.kode_dokumen = a.kode_do 
        AND t.dokumen = 'T'
        LEFT OUTER JOIN tb_cetakprinter h ON h.kode_dokumen = a.kode_do 
        AND h.dokumen = 'H'
        LEFT OUTER JOIN (
        SELECT
            ddo.kode_do,
            sum( ddo.qty_sisa * ido.berat ) AS tonase 
        FROM
            tb_d_do ddo
            LEFT OUTER JOIN tb_m_item ido ON ido.kode_item = ddo.kode_item 
        WHERE
            ddo.qty_sisa > 0 
        GROUP BY
            ddo.kode_do 
        ) i ON i.kode_do = a.kode_do
        LEFT OUTER JOIN ( SELECT kode_do, sum( qty_batal ) btl FROM tb_d_do GROUP BY kode_do ) j ON j.kode_do = a.kode_do
        LEFT JOIN (
        SELECT
            d.kode_do,
            i.grp,
            i.kustom10 
        FROM
            tb_d_do d
            LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
        GROUP BY
            d.kode_do 
        ) k ON ( k.kode_do = a.kode_do )
        WHERE `;

    let conditions = [];

    // no_customer atau param1
    if (param1 !== "all") {
        conditions.push(`no_do like '${param1}%'`);
    }
    // tanggal awal as param2 & tanggal akhir as param3
    if (param2 !== "all") {
        conditions.push(`tgl_do between "${param2}"`);
    } else {
        conditions.push(`tgl_do between "2000-01-01"`);
    }
    if (param3 !== "all") {
        conditions.push(`"${param3} 23:59:59"`);
    } else {
        conditions.push(`"${moment().endOf("month").format("YYYY-MM-DD")} 23:59:59"`);
    }

    // No.Reff.SO /Faktur Tunai  as param4
    if (param4 !== "all") {
        conditions.push(`a.kode_do in 
		( select distinct a.kode_do 
		from tb_d_do a 
		left join tb_m_so b on (b.kode_so=a.kode_so) 
		where b.no_so like '${param4}%' 
		union 
		select distinct a.kode_do 
		from tb_d_do a 
		left join tb_m_fj b on (b.kode_fj=a.kode_so) 
		where b.no_fj like '${param4}%' )`);
    }
    // nama_customer as param5
    if (param5 !== "all") {
        conditions.push(`nama_relasi like '${param5}%'`);
    }
    // alamat kirim as param6
    if (param6 !== "all") {
        conditions.push(`a.alamat_kirim like '%${param6}%'`);
    }
    // jenis trx as param7
    if (param7 === "Tunai") {
        conditions.push(`left(a.kode_do,2) = 'DT'`);
    } else if (param7 === "Non Tunai") {
        conditions.push(`left(a.kode_do,2) = 'DO'`);
    }
    // grp as param8
    // param9 as LIKE or NOT Like for param8
    if (param9 === "Y") {
        conditions.push(`k.grp like '${param8}%'`);
    } else if (param9 === "N") {
        conditions.push(`k.grp not like '${param8}%'`);
    }
    // kustom10 as param10
    if (param10 !== "all") {
        conditions.push(`k.kustom10 like '${param10}%'`);
    }
    // kode_gudang as param11
    if (param11 !== "all") {
        conditions.push(`a.kode_gudang like '${param11}%'`);
    }
    // status dokumen as param12
    if (param12 !== "all") {
        conditions.push(`a.status like '${param12}%'`);
    } else {
    }
    // cetak dokumen as param13
    if (param13 === "all") {
        ("");
    } else if (param13 === "Y") {
        conditions.push("(ifnull(t.cnt,0)<>0 or ifnull(h.cnt,0)<>0)");
    } else if (param13 === "N") {
        conditions.push(`ifnull(t.cnt,0)=0 and ifnull(h.cnt,0)=0`);
    }
    // pembatalan kirim = param14
    if (param14 === "Y") {
        conditions.push(`(ifnull(j.btl,0)>0)`);
    }
    // klasifikasi customer as param15
    if (param15 === "A") {
        conditions.push(`(b.kelas BETWEEN "A" AND "F")`);
    } else if (param15 === "G") {
        conditions.push(`b.kelas="G"`);
    } else if (param15 === "H") {
        conditions.push(`b.kelas="H"`);
    }
    if (conditions.length > 0) {
        selectSql += conditions.join(" AND ");
    } else {
        selectSql += "1";
    }

    selectSql += `
    ORDER BY no_do DESC LIMIT ${paramLimit}
    `;
    return dbEnt.query(selectSql);
};

const getFakturTunai = async (ent) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    const currentDate = moment().format("YYYY-MM-DD");
    const selectSql = `
        SELECT
        a.kode_fj kode_dok,
        a.no_fj no_dok,
        DATE ( a.tgl_fj ) tgl_dok,
        a.kode_jual,
        c.nama_relasi,
        trim( a.alamat_kirim ) alamat,
        e.kode_sales,
        e.nama_sales,
        a.keterangan,
        NULL AS nama_kirim,
        a.tgl_kirim tgl_dikirim,
        ifnull( round( i.tonase, 2 ), 0 ) tonase,
        b.kode_cust
    FROM
        tb_m_fj a
        LEFT OUTER JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
        LEFT JOIN tb_m_termin d ON ( d.kode_termin = a.kode_termin )
        LEFT JOIN tb_m_sales e ON ( e.kode_sales = a.kode_sales )
        LEFT OUTER JOIN (
        SELECT
            dfj.kode_fj,
            sum(
            ifnull( dfj.qty_sisa, 0 )) AS sisa_fj,
            sum(
            ifnull( dfj.qty_std, 0 )* ifnull( ifj.berat, 0 )) AS tonase 
        FROM
            tb_d_fj dfj
            LEFT OUTER JOIN tb_m_fj mfj ON mfj.kode_fj = dfj.kode_fj
            LEFT OUTER JOIN tb_m_item ifj ON ifj.kode_item = dfj.kode_item 
        WHERE
            dfj.qty_sisa > 0 
            AND LEFT ( dfj.kode_fj, 2 )= "FT" 
        GROUP BY
            dfj.kode_fj 
        ) i ON i.kode_fj = a.kode_fj 
    WHERE
        i.sisa_fj > 0 
        AND a.tgl_fj <= "${currentDate} 23:59:59" 
        AND LEFT ( a.kode_fj, 2 )= "FT" 
    ORDER BY
        a.no_fj,
        a.tgl_fj
    `;
    return dbEnt.query(selectSql);
};
const getKreditSO = async (ent, param1) => {
    const currentDate = moment().format("YYYY-MM-DD");
    if (param1 === "all") {
        var param1Modified = "%";
    } else {
        var param1Modified = param1;
    }
    const selectSql = `
        SELECT
            a.kode_so kode_dok,
            a.no_so no_dok,
            DATE ( a.tgl_so ) tgl_dok,
            DATE ( a.tgl_bpb ) tgl_bpb,
            a.kode_jual,
            a.kode_kirim,
            a.kode_cust,
            a.kode_wilayah,
            c.nama_relasi,
            a.keterangan,
            TRIM( a.alamat_kirim ) alamat,
            e.nama_sales,
            ak.nama_kirim,
            a.tgl_dikirim,
            w.kecamatan,
            a.cetak_tunai,
        IF
            ( ifnull( kota_kirim, "" )= "", c.kota, b.kota_kirim ) kota_kirim,
            ifnull( round( i.tonase, 2 ), 0 ) tonase 
        FROM
            tb_m_so a
            LEFT OUTER JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
            LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
            LEFT JOIN tb_m_termin d ON ( d.kode_termin = a.kode_termin )
            LEFT JOIN tb_m_sales e ON ( e.kode_sales = a.kode_sales )
            LEFT JOIN tb_m_areakirim ak ON ( ak.kode_kirim = a.kode_kirim )
            LEFT JOIN tb_m_wilayah w ON ( w.kode_wilayah = a.kode_wilayah ) 
            LEFT OUTER JOIN (
            SELECT
                dso.kode_so,
                sum( dso.qty_sisa ) sisa_so,
                sum(
                ifnull( dso.qty_sisa, 0 )* ifnull( ido.berat, 0 )) AS tonase 
            FROM
                tb_d_so dso
                LEFT OUTER JOIN tb_m_item ido ON ido.kode_item = dso.kode_item 
            WHERE
                dso.qty_sisa > 0 
            GROUP BY
                dso.kode_so 
            ) i ON i.kode_so = a.kode_so 
        WHERE
            a.kode_cust LIKE "${param1Modified}%" 
            AND ( b.aktif = "Y" OR b.kelas = "G" OR d.nama_termin = "CBD" OR d.nama_termin = "COD" ) 
            AND a.status <> "Tertutup" 
            AND a.tgl_bpb <= "${currentDate} 23:59:59" AND i.sisa_so > 0 
            AND a.approval = "1" 
        ORDER BY
            a.no_so,
            a.tgl_so
    `;
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    return dbEnt.query(selectSql);
};

const getKreditSO_Detail = async (ent, param1) => {
    const selectSql = `
    SELECT 
    a.*, 
    b.no_item, 
    b.grp, 
    b.tipe, 
    b.status, 
    udf_berat_item(a.kode_item,0) AS berat, 
    (a.qty_sisa) AS jml_mak, 
    d.tgl_so, 
    d.tgl_bpb, 
    d.tgl_jatuh_tempo, 
    d.no_so 
  FROM 
    tb_d_so a 
    LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item 
    LEFT OUTER JOIN tb_m_so d ON d.kode_so=a.kode_so 
  WHERE 
    a.qty_sisa > 0 
    AND a.kode_so="${param1}"
      `;
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    return dbEnt.query(selectSql);
};
const getCustSPM = async (ent) => {
    const selectSql = `
      SELECT 
      IF(a.kelas = 'N','NOO',IF(a.kelas = 'G','BlackList-G',
      IF(a.kelas = 'M','Batal NOO',
      IF(a.kelas = 'L','Tidak Digarap',
      IF(a.aktif = 'Y','Aktif','Non Aktif'))))) AS status_warna,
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
        TRIM(IFNULL(a.alamat_kirim1,'')),
        IF(IFNULL(a.alamat_kirim1,'')='','',CHAR(13)),
        TRIM(IFNULL(a.alamat_kirim2,'')),
        IF(IFNULL(a.alamat_kirim2,'')='','',CHAR(13)),
        IF(IFNULL(a.kecamatan_kirim,'')='','',CONCAT('KEC.',TRIM(IFNULL(a.kecamatan_kirim,'')))), 
        IF(IFNULL(a.kelurahan_kirim,'')='','',CONCAT(IF(IFNULL(a.kecamatan_kirim,'')='','',' '),'KEL.',TRIM(IFNULL(a.kelurahan_kirim,'')))),
        IF(IFNULL(a.kecamatan_kirim,'')='' AND IFNULL(a.kelurahan_kirim,'')='','',CHAR(13)), 
        IF(IFNULL(a.kota_kirim,'')='','',TRIM(IFNULL(a.kota_kirim,''))), 
        IF(IFNULL(a.propinsi_kirim,'')='','',CONCAT(IF(IFNULL(a.kota_kirim,'')='','',', '),TRIM(IFNULL(a.propinsi_kirim,'')))), 
        IF(IFNULL(a.negara_kirim,'')='','',CONCAT(IF(IFNULL(a.propinsi_kirim,'')='','',', '),TRIM(IFNULL(a.negara_kirim,'')))),
        IF(IFNULL(a.kodepos_kirim,'')='' OR IFNULL(a.kodepos_kirim,'')='-','',CONCAT(CHAR(13),'KODEPOS ',TRIM(IFNULL(a.kodepos_kirim,''))))
        ) AS BINARY) AS alamat_kirim1,
            a.catatan,
            a.aktif,
            a.tipe, a.kelas,
            a.kode_akun_piutang,
            ak.nama_akun nama_akun_piutang,
            ak.no_akun no_akun_piutang,
            CONCAT(no_cust, '-', nama_relasi) AS subledger,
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
            f.kode_sales,f.no_sales,f.nama_sales, f.hp2 AS wa_sales,
            a.tipe,a.kode_akun_beban,a.beban_dikirim,a.beban_diambil,
            s.kode_sales AS kode_salesman,s.no_sales AS no_salesman,s.nama_sales AS nama_salesman, s.hp2 AS wa_salesman,
            a.tgl_sales,a.kode_sales_lama, t.nama_sales AS nama_sales_lama
     FROM tb_m_cust a
          LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
          LEFT JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
          LEFT JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
          LEFT JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
          LEFT JOIN tb_m_area ar ON ar.kode_area = a.kode_area
          LEFT JOIN tb_m_sales f ON f.kode_sales = ar.kode_sales
          LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales
          LEFT JOIN tb_m_sales t ON t.kode_sales = a.kode_sales_lama
          LEFT JOIN tb_m_akun ak ON ak.kode_akun = a.kode_akun_piutang
      WHERE a.kode_cust IN (SELECT DISTINCT a.kode_cust FROM tb_m_so a 
      LEFT OUTER JOIN tb_m_cust b ON b.kode_cust=a.kode_cust 
      LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi 
      LEFT JOIN tb_m_termin d ON (d.kode_termin=a.kode_termin) 
      LEFT JOIN tb_m_sales e ON (e.kode_sales=a.kode_sales) 
      LEFT JOIN tb_m_areakirim ak ON (ak.kode_kirim=a.kode_kirim) 
      LEFT OUTER JOIN (   SELECT dso.kode_so, SUM(dso.qty_sisa) sisa_so, SUM(IFNULL(dso.qty_sisa,0)*IFNULL(ido.berat,0)) AS tonase FROM tb_d_so dso   
      LEFT OUTER JOIN tb_m_item ido ON ido.kode_item=dso.kode_item   
      WHERE dso.qty_sisa>0 GROUP BY dso.kode_so   ) i ON i.kode_so=a.kode_so WHERE (b.aktif="Y" OR b.kelas="G" OR d.nama_termin="CBD" OR d.nama_termin="COD") AND a.status <> "Tertutup" AND a.tgl_bpb <= "2024-03-12 23:59:59" AND i.sisa_so > 0 AND a.approval="1") ORDER BY b.nama_relasi  LIMIT 25   
      `;
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    return dbEnt.query(selectSql);
};

const getDataCustomerSPM = async (ent, param1) => {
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
        a.kode_cust='${param1}' 
    ORDER BY
        a.utama,
        a.id_cust
    `;
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    return dbEnt.query(selectSql);
};

const postSimpanSPM = async (body, dbEnt, pUcode) => {
    let connection;
    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();
        const SqlQueryHeader = `
            INSERT INTO tb_m_do (
                kode_do,
                no_do,
                tgl_do,
                tgl_kirim,
                kode_cust,
                alamat_kirim,
                via,
                fob,
                pengemudi,
                nopol,
                total_berat,
                keterangan,
                status,
                userid,
                tgl_update,
                kode_gudang,
                kode_kirim,
                kode_jual,
                keterangan_batal,
                nota,
                fdo,
                cetak_tunai 
            )
            VALUES
                ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )
        `;
        const headerValues = [
            pUcode,
            "no_do",
            "tgl_do",
            "tgl_kirim",
            "kode_cust",
            "alamat_kirim",
            "via",
            "fob",
            "pengemudi",
            "nopol",
            "total_berat",
            "keterangan",
            "status",
            "userid",
            "tgl_update",
            "kode_gudang",
            "kode_kirim",
            "kode_jual",
            "keterangan_batal",
            "nota",
            "fdo",
            "cetak_tunai",
        ];
        const headerValuesMapped = headerValues.map((a) => {
            if (a === pUcode) {
                return pUcode;
            } else {
                return body[a] !== undefined ? body[a] : null;
            }
        });
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

        for (const detail of body.detail) {
            const SqlQueryDetail = `
            INSERT INTO tb_d_do (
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
                berat,
                kode_dept,
                kode_kerja 
            )
          VALUES
            (?, ?, ?, ? , ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
            `;
            const detailValues = [
                pUcode,
                "id_do",
                "kode_so",
                "id_so",
                "kode_item",
                "diskripsi",
                "satuan",
                "qty",
                "sat_std",
                "qty_std",
                "qty_sisa",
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
                "berat",
                "kode_dept",
                "kode_kerja",
            ];
            const detailValuesMapped = detailValues.map((a) => {
                if (a === pUcode) {
                    return pUcode;
                } else {
                    return detail[a] !== undefined ? detail[a] : null;
                }
            });
            const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);
            if (!detailResult) {
                throw new Error("Gagal menyimpan detail");
            }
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
const patchEditSimpanSPM = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();
        const SqlDeleteDetail = `DELETE FROM tb_d_do WHERE kode_do = '${body.kode_do}'`;
        const deleteResult = await connection.query(SqlDeleteDetail);

        if (!deleteResult) {
            throw new Error("Gagal menghapus detail");
        }
        const SqlQueryHeader = `
            UPDATE tb_m_do 
            SET
                no_do = ?,
                tgl_do = ?,
                tgl_kirim = ?,
                kode_cust = ?,
                alamat_kirim = ?,
                via = ?,
                fob = ?,
                pengemudi = ?,
                nopol = ?,
                total_berat = ?,
                keterangan = ?,
                status = ?,
                userid = ?,
                tgl_update = ?,
                kode_gudang = ?,
                kode_kirim = ?,
                kode_jual = ?,
                keterangan_batal = ?,
                nota = ?,
                fdo = ?,
                cetak_tunai = ? 
            WHERE
                kode_do = ?
        `;
        const headerValues = [
            "no_do",
            "tgl_do",
            "tgl_kirim",
            "kode_cust",
            "alamat_kirim",
            "via",
            "fob",
            "pengemudi",
            "nopol",
            "total_berat",
            "keterangan",
            "status",
            "userid",
            "tgl_update",
            "kode_gudang",
            "kode_kirim",
            "kode_jual",
            "keterangan_batal",
            "nota",
            "fdo",
            "cetak_tunai",
            "kode_do",
        ];
        const headerValuesMapped = headerValues.map((a) => {
            return body[a] !== undefined ? body[a] : null;
        });
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
        for (const detail of body.detail) {
            const SqlQueryDetail = `
            INSERT INTO tb_d_do (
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
                berat,
                kode_dept,
                kode_kerja 
            )
          VALUES
            (?, ?, ?, ? , ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
            `;
            const detailValues = [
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
                "qty_sisa",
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
                "berat",
                "kode_dept",
                "kode_kerja",
            ];
            const detailValuesMapped = detailValues.map((a) => {
                return detail[a] !== undefined ? detail[a] : null;
            });
            const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

            if (!detailResult) {
                throw new Error("Gagal menyimpan detail");
            }
        }
        await connection.commit();
        return [headerResult];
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

const getListHeaderDO = async (ent, param1) => {
    const selectSql = `
    SELECT
        a.*,
        b.diskon_def,
        b.kode_pajak,
        c.nama_relasi,
        c.alamat,
        e.nilai AS nilai_pajak,
        g.nama_gudang,
        IFNULL(
            ak.nama_kirim,
        CONCAT( aw.kode_wilayah, ' ', aw.kecamatan )) AS nama_kirim 
    FROM
        tb_m_do a
        LEFT OUTER JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
        LEFT OUTER JOIN tb_m_pajak e ON e.kode_pajak = b.kode_pajak
        LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang
        LEFT OUTER JOIN tb_m_areakirim ak ON ak.kode_kirim = a.kode_kirim
        LEFT OUTER JOIN tb_m_wilayah aw ON aw.kode_wilayah = a.kode_kirim 
    WHERE
        a.kode_do = "${param1}"
      `;
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    return dbEnt.query(selectSql);
};

const getDetailDO = async (ent, param1) => {
    const selectSql = `
    SELECT
        a.*,
        ifnull(
        IF
            (
                b.satuan = c.satuan,
                b.qty_sisa + a.qty_std,
            IF
                (
                    b.satuan = c.satuan2,
                    b.qty_sisa * c.std2 / c.konversi2 + a.qty_std,
                    b.qty_sisa * c.std3 / c.konversi3 + a.qty_std 
                )),
        IF
            (
                g.satuan = i.satuan,
                0+a.qty_std,
            IF
                (
                    g.satuan = i.satuan2,
                    0 * i.std2 / i.konversi2 + a.qty_std,
                    0 * i.std3 / i.konversi3 + a.qty_std 
                )) 
        ) AS sisa,#a.qty_std*a.berat as totberat,
        udf_berat_item ( a.kode_item, 0 )* a.qty_std AS totberat,
        ifnull( c.no_item, i.no_item ) no_item,
        d.nama_dept,
        e.nama_kerja,
        ifnull( f.tgl_so, h.tgl_fj ) tgl_so,
        f.tgl_bpb tgl_bpb,
        ifnull(
            f.tgl_jatuh_tempo,
        ADDDATE( h.tgl_fj, 7 )) tgl_jatuh_tempo,
        ifnull( f.no_so, h.no_fj ) no_so 
    FROM
        tb_d_do a
        LEFT OUTER JOIN tb_d_so b ON b.kode_so = a.kode_so 
        AND b.id_so = a.id_so
        LEFT OUTER JOIN tb_m_item c ON c.kode_item = b.kode_item
        LEFT OUTER JOIN tb_m_dept d ON d.kode_dept = a.kode_dept
        LEFT OUTER JOIN tb_m_kerja e ON e.kode_kerja = a.kode_kerja
        LEFT OUTER JOIN tb_m_so f ON f.kode_so = b.kode_so
        LEFT JOIN tb_d_fj g ON g.kode_fj = a.kode_so 

    AND g.id_fj = a.id_so
    LEFT JOIN tb_m_fj h ON h.kode_fj = g.kode_fj
    LEFT JOIN tb_m_item i ON i.kode_item = g.kode_item 
    WHERE
        a.kode_do = "${param1}" 
    ORDER BY
        a.diskripsi
      `;
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    return dbEnt.query(selectSql);
};

const getListFakturTunaiSPMDO = async (ent) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }
    const currentDate = moment().format("YYYY-MM-DD");
    const selectSql = `
    SELECT
        a.kode_fj kode_dok,
        a.no_fj no_dok,
        DATE ( a.tgl_fj ) tgl_dok,
        a.kode_jual,
        c.nama_relasi,
        trim( a.alamat_kirim ) alamat,
        e.nama_sales,
        NULL AS nama_kirim,
        a.tgl_kirim tgl_dikirim,
        ifnull( round( i.tonase, 2 ), 0 ) tonase 
    FROM
        tb_m_fj a
        LEFT OUTER JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
        LEFT JOIN tb_m_termin d ON ( d.kode_termin = a.kode_termin )
        LEFT JOIN tb_m_sales e ON ( e.kode_sales = a.kode_sales )
        LEFT OUTER JOIN (
        SELECT
            dfj.kode_fj,
            sum(
            ifnull( dfj.qty_sisa, 0 )) AS sisa_fj,
            sum(
            ifnull( dfj.qty_std, 0 )* ifnull( ifj.berat, 0 )) AS tonase 
        FROM
            tb_d_fj dfj
            LEFT OUTER JOIN tb_m_fj mfj ON mfj.kode_fj = dfj.kode_fj
            LEFT OUTER JOIN tb_m_item ifj ON ifj.kode_item = dfj.kode_item 
        WHERE
            dfj.qty_sisa > 0 
            AND LEFT ( dfj.kode_fj, 2 )= "FT" 
        GROUP BY
            dfj.kode_fj 
        ) i ON i.kode_fj = a.kode_fj 
    WHERE
        i.sisa_fj > 0 
        AND a.tgl_fj <= "${currentDate} 23:59:59" 
        AND LEFT ( a.kode_fj, 2 )= "FT" 
    ORDER BY
        a.no_fj,
        a.tgl_fj
    `;
    return dbEnt.query(selectSql);
};
const getDetailTunaiPOS = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    const selectSql = `
    SELECT
        a.*,
        b.no_item,
        b.grp,
        b.tipe,
        b.status,
        udf_berat_item ( a.kode_item, 0 ) AS berat,
        a.qty_std jml_mak,
        d.tgl_fj,
        d.tgl_fj tgl_jatuh_tempo,
        d.no_fj 
    FROM
        tb_d_fj a
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
        LEFT OUTER JOIN tb_m_fj d ON d.kode_fj = a.kode_fj 
    WHERE
        a.qty_std > 0 
        AND a.qty_sisa > 0 
        AND a.kode_fj = "${param1}";
   `;
    return dbEnt.query(selectSql);
};
const getNomorDOTunai = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    const selectSql = `
    SELECT no_do FROM tb_m_do WHERE no_do = '${param1}'
   `;
    return dbEnt.query(selectSql);
};

const getDetailListSPM = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    const selectSql = `
    SELECT a.*, a.qty_std -( a.qty_sisa + a.qty_batal ) AS ddo,
    b.no_item,
    b.kode_item,
    c.no_so 
    FROM
        tb_d_do a
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
        LEFT OUTER JOIN tb_m_so c ON c.kode_so = a.kode_so 
    WHERE
        a.kode_do ="${param1}"
   `;
    return dbEnt.query(selectSql);
};

const patchOutStandingSPM = async (body, dbEnt) => {
    let connection;
    try {
        if (body.status === "kembalikan") {
            connection = await dbEnt.getConnection();
            await connection.beginTransaction();

            // Update header
            const SqlQueryHeader = `
                UPDATE tb_m_do 
                SET keterangan_batal = NULL 
                WHERE kode_do = ?;
            `;
            const headerValues = [body.kode_do];

            await connection.query(SqlQueryHeader, headerValues);

            // Update detail
            const SqlQueryDetail = `
                UPDATE tb_d_do 
                SET qty_sisa = IFNULL( qty_sisa, 0 )+ IFNULL( qty_batal, 0 ), qty_batal = 0 
                WHERE kode_do = ?;
            `;
            const detailValues = [body.kode_do];

            await connection.query(SqlQueryDetail, detailValues);

            await connection.commit();
            return "Success";
        } else if (body.status === "batal") {
            connection = await dbEnt.getConnection();
            await connection.beginTransaction();

            // Update header
            const SqlQueryHeader = `
                UPDATE tb_m_do 
                SET keterangan_batal = ? 
                WHERE kode_do = ?;
            `;
            const headerValues = [body.keterangan, body.kode_do];

            await connection.query(SqlQueryHeader, headerValues);

            // Update detail
            const SqlQueryDetail = `
                UPDATE tb_d_do 
                SET qty_batal = IFNULL(qty_batal,0) + IFNULL(qty_sisa,0), qty_sisa = 0
                WHERE kode_do = ?;
            `;
            const detailValues = [body.kode_do];

            await connection.query(SqlQueryDetail, detailValues);

            await connection.commit();
            return "Success";
        }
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

const getDetailNoSJFJ = async (ent, param1, param2) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    if (param2 === "tunai") {
        var selectSql = `
            SELECT no_fj FROM tb_m_fj WHERE kode_fj = '${param1}' 
        `;
    } else if (param2 === "kredit") {
        var selectSql = `
            SELECT no_so FROM tb_m_so WHERE kode_so = '${param1}'
        `;
    }

    return dbEnt.query(selectSql);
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
