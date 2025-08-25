const moment = require("moment");

const {
    dbPool,
    dbPool999,
    xdbPool911,
    dbPoolSales,
    dbPoolFasdbs,
    dbPool100,
    dbPool114,
    dbPool102,
    dbPool103,
    dbPool104,
    dbPool105,
    dbPool106,
    dbPool107,
    dbPool109,
    dbPool110,
    dbPool111,
    dbPool112,
    dbPool113,
    dbPool116,
    dbPool118,
    dbPool119,
    dbPool120,
    dbPool121,
    dbPool122,
    dbPool300,
    dbPool302,
    dbPool303,
    dbPool800,
    dbPool898,
    dbPoolHris,
    dbPool201,
} = require("../../../../config/database");
const { createBranchDBPools } = require("../../../../config/fasdbs");
const { initializeBranchConnections } = require("../../../../config/orm");

const dbPools = {
    99999: dbPool999,
    911: xdbPool911,
    100: dbPool100,
    102: dbPool102,
    114: dbPool114,
    103: dbPool103,
    104: dbPool104,
    105: dbPool105,
    106: dbPool106,
    107: dbPool107,
    109: dbPool109,
    110: dbPool110,
    111: dbPool111,
    112: dbPool112,
    113: dbPool113,
    116: dbPool116,
    118: dbPool118,
    119: dbPool119,
    120: dbPool120,
    121: dbPool121,
    122: dbPool122,
    300: dbPool300,
    302: dbPool302,
    303: dbPool303,
    800: dbPool800,
    898: dbPool898,
    999: dbPool999,
    201: dbPool201,
};

const getListSO = async(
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
    param17
) => {
    // const currentDate = new Date().toISOString().slice(0, 10);
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let selectSql = `
    SELECT 
        a.*,
        b.kelas,c.nama_relasi,d.nama_termin,
        IF(IFNULL(b.kota_kirim,'')='',c.kota,b.kota_kirim) AS kota_kirim,
        ROUND(IFNULL(i.tonase,0),2) AS tonase,
        IF(a.approval=0,'Baru',IF(a.approval=1,'Disetujui',IF(a.approval=2,'Koreksi',IF(a.approval=3,'Ditolak','')))) approval_ket,
        g.nama_sales,IF(IFNULL(j.btl,0)>0,'Y','N') AS status_batal,IFNULL(l.user_app,a.userid_approval) AS user_app,
    
        IF(a.kena_pajak='I', a.netto_mu-a.kirim_mu-a.total_pajak_mu,
        IF(a.kena_pajak='E', a.total_mu,0)) AS dpp_mu,    
        IFNULL(e.filegambar,'') AS gambar1,
        IFNULL(f.filegambar,'') AS gambar2,
        IFNULL(n.filegambar,'') AS gambar3,
        e.id_dokumen,
        IF(((IFNULL(e.id_dokumen,"") = "1" OR 
            IFNULL(b.kelas,"") = "H") OR 
            (IF((DATE_FORMAT(a.tgl_so, "%Y-%m-%d") < "2023-01-20"),
            (IFNULL(e.id_dokumen,"") <> "1" AND 
            IFNULL(b.kelas,"") <> "H" ),"")))
        ,"Y","N") AS bpb_lengkap   
    FROM tb_m_so a
    LEFT JOIN tb_m_cust b ON b.kode_cust=a.kode_cust
    LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
    LEFT JOIN tb_m_termin d ON d.kode_termin=a.kode_termin
    LEFT JOIN tb_images e ON e.kode_dokumen= a.kode_so AND e.id_dokumen=1
    LEFT JOIN tb_images f ON f.kode_dokumen= a.kode_so AND f.id_dokumen=2
    LEFT JOIN tb_images n ON n.kode_dokumen= a.kode_so AND n.id_dokumen=3
    LEFT JOIN tb_m_sales g ON g.kode_sales = a.kode_sales 
    LEFT JOIN 
    ( SELECT kode_so,SUM(qty_sisa*udf_berat_item(kode_item,0)) AS tonase
        FROM tb_d_so 
        WHERE qty_sisa>0
        GROUP BY kode_so 
    ) i ON i.kode_so=a.kode_so
    LEFT JOIN 
    ( SELECT kode_so,SUM(qty_batal) AS btl
        FROM tb_d_so 
        WHERE qty_batal>0
        GROUP BY kode_so 
    ) j ON j.kode_so=a.kode_so
    LEFT JOIN 
    ( SELECT d.kode_so,i.grp,i.kustom10 
        FROM tb_d_so d
        LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
        GROUP BY d.kode_so
    ) k ON k.kode_so=a.kode_so
    LEFT JOIN
    ( SELECT kode_dokumen AS kode_so, userid AS user_app
        FROM tb_audit 
        WHERE proses = "APPROVAL" AND dokumen = "SO" 
        GROUP BY kode_dokumen
        ORDER BY tanggal DESC 
    ) l ON l.kode_so=a.kode_so
    
    #WHERE a.tgl_so >= CURDATE()
    
    WHERE `;

    let conditions = [];
    if (param1 !== "all") {
        conditions.push(`a.no_so LIKE '${param1}' -- parameter`);
    }
    if (param2 !== "all") {
        conditions.push(`a.tgl_so BETWEEN '${param2}'`);
    } else {
        conditions.push(`a.tgl_so BETWEEN "2000-01-01"`);
    }
    if (param3 !== "all") {
        conditions.push(`"${param3} 23:59:59"`);
    } else {
        conditions.push(`"${moment().endOf("month").format("YYYY-MM-DD")} 23:59:59"`);
    }
    if (param4 !== "all") {
        conditions.push(`c.nama_relasi LIKE '${param4}%' -- parameter`);
    }

    if (param5 !== "all") {
        conditions.push(`a.no_reff LIKE '${param3}%'  -- paramameter`);
    }
    if (param6 !== "all") {
        conditions.push(`g.nama_sales LIKE '${param6}%' -- parameter`);
    }
    if (param7 !== "all") {
        conditions.push(`AND k.grp LIKE '${param7}%' `);
    }
    if (param8 !== "all") {
        conditions.push(`k.kustom10 LIKE '${param8}%' -- parameter `);
    }
    if (param9 !== "all") {
        conditions.push(` a.status LIKE '${param9}%' -- parameter`);
    }
    if (param10 !== "all") {
        conditions.push(`a.approval = '${param10}'  -- parameter`);
    }
    if (param11 !== "all") {
        conditions.push(`(a.kirim_langsung='${param11}')`);
    }
    if (param12 !== "all") {
        conditions.push(`(IFNULL(j.btl,0)>0)`);
    }
    if (param13 !== "all") {
        conditions.push(`IFNULL(e.filegambar,"")=''`);
    }
    if (param14 !== "all") {
        conditions.push(`IFNULL(f.filegambar,"")=""`);
    }
    if (param15 !== "all") {
        conditions.push(`IFNULL(n.filegambar,"")=""`);
    }
    // klasifikasi customer as param15
    if (param16 === "A") {
        conditions.push(`(b.kelas BETWEEN "A" AND "F")`);
    } else if (param16 === "G") {
        conditions.push(`b.kelas="G"`);
    } else if (param16 === "H") {
        conditions.push(`b.kelas="H"`);
    }
    if (conditions.length > 0) {
        selectSql += conditions.join(" AND ");
    } else {
        selectSql += "1";
    }
    selectSql += `
    ORDER BY no_so DESC
 
    LIMIT 0,${param17}`;

    return dbEnt.query(selectSql);
};

