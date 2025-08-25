const { createBranchDBPools } = require("../../../../config/fasdbs");
const { initializeBranchConnections } = require("../../../../config/orm");

const get_ListFJ = async (
    ent, //kode entitas
    param1, //no_fj
    param2, //tgl fj 1
    param3, //tgl fj2
    param4, //tgl trx fj 1
    param5, //tgl trx fj 2
    param6, //no surat jalan
    param7, //nama customer
    param8, //nama termin
    param9, //salesman
    param10, //salesman penjual
    param11, //kategori
    param12, //non kategori
    param13, //kelompok
    param14, //lunas
    param15, //status dokumen
    param16, //cetak dokumen
    param17, //faktur non persediaan
    param18, //faktur tak tertagih
    param19, //file pendukung belum komplit
    param20, //klasifikasi customer
    param21, //transaksi ppn
    param22 //limit
) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    const currentDate = new Date().toISOString().slice(0, 10);
    if (param1 === "all") {
        var param1Modified = "%";
    } else {
        var param1Modified = param1;
    }
    if (param2 === "all") {
        var param2Modified = "2000-01-01";
    } else {
        var param2Modified = param2;
    }
    if (param3 === "all") {
        var param3Modified = currentDate;
    } else {
        var param3Modified = param3;
    }
    if (param4 === "all") {
        var param4Modified = "2000-01-01";
    } else {
        var param4Modified = param4;
    }
    if (param5 === "all") {
        var param5Modified = currentDate;
    } else {
        var param5Modified = param5;
    }
    if (param6 === "all") {
        var param6Modified = "";
    } else {
        var param6Modified = ` AND a.kode_fj IN 
     (SELECT distinct a.kode_fj 
      FROM tb_d_fj a 
      LEFT JOIN tb_m_sj b on (b.kode_sj=a.kode_sj) 
      WHERE b.no_sj like "${param6}%") `;
    }
    if (param7 === "all") {
        var param7Modified = "%";
    } else {
        var param7Modified = param7;
    }
    if (param8 === "all") {
        var param8Modified = "%";
    } else {
        var param8Modified = param8;
    }
    if (param9 === "all") {
        var param9Modified = "%";
    } else {
        var param9Modified = param9;
    }
    if (param10 === "all") {
        var param10Modified = "%";
    } else {
        var param10Modified = param10;
    }
    if (param11 === "all") {
        var param11Modified = "%";
    } else {
        var param11Modified = param11;
    }
    if (param12 === "Y") {
        var param12Modified = " NOT LIKE ";
    } else {
        var param12Modified = " LIKE ";
    }
    if (param13 === "all") {
        var param13Modified = "%";
    } else {
        var param13Modified = param13;
    }
    if (param14 === "Lunas") {
        var param14Modified = " AND (IFNULL(netto_mu,0)<=IFNULL(lunas_mu,0)+IFNULL(memo_mu,0)+IFNULL(uang_muka_mu,0)) ";
    } else if (param14 === "Lunas Sebagian") {
        var param14Modified =
            " AND (IFNULL(lunas_mu,0)+IFNULL(memo_mu,0)+IFNULL(uang_muka_mu,0)>0)" +
            " AND (IFNULL(netto_mu,0)>IFNULL(lunas_mu,0)+IFNULL(memo_mu,0)+IFNULL(uang_muka_mu,0)) ";
    } else if (param14 === "Belum Lunas") {
        var param14Modified = " AND (IFNULL(lunas_mu,0)+IFNULL(memo_mu,0)+IFNULL(uang_muka_mu,0)<=0)";
    } else {
        var param14Modified = "";
    }
    if (param15 === "all") {
        var param15Modified = "%";
    } else {
        var param15Modified = param15;
    }
    if (param16 === "Y") {
        var param16Modified = " AND IFNULL(h.cnt,0)<>0 ";
    } else if (param16 === "N") {
        var param16Modified = " AND IFNULL(h.cnt,0)=0";
    } else {
        var param16Modified = "";
    }
    if (param17 === "Y") {
        var param17Modified = " AND (SUBSTRING(a.no_fj,3,2)='25') ";
    } else {
        var param17Modified = "";
    }
    if (param18 === "Y") {
        var param18Modified = " AND (IFNULL(a.bd,'')='Y') ";
    } else {
        var param18Modified = " AND (IFNULL(a.bd,'')<>'Y') ";
    }
    if (param19 === "Y") {
        var param19Modified = " AND (a.komplit<>'Y') ";
    } else {
        var param19Modified = "";
    }
    if (param20 === "A") {
        var param20Modified = " AND (b.kelas BETWEEN 'A' AND 'F') ";
    } else if (param20 === "G") {
        var param20Modified = " AND b.kelas='G' ";
    } else if (param20 === "H") {
        var param20Modified = " AND b.kelas='H' ";
    } else {
        var param20Modified = "";
    }
    if (param21 === "Y") {
        var param21Modified = " AND IFNULL(ppn,'')='Y' ";
    } else if (param21 === "N") {
        var param21Modified = " AND IFNULL(ppn,'')='N' ";
    } else {
        var param21Modified = "";
    }

    const SqlSelect = `
      SELECT 
      a.*,
      CONVERT(a.alamat_kirim,CHAR(255)) alamat,
      IF((IFNULL(lunas_mu,0)+IFNULL(memo_mu,0)+IFNULL(a.uang_muka_mu,0)<=0), "Belum Lunas",
      IF((IFNULL(lunas_mu,0)+IFNULL(memo_mu,0)+IFNULL(a.uang_muka_mu,0)>0) AND 
          (ROUND(IFNULL(netto_mu,0),2)>ROUND(IFNULL(lunas_mu,0)+IFNULL(memo_mu,0)+IFNULL(a.uang_muka_mu,0),2)), "Lunas Sebagian",
      "Lunas")) AS lunas,
      ta.nama_termin, ta.tempo,
      c.kode_termin2 kode_termin_cetak,
      tb.nama_termin nama_termin_cetak,  
      r.nama_relasi,
      sa.nama_sales,
      sb.nama_sales nama_tagih,
      h.cnt AS cetak_h, IF(h.status="Y","Y","N") AS status_h, 
      ADDDATE(DATE(a.tgl_trxfj), INTERVAL ta.tempo DAY) AS jatuh_tempo,
      IF(a.kena_pajak="I", a.netto_mu-a.kirim_mu-a.total_pajak_mu,
          IF(a.kena_pajak="E", a.total_mu,0)) AS dpp_mu
      FROM tb_m_fj a
      LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
      LEFT JOIN tb_m_sales sa ON sa.kode_sales=a.kode_sales
      LEFT JOIN tb_m_sales sb ON sb.kode_sales=a.kode_penjual
      LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
      LEFT JOIN tb_m_termin ta ON ta.kode_termin=a.kode_termin
      LEFT JOIN tb_m_termin tb ON tb.kode_termin=c.kode_termin2
      LEFT JOIN tb_cetakprinter h ON h.kode_dokumen=a.kode_fj AND h.dokumen="H"
      LEFT JOIN (
          SELECT d.kode_fj,i.grp,i.kustom10 FROM tb_d_fj d
          LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
          GROUP BY d.kode_fj
      ) k ON (k.kode_fj=a.kode_fj)

      WHERE
       LEFT(a.kode_fj,2)="FJ"  
       AND a.no_fj LIKE '${param1Modified}%' 
       AND a.tgl_fj BETWEEN "${param2Modified}" AND "${param3Modified} 23:59:59"
       AND (a.tgl_trxfj BETWEEN "${param4Modified}" AND "${param5Modified} 23:59:59")
       ${param6Modified} 
       AND r.nama_relasi LIKE '${param7Modified}%'  
       AND ta.nama_termin LIKE '${param8Modified}%'
       AND sa.nama_sales LIKE '${param9Modified}%'
       AND sb.nama_sales LIKE '${param10Modified}%'
       AND k.grp ${param12Modified} '${param11Modified}%'
       AND k.kustom10 LIKE '${param13Modified}%'
       ${param14Modified}
       AND a.status LIKE '${param15Modified}%'
       ${param16Modified}
       ${param17Modified}
       ${param18Modified}
       ${param19Modified}
       ${param20Modified}
       ${param21Modified}
     ORDER BY 
       no_fj
     LIMIT 0,${param22}      
      `;

    if (!dbEnt) {
        throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
    }

    return dbEnt.query(SqlSelect);
};