const patchUpdateCustBl = async (body, dbEnt) => {
    let connection;

    try {
        const currentDatetime = moment().format("DD-MM-YYYY HH:mm:ss");
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Eksekusi query header di sini menggunakan connection
        const SqlQueryHeader = `UPDATE tb_m_cust SET alasan = CONCAT(IFNULL(alasan,""),IF(IFNULL(alasan,"")<>"",CHAR(10),""),
    IF(IFNULL(alasan,"")<>"",CHAR(10),""),"Blacklist otomatis by System karena umur piutang >
          ${body.hari_blacklist} hari tgl
          ${currentDatetime} sebelumnya ",kelas," menjadi G"),
           kelas_lama=IF(kelas="G",kelas_lama,kelas),
           kelas="G",
           aktif="Y",
           kode_termin='${body.kode_termin}'
        WHERE kode_cust='${body.kode_cust}'
      AND kelas<>"H"`;

        const headerResult = await connection.query(SqlQueryHeader);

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

const patchUpdateCustBl60 = async (body, dbEnt) => {
    let connection;

    try {
        const currentDatetime = moment().format("DD-MM-YYYY HH:mm:ss");
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Eksekusi query header di sini menggunakan connection
        const SqlQueryHeader = `UPDATE tb_m_cust SET aktif=IF(kelas="G","Y","N"), 
    alasan=CONCAT(IFNULL(alasan,""),IF(IFNULL(alasan,"")<>"",CHAR(10),""),IF(IFNULL(alasan,"")<>"",CHAR(10),""),
   "Non Aktif otomatis by System karena umur piutang >
   ${body.hari_nonaktif} hari tgl 
   ${currentDatetime}") 
   WHERE kode_cust='${body.kode_cust}'
    AND kelas<>"H" AND aktif<>"N"`;

        const headerResult = await connection.query(SqlQueryHeader);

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

const getViewTtdSo = async(ent, param1, param2) => {
    const SqlSelect = `
	SELECT
  a.*, CAST('0' AS CHAR(1)) AS st,
  IFNULL(b.filegambar,'') AS filegambar_kuasa,
  IFNULL(c.filegambar,'') AS filegambar_bpb_lengkap
FROM
  tb_images a
LEFT JOIN (
SELECT DISTINCT kode_dokumen,filegambar FROM tb_images
WHERE dokumen='CS' AND id_dokumen=5
) b ON b.kode_dokumen=a.kode_dokumen
LEFT JOIN (
SELECT DISTINCT kode_dokumen,filegambar FROM tb_images
WHERE dokumen='SO' AND id_dokumen=1
) c ON c.kode_dokumen= '${param1}'
 
WHERE
  a.kode_dokumen='${param2}'
#AND id_dokumen="4"
ORDER BY id_dokumen 
	  `;

      const dbPools = await initializeBranchConnections();
      const dbEnt = dbPools.pools[ent];
      if (!dbEnt) {
          throw new Error("Invalid 'ent' Value");
      }

    return dbEnt.query(SqlSelect);
};

const getListBarangSo = async(ent, param1, param2, param3, param4) => {
    if (param2 === "all") {
        var param2Modified = "%";
    } else {
        var param2Modified = param2;
    }
    if (param3 === "all") {
        var param3Modified = "%";
    } else {
        var param3Modified = param3;
    }
    const SqlSelect = `
	select                                                 
  ifnull(b.diskon,0) diskon, ifnull(b.potongan_mu,0) potongan_mu,
  ifnull(b.harga_akhir,0) harga_akhir,                 
  a.kode_item,                                         
  a.no_item,                                           
  a.harga2 As harga1,                                  
  a.harga2,                                            
  a.harga3,                                            
  a.harga4,                                            
  a.harga5,                                            
  udf_berat_item(a.kode_item,0) as berat,              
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
  a.status,                                            
  a.margin,                                            
  a.ambil1,                                            
  a.ambil2,                                            
  a.min_qty,                                           
  a.pot_qty,                                           
  a.potkg_qty,                                         
  a.min_qty2,                                          
  a.pot_qty2,                                          
  a.potkg_qty2,                                        
  a.berlaku_ms,                                        
  a.bunga,                                             
  a.min_tunai,                                         
  a.min_kredit,                                        
  a.nama_cetak as kustom2,                             
  a.kustom3, a.franco, a.tempo_supp, a.marginonly      
from tb_m_item a                                       
  left join                                            
                                                       
  (                                                    
    select                                             
      a.kode_item,                                     
      min(a.harga_mu) harga_akhir,                     
      min(a.diskon) diskon,                            
      min(a.potongan_mu) potongan_mu                   
    from                                               
      tb_d_so a                                        
      left join tb_m_so b on (b.kode_so=a.kode_so)     
      left join                                        
(                                                      
   select                                              
      a.kode_item,                                     
      max(b.tgl_so) max_tgl                            
    from                                               
      tb_d_so a                                        
      left join tb_m_so b on (b.kode_so=a.kode_so)     
    where                                              
      b.kode_cust='${param1}'
      and b.approval=1                                 
    group by a.kode_item                               
) c on (c.kode_item=a.kode_item)                       
    where                                              
      b.kode_cust='${param1}'
      and b.tgl_so=max_tgl                             
    group by kode_item                                 
                                                       
  ) b on (b.kode_item=a.kode_item)                     
where status<>"Non Aktif" and tipe="Persediaan" 
AND	nama_item LIKE '${param2Modified}%'
AND no_item LIKE '${param3Modified}%'
order by nama_item  limit ${param4}
	`;

    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    return dbEnt.query(SqlSelect);
};
const getListBarangSoBpb = async (ent, param1, param2, param3, param4, param5) => {
    if (param3 === "all") {
        var param3Modified = "%";
    } else {
        var param3Modified = param3;
    }
    if (param4 === "all") {
        var param4Modified = "%";
    } else {
        var param4Modified = param4;
    }

    const SqlSelect = `
	select                                                 
  ifnull(b.diskon,0) diskon, ifnull(b.potongan_mu,0) potongan_mu,
  ifnull(b.harga_akhir,0) harga_akhir,                 
  a.kode_item,                                         
  a.no_item,                                           
  a.harga2 As harga1,                                  
  a.harga2,                                            
  a.harga3,                                            
  a.harga4,                                            
  a.harga5,                                            
  udf_berat_item(a.kode_item,0) as berat,              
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
  a.status,                                            
  a.margin,                                            
  a.ambil1,                                            
  a.ambil2,                                            
  a.min_qty,                                           
  a.pot_qty,                                           
  a.potkg_qty,                                         
  a.min_qty2,                                          
  a.pot_qty2,                                          
  a.potkg_qty2,                                        
  a.berlaku_ms,                                        
  a.bunga,                                             
  a.min_tunai,                                         
  a.min_kredit,                                        
  a.nama_cetak as kustom2,                             
  a.kustom3, a.franco, a.tempo_supp, a.marginonly      
from tb_m_item a                                       
  left join                                            
                                                       
  (                                                    
    select                                             
      a.kode_item,                                     
      min(a.harga_mu) harga_akhir,                     
      min(a.diskon) diskon,                            
      min(a.potongan_mu) potongan_mu                   
    from                                               
      tb_d_so a                                        
      left join tb_m_so b on (b.kode_so=a.kode_so)     
      left join                                        
(                                                      
   select                                              
      a.kode_item,                                     
      max(b.tgl_so) max_tgl                            
    from                                               
      tb_d_so a                                        
      left join tb_m_so b on (b.kode_so=a.kode_so)     
    where                                              
      b.kode_cust='${param1}'
      and b.approval=1                                 
    group by a.kode_item                               
) c on (c.kode_item=a.kode_item)                       
    where                                              
      b.kode_cust='${param1}'
      and b.tgl_so=max_tgl                             
    group by kode_item                                 
                                                       
  ) b on (b.kode_item=a.kode_item)                     
where status<>"Non Aktif" and tipe="Persediaan"
AND a.kode_item IN 
      (SELECT DISTINCT itm.kode_item 
      FROM tb_d_bpb_mbl_group bpb 
      LEFT JOIN tb_m_item itm ON IF(IFNULL(itm.nama_cetak,"")="",itm.nama_item,itm.nama_cetak)=bpb.nama_item 
      WHERE bpb.kode_bpb='${param2}') 
AND	nama_item LIKE '${param3Modified}%'
AND no_item LIKE '${param4Modified}%'
order by nama_item  limit ${param5}
	`;
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    return dbEnt.query(SqlSelect);
};
const getHppBeratKontrak = async (ent, param1, param2, param3) => {
    if (param2 === "all") {
        var param2Modified = "%";
    } else {
        var param2Modified = param2;
    }
    const SqlSelect = `
    SELECT
    IF
        (
            IFNULL( hpp, 0 )> 0,
            hpp,
        udf_hppgudang ( '${param3}', '${param1}', '${param2Modified}%' )) hpp,
        udf_berat_item ( '${param3}',- 1 ) berat_kontrak 
    FROM
        tb_m_item 
    WHERE
        kode_item = '${param3}' 
        LIMIT 1
    `;

    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    return dbEnt.query(SqlSelect);
};
const getHargaJualCust = async (ent, param1, param2) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent]
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        b.harga,
        b.diskon,
        b.potongan 
    FROM
        (
        SELECT
            kode_item,
            kode_relasi,
            MAX( tanggal ) tanggal 
        FROM
            tb_m_harga 
        WHERE
            jenis = "J" 
            AND berlaku = "Y" 
            AND kode_item = "${param1}" 
            AND kode_relasi = "${param2}" 
        GROUP BY
            kode_item,
            kode_relasi 
        ) a
        LEFT JOIN tb_m_harga b ON b.kode_item = a.kode_item 
        AND b.kode_relasi = a.kode_relasi 
        AND b.tanggal = a.tanggal
   `;
    return dbEnt.query(selectSql);
};
const getHargaSimulasiSO = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent]
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const setSQL1 = `SET @harga =${param1};`;
    const setSQL2 = `SET @harga2 = IFNULL((
        SELECT
            ROUND( IFNULL( @harga, 0 )+( IFNULL( @harga, 0 )*( harga / 100 )), 2 ) AS harga2 
        FROM
            tb_hms_jabatan 
        WHERE
            jabatan = 'REKOMENDASI' 
            ),
        0 
    );`;
    const selectSql = `  
        SELECT
            *,
            ROUND( IFNULL( @harga, 0 )+( IFNULL( @harga, 0 )*( harga / 100 )), 2 ) AS harga2 
        FROM
            tb_hms_jabatan 
        WHERE
            jabatan = 'REKOMENDASI' UNION ALL
        SELECT
            *,
            ROUND( IFNULL( @harga2, 0 )-( IFNULL( @harga2, 0 )*( ABS( harga )/ 100 )), 2 ) AS harga2 
        FROM
            tb_hms_jabatan 
        WHERE
            jabatan <> 'REKOMENDASI' 
        ORDER BY
            harga DESC;
   `;
    return dbEnt
        .query(setSQL1)
        .then(() => dbEnt.query(setSQL2))
        .then(() => dbEnt.query(selectSql));
};

const getDaftarBPBDlg = async (ent) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent]
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
  SELECT
    a.*,
    c.tipe,
    c.kelas,
    c.aktif,
    c.harga_def,
    c.diskon_def,
    t.hari,
    t.persen,
    t.tempo,
    t.cod,
    c.kode_mu,
    d.kurs,
    d.kurs_pajak,
    c.kode_pajak,
    e.nilai AS nilai_pajak,
    c.beban_dikirim,
    c.beban_diambil,
    s.hp2 AS wa_sales 
    FROM
    tb_m_bpb_mbl_group a
    LEFT JOIN tb_m_so b ON b.no_reff = a.no_bpb
    LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
    LEFT JOIN tb_m_kurs d ON d.kode_mu = c.kode_mu
    LEFT JOIN tb_m_pajak e ON e.kode_pajak = c.kode_pajak
    LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales
    LEFT JOIN tb_m_termin t ON t.kode_termin = a.kode_termin 
    WHERE
    a.batal = "N" 
    AND b.kode_so IS NULL 
    ORDER BY
    a.tgl_bpb DESC
   `;
    return dbEnt.query(selectSql);
};

const getBpbMobileDetail = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent]
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
  SELECT a.*,b.total AS total_bpb FROM tb_d_bpb_mbl_group a
LEFT JOIN tb_m_bpb_mbl_group b ON b.kode_bpb=a.kode_bpb
WHERE a.kode_bpb='${param1}'
   `;
    return dbEnt.query(selectSql);
};
const getKalkulatorHMS = async (ent, param1, param2, param3, param4, param5, param6, param7, param8, param9) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    if (param9 === "all") {
        var param9modified = "NULL";
    } else {
        var param9modified = param9;
    }
    setTanggal = `SET @pTanggal = '${param1}';`;
    setKodeItem = `SET @pKodeItem = '${param2}';`;
    setBerat = `SET @pBerat = ${param3};`;
    setToleransi = `SET @pToleransi = '${param4}';`;
    setTempo = `SET @pTempo = ${param5};`;
    setKodeCustomer = `SET @pKodeCustomer = '${param6}';`;
    setKodeKirim = `SET @pKodeKirim = '${param7}';`;
    setCaraKirim = `SET @pCaraKirim = '${param8}';`;
    setJenis = `SET @pJenis = ${param9modified};`;
    setBeratMember = `SET @pBeratMember =
    IF
        (
            TRIM(
            IFNULL( @pJenis, '' ))= '',
            udf_gethms_member_berat ( @pTanggal, @pKodeCustomer, @pToleransi ),
        IFNULL(( SELECT potongan FROM tb_hms_member WHERE jenis = @pJenis ), 0 ));`;
    const selectSql = `
    SELECT
        CAST(
        CONCAT( ' Total Berat Kontrak Per Kategori ', upper( grp ), ' = ', FORMAT( @pBerat, 2 ), ' Kg ' ) AS CHAR ( 255 )) AS berat_kategori,
        CAST(
        CONCAT( ' Total Berat Kontrak = ', FORMAT( @pBerat, 2 ), ' Kg ' ) AS CHAR ( 255 )) AS berat_all,
        CAST(
        IF
            (
                kali = 'B',
                CONCAT( 'Harga Dasar = (Harga Kontrak + Struktur Harga) x Berat Kontrak' ),
            IF
            ( kali = 'P', CONCAT( 'Harga Dasar = (Harga Kontrak + Struktur Harga) x Panjang' ), CONCAT( 'Harga Dasar = Harga Kontrak' ) )) AS CHAR ( 255 )) AS rumus_harga_dasar,
        CAST(
        IF
            (
                kali = 'B',
                CONCAT(
                    '(',
                    FORMAT( ROUND( harga_kontrak, 2 ), 2 ),
                    ' + ',
                    FORMAT( struktur_harga, 2 ),
                    ') x ',
                    berat_kontrak,
                    ' = ',
                FORMAT( ROUND( harga_dasar, 2 ), 2 )),
            IF
                (
                    kali = 'P',
                    CONCAT(
                        '(',
                        FORMAT( ROUND( harga_kontrak, 2 ), 2 ),
                        ' + ',
                        FORMAT( struktur_harga, 2 ),
                        ') x ',
                        panjang,
                        ' = ',
                    FORMAT( ROUND( harga_dasar, 2 ), 2 )),
                    CONCAT(
                        'Harga Kontrak = ',
                    FORMAT( ROUND( harga_dasar, 2 ), 2 )) 
                )) AS CHAR ( 255 )) AS perhitungan_harga_dasar,
    /*CAST(
    IF(kali='B', CONCAT('Harga Dasar = (',round(harga_kontrak,2),' + ',struktur_harga,') x ',berat_kontrak),
    IF(kali='P', CONCAT('Harga Dasar = (',ROUND(harga_kontrak,2),' + ',struktur_harga,') x ',panjang),
                CONCAT('Harga Dasar = ',ROUND(harga_kontrak,2)) 
    )) AS CHAR(255)) AS rumus_harga_dasar,*/
        CAST(
        CONCAT( 'Margin = Harga Dasar x (', minimal_margin, ' - Potongan Margin ', membership, ') / 100' ) AS CHAR ( 255 )) AS rumus_margin,
        CAST(
            CONCAT(
                FORMAT( ROUND( harga_dasar, 2 ), 2 ),
                ' x (',
                ROUND( persen_margin * 100, 2 ),
                ' - ',
                potongan_margin,
                ') / 100 = ',
            FORMAT( ROUND( margin, 2 ), 2 )) AS CHAR ( 255 )) AS perhitungan_margin,
    /*CAST(
    CONCAT('Margin = ',ROUND(harga_dasar,2),' x (',ROUND(persen_margin,2),' - ',potongan_margin,') / 100') 
    AS CHAR(255)) AS rumus_margin,*/
        CAST(
        CONCAT( cara_kirim, ' = Tabel Harga x Berat Kontrak' ) AS CHAR ( 255 )) AS rumus_pengiriman,
        CAST(
            CONCAT(
                FORMAT( ROUND( harga_kirim, 2 ), 2 ),
                ' x ',
                berat_item,
                ' = ',
            FORMAT( ROUND( pengiriman, 2 ), 2 )) AS CHAR ( 255 )) AS perhitungan_pengiriman,
    /*CAST(
    CONCAT(cara_kirim,' = ',harga_kirim,' x ',berat_item) 
    AS CHAR(255)) AS rumus_pengiriman,*/
        CAST(
        IF
        ( tempo_transaksi - IFNULL( tempo_supp, 0 )<= 0, CONCAT( 'Bunga = 0.00' ), CONCAT( 'Bunga = Harga Dasar x ((Tempo Transaksi - Tempo Supplier) / 30) x (Bunga Termin / 100)' ) ) AS CHAR ( 255 )) AS rumus_bunga,
        CAST(
        IF
            (
                tempo_transaksi - IFNULL( tempo_supp, 0 )<= 0,
                CONCAT( 'Bunga = 0.00' ),
                CONCAT(
                    FORMAT( ROUND( harga_dasar, 2 ), 2 ),
                    ' x ((',
                    tempo_transaksi,
                    ' - ',
                    IFNULL( tempo_supp, 0 ),
                    ') / 30) x (',
                    IFNULL( bunga_termin, 0 ),
                    ' / 100) = ',
                FORMAT( ROUND( bunga, 2 ), 2 )) 
            ) AS CHAR ( 255 )) AS perhitungan_bunga,
    /*CAST(
    IF(tempo_transaksi-IFNULL(tempo_supp,0)<=0,
        CONCAT('Bunga = 0.00'),
        CONCAT('Bunga = ',ROUND(harga_dasar,2),' x ((',tempo_transaksi,' - ',IFNULL(tempo_supp,0),') / 30) x (',IFNULL(bunga_termin,0),' / 100',')') 
    ) AS CHAR(255)) AS rumus_bunga,*/
        harga_kontrak,
        kali,
        berat_kontrak,
        diameter,
        panjang,
        struktur_harga,
        persen_margin,
        membership,
        potongan_margin,
        harga_kirim,
        berat_item,
        tempo_transaksi,
        tempo_supp,
        bunga_termin,
        marginonly,
        berlaku_ms,
        no_item,
        nama_item,
        harga_dasar,
        margin,
        pengiriman,
        bunga,
    IF
        (
            marginonly = 'Y',
            harga_dasar + margin,
        IF
        ( berlaku_ms = 'Y', harga_dasar + margin + pengiriman + bunga, harga_dasar + margin + pengiriman + bunga )) AS minimal 
    FROM
        (
        SELECT
            *,
        IF
            (
                real_margin = 0,
                'Margin Minimal Tonase',
            IF
                (
                    real_margin = mami3,
                    'Margin Tonase 3',
                IF
                    (
                        real_margin = mami2,
                        'Margin Tonase 2',
                    IF
                    ( real_margin = mami1, 'Margin Tonase 1', 'Margin Minimal' )))) AS minimal_margin 
        FROM
            (
            SELECT
                no_item,
                nama_item,
                grp,
                harga_kontrak,
                kali,
                berat_kontrak,
                diameter,
                panjang,
                struktur_harga,
                GREATEST(
                    LEAST(
                        IFNULL( margin, 0 ),#Check potongan tonase harus ada sudah diisi
                    IF
                        (
                            IFNULL( mami1, 0 )+ IFNULL( mami2, 0 )+ IFNULL( mami3, 0 )> 0,
                        IF
                            (
                                IFNULL( @pBerat, 0 )>= IFNULL( minto3, 0 ) 
                                AND IFNULL( minto3, 0 )> 0,
                                IFNULL( mami3, 0 ),
                            IF
                                (
                                    IFNULL( @pBerat, 0 )>= IFNULL( minto2, 0 ) 
                                    AND IFNULL( minto2, 0 )> 0,
                                    IFNULL( mami2, 0 ),
                                IF
                                    (
                                        IFNULL( @pBerat, 0 )>= IFNULL( minto1, 0 ) 
                                        AND IFNULL( minto1, 0 )> 0,
                                        IFNULL( mami1, 0 ),
                                    IFNULL( margin, 0 )))),
                        IFNULL( margin, 0 )) 
                    ),
                    0 
                ) AS real_margin,
                mami1,
                mami2,
                mami3,
                GREATEST(
                    LEAST(
                        IFNULL( margin, 0 ),#Check potongan tonase harus ada sudah diisi
                    IF
                        (
                            IFNULL( mami1, 0 )+ IFNULL( mami2, 0 )+ IFNULL( mami3, 0 )> 0,
                        IF
                            (
                                IFNULL( @pBerat, 0 )>= IFNULL( minto3, 0 ) 
                                AND IFNULL( minto3, 0 )> 0,
                                IFNULL( mami3, 0 ),
                            IF
                                (
                                    IFNULL( @pBerat, 0 )>= IFNULL( minto2, 0 ) 
                                    AND IFNULL( minto2, 0 )> 0,
                                    IFNULL( mami2, 0 ),
                                IF
                                    (
                                        IFNULL( @pBerat, 0 )>= IFNULL( minto1, 0 ) 
                                        AND IFNULL( minto1, 0 )> 0,
                                        IFNULL( mami1, 0 ),
                                    IFNULL( margin, 0 )))),
                        IFNULL( margin, 0 )) 
                    ),
                    0 
                )/ 100 AS persen_margin,
                membership,
                potongan_margin,
                cara_kirim,
                harga_kirim,
                berat_item,
                IFNULL( @pTempo, 0 ) AS tempo_transaksi,
                tempo_supp,
                bunga AS bunga_termin,
                harga_dasar,
                harga_dasar * #Ketentuan margin = Ambil yang terkecil dari margin minimal / min1 / min2 atau min3
    #dikurangi dengan potongan margin membership sesuai tonase bulan sebelumnya
                GREATEST(
                    LEAST(
                        IFNULL( margin, 0 ),#Check potongan tonase harus ada sudah diisi
                    IF
                        (
                            IFNULL( mami1, 0 )+ IFNULL( mami2, 0 )+ IFNULL( mami3, 0 )> 0,
                        IF
                            (
                                IFNULL( @pBerat, 0 )>= IFNULL( minto3, 0 ) 
                                AND IFNULL( minto3, 0 )> 0,
                                IFNULL( mami3, 0 ),
                            IF
                                (
                                    IFNULL( @pBerat, 0 )>= IFNULL( minto2, 0 ) 
                                    AND IFNULL( minto2, 0 )> 0,
                                    IFNULL( mami2, 0 ),
                                IF
                                    (
                                        IFNULL( @pBerat, 0 )>= IFNULL( minto1, 0 ) 
                                        AND IFNULL( minto1, 0 )> 0,
                                        IFNULL( mami1, 0 ),
                                    IFNULL( margin, 0 )))),
                        IFNULL( margin, 0 )) 
                    ) - #Potongan margin dari membership
                    potongan_margin,
                    0 
                )/ 100 AS margin,#Pengiriman
                harga_kirim * berat_item AS pengiriman,#Bunga
            IF
                (
                    @pTempo - IFNULL( tempo_supp, 0 )<= 0,
                    0,
                    harga_dasar * (( @pTempo - IFNULL( tempo_supp, 0 ))/ 30 )* IFNULL( bunga, 0 )/ 100 
                ) AS bunga,
                marginonly,
                berlaku_ms 
            FROM
                (
                SELECT
                    i.kode_item,
                    i.no_item,
                    i.nama_item,
                    i.grp,
                    IFNULL( i.harga_kontrak, 0 ) AS harga_kontrak,
                    IFNULL( i.kali_harga, 'N' ) AS kali,
                    udf_berat_item ( i.kode_item,- 1 ) AS berat_kontrak,
                    i.tebal AS diameter,
                    i.panjang,
                IF
                    ( i.rumus_berat = '1' AND POSITION( 'TARIKAN' IN i.grp )= 0, udf_gethms_harga ( i.tebal ), 0.00 ) AS struktur_harga,
                    udf_gethms_member_jenis ( @pBeratMember ) AS membership,
                    udf_gethms_member_margin ( @pBeratMember ) AS potongan_margin,
                    IFNULL( i.harga5, 0 ) AS harga_dasar,
                    i.margin,
                    i.bunga,
                    i.tempo_supp,
                    i.franco,
                    udf_berat_item ( i.kode_item, @pToleransi ) AS berat_item,#  IF(@pCaraKirim='KG',IF(i.franco='Y',IFNULL(k.kirim3,0),IFNULL(k.kirim1,0)),  
    #  IF(@pCaraKirim='KP',IF(i.franco='Y',IFNULL(k.kirim4,0),IFNULL(k.kirim2,0)),   
    #  IF(@pCaraKirim='AG',IF(i.franco='Y',IFNULL(i.ambil1,0),IFNULL(i.ambil2,0)),     
    #  IF(@pCaraKirim='AP',0
    #  ,0)))) AS harga_kirim,
                IF
                    (
                        @pCaraKirim = 'KG',
                    IF
                        (
                            i.franco = 'Y',
                            IFNULL(
                                k.kirim3,
                            IFNULL( g.kirim3, 0 )),
                            IFNULL(
                                k.kirim1,
                            IFNULL( g.kirim1, 0 ))),
                    IF
                        (
                            @pCaraKirim = 'KP',
                        IF
                            (
                                i.franco = 'Y',
                                IFNULL(
                                    k.kirim4,
                                IFNULL( g.kirim4, 0 )),
                                IFNULL(
                                    k.kirim2,
                                IFNULL( g.kirim2, 0 ))),
                        IF
                            (
                                @pCaraKirim = 'AG',
                            IF
                                (
                                    i.franco = 'Y',
                                IF
                                    (
                                        IFNULL( g.kode_wilayah, '' )= '',
                                        IFNULL( i.ambil1, 0 ),
                                    IFNULL( g.kirim7, 0 )),
                                IF
                                    (
                                        IFNULL( g.kode_wilayah, '' )= '',
                                        IFNULL( i.ambil2, 0 ),
                                    IFNULL( g.kirim5, 0 ))),
                            IF
                                (
                                    @pCaraKirim = 'AP',
                                IF
                                    (
                                        i.franco = 'Y',
                                    IF
                                        (
                                            IFNULL( g.kode_wilayah, '' )= '',
                                            0,
                                        IFNULL( g.kirim8, 0 )),
                                    IF
                                        (
                                            IFNULL( g.kode_wilayah, '' )= '',
                                            0,
                                        IFNULL( g.kirim6, 0 ))),
                                    0 
                                )))) AS harga_kirim,
                    CONCAT(
                    IF
                        (
                            @pCaraKirim = 'KG',
                        IF
                            ( i.franco = 'Y', 'Franco dikirim dari gudang', 'Loko dikirim dari gudang' ),
                        IF
                            (
                                @pCaraKirim = 'KP',
                            IF
                                ( i.franco = 'Y', 'Franco dikirim langsung dari pabrik', 'Loko dikirim langsung dari pabrik' ),
                            IF
                                (
                                    @pCaraKirim = 'AG',
                                    'Ambil sendiri dari gudang',
                                IF
                                ( @pCaraKirim = 'AP', 'Ambil sendiri dari pabrik', 0 )))),
                    IF
                        ( k.nama_kirim IS NULL, '', ' area ' ),
                    IFNULL( k.nama_kirim, '' )) AS cara_kirim,
                    i.minto1,
                    i.mami1,
                    i.minto2,
                    i.mami2,
                    i.minto3,
                    i.mami3,
                    i.marginonly,
                    i.berlaku_ms 
                FROM
                    tb_m_item i
                    LEFT JOIN tb_m_areakirim k ON k.kode_kirim = @pKodeKirim
                    LEFT JOIN tb_m_wilayah g ON g.kode_wilayah = @pKodeKirim 
                WHERE
                    i.kode_item = @pKodeItem 
                ) a 
            ) a 
        ) a;
   `;
    return dbEnt
        .query(setTanggal)
        .then(() => dbEnt.query(setKodeItem))
        .then(() => dbEnt.query(setBerat))
        .then(() => dbEnt.query(setToleransi))
        .then(() => dbEnt.query(setTempo))
        .then(() => dbEnt.query(setKodeCustomer))
        .then(() => dbEnt.query(setKodeKirim))
        .then(() => dbEnt.query(setCaraKirim))
        .then(() => dbEnt.query(setJenis))
        .then(() => dbEnt.query(setBeratMember))
        .then(() => dbEnt.query(selectSql));
};

const getSimulatorHMS = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent]
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    setHarga1 = `SET @harga =${param1};`;
    setHarga2 = `SET @harga2 = IFNULL((
        SELECT
            ROUND( IFNULL( @harga, 0 )+( IFNULL( @harga, 0 )*( harga / 100 )), 2 ) AS harga2 
        FROM
            tb_hms_jabatan 
        WHERE
            jabatan = 'REKOMENDASI' 
            ),
        0 
    );`;
    const selectSql = `
    SELECT
        *,
        ROUND( IFNULL( @harga, 0 )+( IFNULL( @harga, 0 )*( harga / 100 )), 2 ) AS harga2 
    FROM
        tb_hms_jabatan 
    WHERE
        jabatan = 'REKOMENDASI' UNION ALL
    SELECT
        *,
        ROUND( IFNULL( @harga2, 0 )-( IFNULL( @harga2, 0 )*( ABS( harga )/ 100 )), 2 ) AS harga2 
    FROM
        tb_hms_jabatan 
    WHERE
        jabatan <> 'REKOMENDASI' 
    ORDER BY
        harga DESC;
   `;
    return dbEnt
        .query(setHarga1)
        .then(() => dbEnt.query(setHarga2))

        .then(() => dbEnt.query(selectSql));
};
const getHargaPenjualan = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent]
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const { param1, param2, param3, param4 } = params;

    let selectSql = `
    SELECT DISTINCT
        b.no_so AS no_dok,
        b.tgl_so AS tgl,
        r.nama_relasi,
        a.harga_mu 
    FROM
        tb_d_so a
        LEFT JOIN tb_m_so b ON b.kode_so = a.kode_so
        LEFT JOIN tb_m_cust c ON c.kode_cust = b.kode_cust
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi `;
   let conditions = [];
    if (param1 !== "N") {
        conditions.push(`a.kode_item = '${param2}' AND b.approval = 1 `);
    } else {
        conditions.push(`a.kode_item = '${param2}' AND b.approval = 1  AND b.kode_cust = '${param3}'`);
    }
    if (conditions.length > 0) {
        selectSql += " WHERE " + conditions.join(" AND ");
    }
    selectSql += ` ORDER BY b.tgl_so DESC, b.no_so LIMIT ${param4}`;
    return dbEnt.query(selectSql);
};

const getLoadGambarBPB = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        * 
    FROM
        tb_m_bpb_mbl_group 
    WHERE
        kode_bpb = '${param1}'
   `;
    return dbEnt.query(selectSql);
};
const getAllBpbImage = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent]
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
  SELECT * FROM (
    SELECT 1 AS no, 'filegambar_bpb' AS header, filegambar_bpb AS nama_file FROM tb_m_bpb_mbl_group WHERE kode_bpb = '${param1}'
    UNION
    SELECT 2 AS no, 'filegambar_bpb_lengkap' AS header, filegambar_bpb_lengkap AS nama_file FROM tb_m_bpb_mbl_group WHERE kode_bpb = '${param1}'
    UNION
    SELECT 3 AS no, 'filegambar_spvom' AS header, filegambar_spvom AS nama_file FROM tb_m_bpb_mbl_group WHERE kode_bpb = '${param1}'
    UNION
    SELECT 4 AS no, 'filegambar_customer' AS header, filegambar_customer AS nama_file FROM tb_m_bpb_mbl_group WHERE kode_bpb = '${param1}'
    )a 
   `;
    return dbEnt.query(selectSql);
};

const getListSOBPB = async (ent, param1, param2, param3, param4, param5) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let conditions = [];
    selectSql = `
    SELECT
        a.*,
        b.kelas,
        c.nama_relasi,
        d.nama_termin AS nama_termin2,
    IF
        ( IFNULL( b.kota_kirim, '' )= '', c.kota, b.kota_kirim ) AS kota_kirim,#ROUND(IFNULL(i.tonase,0),2)
        0.00 AS tonase,
        g.nama_sales AS nama_sales2,
        ifnull( count_cetak_ulang, 0 )+ 1 AS jml_cetak,
    IF
        ( l.kode_so IS NULL, IF ( a.batal = 'N', 'Terbuka', 'Batal' ), 'Tertutup' ) AS status_bpb 
    FROM
        tb_m_bpb_mbl_group a
        LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        LEFT JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
        LEFT JOIN tb_m_termin d ON d.kode_termin = a.kode_termin
        LEFT JOIN tb_m_sales g ON g.kode_sales = a.kode_sales
        LEFT JOIN tb_m_so l ON l.no_reff = a.no_bpb 
    WHERE
   `;
    if (param2 !== "all") {
        var param2Modified = `AND "${param2} 23:59:59" `;
    } else {
        var param2Modified = `AND "${moment().format("YYYY-MM-DD")} 23:59:59"`;
    }
    if (param1 !== "all") {
        conditions.push(`( a.tgl_bpb BETWEEN "${param1}" ${param2Modified})`);
    } else {
        conditions.push(`( a.tgl_bpb BETWEEN "2000-01-01" ${param2Modified}")`);
    }
    if (param3 !== "all") {
        conditions.push(`IF
        ( l.kode_so IS NULL, IF ( a.batal = "N", "0", "1" ), "2" )= "${param3}"`);
    }
    if (param4 !== "all") {
        conditions.push(
            `( IF ( l.kode_so IS NULL, IF ( a.batal = 'N', 'Terbuka', 'Batal' ), 'Tertutup' )) = '${param4}'`
        );
    }
    if (!conditions.length) {
        selectSql += "1"; // If all parameters are 'all', then query for all records
    } else {
        selectSql += conditions.join(" AND ");
    }
    selectSql += `
    LIMIT ${param5}`;

    return dbEnt.query(selectSql);
};