const get_ListFJ2 = async (ent, whr, lmt) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    const SqlWhere = "";

    // Where condition
    let where = whr;
    if (where != undefined && where.trim() != "") {
        if (where.trim().substring(0, 5).toLowerCase() != "where") {
            where = `where ${whr} `;
        }
    } else {
        where = "where true ";
    }
    if (SqlWhere.trim() != "") {
        where = where + " and " + SqlWhere;
    }

    // Limit condition
    let limit = lmt;
    if (limit != undefined && limit.trim() != "") {
        if (limit.trim().substring(0, 5).toLowerCase() != "limit") {
            limit = `limit ${lmt} `;
        } else {
            limit = lmt;
        }
    } else {
        limit = "limit 1000";
    }

    const SqlSelect = `
    SELECT 
    a.*,
    CONVERT(a.alamat_kirim,CHAR(255)) alamat,
    IF((IFNULL(lunas_mu,0)+IFNULL(memo_mu,0)+IFNULL(a.uang_muka_mu,0)<=0), "Belum Lunas",
    IF((IFNULL(lunas_mu,0)+IFNULL(memo_mu,0)+IFNULL(a.uang_muka_mu,0)>0) AND 
        (ROUND(IFNULL(netto_mu,0),2)>ROUND(IFNULL(lunas_mu,0)+IFNULL(memo_mu,0)+IFNULL(a.uang_muka_mu,0),2)), "Lunas Sebagian",
    "Lunas")) AS lunas,
    ta.nama_termin, ta.tempo,
    c.kode_termin2 kode_termin_cetak,
    tb.nama_termin nama_termin_cetak,  
    r.nama_relasi,
    sa.nama_sales,
    sb.nama_sales nama_tagih,
    h.cnt AS cetak_h, IF(h.status="Y","Y","N") AS status_h, 
    ADDDATE(DATE(a.tgl_trxfj), INTERVAL ta.tempo DAY) AS jatuh_tempo,
    IF(a.kena_pajak="I", a.netto_mu-a.kirim_mu-a.total_pajak_mu,
        IF(a.kena_pajak="E", a.total_mu,0)) AS dpp_mu
    FROM tb_m_fj a
    LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
    LEFT JOIN tb_m_sales sa ON sa.kode_sales=a.kode_sales
    LEFT JOIN tb_m_sales sb ON sb.kode_sales=a.kode_penjual
    LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
    LEFT JOIN tb_m_termin ta ON ta.kode_termin=a.kode_termin
    LEFT JOIN tb_m_termin tb ON tb.kode_termin=c.kode_termin2
    LEFT JOIN tb_cetakprinter h ON h.kode_dokumen=a.kode_fj AND h.dokumen="H"
    LEFT JOIN (
        SELECT d.kode_fj,i.grp,i.kustom10 FROM tb_d_fj d
        LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
        GROUP BY d.kode_fj
    ) k ON (k.kode_fj=a.kode_fj)
    ${where}
    ${limit}
    `;

    if (!dbEnt) {
        throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
    }

    return dbEnt.query(SqlSelect);
};

const get_HeaderFJ = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    const SqlSelect = `
    SELECT
        a.*,
        b.no_cust, b.kode_pajak,b.tipe,b.kelas,
        f.nilai,
        c.nama_relasi AS customer,
        d.nama_termin, d.tempo, tc.tempo AS tempo_customer,
        e.nama_sales,
        g.nama_sales AS sales_penjual
    FROM tb_m_fj a
    LEFT JOIN tb_m_cust b ON b.kode_cust=a.kode_cust
    LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
    LEFT JOIN tb_m_termin d ON d.kode_termin=a.kode_termin
    LEFT JOIN tb_m_sales e ON (e.kode_sales=a.kode_sales)
    LEFT JOIN tb_m_pajak f ON (f.kode_pajak=b.kode_pajak)
    LEFT JOIN tb_m_sales g ON (g.kode_sales=a.kode_penjual)
    LEFT JOIN tb_m_termin tc ON tc.kode_termin=b.kode_termin
    WHERE a.kode_fj="${param1}"
    `;

    if (!dbEnt) {
        throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
    }

    return dbEnt.query(SqlSelect);
};

const get_DetailFJ = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    const SqlSelect = `
    SELECT 
        a.*,
        IF(g.tipe="grup",e.harga4,e.min_kredit) harga_min,
        b.nama_dept,
        c.nama_kerja AS kegiatan,no_kerja,
        d.no_sj,
        d.tgl_sj,
        IFNULL(IF(IFNULL(f.qty_sisa,0)-IFNULL(f.qty_retur,0)<0,0,IFNULL(f.qty_sisa,0)-IFNULL(f.qty_retur,0)),0)+IFNULL(a.qty_std,0) AS jml_mak,
        e.no_item  
    FROM tb_d_fj a 
    LEFT JOIN tb_m_dept b ON b.kode_dept=a.kode_dept 
    LEFT JOIN tb_m_kerja c ON c.kode_kerja=a.kode_kerja 
    LEFT JOIN tb_m_sj d ON d.kode_sj=a.kode_sj 
    LEFT JOIN tb_m_item e ON e.kode_item=a.kode_item 
    LEFT JOIN tb_d_sj f ON f.kode_sj=a.kode_sj AND f.id_sj=a.id_sj
    LEFT JOIN tb_m_cust g ON (g.kode_cust=d.kode_cust)
    WHERE a.kode_fj="${param1}"
    `;

    if (!dbEnt) {
        throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
    }

    return dbEnt.query(SqlSelect);
};

const get_SJ2FJ = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    const currentDate = new Date().toISOString().slice(0, 10);
    if (param1 === "all" || param1 === undefined || param1 === null) {
        var param1Modified = currentDate;
    } else {
        var param1Modified = param1;
    }

    const SqlSelect = `
    SELECT 
      a.kode_sj kode_dok, 
      a.no_sj no_dok, 
      DATE(a.tgl_sj) tgl_dok, 
      c.nama_relasi, 
      "" nama_termin, "" nama_sales, 
      TRIM(a.alamat_kirim) alamat, 
      a.via 
    FROM tb_m_sj a 
    LEFT JOIN tb_m_cust b ON b.kode_cust=a.kode_cust 
    LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi 
    WHERE a.status <> "Tertutup" 
    AND a.tgl_sj <= "${param1Modified} 23:59:59"   
    ORDER BY a.no_sj, a.tgl_sj 
    `;

    if (!dbEnt) {
        throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
    }

    return dbEnt.query(SqlSelect);
};