const getHeaderSO = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.*,
        b.tipe,
        b.kelas,
        b.aktif,
        b.harga_def,
        b.diskon_def,
        b.kode_pajak,
        b.beban_dikirim,
        b.beban_diambil,
        c.nama_relasi,
        c.alamat,
        d.nama_termin,
        d.hari,
        d.persen,
        d.tempo,
        d.cod,
        tc.tempo AS tempo_customer,
        e.nilai AS nilai_pajak,
        f.nama_sales,
        f.hp2 AS wa_sales,#ak.nama_kirim, ak.kirim1, ak.kirim2, ak.kirim3, ak.kirim4, ak.biaya,
        IFNULL(
            ak.nama_kirim,
        CONCAT( g.kode_wilayah, ' ', g.kecamatan )) AS nama_kirim,
        IFNULL( g.kirim1, ak.kirim1 ) AS kirim1,
        IFNULL( g.kirim2, ak.kirim2 ) AS kirim2,
        IFNULL( g.kirim3, ak.kirim3 ) AS kirim3,
        IFNULL( g.kirim4, ak.kirim4 ) AS kirim4,
        IFNULL( g.biaya, ak.biaya ) AS biaya,
        aj.nama_jual,
        0.00 AS modmin,
        0.00 AS modasar,
        0.00 AS margin1,
        0.00 AS margin2,
        0.00 AS margin3,
        0.00 AS margin4,
        0.00 AS margin5 
    FROM
        tb_m_so a
        LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        LEFT JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
        LEFT JOIN tb_m_termin d ON d.kode_termin = a.kode_termin
        LEFT JOIN tb_m_pajak e ON e.kode_pajak = b.kode_pajak
        LEFT JOIN tb_m_sales f ON f.kode_sales = a.kode_sales
        LEFT JOIN tb_m_areakirim ak ON ak.kode_kirim = a.kode_kirim
        LEFT JOIN tb_m_areajual aj ON aj.kode_jual = a.kode_jual
        LEFT JOIN tb_m_termin tc ON tc.kode_termin = b.kode_termin
        LEFT JOIN tb_m_wilayah g ON g.kode_wilayah = a.kode_wilayah 
    WHERE
        a.kode_so ='${param1}'
   `;
    return dbEnt.query(selectSql);
};
const getDetailSO = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        *,
        0.00 AS hms1,
        0.00 AS hms2,
        0.00 AS hms3,
        0.00 AS hms4,
        0.00 AS hms5,
        minimal AS hms,
        0.00 AS modmin,
        0.00 AS modasar,
        0.00 AS margin1,
        0.00 AS margin2,
        0.00 AS margin3,
        0.00 AS margin4,
        0.00 AS margin5 
    FROM
        (
        SELECT
    /*  a.*,*/
            a.kode_so,
            a.id_so,
            a.kode_item,
            a.diskripsi,
            a.satuan,
            a.qty,
            a.sat_std,
            a.qty_std,
            a.qty_sisa,
            a.qty_sisa_po,
            a.kode_mu,
            a.kurs,
            a.kurs_pajak,
            a.harga_mu,
            a.diskon,
            a.diskon_mu,
            a.potongan_mu,
            a.kode_pajak,
            a.pajak,
            a.include,
            a.pajak_mu,
            a.jumlah_mu,
            a.jumlah_rp,#a.berat,
            a.kode_dept,
            a.kode_kerja,
            a.qty_batal,
            a.kode_fpb,
            a.id_fpb,
            a.kode_fpac,
            a.id_fpac,#a.berat_kontrak
            a.qty_sisa + a.qty_std AS sisa,
            b.no_item,#b.kode_item,
    /*  IF(f.tipe='grup',udf_hppgudang(a.kode_item,e.tgl_so,"%%"),
        IF(IFNULL(b.min_kredit,0)>0,  
        GREATEST(b.min_kredit,udf_hppgudang(a.kode_item,e.tgl_so, "%%")),
        udf_hppgudang(a.kode_item,e.tgl_so, "%%")
        )
    ) */
            IFNULL( b.min_kredit, 0 ) AS harga_min,
            c.nama_dept,
            d.nama_kerja,
        IF
            (
                TRIM(
                IFNULL( b.nama_cetak, '' ))<> '',
                b.nama_cetak,
            IF
            ( TRIM( IFNULL( a.diskripsi, '' ))<> '', a.diskripsi, b.nama_item )) AS nama_cetak,
            b.grp,
            b.kustom10,
    /*  IFNULL(b.berat,0) berat, */
            udf_berat_item ( a.kode_item, 0 ) AS berat,
            udf_berat_item ( a.kode_item,- 1 ) AS berat_kontrak,
            b.franco,
            b.tempo_supp,
            b.marginonly,
            b.harga5,
            b.margin,
            b.ambil1,
            b.ambil2,
            ak.kirim1,
            ak.kirim2,
            ak.kirim3,
            ak.kirim4,
            b.min_qty,
            b.pot_qty,
            b.potkg_qty,
            b.min_qty2,
            b.pot_qty2,
            b.potkg_qty2,
            b.berlaku_ms,
            b.bunga,
    /*  IF(IFNULL(b.harga5,0)>0, b.harga5 + ((b.margin/100) * b.harga5),0) +
    IF(e.cara_kirim='KG',
        IF(b.franco='Y',
            ak.kirim3*IFNULL(b.berat,0),
            ak.kirim1*IFNULL(b.berat,0)), 
        IF(e.cara_kirim='KP',
        IF(b.franco='Y',
        ak.kirim4*IFNULL(b.berat,0),
        ak.kirim2*IFNULL(b.berat,0)), 
        IF(e.cara_kirim='AG',b.ambil1*IFNULL(b.berat,0), 
        IF(e.cara_kirim='AP',b.ambil2*IFNULL(b.berat,0), 0)))) +
    IF(a.qty_std>=b.min_qty,b.pot_qty*-1,0) +
    IF(a.qty_std>=b.min_qty,(b.potkg_qty*IFNULL(b.berat,0))*-1,0) +
    (((b.bunga/30)*IF(t.tempo-b.tempo_supp<0,0,t.tempo-b.tempo_supp))/100)*IFNULL(b.harga5,0) */
            udf_harga_minimal_standar (
                e.tgl_so,
                a.kode_item,
                udf_berat_item ( a.kode_item, 0 ),
                0.1,
                t.tempo,
                e.kode_cust,
                e.kode_kirim,
                e.cara_kirim 
            ) AS minimal,
            a.harga_pokok,#IF(IFNULL(a.harga_pokok,0)>0,a.harga_pokok,b.hpp) AS hpp
    #udf_hppgudang(a.kode_item,e.tgl_so,"%%") AS hpp
            b.hpp 
        FROM
            tb_d_so a
            LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
            LEFT OUTER JOIN tb_m_dept c ON c.kode_dept = a.kode_dept
            LEFT OUTER JOIN tb_m_kerja d ON d.kode_kerja = a.kode_kerja
            LEFT JOIN tb_m_so e ON ( e.kode_so = a.kode_so )
            LEFT JOIN tb_m_cust f ON ( f.kode_cust = e.kode_cust )
            LEFT JOIN tb_m_termin t ON ( t.kode_termin = e.kode_termin )
            LEFT JOIN tb_m_areakirim ak ON ( ak.kode_kirim = e.kode_kirim ) 
        WHERE
        a.kode_so ='${param1}'
        ) a
   `;
    return dbEnt.query(selectSql);
};

const postSimpanSO = async (dbEnt, body, pUcode) => {
    let connection;
    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();
        const sqlQueryHeader = `
        INSERT INTO tb_m_so (
            kode_so,
            no_so,
            tgl_so,
            no_reff,
            kode_sales,
            kode_cust,
            alamat_kirim,
            via,
            fob,
            kode_termin,
            kode_mu,
            kurs,
            kurs_pajak,
            kena_pajak,
            diskon_dok,
            total_mu,
            diskon_dok_mu,
            total_diskon_mu,
            total_pajak_mu,
            kirim_mu,
            netto_mu,
            total_rp,
            diskon_dok_rp,
            total_diskon_rp,
            total_pajak_rp,
            kirim_rp,
            netto_rp,
            total_berat,
            tutup,
            keterangan,
            status,
            approval,
            tgl_approval,
            userid,
            tgl_update,
            tgl_jatuh_tempo,
            tgl_BPB,
            tgl_dikirim,
            kirim_langsung,
            cara_kirim,
            kode_kirim,
            kode_jual,
            status_kirim,
            no_sjpabrik,
            tgl_sjpabrik,
            tgl_sjfax,
            nota,
            keterangan_batal,
            fdo,
            komplit,
            fbm,
            total_berat_kontrak,
            userid_approval,
            cetak_tunai,
            kode_wilayah 
        )
        VALUES
            (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const headerValues = [
            pUcode,
            "no_so",
            "tgl_so",
            "no_reff",
            "kode_sales",
            "kode_cust",
            "alamat_kirim",
            "via",
            "fob",
            "kode_termin",
            "kode_mu",
            "kurs",
            "kurs_pajak",
            "kena_pajak",
            "diskon_dok",
            "total_mu",
            "diskon_dok_mu",
            "total_diskon_mu",
            "total_pajak_mu",
            "kirim_mu",
            "netto_mu",
            "total_rp",
            "diskon_dok_rp",
            "total_diskon_rp",
            "total_pajak_rp",
            "kirim_rp",
            "netto_rp",
            "total_berat",
            "tutup",
            "keterangan",
            "status",
            "approval",
            "tgl_approval",
            "userid",
            "tgl_update",
            "tgl_jatuh_tempo",
            "tgl_BPB",
            "tgl_dikirim",
            "kirim_langsung",
            "cara_kirim",
            "kode_kirim",
            "kode_jual",
            "status_kirim",
            "no_sjpabrik",
            "tgl_sjpabrik",
            "tgl_sjfax",
            "nota",
            "keterangan_batal",
            "fdo",
            "komplit",
            "fbm",
            "total_berat_kontrak",
            "userid_approval",
            "cetak_tunai",
            "kode_wilayah",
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
            const sqlQueryDetail = `
            INSERT INTO tb_d_so (
                kode_so,
                id_so,
                kode_item,
                diskripsi,
                satuan,
                qty,
                sat_std,
                qty_std,
                qty_sisa,
                qty_sisa_po,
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
                kode_kerja,
                qty_batal,
                berat_kontrak,
                harga_pokok 
            )
            VALUES
                (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            const detailValues = [
                pUcode,
                "id_so",
                "kode_item",
                "diskripsi",
                "satuan",
                "qty",
                "sat_std",
                "qty_std",
                "qty_sisa",
                "qty_sisa_po",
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
                "qty_batal",
                "berat_kontrak",
                "harga_pokok",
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
const getOverQTYSO = async (ent, param1, param2, param3, param4) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    if (param2 !== "all") {
        var param2Modified = param2;
    } else {
        var param2Modified = moment().format("YYYY-MM-DD HH:mm:ss");
    }
    if (param3 !== "all") {
        var param3Modified = param3;
    } else {
        var param3Modified = "%%";
    }
    const selectSql = `
    SELECT
        udf_mutasi_stok_jual ('${param1}', '${param2Modified}', '${param3Modified}','${param4}' ) AS stok
   `;
    return dbEnt.query(selectSql);
};
const getSOListDetailBPB = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.*,
        a.nama_item AS deskripsi,
        "" AS satuan,
        "" AS sat_std,
        qty AS qty_std,
        a.harga AS qty_sisa,
        qty AS qty_sisa_po,
        a.total AS ddo,
        e.kode_mu,
        1.00 AS kurs,
        1.00 AS kurs_pajak,
        a.harga AS harga_mu,
        "" AS diskon,
        0.0000 AS diskon_mu,
        0.0000 AS potongan_mu,
        "N" AS kode_pajak,
        0.00 AS pajak,
        "N" AS include,
        0.0000 AS pajak_mu,
        a.total AS jumlah_mu,
        a.total AS jumlah_rp,
        "DP0000000001" AS kode_dept,
        0.0000 AS berat,
        NULL AS kode_kerja,
    IF
        ( c.batal = "Y", qty, 0.00 ) AS qty_batal,
        c.kode_cust,
        "" AS no_item,
        "" AS kode_item,
        "" AS kode_item_1 
    FROM
        tb_d_bpb_mbl_group a
        LEFT JOIN tb_m_bpb_mbl_group c ON c.kode_bpb = a.kode_bpb
        LEFT JOIN tb_m_cust e ON e.kode_cust = c.kode_cust -- LEFT JOIN tb_m_item b ON b.kode_item = a.kode_item -- Perlu diaktifkan jika digunakan
        LEFT JOIN tb_m_so s ON s.no_reff = c.no_bpb 
    WHERE
        a.kode_bpb = "${param1}";
   `;
    return dbEnt.query(selectSql);
};

const getCekBatasBayar = async (ent, param1, param2, param3) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const selectSqlA = `
    SELECT
        * 
    FROM
        (
        SELECT DISTINCT
            m.kode_fj,
            m.no_fj,
            m.tgl_fj,
            m.kode_cust,
            r.nama_relasi,
            ROUND((
                    IFNULL( m.netto_mu, 0 ) - IFNULL( m.uang_muka_mu, 0 ) - IFNULL( m.memo_mu, 0 ) - IFNULL( m.lunas_mu, 0 )) * m.kurs,
                2 
            ) AS sisa,
            ADDDATE( DATE ( m.tgl_trxfj ), INTERVAL t.tempo DAY ) AS jatuh_tempo,
            TIMESTAMPDIFF(
                DAY,
                DATE (
                NOW()),
            DATE ( m.tgl_trxfj )) * - 1 AS umur,
            (
                TIMESTAMPDIFF(
                    DAY,
                    DATE (
                    NOW()),
                ADDDATE( DATE ( m.tgl_trxfj ), INTERVAL t.tempo DAY ))) * - 1 AS od,
            t.tempo 
        FROM
            tb_m_fj m
            LEFT OUTER JOIN tb_m_cust s ON s.kode_cust = m.kode_cust
            LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
            LEFT OUTER JOIN tb_m_termin t ON t.kode_termin = m.kode_termin 
        WHERE
            m.kode_cust = '${param2}' 
        HAVING
            sisa > 0 
            AND od > 0 
        ) a 
    ORDER BY
        nama_relasi,
        jatuh_tempo;
   `;
    const selectSqlB = `
    SELECT
        * 
    FROM
        (
        SELECT
            b.*,
            i.grp,
            i.kustom10,
            IFNULL(
                (
                SELECT
                    batas_bayar 
                FROM
                    tb_m_insentif 
                WHERE
                    grp_item = i.grp 
                    AND kel_item = i.kustom10 
                    AND tanggal <= '${param3}' 
                ORDER BY
                    tanggal DESC 
                    LIMIT 1 
                ),
                b.od 
            ) AS batas 
        FROM
            (
            SELECT
                * 
            FROM
                (
                SELECT DISTINCT
                    m.kode_fj,
                    m.no_fj,
                    m.tgl_fj,
                    m.kode_cust,
                    r.nama_relasi,
                    ROUND((
                            IFNULL( m.netto_mu, 0 ) - IFNULL( m.uang_muka_mu, 0 ) - IFNULL( m.memo_mu, 0 ) - IFNULL( m.lunas_mu, 0 )) * m.kurs,
                        2 
                    ) AS sisa,
                    ADDDATE( DATE ( m.tgl_trxfj ), INTERVAL t.tempo DAY ) AS jatuh_tempo,
                    TIMESTAMPDIFF(
                        DAY,
                        DATE (
                        NOW()),
                    DATE ( m.tgl_trxfj )) * - 1 AS umur,
                    (
                        TIMESTAMPDIFF(
                            DAY,
                            DATE (
                            NOW()),
                        ADDDATE( DATE ( m.tgl_trxfj ), INTERVAL t.tempo DAY ))) * - 1 AS od,
                    t.tempo 
                FROM
                    tb_m_fj m
                    LEFT OUTER JOIN tb_m_cust s ON s.kode_cust = m.kode_cust
                    LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
                    LEFT OUTER JOIN tb_m_termin t ON t.kode_termin = m.kode_termin 
                ) a 
            WHERE
                a.sisa > 0 
                AND a.kode_cust = '${param2}' 
            ORDER BY
                a.nama_relasi,
                a.jatuh_tempo 
            ) b
            LEFT OUTER JOIN tb_d_fj d ON d.kode_fj = b.kode_fj
            LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
        GROUP BY
            kode_fj 
        ) c 
    WHERE
        umur > batas;
   `;
    if (param1 === "Y") {
        return dbEnt.query(selectSqlA);
    }
    if (param1 === "N") {
        return dbEnt.query(selectSqlB);
    }
};
const getCekBatasBayarKatagori = async (ent, param1, param2, param3, param4) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        batas_bayar 
    FROM
        tb_m_insentif 
    WHERE
        grp_item = '${param1}' 
        AND kel_item = '${param2}' 
        AND tanggal <= '${param3}' 
    ORDER BY
        tanggal DESC 
        LIMIT ${param4}
   `;
    return dbEnt.query(selectSql);
};
const getCekCustOver75 = async (ent, param1, param2) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    if (param1 === "Y") {
        const selectSqlA = `
    SELECT
        * 
    FROM
        (
        SELECT DISTINCT
            m.kode_fj,
            m.no_fj,
            m.tgl_fj,
            m.kode_cust,
            r.nama_relasi,
            (
            IFNULL( m.netto_mu, 0 ) - IFNULL( m.uang_muka_mu, 0 ) - IFNULL( m.memo_mu, 0 ) - IFNULL( m.lunas_mu, 0 )) * m.kurs AS sisa,
            ADDDATE( DATE ( m.tgl_trxfj ), INTERVAL t.tempo DAY ) AS jatuh_tempo,
            TIMESTAMPDIFF(
                DAY,
                DATE (
                NOW()),
            DATE ( m.tgl_trxfj )) * - 1 AS umur,
            (
                TIMESTAMPDIFF(
                    DAY,
                    DATE (
                        NOW()),(
                    ADDDATE( DATE ( m.tgl_trxfj ), INTERVAL t.tempo DAY ))))*- 1 AS od,
            t.tempo 
        FROM
            tb_m_fj m
            LEFT OUTER JOIN tb_m_cust s ON s.kode_cust = m.kode_cust
            LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
            LEFT OUTER JOIN tb_m_termin t ON t.kode_termin = m.kode_termin 
        WHERE
            m.kode_cust = "${param2}" 
        HAVING
            sisa > 0 
            AND od > 0 
        ) a 
    ORDER BY
        nama_relasi,
        jatuh_tempo
        
   `;
        return dbEnt.query(selectSqlA);
    }
    if (param1 === "N") {
        const selectSqlB = `
        SELECT
            * 
        FROM
            (
            SELECT
                b.*,
                i.grp,
                i.kustom10,
                IFNULL(
                    (
                    SELECT
                        batas_bayar 
                    FROM
                        tb_m_insentif 
                    WHERE
                        grp_item = i.grp 
                        AND kel_item = i.kustom10 
                        AND tanggal <= Now() 
                    ORDER BY
                        tanggal DESC 
                        LIMIT 1 
                    ),
                    b.od 
                ) AS batas 
            FROM
                (
                SELECT
                    * 
                FROM
                    (
                    SELECT DISTINCT
                        m.kode_fj,
                        m.no_fj,
                        m.tgl_fj,
                        m.kode_cust,
                        r.nama_relasi,
                        (
                        IFNULL( m.netto_mu, 0 ) - IFNULL( m.uang_muka_mu, 0 ) - IFNULL( m.memo_mu, 0 ) - IFNULL( m.lunas_mu, 0 )) * m.kurs AS sisa,
                        ADDDATE( DATE ( m.tgl_trxfj ), INTERVAL t.tempo DAY ) AS jatuh_tempo,
                        TIMESTAMPDIFF(
                            DAY,
                            DATE (
                            NOW()),
                        DATE ( m.tgl_trxfj )) * - 1 AS umur,
                        (
                            TIMESTAMPDIFF(
                                DAY,
                                DATE (
                                    NOW()),(
                                ADDDATE( DATE ( m.tgl_trxfj ), INTERVAL t.tempo DAY ))))*- 1 AS od,
                        t.tempo 
                    FROM
                        tb_m_fj m
                        LEFT OUTER JOIN tb_m_cust s ON s.kode_cust = m.kode_cust
                        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
                        LEFT OUTER JOIN tb_m_termin t ON t.kode_termin = m.kode_termin 
                    ) a 
                WHERE
                    a.sisa > 0 
                    AND a.kode_cust = "${param2}" 
                ORDER BY
                    a.nama_relasi,
                    a.jatuh_tempo 
                ) b
                LEFT OUTER JOIN tb_d_fj d ON d.kode_fj = b.kode_fj
                LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
            GROUP BY
                kode_fj 
            ) c 
        WHERE
            umur > batas
        `;
        return dbEnt.query(selectSqlB);
    }
};
const patchUpdateCustNonAktif = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Eksekusi query header di sini menggunakan connection
        const SqlQueryHeader = `
        UPDATE tb_m_cust 
        SET aktif = "${body.aktif}" 
        WHERE
            kode_cust = "${body.kode_cust}" 
            AND kelas <> "${body.kelas}"`;

        const headerResult = await connection.query(SqlQueryHeader);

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
const patchUpdateBatalBPB = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Eksekusi query header di sini menggunakan connection
        const SqlQueryHeader = `
        UPDATE tb_m_bpb_mbl_group 
        SET batal = "${body.batal}",
        app_batal = "${body.app_batal}",
        filegambar_batal = "${body.filegambar_batal}" 
        WHERE
            kode_bpb = "${body.kode_bpb}"`;

        const headerResult = await connection.query(SqlQueryHeader);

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
const getPreviewBPBImgae = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.batal,
        a.app_batal,
        a.filegambar_batal AS nama_file 
    FROM
        tb_m_bpb_mbl_group a 
    WHERE
        kode_bpb = '${param1}'
   `;
    return dbEnt.query(selectSql);
};

const getCekUangMuka = async (ent, param1, param2) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT udf_saldo_uangmukajual ( "${param1}", "${param2}" ) AS saldo
   `;
    return dbEnt.query(selectSql);
};
const getDetailDokSO = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT a.*, a.qty_std-a.qty_sisa-a.qty_batal AS ddo, c.kode_cust, b.no_item,b.kode_item 
    FROM tb_d_so a 
    LEFT OUTER JOIN tb_m_so c ON c.kode_so=a.kode_so 
    LEFT OUTER JOIN tb_m_cust e ON e.kode_cust=c.kode_cust 
    LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item 
    WHERE  a.kode_so= "${param1}"
   `;
    return dbEnt.query(selectSql);
};

const getListMasterSO = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.*,
        b.tipe,
        b.kelas,
        b.aktif,
        b.harga_def,
        b.diskon_def,
        b.kode_pajak,
        b.beban_dikirim,
        b.beban_diambil,
        c.nama_relasi,
        c.alamat,
        d.nama_termin,
        d.hari,
        d.persen,
        d.tempo,
        d.cod,
        tc.tempo AS tempo_customer,
        e.nilai AS nilai_pajak,
        f.nama_sales,
        f.hp2 AS wa_sales,#ak.nama_kirim, ak.kirim1, ak.kirim2, ak.kirim3, ak.kirim4, ak.biaya,
        IFNULL(
            ak.nama_kirim,
        CONCAT( g.kode_wilayah, ' ', g.kecamatan )) AS nama_kirim,
        IFNULL( g.kirim1, ak.kirim1 ) AS kirim1,
        IFNULL( g.kirim2, ak.kirim2 ) AS kirim2,
        IFNULL( g.kirim3, ak.kirim3 ) AS kirim3,
        IFNULL( g.kirim4, ak.kirim4 ) AS kirim4,
        IFNULL( g.biaya, ak.biaya ) AS biaya,
        aj.nama_jual,
        0.00 AS modmin,
        0.00 AS modasar,
        0.00 AS margin1,
        0.00 AS margin2,
        0.00 AS margin3,
        0.00 AS margin4,
        0.00 AS margin5 
    FROM
        tb_m_so a
        LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        LEFT JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
        LEFT JOIN tb_m_termin d ON d.kode_termin = a.kode_termin
        LEFT JOIN tb_m_pajak e ON e.kode_pajak = b.kode_pajak
        LEFT JOIN tb_m_sales f ON f.kode_sales = a.kode_sales
        LEFT JOIN tb_m_areakirim ak ON ak.kode_kirim = a.kode_kirim
        LEFT JOIN tb_m_areajual aj ON aj.kode_jual = a.kode_jual
        LEFT JOIN tb_m_termin tc ON tc.kode_termin = b.kode_termin
        LEFT JOIN tb_m_wilayah g ON g.kode_wilayah = a.kode_wilayah 
    WHERE
        a.kode_so = "${param1}"
   `;
    return dbEnt.query(selectSql);
};
const getListDetailSO = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        *,
        0.00 AS hms1,
        0.00 AS hms2,
        0.00 AS hms3,
        0.00 AS hms4,
        0.00 AS hms5,
        minimal AS hms,
        0.00 AS modmin,
        0.00 AS modasar,
        0.00 AS margin1,
        0.00 AS margin2,
        0.00 AS margin3,
        0.00 AS margin4,
        0.00 AS margin5 
    FROM
        (
        SELECT
    /*  a.*,*/
            a.kode_so,
            a.id_so,
            a.kode_item,
            a.diskripsi,
            a.satuan,
            a.qty,
            a.sat_std,
            a.qty_std,
            a.qty_sisa,
            a.qty_sisa_po,
            a.kode_mu,
            a.kurs,
            a.kurs_pajak,
            a.harga_mu,
            a.diskon,
            a.diskon_mu,
            a.potongan_mu,
            a.kode_pajak,
            a.pajak,
            a.include,
            a.pajak_mu,
            a.jumlah_mu,
            a.jumlah_rp,#a.berat,
            a.kode_dept,
            a.kode_kerja,
            a.qty_batal,
            a.kode_fpb,
            a.id_fpb,
            a.kode_fpac,
            a.id_fpac,#a.berat_kontrak
            a.qty_sisa + a.qty_std AS sisa,
            b.no_item,#b.kode_item,
    /*  IF(f.tipe='grup',udf_hppgudang(a.kode_item,e.tgl_so,"%%"),
        IF(IFNULL(b.min_kredit,0)>0,  
        GREATEST(b.min_kredit,udf_hppgudang(a.kode_item,e.tgl_so, "%%")),
        udf_hppgudang(a.kode_item,e.tgl_so, "%%")
        )
    ) */
            IFNULL( b.min_kredit, 0 ) AS harga_min,
            c.nama_dept,
            d.nama_kerja,
        IF
            (
                TRIM(
                IFNULL( b.nama_cetak, '' ))<> '',
                b.nama_cetak,
            IF
            ( TRIM( IFNULL( a.diskripsi, '' ))<> '', a.diskripsi, b.nama_item )) AS nama_cetak,
            b.grp,
            b.kustom10,
    /*  IFNULL(b.berat,0) berat, */
            udf_berat_item ( a.kode_item, 0 ) AS berat,
            udf_berat_item ( a.kode_item,- 1 ) AS berat_kontrak,
            b.franco,
            b.tempo_supp,
            b.marginonly,
            b.harga5,
            b.margin,
            b.ambil1,
            b.ambil2,
            ak.kirim1,
            ak.kirim2,
            ak.kirim3,
            ak.kirim4,
            b.min_qty,
            b.pot_qty,
            b.potkg_qty,
            b.min_qty2,
            b.pot_qty2,
            b.potkg_qty2,
            b.berlaku_ms,
            b.bunga,
    /*  IF(IFNULL(b.harga5,0)>0, b.harga5 + ((b.margin/100) * b.harga5),0) +
    IF(e.cara_kirim='KG',
        IF(b.franco='Y',
            ak.kirim3*IFNULL(b.berat,0),
            ak.kirim1*IFNULL(b.berat,0)), 
        IF(e.cara_kirim='KP',
        IF(b.franco='Y',
        ak.kirim4*IFNULL(b.berat,0),
        ak.kirim2*IFNULL(b.berat,0)), 
        IF(e.cara_kirim='AG',b.ambil1*IFNULL(b.berat,0), 
        IF(e.cara_kirim='AP',b.ambil2*IFNULL(b.berat,0), 0)))) +
    IF(a.qty_std>=b.min_qty,b.pot_qty*-1,0) +
    IF(a.qty_std>=b.min_qty,(b.potkg_qty*IFNULL(b.berat,0))*-1,0) +
    (((b.bunga/30)*IF(t.tempo-b.tempo_supp<0,0,t.tempo-b.tempo_supp))/100)*IFNULL(b.harga5,0) */
            udf_harga_minimal_standar (
                e.tgl_so,
                a.kode_item,
                udf_berat_item ( a.kode_item, 0 ),
                0.1,
                t.tempo,
                e.kode_cust,
                e.kode_kirim,
                e.cara_kirim 
            ) AS minimal,
            a.harga_pokok,#IF(IFNULL(a.harga_pokok,0)>0,a.harga_pokok,b.hpp) AS hpp
    #udf_hppgudang(a.kode_item,e.tgl_so,"%%") AS hpp
            b.hpp 
        FROM
            tb_d_so a
            LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
            LEFT OUTER JOIN tb_m_dept c ON c.kode_dept = a.kode_dept
            LEFT OUTER JOIN tb_m_kerja d ON d.kode_kerja = a.kode_kerja
            LEFT JOIN tb_m_so e ON ( e.kode_so = a.kode_so )
            LEFT JOIN tb_m_cust f ON ( f.kode_cust = e.kode_cust )
            LEFT JOIN tb_m_termin t ON ( t.kode_termin = e.kode_termin )
            LEFT JOIN tb_m_areakirim ak ON ( ak.kode_kirim = e.kode_kirim ) 
        WHERE
        a.kode_so ="${param1}"
        ) a
   `;
    return dbEnt.query(selectSql);
};

const postBatalODSO = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Eksekusi query header di sini menggunakan connection
        const SqlQueryHeader = `
       UPDATE tb_d_so SET qty_batal=IFNULL(qty_batal,0)+IFNULL(qty_sisa,0), qty_sisa=0
            WHERE kode_so="${body.kode_so}"  `;

        const headerResult = await connection.query(SqlQueryHeader);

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
const postUpdateAppBatalODSO = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Eksekusi query header di sini menggunakan connection
        const SqlQueryHeader = `
       UPDATE tb_m_so SET approval=0
          WHERE kode_so="${body.kode_so}"`;

        const headerResult = await connection.query(SqlQueryHeader);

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
const postUpdateAlasanBatalODSO = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Eksekusi query header di sini menggunakan connection
        const SqlQueryHeader = `
            UPDATE tb_m_so SET status = "${body.status}", keterangan_batal="${body.alasan_batal}"
          WHERE kode_so="${body.kode_so}"`;

        const headerResult = await connection.query(SqlQueryHeader);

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
const postUpdateKembalikanBatalODSO = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Eksekusi query header di sini menggunakan connection
        const SqlQueryHeader = `
        UPDATE tb_d_so 
        SET qty_sisa = IFNULL( qty_sisa, 0 )+ IFNULL( qty_batal, 0 ),
        qty_batal = 0 
        WHERE
            kode_so = "${body.kode_so}"`;

        const headerResult = await connection.query(SqlQueryHeader);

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

const getPrintDaftarSO = async (ent, param1, param2) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.*,
        concat( a.no_so, " [", a.STATUS, "]" ) AS noSo,
        b.nama_sales,
        concat( "[ ", c.no_cust, " ]", " - ", r.nama_relasi ) AS customer,
        c.no_cust,
        r.nama_relasi,
        t.nama_termin 
    FROM
        tb_m_so a
        LEFT OUTER JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
        LEFT OUTER JOIN tb_m_termin t ON t.kode_termin = a.kode_termin 
    WHERE
        a.tgl_so BETWEEN "${param1}" 
        AND "${param2} 23:59:59" 
    ORDER BY
        no_so DESC
   `;
    return dbEnt.query(selectSql);
};