const get_SJ2FJHeader = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    const SqlSelect = `
    SELECT 
      a.*, 
      e.kode_sales, e.kode_termin, 
      f.nama_termin, 
      f.tempo, tc.tempo AS tempo_customer, 
      e.kena_pajak, 
      b.kode_pajak, 
      b.tipe,b.kelas, 
      b.kode_mu, 
      h.kurs, 
      h.kurs_pajak, 
      b.kode_akun_beban, 
      IF(IFNULL(e.kirim_mu,0)>0,b.beban_dikirim,0) beban_dikirim, 
      IF(IFNULL(e.kirim_mu,0)>0,b.beban_diambil,0) beban_diambil, 
      g.nama_sales, g.nama_om, g.nama_spv, 
      c.nama_relasi, t.kirim_mu, t.diskon_dok_mu 
    FROM tb_m_sj a 
    LEFT JOIN tb_m_cust b ON b.kode_cust=a.kode_cust 
    LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi 
    LEFT JOIN tb_d_sj d ON (d.kode_sj=a.kode_sj) 
    LEFT JOIN tb_m_so e ON (e.kode_so=d.kode_so) 
    LEFT JOIN tb_m_termin f ON (f.kode_termin=e.kode_termin) 
    LEFT JOIN tb_m_termin tc ON (tc.kode_termin=b.kode_termin) 
    LEFT JOIN tb_m_sales g ON (g.kode_sales=e.kode_sales) 
    LEFT JOIN tb_m_kurs h ON (h.kode_mu = b.kode_mu) 
    LEFT JOIN 
    (SELECT kode_sj,
    IFNULL(b.kirim_mu, c.kirim_mu) AS kirim_mu,
    round( 
      SUM( 
      IFNULL(b.diskon_dok_mu, c.diskon_dok_mu) * (a.jumlah_mu / IFNULL(b.total_mu, c.total_mu)) 
      ),4) AS diskon_dok_mu 
      FROM tb_d_sj a 
      LEFT JOIN tb_m_so b ON b.kode_so=a.kode_so 
      LEFT JOIN tb_m_fj c ON c.kode_fj=a.kode_so 
      GROUP BY kode_sj
    ) t ON t.kode_sj=a.kode_sj
    WHERE a.kode_sj="${param1}"
    GROUP BY a.kode_sj 
    `;

    if (!dbEnt) {
        throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
    }

    return dbEnt.query(SqlSelect);
};