const patchUpdateSO = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        // Delete detail SO berdasarkan kode SO
        const SqlDeleteDetail = `DELETE FROM tb_d_so WHERE kode_so = '${body.kode_so}'`;
        const deleteResult = await connection.query(SqlDeleteDetail);
        if (!deleteResult) {
            throw new Error("Gagal menghapus detail");
        }

        // Update header SO
        const SqlQueryHeader = `
        UPDATE tb_m_so 
        SET 
        kode_so = ?,
        no_so = ?,
        tgl_so = ?,
        no_reff = ?,
        kode_sales = ?,
        kode_cust = ?,
        alamat_kirim = ?,
        via = ?,
        fob = ?,
        kode_termin = ?,
        kode_mu = ?,
        kurs = ?,
        kurs_pajak = ?,
        kena_pajak = ?,
        diskon_dok = ?,
        total_mu = ?,
        diskon_dok_mu = ?,
        total_diskon_mu = ?,
        total_pajak_mu = ?,
        kirim_mu = ?,
        netto_mu = ?,
        total_rp = ?,
        diskon_dok_rp = ?,
        total_diskon_rp = ?,
        total_pajak_rp = ?,
        kirim_rp = ?,
        netto_rp = ?,
        total_berat = ?,
        tutup = ?,
        keterangan = ?,
        STATUS = ?,
        approval = ?,
        tgl_approval = ?,
        userid = ?,
        tgl_update = ?,
        tgl_jatuh_tempo = ?,
        tgl_BPB = ?,
        tgl_dikirim = ?,
        kirim_langsung = ?,
        cara_kirim = ?,
        kode_kirim = ?,
        kode_jual = ?,
        status_kirim = ?,
        no_sjpabrik = ?,
        tgl_sjpabrik = ?,
        tgl_sjfax = ?,
        nota = ?,
        keterangan_batal = ?,
        fdo = ?,
        komplit = ?,
        fbm = ?,
        total_berat_kontrak = ?,
        userid_approval = ?,
        cetak_tunai = ?,
        kode_wilayah = ? 
        WHERE
            kode_so = ?
    `;

        const headerValues = [
            "kode_so",
            "no_so",
            "tgl_so",
            "no_reff",
            "kode_sales",
            "kode_cust",
            "alamat_kirim",
            "via",
            "fob",
            "kode_termin",
            "kode_mu",
            "kurs",
            "kurs_pajak",
            "kena_pajak",
            "diskon_dok",
            "total_mu",
            "diskon_dok_mu",
            "total_diskon_mu",
            "total_pajak_mu",
            "kirim_mu",
            "netto_mu",
            "total_rp",
            "diskon_dok_rp",
            "total_diskon_rp",
            "total_pajak_rp",
            "kirim_rp",
            "netto_rp",
            "total_berat",
            "tutup",
            "keterangan",
            "STATUS",
            "approval",
            "tgl_approval",
            "userid",
            "tgl_update",
            "tgl_jatuh_tempo",
            "tgl_BPB",
            "tgl_dikirim",
            "kirim_langsung",
            "cara_kirim",
            "kode_kirim",
            "kode_jual",
            "status_kirim",
            "no_sjpabrik",
            "tgl_sjpabrik",
            "tgl_sjfax",
            "nota",
            "keterangan_batal",
            "fdo",
            "komplit",
            "fbm",
            "total_berat_kontrak",
            "userid_approval",
            "cetak_tunai",
            "kode_wilayah",
            "kode_so",
        ]; // Memetakan nilai-nilai untuk header SO
        const headerValuesMapped = headerValues.map((a) => {
            return body[a] !== undefined ? body[a] : null;
        });
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
        if (headerResult.affectedRows === 0) {
            throw new Error("Gagal memperbarui header SO");
        }

        // Iterasi untuk menyimpan setiap detail SO
        for (const detail of body.detail) {
            const SqlQueryDetail = `
            INSERT INTO tb_d_so (
                kode_so,
                id_so,
                kode_item,
                diskripsi,
                satuan,
                qty,
                sat_std,
                qty_std,
                qty_sisa,
                qty_sisa_po,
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
                kode_kerja,
                qty_batal,
                berat_kontrak,
                harga_pokok 
            )
            VALUES
                (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const detailValues = [
                "kode_so",
                "id_so",
                "kode_item",
                "diskripsi",
                "satuan",
                "qty",
                "sat_std",
                "qty_std",
                "qty_sisa",
                "qty_sisa_po",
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
                "qty_batal",
                "berat_kontrak",
                "harga_pokok",
            ];
            const detailValuesMapped = detailValues.map((a) => {
                return detail[a] !== undefined ? detail[a] : null;
            });
            const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);
            if (detailResult.affectedRows === 0) {
                throw new Error("Gagal menyimpan detail SO");
            }
        }

        // Iterasi untuk menyimpan setiap detail jurnal SO

        await connection.commit();
        return {
            success: true,
            message: "Data SO berhasil diperbarui.",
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

const getQuModalSO = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const setTanggal = `SET @pTanggal = :Tanggal;`;
    const setKodeItem = `SET @pKodeItem = :KodeItem;`;
    const setBerat = `SET @pBerat = :Berat;`;
    const setToleransi = `SET @pToleransi = :Toleransi;`;
    const setTempo = `SET @pTempo = :Tempo;`;
    const setKodeCustomer = `SET @pKodeCustomer = :KodeCustomer;`;
    const setKodeKirim = `SET @pKodeKirim = :KodeKirim;`;
    const setCaraKirim = `SET @pCaraKirim = :CaraKirim;`;
    const setBeratMember = `SET @pBeratMember = udf_gethms_member_berat(@pTanggal,@pKodeCustomer,@pToleransi);`;

    const sqlQuery = `#Ketentuan penamabahan biaya pengiriman sesuai area pengiriman
        #Dikirim (Gudang) = KG = Franco tb_m_areakirim.kirim3 / Loco tb_m_areakirim.kirim1 
        #Dikirim Langsung (Pabrik) = KP = Franco tb_m_areakirim.kirim4 / Loco tb_m_areakirim.kirim2 
        #Ambil Sendiri (Gudang) = AG = tb_m_item.ambil1
        #Ambil Sendiri (Pabrik) = AP = tb_m_item.ambil2

        SELECT    
        no_item,nama_item,
        harga_dasar,margin,pengiriman,bunga,
        IF(marginonly='Y',harga_dasar+margin,
        IF(berlaku_ms='Y',harga_dasar+margin+pengiriman+bunga
        ,harga_dasar+margin+pengiriman+bunga)) AS minimal,
        harga_dasar+margin AS modmin,
        harga_dasar+pengiriman+bunga AS modasar
        FROM (
        SELECT *
        FROM (
        SELECT no_item,nama_item,
        harga_kontrak,kali,berat_kontrak,diameter,panjang,struktur_harga, 
        GREATEST(LEAST(
        IFNULL(margin,0),
        #Check potongan tonase harus ada sudah diisi
        IF(IFNULL(mami1,0)+IFNULL(mami2,0)+IFNULL(mami3,0)>0,
        IF(IFNULL(@pBerat,0)>=IFNULL(minto3,0) AND IFNULL(minto3,0)>0, IFNULL(mami3,0),
        IF(IFNULL(@pBerat,0)>=IFNULL(minto2,0) AND IFNULL(minto2,0)>0, IFNULL(mami2,0),
        IF(IFNULL(@pBerat,0)>=IFNULL(minto1,0) AND IFNULL(minto1,0)>0, IFNULL(mami1,0)
        ,IFNULL(margin,0)))),IFNULL(margin,0))
        ) 
        ,0) AS real_margin,mami1,mami2,mami3,  
        GREATEST(LEAST(
        IFNULL(margin,0),
        #Check potongan tonase harus ada sudah diisi
        IF(IFNULL(mami1,0)+IFNULL(mami2,0)+IFNULL(mami3,0)>0,
        IF(IFNULL(@pBerat,0)>=IFNULL(minto3,0) AND IFNULL(minto3,0)>0, IFNULL(mami3,0),
        IF(IFNULL(@pBerat,0)>=IFNULL(minto2,0) AND IFNULL(minto2,0)>0, IFNULL(mami2,0),
        IF(IFNULL(@pBerat,0)>=IFNULL(minto1,0) AND IFNULL(minto1,0)>0, IFNULL(mami1,0)
        ,IFNULL(margin,0)))),IFNULL(margin,0))
        ) 
        ,0)/100 AS persen_margin, 
        membership,potongan_margin, 
        harga_kirim,berat_item,IFNULL(@pTempo,0) AS tempo_transaksi,tempo_supp,bunga AS bunga_termin, 
        harga_dasar,
        harga_dasar*
        #Ketentuan margin = Ambil yang terkecil dari margin minimal / min1 / min2 atau min3  
        #dikurangi dengan potongan margin membership sesuai tonase bulan sebelumnya 
        GREATEST(LEAST(
        IFNULL(margin,0),
        #Check potongan tonase harus ada sudah diisi
        IF(IFNULL(mami1,0)+IFNULL(mami2,0)+IFNULL(mami3,0)>0,
        IF(IFNULL(@pBerat,0)>=IFNULL(minto3,0) AND IFNULL(minto3,0)>0, IFNULL(mami3,0),
        IF(IFNULL(@pBerat,0)>=IFNULL(minto2,0) AND IFNULL(minto2,0)>0, IFNULL(mami2,0),
        IF(IFNULL(@pBerat,0)>=IFNULL(minto1,0) AND IFNULL(minto1,0)>0, IFNULL(mami1,0)
        ,IFNULL(margin,0)))),IFNULL(margin,0))
        ) - 
        #Potongan margin dari membership
        potongan_margin
        ,0)/100 AS margin,
        #Pengiriman
        harga_kirim*berat_item AS pengiriman,
        #Bunga
        IF(@pTempo-IFNULL(tempo_supp,0)<=0,0,
        harga_dasar*
        ((@pTempo-IFNULL(tempo_supp,0))/30)*IFNULL(bunga,0)/100)AS bunga,
        marginonly,berlaku_ms 
        FROM (
        SELECT 
        i.kode_item,i.no_item,i.nama_item,  
        IFNULL(i.harga_kontrak,0) AS harga_kontrak,
        IFNULL(i.kali_harga,'N') AS kali,udf_berat_item(i.kode_item,-1) AS berat_kontrak,i.tebal AS diameter,i.panjang,
        IF(i.rumus_berat='1' AND POSITION('TARIKAN' IN i.grp)=0,udf_gethms_harga(i.tebal),0.00) AS struktur_harga,
        udf_gethms_member_jenis(@pBeratMember) AS membership,
        udf_gethms_member_margin(@pBeratMember) AS potongan_margin, 
        IFNULL(i.harga5,0) AS harga_dasar,
        i.margin,i.bunga,i.tempo_supp,i.franco,
        udf_berat_item(i.kode_item,@pToleransi) AS berat_item, 
        IF(@pCaraKirim='KG',IF(i.franco='Y',IFNULL(k.kirim3,IFNULL(g.kirim3,0)),IFNULL(k.kirim1,IFNULL(g.kirim1,0))),  
        IF(@pCaraKirim='KP',IF(i.franco='Y',IFNULL(k.kirim4,IFNULL(g.kirim4,0)),IFNULL(k.kirim2,IFNULL(g.kirim2,0))),   
        IF(@pCaraKirim='AG',IF(i.franco='Y',IF(IFNULL(g.kode_wilayah,'')='',IFNULL(i.ambil1,0),IFNULL(g.kirim7,0)),
                                            IF(IFNULL(g.kode_wilayah,'')='',IFNULL(i.ambil2,0),IFNULL(g.kirim5,0))), 
        IF(@pCaraKirim='AP',IF(i.franco='Y',IF(IFNULL(g.kode_wilayah,'')='',0,IFNULL(g.kirim8,0)),
                                            IF(IFNULL(g.kode_wilayah,'')='',0,IFNULL(g.kirim6,0)))
        ,0)))) AS harga_kirim,  
        i.minto1,i.mami1,i.minto2,i.mami2,i.minto3,i.mami3,i.marginonly,i.berlaku_ms                  
        FROM tb_m_item i
        LEFT JOIN tb_m_areakirim k ON k.kode_kirim=@pKodeKirim
        LEFT JOIN tb_m_wilayah g ON g.kode_wilayah=@pKodeKirim
        WHERE i.kode_item=@pKodeItem
        ) a
        ) a
        ) a
        ;`;

    await dbEnt.query(setTanggal, {
        replacements: {
            Tanggal: params.param1
        }
    });
    await dbEnt.query(setKodeItem, {
        replacements: {
            KodeItem: params.param2
        }
    });
    await dbEnt.query(setBerat, {
        replacements: {
            Berat: params.param3
        }
    });
    await dbEnt.query(setToleransi, {
        replacements: {
            Toleransi: params.param4
        }
    });
    await dbEnt.query(setTempo, {
        replacements: {
            Tempo: params.param5
        }
    });
    await dbEnt.query(setKodeCustomer, {
        replacements: {
            KodeCustomer: params.param6
        }
    });
    await dbEnt.query(setKodeKirim, {
        replacements: {
            KodeKirim: params.param7
        }
    });
    await dbEnt.query(setCaraKirim, {
        replacements: {
            CaraKirim: params.param8
        }
    });
    await dbEnt.query(setBeratMember);
    return await dbEnt.query(sqlQuery);
};

const getDeptSO = async (ent, params) => {
    const dbPools = await createBranchDBPools();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    const sqlQuery = `SELECT (SELECT kode_dept FROM tb_m_dept WHERE aktif = "Y" LIMIT 1) dept, (SELECT kode_kerja FROM tb_m_kerja WHERE aktif = "Y" LIMIT 1) kerja`;
    return dbEnt.query(sqlQuery);
}

module.exports = {
    getListSO,
    patchUpdateCustBl,
    patchUpdateCustBl60,
    getViewTtdSo,
    getListBarangSo,
    getListBarangSoBpb,
    getHppBeratKontrak,
    getHargaJualCust,
    getHargaSimulasiSO,
    getDaftarBPBDlg,
    getBpbMobileDetail,
    getKalkulatorHMS,
    getSimulatorHMS,
    getHargaPenjualan,
    getLoadGambarBPB,
    getAllBpbImage,
    getListSOBPB,
    getHeaderSO,
    getDetailSO,
    postSimpanSO,
    getOverQTYSO,
    getSOListDetailBPB,
    getCekBatasBayar,
    getCekBatasBayarKatagori,
    getCekCustOver75,
    patchUpdateCustNonAktif,
    patchUpdateBatalBPB,
    getPreviewBPBImgae,
    getCekUangMuka,
    getDetailDokSO,
    getListMasterSO,
    getListDetailSO,
    postBatalODSO,
    postUpdateAppBatalODSO,
    postUpdateAlasanBatalODSO,
    postUpdateKembalikanBatalODSO,
    getPrintDaftarSO,
    patchUpdateSO,
    getQuModalSO,
    getDeptSO
};