const get_SJ2FJDetail = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    const SqlSelect = `
      SELECT 
        a.*, 
        b.no_item, 
        b.grp, 
        b.tipe, 
        b.status, 
        udf_berat_item(a.kode_item,0) AS berat, 
        b.min_kredit harga_min, 
        ROUND(a.qty_sisa-a.qty_retur,4) AS jml_mak, 
        d.tgl_sj, 
        d.no_sj 
      FROM tb_d_sj a 
      LEFT JOIN tb_m_item b ON b.kode_item=a.kode_item 
      LEFT JOIN tb_m_sj d ON d.kode_sj=a.kode_sj 
      WHERE 
        a.qty_sisa-a.qty_retur > 0 
        AND a.kode_sj="${param1}"
    `;

    if (!dbEnt) {
        throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
    }

    return dbEnt.query(SqlSelect);
};
const postSimpanFJ = async (dbEnt, body, pUcode) => {
    let connection;
    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();
        const sqlQueryHeader = `INSERT INTO tb_m_fj ( kode_fj, no_fj, tgl_fj, tgl_buku, no_reff, kode_sales, kode_cust, kode_akun_piutang, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, uang_Muka_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, dokumen, beban_antar_cabang, kode_tagih, kode_penjual, bd, bayar_mu, tunai, debet, debet_tunai, kredit, kredit_dp, kredit_diskon, kredit_bp, kredit_biaya, voucher, bulat, kode_mk, retur, tum, kode_tum, koreksi, referal, kode_jual, approval, apptime, fdo, komplit, fbm, klaim, tgl_trxfj, nama_om, nama_spv, tgl_limpahan, sales_penjual, cetak_tunai, kode_termin_cetak_fj, jenis_limpahan, ppn ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

        const headerValues = [
            pUcode,
            "no_fj",
            "tgl_fj",
            "tgl_buku",
            "no_reff",
            "kode_sales",
            "kode_cust",
            "kode_akun_piutang",
            "tgl_kirim",
            "alamat_kirim",
            "via",
            "fob",
            "kode_termin",
            "kode_mu",
            "kurs",
            "kurs_pajak",
            "kena_pajak",
            "no_faktur_pajak",
            "diskon_dok",
            "total_mu",
            "diskon_dok_mu",
            "total_diskon_mu",
            "total_pajak_mu",
            "kirim_mu",
            "netto_mu",
            "uang_Muka_mu",
            "memo_mu",
            "lunas_mu",
            "memo_pajak",
            "lunas_pajak",
            "total_rp",
            "diskon_dok_rp",
            "total_diskon_rp",
            "total_pajak_rp",
            "kirim_rp",
            "netto_rp",
            "total_berat",
            "kode_akun_kirim",
            "kode_akun_diskon_termin",
            "kode_akun_diskon_dok",
            "keterangan",
            "status",
            "userid",
            "tgl_update",
            "dokumen",
            "beban_antar_cabang",
            "kode_tagih",
            "kode_penjual",
            "bd",
            "bayar_mu",
            "tunai",
            "debet",
            "debet_tunai",
            "kredit",
            "kredit_dp",
            "kredit_diskon",
            "kredit_bp",
            "kredit_biaya",
            "voucher",
            "bulat",
            "kode_mk",
            "retur",
            "tum",
            "kode_tum",
            "koreksi",
            "referal",
            "kode_jual",
            "approval",
            "apptime",
            "fdo",
            "komplit",
            "fbm",
            "klaim",
            "tgl_trxfj",
            "nama_om",
            "nama_spv",
            "tgl_limpahan",
            "sales_penjual",
            "cetak_tunai",
            "kode_termin_cetak_fj",
            "jenis_limpahan",
            "ppn",
        ];
        const headerValuesMapped = headerValues.map((a) => {
            if (a === pUcode) {
                return pUcode;
            } else {
                return body[a] !== undefined ? body[a] : null;
            }
        });

        const headerResult = await connection.query(sqlQueryHeader, headerValuesMapped);

        for (const detail of body.detail) {
            const sqlQueryDetail = `INSERT INTO tb_d_fj ( kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, hpp ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
            const detailValues = [
                pUcode,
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
                "berat",
                "kode_dept",
                "kode_kerja",
                "hpp",
            ];
            const detailValuesMapped = detailValues.map((a) => {
                if (a === pUcode) {
                    return pUcode;
                } else {
                    return detail[a] !== undefined ? detail[a] : null;
                }
            });
            const detailResult = await connection.query(sqlQueryDetail, detailValuesMapped);
            if (!detailResult) {
                throw new Error("Gagal Menyimpan Detail");
            }
        }

        for (const detailJurnal of body.jurnal) {
            const sqlQueryJurnal = `
            INSERT INTO tb_d_jurnal ( kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual )
            VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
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
                "tgl_update",
                "audit",
                "kode_kry",
                "kode_jual",
            ];
            const jurnalValuesMapped = jurnalValues.map((a) => {
                if (a === pUcode) {
                    return pUcode;
                } else {
                    return detailJurnal[a] !== undefined ? detailJurnal[a] : null;
                }
            });
            const detailResult = await connection.query(sqlQueryJurnal, jurnalValuesMapped);
            if (!detailResult) {
                throw new Error("Gagal Menyimpan Detail");
            }
        }

        await connection.commit();
        return headerResult;
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        throw error.message;
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const getHistoryBayarFJ = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        * 
    FROM
        (
            (
            SELECT
                b.no_dokumen,
                b.tgl_dokumen,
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
                b.jumlah_mu nilai_dokumen,
                a.bayar_mu nilai_pelunasan,
                d.netto_mu,
                IFNULL( d.uang_Muka_mu, 0 )+ IFNULL( d.memo_mu, 0 ) AS muka,
                e.jml_bayar,
                e.jml_warkat,
                e.jml_tolak,
                e.jml_lunas,
                ROUND(
                    IFNULL( d.netto_mu, 0 )-(
                    IFNULL( d.lunas_mu, 0 )+ IFNULL( d.memo_mu, 0 )+ IFNULL( d.uang_muka_mu, 0 )),
                    2 
                ) AS sisa,
            IF
                ((
                        ROUND( IFNULL( d.netto_mu, 0 ), 2 )<= ROUND( IFNULL( d.lunas_mu, 0 )+ IFNULL( d.memo_mu, 0 )+ IFNULL( d.uang_muka_mu, 0 ), 2 )),
                    "Lunas",
                    "Belum Lunas" 
                ) AS lunas,
                d.kode_cust 
            FROM
                tb_d_penerimaan a
                LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
                LEFT JOIN tb_m_sales c ON c.kode_sales = b.kode_sales
                LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
                LEFT JOIN (
                SELECT
                    kode_fj,
                    COUNT( kode_fj ) AS jml_bayar,
                    CAST(
                        SUM(
                        IF
                            ((
                                    b.kosong <> "B" 
                                    AND b.kosong <> "C" 
                                    AND b.kosong <> "T" 
                                    ) 
                                OR b.kosong IS NULL,
                                0,
                                1 
                            )) AS SIGNED 
                    ) AS jml_warkat,
                    CAST( SUM( IF ( IFNULL( b.kosong, '' )= 'T', 1, 0 )) AS SIGNED ) AS jml_tolak,
                    SUM(
                    IF
                    ( IFNULL( b.kosong, '' )<> 'T', a.bayar_mu, 0 )) AS jml_lunas 
                FROM
                    tb_d_penerimaan a
                    LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen 
                GROUP BY
                    kode_fj 
                ) e ON e.kode_fj = a.kode_fj 
            WHERE
                a.kode_fj = "${param1}"
            ORDER BY
                b.tgl_dokumen 
            ) UNION ALL
            (
            SELECT
                a.no_mk AS no_dokumen,
                a.tgl_mk AS tgl_dokumen,
                c.nama_sales,
                NULL AS no_warkat,
                NULL tgl_tempo,
                NULL tgl_real,
            IF
                ( LEFT ( a.kode_mk, 2 )= "MP", "Memo Potongan", "Memo Kredit" ) AS st,
                a.netto_mu nilai_dokumen,
                a.netto_mu nilai_pelunasan,
                d.netto_mu,
                IFNULL( d.uang_Muka_mu, 0 )+ IFNULL( d.memo_mu, 0 ) AS muka,
                e.jml_bayar,
                e.jml_warkat,
                e.jml_tolak,
                e.jml_lunas,
                ROUND(
                    IFNULL( d.netto_mu, 0 )-(
                    IFNULL( d.lunas_mu, 0 )+ IFNULL( d.memo_mu, 0 )+ IFNULL( d.uang_muka_mu, 0 )),
                    2 
                ) AS sisa,
            IF
                ((
                        ROUND( IFNULL( d.netto_mu, 0 ), 2 )<= ROUND( IFNULL( d.lunas_mu, 0 )+ IFNULL( d.memo_mu, 0 )+ IFNULL( d.uang_muka_mu, 0 ), 2 ) 
                        ),
                    "Lunas",
                    "Belum Lunas" 
                ) AS lunas,
                d.kode_cust 
            FROM
                tb_m_mk a
                LEFT JOIN tb_m_sales c ON c.kode_sales = a.kode_sales
                LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
                LEFT JOIN (
                SELECT
                    kode_fj,
                    COUNT( kode_fj ) AS jml_bayar,
                    CAST(
                        SUM(
                        IF
                            ((
                                    b.kosong <> "B" 
                                    AND b.kosong <> "C" 
                                    AND b.kosong <> "T" 
                                    ) 
                                OR b.kosong IS NULL,
                                0,
                                1 
                            )) AS SIGNED 
                    ) AS jml_warkat,
                    CAST( SUM( IF ( IFNULL( b.kosong, '' )= 'T', 1, 0 )) AS SIGNED ) AS jml_tolak,
                    SUM(
                    IF
                    ( IFNULL( b.kosong, '' )<> 'T', a.bayar_mu, 0 )) AS jml_lunas 
                FROM
                    tb_d_penerimaan a
                    LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen 
                GROUP BY
                    kode_fj 
                ) e ON e.kode_fj = a.kode_fj 
            WHERE
                a.kode_fj = "${param1}" 
            ORDER BY
                a.tgl_mk 
            ) 
        ) a 
    ORDER BY
        tgl_dokumen;
   `;
    return dbEnt.query(selectSql);
};

const getDetailJurnal = async (ent, param1) => {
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
        m.kode_dokumen = '${param1}'
   `;
    return dbEnt.query(selectSql);
};

const patchUpdateFJ = async (dbEnt, body) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        // Update header SJ
        const SqlQueryHeader = `
        UPDATE 
            tb_m_fj 
        SET 
            no_fj = ?,
            tgl_fj = ?,
            tgl_buku = ?,
            no_reff = ?,
            kode_sales = ?,
            kode_cust = ?,
            kode_akun_piutang = ?,
            tgl_kirim = ?,
            alamat_kirim = ?,
            via = ?,
            fob = ?,
            kode_termin = ?,
            kode_mu = ?,
            kurs = ?,
            kurs_pajak = ?,
            kena_pajak = ?,
            no_faktur_pajak = ?,
            diskon_dok = ?,
            total_mu = ?,
            diskon_dok_mu = ?,
            total_diskon_mu = ?,
            total_pajak_mu = ?,
            kirim_mu = ?,
            netto_mu = ?,
            uang_Muka_mu = ?,
            memo_mu = ?,
            lunas_mu = ?,
            memo_pajak = ?,
            lunas_pajak = ?,
            total_rp = ?,
            diskon_dok_rp = ?,
            total_diskon_rp = ?,
            total_pajak_rp = ?,
            kirim_rp = ?,
            netto_rp = ?,
            total_berat = ?,
            kode_akun_kirim = ?,
            kode_akun_diskon_termin = ?,
            kode_akun_diskon_dok = ?,
            keterangan = ?,
            status = ?,
            userid = ?,
            tgl_update = ?,
            dokumen = ?,
            beban_antar_cabang = ?,
            kode_tagih = ?,
            kode_penjual = ?,
            bd = ?,
            bayar_mu = ?,
            tunai = ?,
            debet = ?,
            debet_tunai = ?,
            kredit = ?,
            kredit_dp = ?,
            kredit_diskon = ?,
            kredit_bp = ?,
            kredit_biaya = ?,
            voucher = ?,
            bulat = ?,
            kode_mk = ?,
            retur = ?,
            tum = ?,
            kode_tum = ?,
            koreksi = ?,
            referal = ?,
            kode_jual = ?,
            approval = ?,
            apptime = ?,
            fdo = ?,
            komplit = ?,
            fbm = ?,
            klaim = ?,
            tgl_trxfj = ?,
            nama_om = ?,
            nama_spv = ?,
            tgl_limpahan = ?,
            sales_penjual = ?,
            cetak_tunai = ?,
            kode_termin_cetak_fj = ?,
            jenis_limpahan = ?,
            ppn = ? 
            WHERE
                kode_fj = ?
        `;

        const headerValues = [
            "no_fj",
            "tgl_fj",
            "tgl_buku",
            "no_reff",
            "kode_sales",
            "kode_cust",
            "kode_akun_piutang",
            "tgl_kirim",
            "alamat_kirim",
            "via",
            "fob",
            "kode_termin",
            "kode_mu",
            "kurs",
            "kurs_pajak",
            "kena_pajak",
            "no_faktur_pajak",
            "diskon_dok",
            "total_mu",
            "diskon_dok_mu",
            "total_diskon_mu",
            "total_pajak_mu",
            "kirim_mu",
            "netto_mu",
            "uang_Muka_mu",
            "memo_mu",
            "lunas_mu",
            "memo_pajak",
            "lunas_pajak",
            "total_rp",
            "diskon_dok_rp",
            "total_diskon_rp",
            "total_pajak_rp",
            "kirim_rp",
            "netto_rp",
            "total_berat",
            "kode_akun_kirim",
            "kode_akun_diskon_termin",
            "kode_akun_diskon_dok",
            "keterangan",
            "status",
            "userid",
            "tgl_update",
            "dokumen",
            "beban_antar_cabang",
            "kode_tagih",
            "kode_penjual",
            "bd",
            "bayar_mu",
            "tunai",
            "debet",
            "debet_tunai",
            "kredit",
            "kredit_dp",
            "kredit_diskon",
            "kredit_bp",
            "kredit_biaya",
            "voucher",
            "bulat",
            "kode_mk",
            "retur",
            "tum",
            "kode_tum",
            "koreksi",
            "referal",
            "kode_jual",
            "approval",
            "apptime",
            "fdo",
            "komplit",
            "fbm",
            "klaim",
            "tgl_trxfj",
            "nama_om",
            "nama_spv",
            "tgl_limpahan",
            "sales_penjual",
            "cetak_tunai",
            "kode_termin_cetak_fj",
            "jenis_limpahan",
            "ppn",
            "kode_fj",
        ];
        const headerValuesMapped = headerValues.map((a) => {
            return body[a] !== undefined ? body[a] : null;
        });
        // console.log([headerValuesMapped]);
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

        // Iterasi untuk menyimpan setiap detail SJ
        for (const detail of body.detail) {
            // Query untuk menyimpan detail SJ
            const SqlQueryDetail = `
            UPDATE 
                tb_d_fj 
            SET 
                id_fj = ?,
                kode_sj = ?,
                id_sj = ?,
                kode_do = ?,
                id_do = ?,
                kode_so = ?,
                id_so = ?,
                kode_item = ?,
                diskripsi = ?,
                satuan = ?,
                qty = ?,
                sat_std = ?,
                qty_std = ?,
                kode_mu = ?,
                kurs = ?,
                kurs_pajak = ?,
                harga_mu = ?,
                diskon = ?,
                diskon_mu = ?,
                potongan_mu = ?,
                kode_pajak = ?,
                pajak = ?,
                include = ?,
                pajak_mu = ?,
                jumlah_mu = ?,
                jumlah_rp = ?,
                berat = ?,
                kode_dept = ?,
                kode_kerja = ?,
                hpp = ? 
            WHERE
                kode_fj = ? 
                AND id_fj = ? 
                AND kode_item = ?
            `;
            // Menyiapkan nilai-nilai untuk setiap detail SJ
            const detailValues = [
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
                "berat",
                "kode_dept",
                "kode_kerja",
                "hpp",
                "kode_fj",
                "id_fj",
                "kode_item",
            ];

            // Memetakan nilai-nilai untuk setiap detail SJ
            const detailValuesMapped = detailValues.map((a) => {
                return detail[a] !== undefined ? detail[a] : null;
            });
            // Menjalankan query untuk menyimpan detail SJ
            const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

            if (!detailResult || detailResult[0].affectedRows === 0) {
                throw new Error("Gagal menyimpan detail SJ");
            }
        }

        // Jika ada data jurnal yang perlu disimpan
        for (const jurnal of body.jurnal) {
            // Query untuk menyimpan detail jurnal
            const SqlQueryJurnal = `
            UPDATE 
                tb_d_jurnal 
            SET 
            id_dokumen = ?,
            dokumen = ?,
            tgl_dokumen = ?,
            kode_akun = ?,
            kode_subledger = ?,
            kurs = ?,
            debet_rp = ?,
            kredit_rp = ?,
            jumlah_rp = ?,
            jumlah_mu = ?,
            catatan = ?,
            no_warkat = ?,
            tgl_valuta = ?,
            persen = ?,
            kode_dept = ?,
            kode_kerja = ?,
            approval = ?,
            posting = ?,
            rekonsiliasi = ?,
            tgl_rekonsil = ?,
            userid = ?,
            tgl_update = ?,
            audit = ?,
            kode_kry = ?,
            kode_jual = ? 
            WHERE
                kode_dokumen = ? 
                AND id_dokumen = ?
            `;

            // Menyiapkan nilai-nilai untuk detail jurnal
            const jurnalValues = [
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
                "tgl_update",
                "audit",
                "kode_kry",
                "kode_jual",
                "kode_dokumen",
                "id_dokumen",
            ];
            // Memetakan nilai-nilai untuk detail jurnal
            const jurnalValuesMapped = jurnalValues.map((a) => {
                return jurnal[a] !== undefined ? jurnal[a] : null;
            });
            // Menjalankan query untuk menyimpan detail jurnal
            const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);

            // if (!jurnalResult || jurnalResult[0].affectedRows === 0) {
            //     throw new Error('Gagal menyimpan detail jurnal');
            // }
        }
        // if (!headerResult || headerResult[0].affectedRows === 0) {
        //   throw new Error("Gagal menyimpan detail SJ");
        // }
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
const patchUpdateBDFJ = async (dbEnt, body) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        // Update header SJ
        const SqlQueryHeader = `
        UPDATE 
            tb_m_fj 
        SET 
            bd = ?
            WHERE
                kode_fj = ?
        `;

        const headerValues = ["bd", "kode_fj"];
        const headerValuesMapped = headerValues.map((a) => {
            return body[a] !== undefined ? body[a] : null;
        });
        // console.log([headerValuesMapped]);
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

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
const patchGantiSalesmanFJ1 = async (dbEnt, bodies) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        const results = [];

        for (const body of bodies) {
            const { kode_sales, sales_penjual, tgl_limpahan, kode_fj } = body;

            // Update header SJ
            const SqlQueryHeader = `
        UPDATE tb_m_fj 
        SET kode_tagih = kode_sales,
        kode_sales = ?,
        sales_penjual = ?,
        tgl_limpahan = ?
        
        WHERE
          kode_fj = ?;
      `;

            const headerValues = [kode_sales, sales_penjual, tgl_limpahan, kode_fj];

            const headerResult = await connection.query(SqlQueryHeader, headerValues);

            if (!headerResult || headerResult[0].affectedRows === 0) {
                throw new Error(`Gagal menyimpan ganti Salesman untuk FJ dengan kode ${kode_fj}`);
            }

            results.push(headerResult);
        }

        await connection.commit();
        return results;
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

const patchGantiSalesmanFJ2 = async (dbEnt, bodies) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        const results = [];

        for (const body of bodies) {
            const { kode_fj, kode_sales } = body;

            // Update header SJ
            const SqlQueryHeader = `
          UPDATE tb_m_fj 
          SET kode_sales = ?,
          kode_tagih = kode_sales,
          kode_penjual = kode_sales 
          WHERE
            kode_fj = ?;
        `;

            const headerValues = [kode_sales, kode_fj];

            const headerResult = await connection.query(SqlQueryHeader, headerValues);
            if (!headerResult || headerResult[0].affectedRows === 0) {
                throw new Error(`Gagal menyimpan ganti Salesman untuk FJ dengan kode ${kode_fj}`);
            }
            results.push(headerResult);
        }

        await connection.commit();
        return results;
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

const getListGantiSalesman = async (ent, param1, param2, param3, param4, param5) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const currentDate = new Date().toISOString().slice(0, 10);
    let conditions = [];
    selectSql = `
    SELECT
        kode_fj,
        no_fj,
        tgl_fj,
        a.no_cust,
        b.nama_relasi,
        tgl_limpahan,
        s.nama_sales,
        t.nama_sales AS nama_tagih,
        u.nama_sales AS nama_jual,
        CONVERT (
        'Y',
        CHAR ( 1 )) AS simpan 
        FROM
        tb_m_fj m
        LEFT JOIN tb_m_cust a ON a.kode_cust = m.kode_cust
        LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
        LEFT JOIN tb_m_sales s ON s.kode_sales = m.kode_sales
        LEFT JOIN tb_m_sales t ON t.kode_sales = m.kode_tagih
        LEFT JOIN tb_m_sales u ON u.kode_sales = m.kode_penjual 
    WHERE
        (
        ifnull( m.netto_mu, 0 )>(	
        ifnull( m.lunas_mu, 0 )+ ifnull( m.memo_mu, 0 )+ ifnull( m.uang_muka_mu, 0 ))) 
        AND 
        `;

    if (param1 !== "all") {
        conditions.push(`( m.tgl_fj BETWEEN "${param1}" `);
    } else {
        conditions.push(`( m.tgl_fj BETWEEN "2000-01-01}" `);
    }

    if (param2 !== "all") {
        conditions.push(`"${param2} 23:59:59" )`);
    } else {
        conditions.push(`"${currentDate} 23:59:59" )`);
    }

    if (param3 !== "all") {
        conditions.push(`( b.nama_relasi LIKE "${param3}%" ) `);
    }
    if (param4 !== "all") {
        conditions.push(`( m.kode_penjual  ="${param4}")`);
    }

    if (param5 !== "all") {
        conditions.push(`(m.kode_sales = "${param5}")`);
    }
    if (!conditions.length) {
        selectSql += "1"; // If all parameters are 'all', then query for all records
    } else {
        selectSql += conditions.join(" AND ");
    }
    return dbEnt.query(selectSql);
};

const getListSalesmanTransaksidanAktualFJ = async (ent) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const selectSql = `
    SELECT DISTINCT
      kode_sales,
      IF
      ( aktif = "N", CONCAT( nama_sales, " (N)" ), nama_sales ) AS nama_sales 
    FROM
    tb_m_sales 
    ORDER BY
    nama_sales
   `;
    return dbEnt.query(selectSql);
};
const patchUpdateTerminCetakFJ = async (dbEnt, body) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        // Update header SJ
        const SqlQueryHeader1 = `
            UPDATE tb_m_cust 
            SET kode_termin2 = ? 
            WHERE
                kode_cust = ?;
        `;

        // Menyiapkan nilai untuk query pertama
        const headerValues1 = [
            body.kode_termin2 !== undefined ? body.kode_termin2 : null,
            body.kode_cust !== undefined ? body.kode_cust : null,
        ];

        // Jalankan query pertama dengan nilai-nilai yang disiapkan
        await connection.query(SqlQueryHeader1, headerValues1);

        // Update header FJ
        const SqlQueryHeader2 = `
            UPDATE tb_m_fj 
            SET kode_termin_cetak_fj = ? 
            WHERE
                kode_fj = ?;
        `;

        // Menyiapkan nilai untuk query kedua
        const headerValues2 = [
            body.kode_termin_cetak_fj !== undefined ? body.kode_termin_cetak_fj : null,
            body.kode_fj !== undefined ? body.kode_fj : null,
        ];

        // Jalankan query kedua dengan nilai-nilai yang disiapkan
        const [headerResult] = await connection.query(SqlQueryHeader2, headerValues2);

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

module.exports = {
    get_ListFJ,
    get_ListFJ2,
    get_HeaderFJ,
    get_DetailFJ,
    get_SJ2FJ,
    get_SJ2FJHeader,
    get_SJ2FJDetail,
    postSimpanFJ,
    getHistoryBayarFJ,
    getDetailJurnal,
    patchUpdateFJ,
    patchUpdateBDFJ,
    patchGantiSalesmanFJ1,
    patchGantiSalesmanFJ2,
    getListGantiSalesman,
    getListSalesmanTransaksidanAktualFJ,
    patchUpdateTerminCetakFJ,
};
