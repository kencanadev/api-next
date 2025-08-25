const { createBranchDBPools } = require('../../../../config/fasdbs');
const globalModels = require('../../global/index');
const moment = require('moment');
const { auditOtomatis, jurnalOtomatis } = require('../../global');
const { log } = require('winston');
const { initializeBranchConnections } = require('../../../../config/orm');
const getListFPAC = async (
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
) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        a.*,
        cast(
        a.keterangan AS CHAR ( 150 )) ket,
        c.nama_relasi,
        d.nama_termin,
        cast(
        CASE
                a.approval 
                WHEN 'Y' THEN
                'Disetujui' 
                WHEN 'N' THEN
                'Ditolak' 
                WHEN 'C' THEN
                'Koreksi' ELSE 'Baru' 
            END AS CHAR ( 10 )) status_app,
        cast(
        CASE
                a.approval2 
                WHEN 'Y' THEN
                'Disetujui' 
                WHEN 'N' THEN
                'Ditolak' 
                WHEN 'C' THEN
                'Koreksi' ELSE 'Baru' 
            END AS CHAR ( 10 )) status_app2,
    IF
        ( ifnull( e.btl, 0 )> 0 AND approval <> 'N', 'Y', 'N' ) AS status_batal 
    FROM
        tb_m_fpac a
        LEFT OUTER JOIN tb_m_supp b ON b.kode_supp = a.kode_supp
        LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
        LEFT OUTER JOIN tb_m_termin d ON d.kode_termin = a.kode_termin
        LEFT OUTER JOIN ( SELECT kode_fpac, sum( qty_batal ) btl FROM tb_d_fpac GROUP BY kode_fpac ) e ON e.kode_fpac = a.kode_fpac 
    WHERE
        (a.kontrak = 'Y') AND
   `;
  if (param1 !== 'all') {
    conditions.push(`no_fpac LIKE '${param1}%'`);
  }
  if (param2 !== 'all') {
    conditions.push(`tgl_fpac BETWEEN "${param2}"`);
  }
  if (param2 !== 'all' && param3 !== 'all') {
    conditions.push(`"${param3} 23:59:59"`);
  }
  if (param4 !== 'all') {
    conditions.push(`tgl_trxfpac BETWEEN "${param4}"`);
  }
  if (param4 !== 'all' && param5 !== 'all') {
    conditions.push(`"${param5} 23:59:59"`);
  }

  if (param6 !== 'all') {
    conditions.push(`tgl_berlaku  BETWEEN "${param6}"`);
  }
  if (param6 !== 'all' && param7 !== 'all') {
    conditions.push(`"${param7} 23:59:59"`);
  }
  if (param8 !== 'all') {
    conditions.push(`tgl_kirim  BETWEEN "${param8}"`);
  }
  if (param8 !== 'all' && param9 !== 'all') {
    conditions.push(`"${param9} 23:59:59"`);
  }
  if (param10 !== 'all') {
    conditions.push(`nama_relasi LIKE '${param10}%'`);
  }
  if (param11 !== 'all') {
    conditions.push(`status LIKE '${param11}%'`);
  }
  if (param12 !== 'all') {
    conditions.push(`entitas LIKE '${param12}%'`);
  }
  if (param13 !== 'N') {
    conditions.push(`(ifnull(e.btl,0)>0 and approval<>'N')`);
  }
  if (param14 !== 'all') {
    conditions.push(` HAVING status_app like '${param14}%' '`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += `
    ORDER BY no_fpac DESC`;
  return dbEnt.query(selectSql);
};

const getNoReffKontrak = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  if (param1 === 'all') {
    param1 = '';
  }
  const setTanggal = `SET @tanggal = (ADDDATE(ADDDATE(ADDDATE(DATE(IFNULL(NOW(),NOW())), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND))`;
  const setNamaItem = `SET @nama_item = IFNULL(CONCAT("%",TRIM(IFNULL('${param1}',"")),"%"),"%%")`;
  const setNamaGudang = `SET @nama_gudang = IFNULL(CONCAT("%",TRIM(IFNULL('${param3}' ,"")),"%"),"%%")`;
  const selectSql = `
    SELECT "${param2}" AS kode_gudang,
    "${param3}" AS nama_gudang,
    a.*,b.no_item,b.satuan,b.berat,b.kode_akun_persediaan,b.tipe FROM 
    (                                                                        
    SELECT CAST(MAX(tgl_lpb) AS DATETIME) AS tanggal,                        
      no_reff AS no_kontrak,nama_item ,kode_item,                
      SUM(qty_masuk) AS qty_masuk,                                           
      SUM(qty_keluar) AS qty_keluar,                                        
      SUM(qty_sisa) AS stok,                                            
      DATEDIFF(@tanggal,MAX(tgl_lpb)) AS umur_beli                          
    FROM (                                                                  
    SELECT a.no_reff,i.nama_item,b.kode_item,MAX(a.tgl_lpb) AS tgl_lpb,     
      SUM(IFNULL(b.qty_std,0)) AS qty_masuk,                                
      0 AS qty_keluar,                                                      
      SUM(IFNULL(b.qty_std,0)) AS qty_sisa                                  
    FROM tb_m_lpb a                                                         
    LEFT JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb                           
    LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item                        
    LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang                  
    WHERE a.kontrak="Y"                                                     
      AND (IFNULL(a.fdo,"")<>"" OR                                          
          (IFNULL(b.kode_fpac,"")<>"" AND DATE_FORMAT(a.tgl_lpb,"%Y%m") >= "202005")) 
      AND g.jenis<>"I"                                                      
      AND a.tgl_lpb <= @tanggal                                             
      AND i.nama_item LIKE @nama_item                                       
      AND g.nama_gudang LIKE @nama_gudang                                   
    GROUP BY a.no_reff,b.kode_item                                          
    HAVING DATE_FORMAT(tgl_lpb,"%Y%m") >= "202005"
    UNION ALL
    SELECT c.no_kontrak AS no_reff,i.nama_item,d.kode_item, i.no_item,  
          SUM(IFNULL(d.qty_std,0)) AS qty_masuk, 
          0 AS qty_keluar, 
          SUM(IFNULL(d.qty_std,0)) AS qty_sisa 
        
        FROM tb_d_ttb d
        LEFT JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                    LEFT JOIN tb_d_sj c ON c.kode_sj=d.kode_sj AND c.id_sj=d.id_sj
                    LEFT JOIN tb_m_sj e ON e.kode_sj=c.kode_sj
                    LEFT JOIN tb_m_fdo f ON f.no_fdo=e.fdo  
                    LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
                    LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
    WHERE (m.tgl_ttb <= @tanggal ) 
    AND g.nama_gudang LIKE @nama_gudang 
    AND i.nama_item LIKE @nama_item
    GROUP BY no_kontrak,d.kode_item                          
    UNION ALL                                                               
    SELECT db.no_kontrak AS no_reff,i.nama_item,b.kode_item,a.tgl_mb,       
      SUM(IFNULL(b.qty_std,0)) AS qty_masuk,                                
      0 AS qty_keluar,                                                      
      SUM(IFNULL(b.qty_std,0)) AS qty_sisa                                  
    FROM tb_m_mb a                                                          
    LEFT JOIN tb_d_mb b ON b.kode_mb=a.kode_mb                              
    LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item                        
    LEFT JOIN tb_m_mb mb ON mb.no_mb=b.no_mbref                             
    LEFT JOIN tb_d_mb db ON db.kode_mb=mb.kode_mb AND db.kode_item=b.kode_item 
    LEFT JOIN tb_m_lpb p ON p.no_reff=b.no_kontrak                  
    LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_tujuan          
    WHERE mb.kontrak="Y" AND IFNULL(a.no_reff,"")<>"" AND IFNULL(b.no_mbref,"")<>"" 
      AND a.kode_tujuan=mb.kode_gudang                                      
      AND a.tgl_mb <= @tanggal                                              
      AND i.nama_item LIKE @nama_item                                       
      AND g.nama_gudang LIKE @nama_gudang                                   
    GROUP BY db.no_kontrak,b.kode_item                                      
    UNION ALL                                                               
    SELECT a.no_kontrak AS no_reff,i.nama_item,a.kode_item,NULL AS tgl_lpb, 
      0 AS qty_masuk,                                                   
      SUM(IFNULL(a.qty_std,0)) AS qty_keluar,                           
      SUM(IFNULL(a.qty_std,0))*-1 AS qty_sisa                           
    FROM tb_d_sj a                                                      
    LEFT JOIN tb_m_sj b ON b.kode_sj=a.kode_sj                          
    LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item                    
    LEFT JOIN tb_m_gudang g ON g.kode_gudang=b.kode_gudang              
    WHERE IFNULL(a.no_kontrak,"")<>"" AND g.jenis="P"                   
      AND b.tgl_sj <= @tanggal                                          
      AND i.nama_item LIKE @nama_item                                   
      AND g.nama_gudang LIKE @nama_gudang                               
    GROUP BY a.no_kontrak,a.kode_item                                   
    UNION ALL                                                           
    SELECT no_reff,nama_item,kode_item,tgl_lpb,                         
      0 AS qty_masuk,                                                   
      SUM(IFNULL(qty_keluar,0)) AS qty_keluar,                          
      SUM(IFNULL(qty_sisa,0)) AS qty_sisa                               
    FROM (                                                              
    SELECT DISTINCT a.no_mb,b.no_kontrak AS no_reff,i.nama_item,b.kode_item,NULL AS tgl_lpb,
      IFNULL(b.qty_std,0) AS qty_keluar,                                
      IFNULL(b.qty_std,0)*-1 AS qty_sisa                                
    FROM tb_m_mb a                                                      
    LEFT JOIN tb_d_mb b ON b.kode_mb=a.kode_mb                          
    LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item                    
    LEFT JOIN tb_m_lpb p ON p.no_reff=b.no_kontrak                      
    LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang              
    WHERE a.kontrak="Y" AND IFNULL(b.no_kontrak,"")<>""                 
      AND (IFNULL(p.fdo,"")<>"" OR IFNULL(p.pengemudi,"")="Auto FPAC")  
      AND (IFNULL(b.no_kontrak,"")<>"")                                 
      AND a.tgl_mb <= @tanggal                                          
      AND i.nama_item LIKE @nama_item                                   
      AND g.nama_gudang LIKE @nama_gudang                               
    ) a                                                                 
    GROUP BY no_reff,kode_item                                          
    UNION ALL                                                           
    SELECT p.no_reff AS no_reff,i.nama_item,b.kode_item,NULL AS tgl_lpb, 
      0 AS qty_masuk,                                          
      SUM(IFNULL(b.qty_std,0)) AS qty_keluar,                  
      SUM(IFNULL(b.qty_std,0))*-1 AS qty_sisa                  
    FROM tb_m_mpb a                                            
    LEFT JOIN tb_d_mpb b ON b.kode_mpb=a.kode_mpb              
    LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item           
    LEFT JOIN tb_m_lpb p ON p.kode_lpb=b.kode_lpb              
    LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang     
    WHERE p.kontrak="Y" AND (IFNULL(p.fdo,"")<>"" OR IFNULL(p.pengemudi,"")="Auto FPAC") 
      AND a.tgl_mpb <= @tanggal                                            
      AND i.nama_item LIKE @nama_item                                      
      AND g.nama_gudang LIKE @nama_gudang                                  
    GROUP BY p.no_reff,b.kode_item                                         
    UNION ALL                                                              
    SELECT b.no_kontrak AS no_reff,i.nama_item,b.kode_item,NULL AS tgl_lpb,
      SUM(IFNULL(b.qty_std,0)) AS qty_masuk,                         
      0 AS qty_keluar,                                               
      SUM(IFNULL(b.qty_std,0)) AS qty_sisa                           
    FROM tb_m_ps a                                                    
    LEFT JOIN tb_d_ps b ON b.kode_ps=a.kode_ps                       
    LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item                 
    LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang           
    WHERE IFNULL(b.no_kontrak,"")<>""                                
      AND a.tgl_ps <= @tanggal                                       
      AND i.nama_item LIKE @nama_item                                
      AND g.nama_gudang LIKE @nama_gudang                            
    GROUP BY b.no_kontrak,b.kode_item                                
    UNION ALL                                                        
    SELECT                                                         
      a.no_kontrak AS no_reff,b.nama_item,a.kode_item,NULL AS tgl_lpb, 
      0 AS qty_masuk,                                     
      IFNULL(SUM(a.qty),0) AS qty_keluar,                                
      IFNULL(SUM(a.qty),0) * -1 AS qty_sisa                                
    FROM tb_kontrak_sampah a                              
    LEFT JOIN tb_m_item b ON b.kode_item=a.kode_item      
    GROUP BY a.kode_item,a.no_kontrak      
    ) a                                                   
    GROUP BY no_reff,nama_item                            
    HAVING stok>0                                     
    ORDER BY umur_beli                                     
    )a                                                     
    LEFT OUTER JOIN tb_m_item b ON a.kode_item=b.kode_item
   `;

  return dbEnt
    .query(setTanggal)
    .then(() => dbEnt.query(setNamaItem))
    .then(() => dbEnt.query(setNamaGudang))
    .then(() => dbEnt.query(selectSql));
};

const getMasterFPAC = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `
  SELECT 
  a.*,
  b.diskon_def, b.kode_pajak, b.tipe tipe_supp, b.beban_dikirim, b.beban_diambil,
  c.nama_relasi, c.alamat,
  d.nama_termin, d.hari, d.persen, d.tempo,
  e.nilai AS nilai_pajak,
  f.nama_gudang,
  h.nama_relasi AS nama_cust_pusat 
  
FROM tb_m_fpac a
LEFT OUTER JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
LEFT OUTER JOIN tb_m_termin d ON d.kode_termin=a.kode_termin
LEFT OUTER JOIN tb_m_pajak e ON e.kode_pajak=b.kode_pajak
LEFT OUTER JOIN tb_m_gudang f ON f.kode_gudang=a.kode_gudang_pusat
LEFT OUTER JOIN tb_m_cust g ON g.kode_cust=a.kode_cust_pusat
LEFT OUTER JOIN tb_m_relasi h ON h.kode_relasi=g.kode_relasi

WHERE a.kode_fpac='${param1}'
     `;

  return dbEnt.query(selectSql);
};

const getDetailFPAC = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `
  SELECT a.*,a.qty AS qty_sebelum,
  c.harga5, c.no_item, 
  #c.berat brt, 
  #cast(c.berat*a.qty_std as decimal(18,4)) berat, 
  udf_berat_item(a.kode_item,0) AS brt,
  CAST(udf_berat_item(a.kode_item,0)*a.qty_std AS DECIMAL(18,4)) AS berat,      
  IFNULL(h.qty_sisa,j.qty_std)+IFNULL(a.qty_std,0) sisa,
  CONVERT(udf_konversiqty(a.kode_item,a.sat_std,a.satuan,
  CONVERT(a.qty_sisa,DECIMAL(18,4))),DECIMAL(18,4)) outstanding,
  d.nama_dept,
  e.no_kerja,
  e.nama_kerja,
  IFNULL(f.no_pp,i.no_so) no_pp,
  f.tgl_pp,
  c.grp, c.kustom10, c.status,
  CAST(0 AS DECIMAL(18,2)) stokhi,
  CAST(0 AS DECIMAL(18,2)) dijual, 
  CAST(0 AS DECIMAL(18,2)) dibeli
       
FROM tb_d_fpac a
LEFT OUTER JOIN tb_m_item c ON c.kode_item = a.kode_item
LEFT OUTER JOIN tb_m_dept d ON d.kode_dept = a.kode_dept
LEFT OUTER JOIN tb_m_kerja e ON e.kode_kerja = a.kode_kerja
LEFT OUTER JOIN tb_m_pp f ON f.kode_pp = a.kode_pp
LEFT OUTER JOIN tb_d_pp h ON h.kode_pp = a.kode_pp AND h.id_pp = a.id_pp
LEFT OUTER JOIN tb_m_so i ON i.kode_so = a.kode_so
LEFT OUTER JOIN tb_d_so j ON j.kode_so = a.kode_so AND j.id_so = a.id_so

WHERE a.kode_fpac = '${param1}'
     `;

  return dbEnt.query(selectSql);
};
const getDetailDokFPAC = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    select a.*,
          b.no_item,
          udf_konversiqty(a.kode_item,a.sat_std,a.satuan,a.qty_sisa) as sisa,
          convert(b.berat*a.qty_std,decimal(18,4)) berat
    from tb_d_fpac a
        left outer join tb_m_item b on b.kode_item = a.kode_item
    where a.kode_fpac = "${param1}"
    order by a.id_fpac
   `;
  return dbEnt.query(selectSql);
};

const postSimpanFPACKontrak = async (body, dbEnt, pUcode) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlQueryHeader = `INSERT INTO tb_m_fpac ( kode_fpac, no_fpac, tgl_fpac, kode_supp, tgl_berlaku, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, approval, tgl_approval, kirim_langsung, kode_entitas, kirim_langsung_cabang, kontrak, approval2, tgl_approval2, alamat_kirim_cabang, status_export, keterangan_pusat, export_pusat, export_cabang_beli, export_cabang_jual, entitas_cabang_jual, kode_gudang_beli, nama_gudang_beli, kode_gudang_jual, nama_gudang_jual, kode_gudang_pusat, no_reff, kode_cust_pusat, kode_kirim_cabang_jual, nama_kirim_cabang_jual, tgl_trxfpac, kode_so, kode_sj ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const headerValues = [
      pUcode,
      'no_fpac',
      'tgl_fpac',
      'kode_supp',
      'tgl_berlaku',
      'tgl_kirim',
      'alamat_kirim',
      'via',
      'fob',
      'kode_termin',
      'kode_mu',
      'kurs',
      'kurs_pajak',
      'kena_pajak',
      'total_mu',
      'diskon_dok',
      'diskon_dok_mu',
      'total_diskon_mu',
      'total_pajak_mu',
      'kirim_mu',
      'netto_mu',
      'total_rp',
      'diskon_dok_rp',
      'total_diskon_rp',
      'total_pajak_rp',
      'kirim_rp',
      'netto_rp',
      'total_berat',
      'keterangan',
      'status',
      'userid',
      'tgl_update',
      'approval',
      'tgl_approval',
      'kirim_langsung',
      'kode_entitas',
      'kirim_langsung_cabang',
      'kontrak',
      'approval2',
      'tgl_approval2',
      'alamat_kirim_cabang',
      'status_export',
      'keterangan_pusat',
      'export_pusat',
      'export_cabang_beli',
      'export_cabang_jual',
      'entitas_cabang_jual',
      'kode_gudang_beli',
      'nama_gudang_beli',
      'kode_gudang_jual',
      'nama_gudang_jual',
      'kode_gudang_pusat',
      'no_reff',
      'kode_cust_pusat',
      'kode_kirim_cabang_jual',
      'nama_kirim_cabang_jual',
      'tgl_trxfpac',
      'kode_so',
      'kode_sj',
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
            INSERT INTO tb_d_fpac (
                kode_fpac,
                id_fpac,
                kode_pp,
                id_pp,
                kode_so,
                id_so,
                kode_item,
                diskripsi,
                satuan,
                qty,
                sat_std,
                qty_std,
                qty_sisa,
                qty_batal,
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
                harga_jual_mu,
                harga_beli_mu 
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

      const detailValues = [
        pUcode,
        'id_fpac',
        'kode_pp',
        'id_pp',
        'kode_so',
        'id_so',
        'kode_item',
        'diskripsi',
        'satuan',
        'qty',
        'sat_std',
        'qty_std',
        'qty_sisa',
        'qty_batal',
        'kode_mu',
        'kurs',
        'kurs_pajak',
        'harga_mu',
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
        'harga_jual_mu',
        'harga_beli_mu',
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
        throw new Error('Gagal menyimpan detail');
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

const patchUpdateFPACKontrak = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlDeleteDetail = `DELETE FROM tb_d_fpac WHERE kode_fpac = "${body.kode_fpac}"`;
    const deleteResult = await connection.query(SqlDeleteDetail);
    if (!deleteResult) {
      throw new Error('Gagal menghapus detail');
    }
    const SqlQueryHeader = `UPDATE tb_m_fpac SET no_fpac = ?, tgl_fpac = ?, kode_supp = ?, tgl_berlaku = ?, tgl_kirim = ?, alamat_kirim = ?, via = ?, fob = ?, kode_termin = ?, kode_mu = ?, kurs = ?, kurs_pajak = ?, kena_pajak = ?, total_mu = ?, diskon_dok = ?, diskon_dok_mu = ?, total_diskon_mu = ?, total_pajak_mu = ?, kirim_mu = ?, netto_mu = ?, total_rp = ?, diskon_dok_rp = ?, total_diskon_rp = ?, total_pajak_rp = ?, kirim_rp = ?, netto_rp = ?, total_berat = ?, keterangan = ?, status = ?, userid = ?, tgl_update = ?, approval = ?, tgl_approval = ?, kirim_langsung = ?, kode_entitas = ?, kirim_langsung_cabang = ?, alamat_kirim_cabang = ?, approval2 = ?, tgl_approval2 = ?, status_export = ?, keterangan_pusat = ?, export_pusat = ?, export_cabang_beli = ?, export_cabang_jual = ?, entitas_cabang_jual = ?, kode_gudang_beli = ?, nama_gudang_beli = ?, kode_gudang_jual = ?, nama_gudang_jual = ?, kode_gudang_pusat = ?, no_reff = ?, kode_cust_pusat = ?, kode_kirim_cabang_jual = ?, nama_kirim_cabang_jual = ?, tgl_fpac = ? WHERE kode_fpac = ?`;

    const headerValues = [
      'no_fpac',
      'tgl_fpac',
      'kode_supp',
      'tgl_berlaku',
      'tgl_kirim',
      'alamat_kirim',
      'via',
      'fob',
      'kode_termin',
      'kode_mu',
      'kurs',
      'kurs_pajak',
      'kena_pajak',
      'total_mu',
      'diskon_dok',
      'diskon_dok_mu',
      'total_diskon_mu',
      'total_pajak_mu',
      'kirim_mu',
      'netto_mu',
      'total_rp',
      'diskon_dok_rp',
      'total_diskon_rp',
      'total_pajak_rp',
      'kirim_rp',
      'netto_rp',
      'total_berat',
      'keterangan',
      'status',
      'userid',
      'tgl_update',
      'approval',
      'tgl_approval',
      'kirim_langsung',
      'kode_entitas',
      'kirim_langsung_cabang',
      'alamat_kirim_cabang',
      'approval2',
      'tgl_approval2',
      'status_export',
      'keterangan_pusat',
      'export_pusat',
      'export_cabang_beli',
      'export_cabang_jual',
      'entitas_cabang_jual',
      'kode_gudang_beli',
      'nama_gudang_beli',
      'kode_gudang_jual',
      'nama_gudang_jual',
      'kode_gudang_pusat',
      'no_reff',
      'kode_cust_pusat',
      'kode_kirim_cabang_jual',
      'nama_kirim_cabang_jual',
      'tgl_fpac',
      'kode_fpac',
    ];
    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });
    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
    if (headerResult.affectedRows === 0) {
      throw new Error('Gagal memperbarui header PHU');
    }
    for (const detail of body.detail) {
      const SqlQueryDetail = `
            INSERT INTO tb_d_fpac (
                kode_fpac,
                id_fpac,
                kode_pp,
                id_pp,
                kode_so,
                id_so,
                kode_item,
                diskripsi,
                satuan,
                qty,
                sat_std,
                qty_std,
                qty_sisa,
                qty_batal,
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
                harga_jual_mu,
                harga_beli_mu 
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

      const detailValues = [
        'kode_fpac',
        'id_fpac',
        'kode_pp',
        'id_pp',
        'kode_so',
        'id_so',
        'kode_item',
        'diskripsi',
        'satuan',
        'qty',
        'sat_std',
        'qty_std',
        'qty_sisa',
        'qty_batal',
        'kode_mu',
        'kurs',
        'kurs_pajak',
        'harga_mu',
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
        'harga_jual_mu',
        'harga_beli_mu',
      ];
      const detailValuesMapped = detailValues.map((a) => {
        return detail[a] !== undefined ? detail[a] : null;
      });

      const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

      if (!detailResult) {
        throw new Error('Gagal menyimpan detail');
      }
    }
    await connection.commit();
    return {
      success: true,
      message: 'Data BM berhasil diperbarui.',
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
const postApprovalCabangFPAC = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlQueryHeader = `UPDATE tb_m_fpac SET approval2 = ?, tgl_approval2 = NOW() WHERE kode_fpac = ?;`;
    const headerValues = ['approval2', 'kode_fpac'];
    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
    if (headerResult.affectedRows === 0) {
      throw new Error('Gagal memperbarui Approval Cabang FPAC');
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

const exportCabangJual = async (body, connection) => {
  let kodeSO;
  let kodeSPM;
  let kodeMB;
  let kodeSJ;
  let kodeFJ;

  try {
    if (body.penjual.so) {
      const dokSO = body.penjual.so;
      const [resultKodeSO] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'SO');
      kodeSO = resultKodeSO[0]['@pUcode'];
      const quInsertSO = `INSERT INTO tb_m_so (kode_so, no_so, tgl_so, no_reff, kode_sales, kode_cust, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, tutup, keterangan, status, approval, tgl_approval, userid, tgl_update, tgl_jatuh_tempo, tgl_bpb, tgl_dikirim, kirim_langsung, cara_kirim, kode_kirim, kode_jual, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const valueInsertSO = [
        kodeSO,
        dokSO.no_so,
        dokSO.tgl_so,
        dokSO.no_reff,
        dokSO.kode_sales,
        dokSO.kode_cust,
        dokSO.alamat_kirim,
        dokSO.via,
        dokSO.fob,
        dokSO.kode_termin,
        dokSO.kode_mu,
        dokSO.kurs,
        dokSO.kurs_pajak,
        dokSO.kena_pajak,
        dokSO.diskon_dok,
        dokSO.total_mu,
        dokSO.diskon_dok_mu,
        dokSO.total_diskon_mu,
        dokSO.total_pajak_mu,
        dokSO.kirim_mu,
        dokSO.netto_mu,
        dokSO.total_rp,
        dokSO.diskon_dok_rp,
        dokSO.total_pajak_rp,
        dokSO.kirim_rp,
        dokSO.netto_rp,
        dokSO.total_berat,
        dokSO.tutup,
        dokSO.keterangan,
        dokSO.status,
        dokSO.approval,
        dokSO.tgl_approval,
        dokSO.userid,
        dokSO.tgl_update,
        dokSO.tgl_jatuh_tempo,
        dokSO.tgl_bpb,
        dokSO.tgl_dikirim,
        dokSO.kirim_langsung,
        dokSO.cara_kirim,
        dokSO.kode_kirim,
        dokSO.kode_jual,
        dokSO.status_kirim,
        dokSO.no_sjpabrik,
        dokSO.tgl_sjpabrik,
        dokSO.tgl_sjfax,
        dokSO.nota,
      ];
      await connection.query(quInsertSO, valueInsertSO);
      const quInsertSODetail = `INSERT INTO tb_d_so (kode_so, id_so, kode_fpac, id_fpac, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, qty_sisa_po, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?); `;
      if (dokSO.detail) {
        for (const detail of dokSO.detail) {
          const valueInsertSODetail = [
            kodeSO,
            detail.id_so,
            detail.kode_fpac,
            detail.id_fpac,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.qty_sisa,
            detail.qty_batal,
            detail.qty_sisa_po,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.berat,
            detail.kode_dept,
            detail.kode_kerja,
          ];
          await connection.query(quInsertSODetail, valueInsertSODetail);
        }
      }

      if (dokSO.audit) {
        const [uCodeSOAudit] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'AU');
        await auditOtomatis(body.pusat.so.audit, connection, uCodeSOAudit[0]['@pUcode'], kodeSO);
      }
    }
    if (body.penjual.mb) {
      const dokMB = body.penjual.mb;
      const quInsertSPM = `INSERT INTO tb_m_mb ( kode_mb, no_mb, tgl_valuta, tgl_mb, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, status, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
      const quInsertDetailMB = `INSERT INTO tb_d_mb (kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, hpp, jumlah_rp, berat, no_kontrak) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      const [resultKodeBM] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'MB');
      kodeMB = resultKodeBM[0]['@pUcode'];
      const valueInsertMB = [
        kodeMB,
        dokMB.no_mb,
        dokMB.tgl_valuta,
        dokMB.tgl_mb,
        dokMB.kode_gudang,
        dokMB.kode_tujuan,
        dokMB.netto_rp,
        dokMB.total_berat,
        dokMB.keterangan,
        dokMB.status,
        dokMB.userid,
        dokMB.tgl_update,
        dokMB.persediaan,
        dokMB.no_reff,
        dokMB.kode_supp,
        dokMB.kode_cust,
        dokMB.nopol,
        dokMB.via,
        dokMB.alamat_kirim,
        dokMB.kontrak,
      ];
      await connection.query(quInsertSPM, valueInsertMB);
      if (dokMB.detail) {
        for (const detail of dokMB.detail) {
          const valueInsertDetailMB = [
            kodeMB,
            detail.id_mb,
            detail.kode_pmb,
            detail.id_pmb,
            detail.kode_item,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.harga_rp,
            detail.hpp,
            detail.jumlah_rp,
            detail.berat,
            detail.no_kontrak,
          ];

          await connection.query(quInsertDetailMB, valueInsertDetailMB);
        }
      }
      if (dokMB.jurnal) {
        await jurnalOtomatis(dokMB.jurnal, connection, kodeMB, 'MB');
      }
      if (dokMB.audit) {
        const [uCodeMBAudit] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'AU');
        await auditOtomatis(dokMB.audit, connection, uCodeMBAudit[0]['@pUcode'], kodeMB);
      }
    }
    if (body.penjual.spm) {
      const dokSPM = body.penjual.spm;
      const quInsertSPM = `INSERT INTO tb_m_do (kode_do, no_do, tgl_kirim, tgl_do, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const quInsertDetail = `INSERT INTO tb_d_do (kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const [resultKodeSPM] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'DO');
      kodeSPM = resultKodeSPM[0]['@pUcode'];
      const valueInsertSPM = [
        kodeSPM,
        dokSPM.no_do,
        dokSPM.tgl_kirim,
        dokSPM.tgl_do,
        dokSPM.kode_cust,
        dokSPM.alamat_kirim,
        dokSPM.via,
        dokSPM.fob,
        dokSPM.pengemudi,
        dokSPM.nopol,
        dokSPM.total_berat,
        dokSPM.keterangan,
        dokSPM.status,
        dokSPM.userid,
        dokSPM.tgl_update,
        dokSPM.kode_gudang,
        dokSPM.kode_kirim,
        dokSPM.kode_jual,
      ];
      await connection.query(quInsertSPM, valueInsertSPM);
      if (dokSPM.detail) {
        for (const detail of dokSPM.detail) {
          const valueInsertDetail = [
            kodeSPM,
            detail.id_do,
            kodeSO,
            detail.id_so,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.qty_sisa,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.berat,
            detail.kode_dept,
            detail.kode_kerja,
            detail.qty_batal,
          ];
          await connection.query(quInsertDetail, valueInsertDetail);
        }
      }
      if (dokSPM.audit) {
        const [uCodeSPMAudit] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'AU');
        await auditOtomatis(dokSPM.audit, connection, uCodeSPMAudit[0]['@pUcode'], kodeSPM);
      }
    }
    if (body.penjual.sj) {
      const dokSJ = body.penjual.sj;
      const quInsertSJ = `INSERT INTO tb_m_sj (kode_sj, no_sj, tgl_sj, tgl_trxsj, no_reff, kode_gudang, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, dokumen, kode_jual, kirim) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const quInsertDetail = `INSERT INTO tb_d_sj (kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak, harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu, no_kontrak) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const [resultKodeSJ] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'SJ');
      kodeSJ = resultKodeSJ[0]['@pUcode'];
      const valueInsertSJ = [
        kodeSJ,
        dokSJ.no_sj,
        dokSJ.tgl_sj,
        dokSJ.tgl_trxsj,
        dokSJ.no_reff,
        dokSJ.kode_gudang,
        dokSJ.kode_cust,
        dokSJ.alamat_kirim,
        dokSJ.via,
        dokSJ.fob,
        dokSJ.pengemudi,
        dokSJ.nopol,
        dokSJ.total_rp,
        dokSJ.total_diskon_rp,
        dokSJ.total_pajak_rp,
        dokSJ.netto_rp,
        dokSJ.total_berat,
        dokSJ.keterangan,
        dokSJ.status,
        dokSJ.userid,
        dokSJ.tgl_update,
        dokSJ.dokumen,
        dokSJ.kode_jual,
        dokSJ.kirim,
      ];
      await connection.query(quInsertSJ, valueInsertSJ);
      if (dokSJ.detail) {
        for (const detail of dokSJ.detail) {
          const valueInsertDetail = [
            kodeSJ,
            detail.id_sj,
            kodeSPM,
            detail.id_do,
            kodeSO,
            detail.id_so,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.qty_sisa,
            detail.qty_retur,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.hpp,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.kode_dept,
            detail.kode_kerja,
            detail.diskon_dok_mu,
            detail.kirim_mu,
            detail.no_kontrak,
          ];
          await connection.query(quInsertDetail, valueInsertDetail);
        }
      }
      if (dokSJ.jurnal) {
        await jurnalOtomatis(dokSJ.jurnal, connection, kodeSJ);
      }
      if (dokSJ.audit) {
        const [uCodeSJAudit] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'AU');
        await auditOtomatis(dokSJ.audit, connection, uCodeSJAudit[0]['@pUcode'], kodeSJ);
      }
    }
    if (body.penjual.fj) {
      const dokFJ = body.penjual.fj;
      const quInsertFJ = `INSERT INTO tb_m_fj (kode_fj, no_fj, tgl_fj, tgl_trxfj, tgl_buku, no_reff, kode_sales, kode_cust, kode_akun_piutang, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, uang_muka_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, dokumen, beban_antar_cabang, kode_tagih, kode_penjual, bd, bayar_mu, tunai, debet, debet_tunai, kredit, kredit_dp, kredit_diskon, kredit_bp, kredit_biaya, voucher, bulat, kode_mk, retur, tum, kode_tum, koreksi, referal, kode_jual, approval) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      const quInsertDetailFJ = `INSERT INTO tb_d_fj (kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, hpp, bonus, id_bonus) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      const [resultKodeFJ] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'FJ');
      kodeFJ = resultKodeFJ[0]['@pUcode'];
      const valueInsertFJ = [
        kodeFJ,
        dokFJ.no_fj,
        dokFJ.tgl_fj,
        dokFJ.tgl_trxfj,
        dokFJ.tgl_buku,
        dokFJ.no_reff,
        dokFJ.kode_sales,
        dokFJ.kode_cust,
        dokFJ.kode_akun_piutang,
        dokFJ.tgl_kirim,
        dokFJ.alamat_kirim,
        dokFJ.via,
        dokFJ.fob,
        dokFJ.kode_termin,
        dokFJ.kode_mu,
        dokFJ.kurs,
        dokFJ.kurs_pajak,
        dokFJ.kena_pajak,
        dokFJ.no_faktur_pajak,
        dokFJ.diskon_dok,
        dokFJ.total_mu,
        dokFJ.diskon_dok_mu,
        dokFJ.total_diskon_mu,
        dokFJ.total_pajak_mu,
        dokFJ.kirim_mu,
        dokFJ.netto_mu,
        dokFJ.uang_muka_mu,
        dokFJ.memo_mu,
        dokFJ.lunas_mu,
        dokFJ.memo_pajak,
        dokFJ.lunas_pajak,
        dokFJ.total_rp,
        dokFJ.diskon_dok_rp,
        dokFJ.total_diskon_rp,
        dokFJ.total_pajak_rp,
        dokFJ.kirim_rp,
        dokFJ.netto_rp,
        dokFJ.total_berat,
        dokFJ.kode_akun_kirim,
        dokFJ.kode_akun_diskon_termin,
        dokFJ.kode_akun_diskon_dok,
        dokFJ.keterangan,
        dokFJ.status,
        dokFJ.userid,
        dokFJ.tgl_update,
        dokFJ.dokumen,
        dokFJ.beban_antar_cabang,
        dokFJ.kode_tagih,
        dokFJ.kode_penjual,
        dokFJ.bd,
        dokFJ.bayar_mu,
        dokFJ.tunai,
        dokFJ.debet,
        dokFJ.debet_tunai,
        dokFJ.kredit,
        dokFJ.kredit_dp,
        dokFJ.kredit_diskon,
        dokFJ.kredit_bp,
        dokFJ.kredit_biaya,
        dokFJ.voucher,
        dokFJ.bulat,
        dokFJ.kode_mk,
        dokFJ.retur,
        dokFJ.tum,
        dokFJ.kode_tum,
        dokFJ.koreksi,
        dokFJ.referal,
        dokFJ.kode_jual,
        dokFJ.approval,
      ];

      await connection.query(quInsertFJ, valueInsertFJ);

      for (const detail of dokFJ.detail) {
        const valueInsertFJ = [
          kodeFJ,
          detail.id_fj,
          kodeSJ,
          detail.id_sj,
          kodeMB,
          detail.id_do,
          kodeSO,
          detail.id_so,
          detail.kode_item,
          detail.diskripsi,
          detail.satuan,
          detail.qty,
          detail.sat_std,
          detail.qty_std,
          detail.qty_sisa,
          detail.kode_mu,
          detail.kurs,
          detail.kurs_pajak,
          detail.harga_mu,
          detail.diskon,
          detail.diskon_mu,
          detail.potongan_mu,
          detail.kode_pajak,
          detail.pajak,
          detail.include,
          detail.pajak_mu,
          detail.jumlah_mu,
          detail.jumlah_rp,
          detail.berat,
          detail.kode_dept,
          detail.kode_kerja,
          detail.hpp,
          detail.bonus,
          detail.id_bonus,
        ];

        await connection.query(quInsertDetailFJ, valueInsertFJ);
      }
      if (dokFJ.jurnal) {
        await jurnalOtomatis(dokFJ.jurnal, connection, kodeFJ);
      }
      if (dokFJ.audit) {
        const [uCodeFJAudit] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'AU');
        await auditOtomatis(dokFJ.audit, connection, uCodeFJAudit[0]['@pUcode'], kodeFJ);
      }
    }

    return {
      kode_SO: kodeSO,
      kode_SPM: kodeSPM,
      kode_MB: kodeMB,
      kode_sj: kodeSJ,
      kode_fj: kodeFJ,
    };
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};
const exportPusat = async (body, connection) => {
  let kodeFB;
  let kodeFJ;
  let kodeSPM;
  let kodeSO;
  let kodeSJ;
  let kodePO;
  let kodePB;

  try {
    if (body.pusat.so) {
      const dokSO = body.pusat.so;
      const [resultKodeSO] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'SO');
      kodeSO = resultKodeSO[0]['@pUcode'];
      const quInsertSO = `INSERT INTO tb_m_so (kode_so, no_so, tgl_so, no_reff, kode_sales, kode_cust, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, tutup, keterangan, status, approval, tgl_approval, userid, tgl_update, tgl_jatuh_tempo, tgl_bpb, tgl_dikirim, kirim_langsung, cara_kirim, kode_kirim, kode_jual, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const valueInsertSO = [
        kodeSO,
        dokSO.no_so,
        dokSO.tgl_so,
        dokSO.no_reff,
        dokSO.kode_sales,
        dokSO.kode_cust,
        dokSO.alamat_kirim,
        dokSO.via,
        dokSO.fob,
        dokSO.kode_termin,
        dokSO.kode_mu,
        dokSO.kurs,
        dokSO.kurs_pajak,
        dokSO.kena_pajak,
        dokSO.diskon_dok,
        dokSO.total_mu,
        dokSO.diskon_dok_mu,
        dokSO.total_diskon_mu,
        dokSO.total_pajak_mu,
        dokSO.kirim_mu,
        dokSO.netto_mu,
        dokSO.total_rp,
        dokSO.diskon_dok_rp,
        dokSO.total_pajak_rp,
        dokSO.kirim_rp,
        dokSO.netto_rp,
        dokSO.total_berat,
        dokSO.tutup,
        dokSO.keterangan,
        dokSO.status,
        dokSO.approval,
        dokSO.tgl_approval,
        dokSO.userid,
        dokSO.tgl_update,
        dokSO.tgl_jatuh_tempo,
        dokSO.tgl_bpb,
        dokSO.tgl_dikirim,
        dokSO.kirim_langsung,
        dokSO.cara_kirim,
        dokSO.kode_kirim,
        dokSO.kode_jual,
        dokSO.status_kirim,
        dokSO.no_sjpabrik,
        dokSO.tgl_sjpabrik,
        dokSO.tgl_sjfax,
        dokSO.nota,
      ];
      await connection.query(quInsertSO, valueInsertSO);
      const quInsertSODetail = `INSERT INTO tb_d_so (kode_so, id_so, kode_fpac, id_fpac, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, qty_sisa_po, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?); `;
      if (dokSO.detail) {
        for (const detail of dokSO.detail) {
          const valueInsertSODetail = [
            kodeSO,
            detail.id_so,
            detail.kode_fpac,
            detail.id_fpac,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.qty_sisa,
            detail.qty_batal,
            detail.qty_sisa_po,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.berat,
            detail.kode_dept,
            detail.kode_kerja,
          ];
          await connection.query(quInsertSODetail, valueInsertSODetail);
        }
      }

      if (dokSO.audit) {
        const [uCodeSOAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
        await auditOtomatis(body.pusat.so.audit, connection, uCodeSOAudit[0]['@pUcode'], kodeSO);
      }
    }
    if (body.pusat.po) {
      const dokPO = body.pusat.po;
      const [resultKodePO] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'SP');
      kodePO = resultKodePO[0]['@pUcode'];
      const quInsertPO = `INSERT INTO tb_m_sp (kode_sp, no_sp, tgl_sp, kode_supp, tgl_berlaku, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, approval, tgl_approval, kirim_langsung, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const valueInsertPO = [
        kodePO,
        dokPO.no_sp,
        dokPO.tgl_sp,
        dokPO.kode_supp,
        dokPO.tgl_berlaku,
        dokPO.tgl_kirim,
        dokPO.alamat_kirim,
        dokPO.via,
        dokPO.fob,
        dokPO.kode_termin,
        dokPO.kode_mu,
        dokPO.kurs,
        dokPO.kurs_pajak,
        dokPO.kena_pajak,
        dokPO.total_mu,
        dokPO.diskon_dok,
        dokPO.diskon_dok_mu,
        dokPO.total_diskon_mu,
        dokPO.total_pajak_mu,
        dokPO.kirim_mu,
        dokPO.netto_mu,
        dokPO.total_rp,
        dokPO.diskon_dok_rp,
        dokPO.total_diskon_rp,
        dokPO.total_pajak_rp,
        dokPO.kirim_rp,
        dokPO.netto_rp,
        dokPO.total_berat,
        dokPO.keterangan,
        dokPO.status,
        dokPO.userid,
        dokPO.tgl_update,
        dokPO.approval,
        dokPO.tgl_approval,
        dokPO.kirim_langsung,
        dokPO.status_kirim,
        dokPO.no_sjpabrik,
        dokPO.tgl_sjpabrik,
        dokPO.tgl_sjfax,
        dokPO.nota,
      ];
      await connection.query(quInsertPO, valueInsertPO);
      const quInsertPODetail = `INSERT INTO tb_d_sp (kode_sp, id_sp, kode_pp, id_pp, kode_so, id_so, kode_fpb, id_fpb, kode_fpac, id_fpac, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, kontrak) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      if (dokPO.detail) {
        for (const detail of dokPO.detail) {
          const valueInsertPODetail = [
            kodePO,
            detail.id_sp,
            detail.kode_pp,
            detail.id_pp,
            kodeSO,
            detail.id_so,
            detail.kode_fpb,
            detail.id_fpb,
            detail.kode_fpac,
            detail.id_fpac,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.qty_sisa,
            detail.qty_batal,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.kode_dept,
            detail.kode_kerja,
            detail.kontrak,
          ];
          await connection.query(quInsertPODetail, valueInsertPODetail);
        }
      }

      if (dokPO.audit) {
        const [uCodeSOAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
        await auditOtomatis(body.pusat.po.audit, connection, uCodeSOAudit[0]['@pUcode'], kodePO);
      }
    }
    if (body.pusat.pb) {
      const dokPB = body.pusat.pb;
      const quInsertPB = `INSERT INTO tb_m_lpb (kode_lpb, no_lpb, tgl_lpb, tgl_trxlpb, tgl_sj, no_reff, dokumen, kode_gudang, kode_supp, fob, via, pengemudi, nopol, persediaan, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, total_berat, status, userid, tgl_update, kirim, kirim_mu, diskon_dok, diskon_dok_rp, kena_pajak, kode_termin, kontrak) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const quInsertDetailPb = `INSERT INTO tb_d_lpb (kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty_po, sat_sj, qty_sj, qty, sat_std, qty_std, qty_sisa, qty_retur, qty_lkb, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, export, kode_fpb, id_fpb, kode_fpac, id_fpac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const [resultKodePB] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'PB');
      kodePB = resultKodePB[0]['@pUcode'];
      const valueInsertPB = [
        kodePB,
        dokPB.no_lpb,
        dokPB.tgl_lpb,
        dokPB.tgl_trxlpb,
        dokPB.tgl_sj,
        dokPB.no_reff,
        dokPB.dokumen,
        dokPB.kode_gudang,
        dokPB.kode_supp,
        dokPB.fob,
        dokPB.via,
        dokPB.pengemudi,
        dokPB.nopol,
        dokPB.persediaan,
        dokPB.total_rp,
        dokPB.total_diskon_rp,
        dokPB.total_pajak_rp,
        dokPB.netto_rp,
        dokPB.keterangan,
        dokPB.total_berat,
        dokPB.status,
        dokPB.userid,
        dokPB.tgl_update,
        dokPB.kirim,
        dokPB.kirim_mu,
        dokPB.diskon_dok,
        dokPB.diskon_dok_rp,
        dokPB.kena_pajak,
        dokPB.kode_termin,
        dokPB.kontrak,
      ];
      await connection.query(quInsertPB, valueInsertPB);
      if (dokPB.detail) {
        for (const detail of dokPB.detail) {
          const valueInsertDetailPB = [
            kodePB,
            detail.id_lpb,
            kodePO,
            detail.id_sp,
            detail.kode_pp,
            detail.id_pp,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty_po,
            detail.sat_sj,
            detail.qty_sj,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.qty_sisa,
            detail.qty_retur,
            detail.qty_lkb,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.ket,
            detail.kode_dept,
            detail.kode_kerja,
            detail.export,
            detail.kode_fpb,
            detail.id_fpb,
            detail.kode_fpac,
            detail.id_fpac,
          ];
          await connection.query(quInsertDetailPb, valueInsertDetailPB);
        }
      }

      if (dokPB.audit) {
        const [uCodeSOAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
        await auditOtomatis(body.pusat.pb.audit, connection, uCodeSOAudit[0]['@pUcode'], kodePB);
      }

      if (dokPB.jurnal) {
        await jurnalOtomatis(dokPB.jurnal, connection, kodePB, 'PB');
      }
    }

    if (body.pusat.fb) {
      const dokFB = body.pusat.fb;
      const quInsertFB = `INSERT INTO tb_m_fb (kode_fb, no_fb, tgl_fb, tgl_trxfb, tgl_buku, kode_supp, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat,kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, kode_lpb) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?, ?, ?, ?, ?, ?, ?, ?)
`;
      const quInsertDetailFB = `INSERT INTO tb_d_fb (kode_fb, id_fb, kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty, sat_std, qty_std, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, berat) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
`;
      const [resultKodeFB] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'FB');
      kodeFB = resultKodeFB[0]['@pUcode'];
      const valueInsertFB = [
        kodeFB,
        dokFB.no_fb,
        dokFB.tgl_fb,
        dokFB.tgl_trxfb,
        dokFB.tgl_buku,
        dokFB.kode_supp,
        dokFB.kode_termin,
        dokFB.kode_mu,
        dokFB.kurs,
        dokFB.kurs_pajak,
        dokFB.kena_pajak,
        dokFB.no_faktur_pajak,
        dokFB.total_mu,
        dokFB.diskon_dok,
        dokFB.diskon_dok_mu,
        dokFB.total_diskon_mu,
        dokFB.total_pajak_mu,
        dokFB.kirim_mu,
        dokFB.netto_mu,
        dokFB.memo_mu,
        dokFB.lunas_mu,
        dokFB.memo_pajak,
        dokFB.lunas_pajak,
        dokFB.total_rp,
        dokFB.diskon_dok_rp,
        dokFB.total_diskon_rp,
        dokFB.total_pajak_rp,
        dokFB.kirim_rp,
        dokFB.netto_rp,
        dokFB.total_berat,
        dokFB.kode_akun_kirim,
        dokFB.kode_akun_diskon_termin,
        dokFB.kode_akun_diskon_dok,
        dokFB.keterangan,
        dokFB.status,
        dokFB.userid,
        dokFB.tgl_update,
        kodePB,
      ];
      await connection.query(quInsertFB, valueInsertFB);
      if (dokFB.detail) {
        for (const detail of dokFB.detail) {
          const valueInsertDetailFB = [
            kodeFB,
            detail.id_fb,
            kodePB,
            detail.id_lpb,
            kodePO,
            detail.id_sp,
            detail.kode_pp,
            detail.id_pp,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.ket,
            detail.kode_dept,
            detail.kode_kerja,
            detail.berat,
          ];
          await connection.query(quInsertDetailFB, valueInsertDetailFB);
        }
      }
      if (dokFB.audit) {
        const [uCodeFBAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
        await auditOtomatis(body.pembeli.fb.audit, connection, uCodeFBAudit[0]['@pUcode'], kodePB);
      }
    }

    if (body.pusat.spm) {
      const dokSPM = body.pusat.spm;
      const quInsertSPM = `INSERT INTO tb_m_do (kode_do, no_do, tgl_kirim, tgl_do, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const quInsertDetail = `INSERT INTO tb_d_do (kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const [resultKodeSPM] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'DO');
      kodeSPM = resultKodeSPM[0]['@pUcode'];
      const valueInsertSPM = [
        kodeSPM,
        dokSPM.no_do,
        dokSPM.tgl_kirim,
        dokSPM.tgl_do,
        dokSPM.kode_cust,
        dokSPM.alamat_kirim,
        dokSPM.via,
        dokSPM.fob,
        dokSPM.pengemudi,
        dokSPM.nopol,
        dokSPM.total_berat,
        dokSPM.keterangan,
        dokSPM.status,
        dokSPM.userid,
        dokSPM.tgl_update,
        dokSPM.kode_gudang,
        dokSPM.kode_kirim,
        dokSPM.kode_jual,
      ];
      await connection.query(quInsertSPM, valueInsertSPM);
      if (dokSPM.detail) {
        for (const detail of dokSPM.detail) {
          const valueInsertDetail = [
            kodeSPM,
            detail.id_do,
            kodeSO,
            detail.id_so,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.qty_sisa,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.berat,
            detail.kode_dept,
            detail.kode_kerja,
            detail.qty_batal,
          ];
          await connection.query(quInsertDetail, valueInsertDetail);
        }
      }
      if (dokSPM.audit) {
        const [uCodeSPMAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
        await auditOtomatis(dokSPM.audit, connection, uCodeSPMAudit[0]['@pUcode'], kodeSPM);
      }
    }

    if (body.pusat.sj) {
      const dokSJ = body.pusat.sj;
      const quInsertSJ = `INSERT INTO tb_m_sj (kode_sj, no_sj, tgl_sj, tgl_trxsj, no_reff, kode_gudang, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, dokumen, kode_jual, kirim) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const quInsertDetail = `INSERT INTO tb_d_sj (kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak, harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu, no_kontrak) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const [resultKodeSJ] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'SJ');
      kodeSJ = resultKodeSJ[0]['@pUcode'];
      const valueInsertSJ = [
        kodeSJ,
        dokSJ.no_sj,
        dokSJ.tgl_sj,
        dokSJ.tgl_trxsj,
        dokSJ.no_reff,
        dokSJ.kode_gudang,
        dokSJ.kode_cust,
        dokSJ.alamat_kirim,
        dokSJ.via,
        dokSJ.fob,
        dokSJ.pengemudi,
        dokSJ.nopol,
        dokSJ.total_rp,
        dokSJ.total_diskon_rp,
        dokSJ.total_pajak_rp,
        dokSJ.netto_rp,
        dokSJ.total_berat,
        dokSJ.keterangan,
        dokSJ.status,
        dokSJ.userid,
        dokSJ.tgl_update,
        dokSJ.dokumen,
        dokSJ.kode_jual,
        dokSJ.kirim,
      ];
      await connection.query(quInsertSJ, valueInsertSJ);
      if (dokSJ.detail) {
        for (const detail of dokSJ.detail) {
          const valueInsertDetail = [
            kodeSJ,
            detail.id_sj,
            kodeSPM,
            detail.id_do,
            kodeSO,
            detail.id_so,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.qty_sisa,
            detail.qty_retur,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.hpp,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.kode_dept,
            detail.kode_kerja,
            detail.diskon_dok_mu,
            detail.kirim_mu,
            detail.no_kontrak,
          ];
          await connection.query(quInsertDetail, valueInsertDetail);
        }
      }
      if (dokSJ.jurnal) {
        await jurnalOtomatis(dokSJ.jurnal, connection, kodeSJ);
      }
      if (dokSJ.audit) {
        const [uCodeSJAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
        await auditOtomatis(dokSJ.audit, connection, uCodeSJAudit[0]['@pUcode'], kodeSJ);
      }
    }
    if (body.pusat.fj) {
      const dokFJ = body.pusat.fj;
      const quInsertFJ = `INSERT INTO tb_m_fj (kode_fj, no_fj, tgl_fj, tgl_trxfj, tgl_buku, no_reff, kode_sales, kode_cust, kode_akun_piutang, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, uang_muka_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, dokumen, beban_antar_cabang, kode_tagih, kode_penjual, bd, bayar_mu, tunai, debet, debet_tunai, kredit, kredit_dp, kredit_diskon, kredit_bp, kredit_biaya, voucher, bulat, kode_mk, retur, tum, kode_tum, koreksi, referal, kode_jual, approval) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      const quInsertDetailFJ = `INSERT INTO tb_d_fj (kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, hpp, bonus, id_bonus) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      const [resultKodeFJ] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'FJ');
      kodeFJ = resultKodeFJ[0]['@pUcode'];
      const valueInsertFJ = [
        kodeFJ,
        dokFJ.no_fj,
        dokFJ.tgl_fj,
        dokFJ.tgl_trxfj,
        dokFJ.tgl_buku,
        dokFJ.no_reff,
        dokFJ.kode_sales,
        dokFJ.kode_cust,
        dokFJ.kode_akun_piutang,
        dokFJ.tgl_kirim,
        dokFJ.alamat_kirim,
        dokFJ.via,
        dokFJ.fob,
        dokFJ.kode_termin,
        dokFJ.kode_mu,
        dokFJ.kurs,
        dokFJ.kurs_pajak,
        dokFJ.kena_pajak,
        dokFJ.no_faktur_pajak,
        dokFJ.diskon_dok,
        dokFJ.total_mu,
        dokFJ.diskon_dok_mu,
        dokFJ.total_diskon_mu,
        dokFJ.total_pajak_mu,
        dokFJ.kirim_mu,
        dokFJ.netto_mu,
        dokFJ.uang_muka_mu,
        dokFJ.memo_mu,
        dokFJ.lunas_mu,
        dokFJ.memo_pajak,
        dokFJ.lunas_pajak,
        dokFJ.total_rp,
        dokFJ.diskon_dok_rp,
        dokFJ.total_diskon_rp,
        dokFJ.total_pajak_rp,
        dokFJ.kirim_rp,
        dokFJ.netto_rp,
        dokFJ.total_berat,
        dokFJ.kode_akun_kirim,
        dokFJ.kode_akun_diskon_termin,
        dokFJ.kode_akun_diskon_dok,
        dokFJ.keterangan,
        dokFJ.status,
        dokFJ.userid,
        dokFJ.tgl_update,
        dokFJ.dokumen,
        dokFJ.beban_antar_cabang,
        dokFJ.kode_tagih,
        dokFJ.kode_penjual,
        dokFJ.bd,
        dokFJ.bayar_mu,
        dokFJ.tunai,
        dokFJ.debet,
        dokFJ.debet_tunai,
        dokFJ.kredit,
        dokFJ.kredit_dp,
        dokFJ.kredit_diskon,
        dokFJ.kredit_bp,
        dokFJ.kredit_biaya,
        dokFJ.voucher,
        dokFJ.bulat,
        dokFJ.kode_mk,
        dokFJ.retur,
        dokFJ.tum,
        dokFJ.kode_tum,
        dokFJ.koreksi,
        dokFJ.referal,
        dokFJ.kode_jual,
        dokFJ.approval,
      ];
      await connection.query(quInsertFJ, valueInsertFJ);

      for (const detail of dokFJ.detail) {
        const valueInsertFJ = [
          kodeFJ,
          detail.id_fj,
          kodeSJ,
          detail.id_sj,
          kodeSPM,
          detail.id_do,
          kodeSO,
          detail.id_so,
          detail.kode_item,
          detail.diskripsi,
          detail.satuan,
          detail.qty,
          detail.sat_std,
          detail.qty_std,
          detail.qty_sisa,
          detail.kode_mu,
          detail.kurs,
          detail.kurs_pajak,
          detail.harga_mu,
          detail.diskon,
          detail.diskon_mu,
          detail.potongan_mu,
          detail.kode_pajak,
          detail.pajak,
          detail.include,
          detail.pajak_mu,
          detail.jumlah_mu,
          detail.jumlah_rp,
          detail.berat,
          detail.kode_dept,
          detail.kode_kerja,
          detail.hpp,
          detail.bonus,
          detail.id_bonus,
        ];
        await connection.query(quInsertDetailFJ, valueInsertFJ);
      }
      if (dokFJ.jurnal) {
        await jurnalOtomatis(dokFJ.jurnal, connection, kodeFJ);
      }
      if (dokFJ.audit) {
        const [uCodeFJAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
        await auditOtomatis(dokFJ.audit, connection, uCodeFJAudit[0]['@pUcode'], kodeFJ);
      }
    }
    return {
      kodeFB: kodeFB,
      kodeFJ: kodeFJ,
      kodeSPM: kodeSPM,
      kodeSO: kodeSO,
      kodeSJ: kodeSJ,
      kodePO: kodePO,
      kodePB: kodePB,
    };
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};
const exportCabangBeli = async (body, connection) => {
  let kodeFB;
  let kodePB;
  let kodePO;
  let kodePP;

  try {
    if (body.pembeli.pp) {
      const dokPP = body.pembeli.pp;
      const quInsertPP = `INSERT INTO tb_m_pp (kode_pp, no_pp, tgl_pp, dokumen, peminta, kode_dept, keterangan, status, userid, tgl_update, approval, tgl_approval) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const quInsertDetailPP = `INSERT INTO tb_d_pp (kode_pp, id_pp, id, id_ket, stok, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, tgl_butuh) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
      const [resultKodePP] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'PP');
      kodePP = resultKodePP[0]['@pUcode'];
      const valueInsertPP = [
        kodePP,
        dokPP.no_pp,
        dokPP.tgl_pp,
        dokPP.dokumen,
        dokPP.peminta,
        dokPP.kode_dept,
        dokPP.keterangan,
        dokPP.status,
        dokPP.userid,
        dokPP.tgl_update,
        dokPP.approval,
        dokPP.tgl_approval,
      ];

      await connection.query(quInsertPP, valueInsertPP);
      if (dokPP.detail) {
        for (const detail of dokPP.detail) {
          const valueInsertDetailPP = [
            kodePP,
            detail.id_pp,
            detail.id,
            detail.id_ket,
            detail.stok,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.qty_sisa,
            detail.qty_batal,
            detail.tgl_butuh,
          ];
          await connection.query(quInsertDetailPP, valueInsertDetailPP);
        }
      }

      if (dokPP.audit) {
        const [uCodePPAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'AU');
        await auditOtomatis(dokPP.audit, connection, uCodePPAudit[0]['@pUcode'], kodePP);
      }
    }
    if (body.pembeli.po) {
      const dokPO = body.pembeli.po;
      const [resultKodePO] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'SP');
      kodePO = resultKodePO[0]['@pUcode'];
      const quInsertPO = `INSERT INTO tb_m_sp (kode_sp, no_sp, tgl_sp, kode_supp, tgl_berlaku, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, approval, tgl_approval, kirim_langsung, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const valueInsertPO = [
        kodePO,
        dokPO.no_sp,
        dokPO.tgl_sp,
        dokPO.kode_supp,
        dokPO.tgl_berlaku,
        dokPO.tgl_kirim,
        dokPO.alamat_kirim,
        dokPO.via,
        dokPO.fob,
        dokPO.kode_termin,
        dokPO.kode_mu,
        dokPO.kurs,
        dokPO.kurs_pajak,
        dokPO.kena_pajak,
        dokPO.total_mu,
        dokPO.diskon_dok,
        dokPO.diskon_dok_mu,
        dokPO.total_diskon_mu,
        dokPO.total_pajak_mu,
        dokPO.kirim_mu,
        dokPO.netto_mu,
        dokPO.total_rp,
        dokPO.diskon_dok_rp,
        dokPO.total_diskon_rp,
        dokPO.total_pajak_rp,
        dokPO.kirim_rp,
        dokPO.netto_rp,
        dokPO.total_berat,
        dokPO.keterangan,
        dokPO.status,
        dokPO.userid,
        dokPO.tgl_update,
        dokPO.approval,
        dokPO.tgl_approval,
        dokPO.kirim_langsung,
        dokPO.status_kirim,
        dokPO.no_sjpabrik,
        dokPO.tgl_sjpabrik,
        dokPO.tgl_sjfax,
        dokPO.nota,
      ];
      await connection.query(quInsertPO, valueInsertPO);
      const quInsertPODetail = `INSERT INTO tb_d_sp (kode_sp, id_sp, kode_pp, id_pp, kode_so, id_so, kode_fpb, id_fpb, kode_fpac, id_fpac, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, kontrak) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      if (dokPO.detail) {
        for (const detail of dokPO.detail) {
          const valueInsertPODetail = [
            kodePO,
            detail.id_sp,
            kodePP,
            detail.id_pp,
            detail.kode_so,
            detail.id_so,
            detail.kode_fpb,
            detail.id_fpb,
            detail.kode_fpac,
            detail.id_fpac,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.qty_sisa,
            detail.qty_batal,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.kode_dept,
            detail.kode_kerja,
            detail.kontrak,
          ];
          await connection.query(quInsertPODetail, valueInsertPODetail);
        }
      }

      if (dokPO.audit) {
        const [uCodeSOAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'AU');
        await auditOtomatis(body.pusat.po.audit, connection, uCodeSOAudit[0]['@pUcode'], kodePO);
      }
    }
    if (body.pembeli.pb) {
      const dokPB = body.pembeli.pb;
      const quInsertPB = `INSERT INTO tb_m_lpb (kode_lpb, no_lpb, tgl_lpb, tgl_trxlpb, tgl_sj, no_reff, dokumen, kode_gudang, kode_supp, fob, via, pengemudi, nopol, persediaan, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, total_berat, status, userid, tgl_update, kirim, kirim_mu, diskon_dok, diskon_dok_rp, kena_pajak, kode_termin, kontrak) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const quInsertDetailPb = `INSERT INTO tb_d_lpb (kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty_po, sat_sj, qty_sj, qty, sat_std, qty_std, qty_sisa, qty_retur, qty_lkb, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, export, kode_fpb, id_fpb, kode_fpac, id_fpac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
      const [resultKodePB] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'PB');
      kodePB = resultKodePB[0]['@pUcode'];
      const valueInsertPB = [
        kodePB,
        dokPB.no_lpb,
        dokPB.tgl_lpb,
        dokPB.tgl_trxlpb,
        dokPB.tgl_sj,
        dokPB.no_reff,
        dokPB.dokumen,
        dokPB.kode_gudang,
        dokPB.kode_supp,
        dokPB.fob,
        dokPB.via,
        dokPB.pengemudi,
        dokPB.nopol,
        dokPB.persediaan,
        dokPB.total_rp,
        dokPB.total_diskon_rp,
        dokPB.total_pajak_rp,
        dokPB.netto_rp,
        dokPB.keterangan,
        dokPB.total_berat,
        dokPB.status,
        dokPB.userid,
        dokPB.tgl_update,
        dokPB.kirim,
        dokPB.kirim_mu,
        dokPB.diskon_dok,
        dokPB.diskon_dok_rp,
        dokPB.kena_pajak,
        dokPB.kode_termin,
        dokPB.kontrak,
      ];
      await connection.query(quInsertPB, valueInsertPB);
      if (dokPB.detail) {
        for (const detail of dokPB.detail) {
          const valueInsertDetailPB = [
            kodePB,
            detail.id_lpb,
            kodePO,
            detail.id_sp,
            kodePP,
            detail.id_pp,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty_po,
            detail.sat_sj,
            detail.qty_sj,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.qty_sisa,
            detail.qty_retur,
            detail.qty_lkb,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.ket,
            detail.kode_dept,
            detail.kode_kerja,
            detail.export,
            detail.kode_fpb,
            detail.id_fpb,
            detail.kode_fpac,
            detail.id_fpac,
          ];
          await connection.query(quInsertDetailPb, valueInsertDetailPB);
        }
      }

      if (dokPB.audit) {
        const [uCodeSOAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'AU');
        await auditOtomatis(body.pusat.pb.audit, connection, uCodeSOAudit[0]['@pUcode'], kodePB);
      }

      if (dokPB.jurnal) {
        await jurnalOtomatis(dokPB.jurnal, connection, kodePB);
      }
    }
    if (body.pembeli.fb) {
      const dokFB = body.pembeli.fb;
      const quInsertFB = `INSERT INTO tb_m_fb (kode_fb, no_fb, tgl_fb, tgl_trxfb, tgl_buku, kode_supp, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat,kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, kode_lpb) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?, ?, ?, ?, ?, ?, ?, ?)
`;
      const quInsertDetailFB = `INSERT INTO tb_d_fb (kode_fb, id_fb, kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty, sat_std, qty_std, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, berat) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
`;
      const [resultKodeFB] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'FB');
      kodeFB = resultKodeFB[0]['@pUcode'];
      const valueInsertFB = [
        kodeFB,
        dokFB.no_fb,
        dokFB.tgl_fb,
        dokFB.tgl_trxfb,
        dokFB.tgl_buku,
        dokFB.kode_supp,
        dokFB.kode_termin,
        dokFB.kode_mu,
        dokFB.kurs,
        dokFB.kurs_pajak,
        dokFB.kena_pajak,
        dokFB.no_faktur_pajak,
        dokFB.total_mu,
        dokFB.diskon_dok,
        dokFB.diskon_dok_mu,
        dokFB.total_diskon_mu,
        dokFB.total_pajak_mu,
        dokFB.kirim_mu,
        dokFB.netto_mu,
        dokFB.memo_mu,
        dokFB.lunas_mu,
        dokFB.memo_pajak,
        dokFB.lunas_pajak,
        dokFB.total_rp,
        dokFB.diskon_dok_rp,
        dokFB.total_diskon_rp,
        dokFB.total_pajak_rp,
        dokFB.kirim_rp,
        dokFB.netto_rp,
        dokFB.total_berat,
        dokFB.kode_akun_kirim,
        dokFB.kode_akun_diskon_termin,
        dokFB.kode_akun_diskon_dok,
        dokFB.keterangan,
        dokFB.status,
        dokFB.userid,
        dokFB.tgl_update,
        kodePB,
      ];
      await connection.query(quInsertFB, valueInsertFB);
      if (dokFB.detail) {
        for (const detail of dokFB.detail) {
          const valueInsertDetailFB = [
            kodeFB,
            detail.id_fb,
            kodePB,
            detail.id_lpb,
            kodePO,
            detail.id_sp,
            kodePP,
            detail.id_pp,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.ket,
            detail.kode_dept,
            detail.kode_kerja,
            detail.berat,
          ];
          await connection.query(quInsertDetailFB, valueInsertDetailFB);
        }
      }
      if (dokFB.audit) {
        const [uCodeFBAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'AU');
        await auditOtomatis(body.pembeli.fb.audit, connection, uCodeFBAudit[0]['@pUcode'], kodePB);
      }
    }
    return {
      kodeFB: kodeFB,
      kodePB: kodePB,
      kodePO: kodePO,
      kodePP: kodePP,
    };
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};
const getDetailCustomerFPAC = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
      SELECT
  a.kode_cust,
  a.kode_mu,
  a.no_cust,
  a.kode_termin,
  a.harga_def,
  a.diskon_def,
  a.kode_pajak,
  concat(
    ifnull( a.alamat_kirim1, "" ),
  IF
    (
      ifnull( a.alamat_kirim1, "" )= "",
      "",
    CHAR ( 13 )),
    ifnull( a.alamat_kirim2, "" ),
  IF
    (
      ifnull( a.alamat_kirim2, "" )= "",
      "",
    CHAR ( 13 )),
    upper(
    ifnull( a.kota_kirim, "" )),
  IF
    (
      ifnull( a.kota_kirim, "" )= "",
      "",
    CHAR ( 13 )),
    upper(
    ifnull( a.propinsi_kirim, "" )),
  IF
    (
      ifnull( a.propinsi_kirim, "" )= "",
      "",
    CHAR ( 13 )),
    upper(
    ifnull( a.negara_kirim, "" )) 
  ) AS alamat_kirim1,
  a.catatan,
  a.aktif,
  a.tipe,
  a.kelas,
  a.kode_akun_piutang,
  ak.nama_akun nama_akun_piutang,
  ak.no_akun no_akun_piutang,
  concat( no_cust, "-", nama_relasi ) AS subledger,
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
  nama_sales,
  a.tipe,
  a.kode_akun_beban,
  a.beban_dikirim,
  a.beban_diambil 
FROM
  tb_m_cust a
  LEFT OUTER JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
  LEFT OUTER JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
  LEFT OUTER JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
  LEFT OUTER JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
  LEFT JOIN tb_m_area ar ON ( ar.kode_area = a.kode_area )
  LEFT OUTER JOIN tb_m_sales f ON f.kode_sales = ar.kode_sales
  LEFT OUTER JOIN tb_m_akun ak ON ak.kode_akun = a.kode_akun_piutang 
WHERE
  a.kode_cust = "${param1}"
   `;
  return dbEnt.query(selectSql);
};
function Recalc_MemoKredit(resultMaster, resultDetail) {
  let vPajak = 0;
  let vDiskonPerBarang = 0;
  let vTotDiskonPerBarang = 0;
  let vTotal_mu = 0;
  let vNetto_mu = 0;
  let vTotal_dpp = 0;
  let vTotal_Diskon_mu = 0;

  const quMKPusat = resultMaster[0];

  quMKPusat.total_mu = 0;
  quMKPusat.total_diskon_mu = 0;
  quMKPusat.total_pajak_mu = 0;
  quMKPusat.netto_mu = 0;
  quMKPusat.diskon_dok_mu = 0;

  resultDetail.forEach((item) => {
    vTotal_mu += parseFloat(item.jumlah_mu);

    vTotal_Diskon_mu += parseFloat(item.qty_std) * (parseFloat(item.diskon_mu) + parseFloat(item.potongan_mu));

    try {
      vDiskonPerBarang = (parseFloat(item.disc_per_item) / parseFloat(item.qty_fj)) * parseFloat(item.qty);
    } catch (e) {
      vDiskonPerBarang = 0;
    }

    vTotDiskonPerBarang += vDiskonPerBarang;

    if ((quMKPusat.kena_pajak === 'I' || quMKPusat.kena_pajak === 'E') && item.kode_pajak === quMKPusat.kode_pajak) {
      if (quMKPusat.kena_pajak === 'E') {
        item.include = 'E';
        item.pajak_mu = (parseFloat(item.pajak_fj) / parseFloat(item.qty_fj)) * parseFloat(item.qty);
        vNetto_mu += parseFloat(item.jumlah_mu) + parseFloat(item.pajak_mu);
        vTotal_dpp += parseFloat(item.jumlah_mu) - vDiskonPerBarang;
      } else {
        item.include = 'I';
        item.pajak_mu = (parseFloat(item.pajak_fj) / parseFloat(item.qty_fj)) * parseFloat(item.qty);
        vNetto_mu += parseFloat(item.jumlah_mu);
        vTotal_dpp += parseFloat(item.jumlah_mu) - vDiskonPerBarang - parseFloat(item.pajak_mu);
      }
      vPajak += parseFloat(item.pajak_mu);
    } else {
      item.include = 'N';
      item.pajak_mu = 0;
      vNetto_mu += parseFloat(item.jumlah_mu);
      vTotal_dpp += parseFloat(item.jumlah_mu) - vDiskonPerBarang;
    }
  });

  quMKPusat.total_mu = vTotal_mu;
  quMKPusat.total_pajak_mu = vPajak;
  quMKPusat.total_pajak_rp = vPajak;
  quMKPusat.netto_mu = vNetto_mu - vTotDiskonPerBarang;
  quMKPusat.total_diskon_mu = vTotal_Diskon_mu;
  quMKPusat.diskon_dok_mu = vTotDiskonPerBarang;

  return {
    master: quMKPusat,
    details: resultDetail,
  };
}

const quSetting = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
   SELECT a.*,
       b.no_akun no_hutang,
       b.nama_akun nama_hutang,
       b.tipe tipe_hutang,
       c.no_akun no_diskon_beli,
       c.nama_akun nama_diskon_beli,
       c.tipe tipe_diskon_beli,
       d.no_akun no_kirim,
       d.nama_akun nama_kirim,
       d.tipe tipe_kirim,
       e.no_akun no_beban,
       e.nama_akun nama_beban,
       e.tipe tipe_beban,
       f.no_akun no_retbeli,
       f.nama_akun nama_retbeli,
       f.tipe tipe_retbeli,
       g.no_akun no_piutang,
       g.nama_akun nama_piutang,
       g.tipe tipe_piutang,
       h.no_akun no_diskon_item,
       h.nama_akun nama_diskon_item,
       h.tipe tipe_diskon_item,
       i.no_akun no_persediaan,
       i.nama_akun nama_persediaan,
       i.tipe tipe_persediaan,
       j.no_akun no_uangmukabeli,
       j.nama_akun nama_uangmukabeli,
       j.tipe tipe_uangmukabeli,
       k.no_akun no_penjualan,
       k.nama_akun nama_penjualan,
       k.tipe tipe_penjualan,
       l.no_akun no_retjual,
       l.nama_akun nama_retjual,
       l.tipe tipe_retjual,
       m.no_akun no_diskon_jual,
       m.nama_akun nama_diskon_jual,
       m.tipe tipe_diskon_jual,
       n.no_akun no_hpp,
       n.nama_akun nama_hpp,
       n.tipe tipe_hpp,
       o.no_akun no_rl_berjalan,
       o.nama_akun nama_rl_berjalan,
       o.tipe tipe_rl_berjalan,
       p.no_akun no_rl_ditahan,
       p.nama_akun nama_rl_ditahan,
       p.tipe tipe_rl_ditahan,
       q.no_akun no_rl_kurs,
       q.nama_akun nama_rl_kurs,
       q.tipe tipe_rl_kurs,
       s.no_akun no_uangmukajual,
       s.nama_akun nama_uangmukajual,
       s.tipe tipe_uangmukajual,
       udf_issubledger(a.kode_akun_uangmukajual) as isledger_uangmukajual,
       t.no_akun no_termin_jual,
       t.nama_akun nama_termin_jual,
       t.tipe tipe_termin_jual,
       u.no_akun no_termin_beli,
       u.nama_akun nama_termin_beli,
       u.tipe tipe_termin_beli,
       v.no_akun no_kerusakan_barang,
       v.nama_akun nama_kerusakan_barang,
       v.tipe tipe_kerusakan_barang,
       w.no_akun no_kas,
       w.nama_akun nama_kas,
       w.tipe tipe_kas,
       z.no_akun no_kastunai,
       z.nama_akun nama_kastunai,
       z.tipe tipe_kastunai,
       x.no_akun no_hutang_bg,
       x.nama_akun nama_hutang_bg,
       x.tipe tipe_hutang_bg,
       y.no_akun no_piutang_bg,
       y.nama_akun nama_piutang_bg,
       y.tipe tipe_piutang_bg,
       g1.nama_gudang, 
       g1.alamat alamat_gudang,
       g1.alamat2 alamat_gudang2,
       r.no_akun no_rl_pembulatan,
       r.nama_akun nama_rl_pembulatan,
       r.tipe tipe_rl_pembulatan,
       pc.no_akun no_penjualan_cabang,
       pc.nama_akun nama_penjualan_cabang,
       mp.no_akun no_modal,
       mp.nama_akun nama_modal,
       md.no_akun no_debet,
       md.nama_akun nama_debet,
       mdt.no_akun no_dtunai,
       mdt.nama_akun nama_dtunai,
       mk.no_akun no_kredit,
       mk.nama_akun nama_kredit,
       mkd.no_akun no_kdiskon,
       mkd.nama_akun nama_kdiskon,
       mkb.no_akun no_kbiaya,
       mkb.nama_akun nama_kbiaya,
       mv.no_akun no_voucher,
       mv.nama_akun nama_voucher,      
       mbl.no_akun no_bulat,
       mbl.nama_akun nama_bulat,    
       fnp.no_akun no_fnp,
       fnp.nama_akun nama_fnp        
FROM tb_preferensi a
     LEFT OUTER JOIN tb_m_akun b ON b.kode_akun = a.kode_akun_hutang
     LEFT OUTER JOIN tb_m_akun c ON c.kode_akun = a.kode_akun_diskon_beli
     LEFT OUTER JOIN tb_m_akun d ON d.kode_akun = a.kode_akun_pengiriman
     LEFT OUTER JOIN tb_m_akun e ON e.kode_akun = a.kode_akun_biaya
     LEFT OUTER JOIN tb_m_akun f ON f.kode_akun = a.kode_akun_retbeli
     LEFT OUTER JOIN tb_m_akun g ON g.kode_akun = a.kode_akun_piutang
     LEFT OUTER JOIN tb_m_akun h ON h.kode_akun = a.kode_akun_diskon_item
     LEFT OUTER JOIN tb_m_akun i ON i.kode_akun = a.kode_akun_persediaan
     LEFT OUTER JOIN tb_m_akun j ON j.kode_akun = a.kode_akun_uangmukabeli
     LEFT OUTER JOIN tb_m_akun k ON k.kode_akun = a.kode_akun_jual
     LEFT OUTER JOIN tb_m_akun l ON l.kode_akun = a.kode_akun_retjual
     LEFT OUTER JOIN tb_m_akun m ON m.kode_akun = a.kode_akun_diskon_jual
     LEFT OUTER JOIN tb_m_akun n ON n.kode_akun = a.kode_akun_hpp
     LEFT OUTER JOIN tb_m_akun o ON o.kode_akun = a.kode_akun_rl_berjalan
     LEFT OUTER JOIN tb_m_akun p ON p.kode_akun = a.kode_akun_rl_ditahan
     LEFT OUTER JOIN tb_m_akun q ON q.kode_akun = a.kode_akun_rl_kurs
     LEFT OUTER JOIN tb_m_akun s ON s.kode_akun = a.kode_akun_uangmukajual
     LEFT OUTER JOIN tb_m_akun t ON t.kode_akun = a.kode_termin_jual
     LEFT OUTER JOIN tb_m_akun u ON u.kode_akun = a.kode_termin_beli
     LEFT OUTER JOIN tb_m_akun v ON v.kode_akun = a.kode_akun_kerusakan_barang
     LEFT OUTER JOIN tb_m_akun w ON w.kode_akun = a.kode_akun_kas
     LEFT OUTER JOIN tb_m_akun z ON z.kode_akun = a.kode_akun_kastunai
     LEFT OUTER JOIN tb_m_akun X ON x.kode_akun = a.kode_akun_hutang_bg
     LEFT OUTER JOIN tb_m_akun Y ON y.kode_akun = a.kode_akun_piutang_bg
     LEFT OUTER JOIN tb_m_akun r ON r.kode_akun = a.kode_akun_rl_pembulatan
     LEFT OUTER JOIN tb_m_akun pc ON pc.kode_akun = a.kode_akun_penjualan_cabang
     LEFT OUTER JOIN tb_m_akun mp ON mp.kode_akun = a.kode_akun_modal
     LEFT OUTER JOIN tb_m_gudang g1 ON g1.kode_gudang = a.kode_gudang
     LEFT OUTER JOIN tb_m_akun md ON md.kode_akun = a.kode_akun_debet
     LEFT OUTER JOIN tb_m_akun mdt ON mdt.kode_akun = a.kode_akun_dtunai
     LEFT OUTER JOIN tb_m_akun mk ON mk.kode_akun = a.kode_akun_kredit
     LEFT OUTER JOIN tb_m_akun mkd ON mkd.kode_akun = a.kode_akun_kdiskon
     LEFT OUTER JOIN tb_m_akun mkb ON mkb.kode_akun = a.kode_akun_kbiaya
     LEFT OUTER JOIN tb_m_akun mv ON mv.kode_akun = a.kode_akun_voucher
     LEFT OUTER JOIN tb_m_akun mbl ON mbl.kode_akun = a.kode_akun_bulat
     LEFT OUTER JOIN tb_m_akun fnp ON fnp.kode_akun = a.kode_akun_fnp
   `;
  return dbEnt.query(selectSql);
};
const quKodeAkunPiutang = async (ent, kodeCust) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
   SELECT
  a.kode_akun_piutang,
  b.nama_relasi 
FROM
  tb_m_cust a
  LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi 
WHERE
  a.kode_cust = "${kodeCust}";
   `;
  return dbEnt.query(selectSql);
};
const DBExport_TTB_Pusat = async (connection, body) => {
  let kodeTTB;
  let TotalHPP = 0;
  try {
    const QueryMaster = `
    SELECT
      a.kode_sj AS kode_ttb,
      a.no_sj AS no_ttb,
      a.tgl_sj AS tgl_ttb,
      a.tgl_sj AS tgl_buku,
      a.no_sj AS no_reff,
      a.fob AS dokumen,
      a.kode_gudang,
      a.kode_cust,
      a.via,
      a.pengemudi,
      a.nopol,
      a.total_rp,
      a.total_diskon_rp,
      a.total_pajak_rp,
      a.netto_rp,
      a.keterangan,
      "Terbuka" AS STATUS,
      "Userid" AS userid,
      NOW() AS tgl_update,
      a.kode_jual,
      a.fdo AS alasan 
    FROM tb_m_sj a
  `;
    const QueryDetail = `
    SELECT
      a.kode_sj AS kode_ttb,
      a.id_sj AS id_ttb,
      a.kode_sj,
      a.id_sj,
      a.kode_do,
      a.id_do,
      a.kode_so,
      a.id_so,
      a.kode_item,
      a.diskripsi,
      a.satuan,
      a.qty,
      a.sat_std,
      a.qty_std,
      a.qty_std AS qty_sisa,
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
      a.jumlah_rp,
      NULL AS ket,
      a.kode_dept,
      a.kode_kerja,
      a.hpp,
      a.qty_std AS qty_sisa_lkb 
    FROM tb_d_sj a`;
    const JoinMaster = `LEFT JOIN tb_d_sj b ON b.kode_sj = a.kode_sj 
           LEFT JOIN tb_m_do c ON c.kode_do = b.kode_do 
           LEFT JOIN tb_d_do d ON d.kode_do = c.kode_do 
           LEFT JOIN tb_m_so e ON e.kode_so = d.kode_so`;
    const JoinDetail = `LEFT JOIN tb_m_do c ON c.kode_do = a.kode_do 
      LEFT JOIN tb_d_do d ON d.kode_do = c.kode_do 
        LEFT JOIN tb_m_so e ON e.kode_so = d.kode_so `;
    const where = `WHERE e.no_reff = "${body.DBExport_nomorFPAC}"`;
    const [resultTTBMaster] = await connection.query(QueryMaster + ' ' + JoinMaster + ' ' + where);
    const [resultTTBDetail] = await connection.query(QueryDetail + ' ' + JoinDetail + ' ' + where);

    const quTTB = `INSERT INTO tb_m_ttb ( kode_ttb, no_ttb, tgl_ttb, tgl_buku, no_reff, dokumen, kode_gudang, kode_cust, via, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, status, userid, tgl_update, kode_jual, alasan, jenis_ttb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDetailTTB = `INSERT INTO tb_d_ttb ( kode_ttb, id_ttb, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, hpp, qty_sisa_lkb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const [kodeTTBPusatRes] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'TB');
    kodeTTB = kodeTTBPusatRes[0]['@pUcode'];

    const valueTTB = [
      kodeTTB,
      body.no_dokumen[0].no_ttb_pusat,
      body.resetTimePusat,
      body.resetTimePusat,
      resultTTBMaster[0].no_reff,
      resultTTBMaster[0].dokumen,
      resultTTBMaster[0].kode_gudang,
      resultTTBMaster[0].kode_cust,
      resultTTBMaster[0].via,
      resultTTBMaster[0].pengemudi,
      resultTTBMaster[0].nopol,
      resultTTBMaster[0].total_rp,
      resultTTBMaster[0].total_diskon_rp,
      resultTTBMaster[0].total_pajak_rp,
      resultTTBMaster[0].netto_rp,
      `Pembatalan FPAC Otomatis [] ${resultTTBMaster[0].keterangan} `,
      resultTTBMaster[0].STATUS,
      body.DBExport_UpdateUserId.toUpperCase(),
      resultTTBMaster[0].tgl_update,
      resultTTBMaster[0].kode_jual,
      `Pembatalan Otomatis`,
      null,
    ];

    await connection.query(quTTB, valueTTB);

    for (const detail of resultTTBDetail) {
      const valueDetailTTB = [
        kodeTTB,
        detail.id_ttb,
        detail.kode_sj,
        detail.id_sj,
        detail.kode_do,
        detail.id_do,
        detail.kode_so,
        detail.id_so,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.ket,
        detail.kode_dept,
        detail.kode_kerja,
        detail.hpp,
        detail.qty_sisa_lkb,
      ];
      await connection.query(quDetailTTB, valueDetailTTB);

      TotalHPP += TotalHPP + parseFloat(detail.hpp) * detail.qty_std;
    }
    const [quSet] = await quSetting(body.entitas_pusat);

    const quJurnal = `INSERT INTO tb_d_jurnal ( kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;

    const valueJurnalPersedian = [
      kodeTTB,
      1,
      'TB',
      valueTTB[2],
      quSet[0]['kode_akun_persediaan'],
      null,
      1,
      TotalHPP,
      0,
      TotalHPP,
      TotalHPP / 1,
      `Persedian TTB No: ${body.no_dokumen[0].no_ttb_pusat}`,
      null,
      valueTTB[2],
      0,
      null,
      null,
      'N',
      'N',
      'N',
      null,
      body.DBExport_UpdateUserId.toUpperCase(),
      resultTTBMaster[0].tgl_update,
      null,
      null,
      resultTTBMaster[0].kode_jual,
    ];
    const valueJurnalHPP = [
      kodeTTB,
      2,
      'TB',
      valueTTB[2],
      quSet[0]['kode_akun_hpp'],
      null,
      1,
      0,
      TotalHPP,
      TotalHPP * -1,
      (TotalHPP / 1) * -1,
      'Harga Pokok TTB No: ' + body.no_dokumen[0].no_ttb_pusat,
      null,
      valueTTB[2],
      0,
      null,
      null,
      'N',
      'N',
      'N',
      null,
      body.DBExport_UpdateUserId.toUpperCase(),
      resultTTBMaster[0].tgl_update,
      null,
      null,
      null,
    ];

    await connection.query(quJurnal, valueJurnalPersedian);
    await connection.query(quJurnal, valueJurnalHPP);

    const [uCodeAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
    const auditQuery = `INSERT INTO tb_audit (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

    const auditValue = [
      uCodeAudit[0]['@pUcode'],
      'TTB',
      kodeTTB,
      body.no_dokumen[0].no_audit_ttb_pusat,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      'NEW',
      `TTB item = ${resultTTBDetail.length} nilai transaksi = ${
        resultTTBMaster[0].netto_rp % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(resultTTBMaster[0].netto_rp)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(resultTTBMaster[0].netto_rp)
      }`,
      body.DBExport_UpdateUserId.toUpperCase(),
      '',
      '',
      '',
    ];

    await connection.query(auditQuery, auditValue);
    return true;
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};

const DBExport_MemoKredit_Pusat = async (connection, body) => {
  let kodeMKPusat;
  let newMaster = [];
  let newDetail = [];
  try {
    const QueryMKMaster = `
        SELECT
  a.kode_ttb AS kode_mk,
  a.no_ttb AS no_mk,
  k.no_reff AS no_reff_so,
  a.tgl_ttb AS tgl_mk,
  e.no_fj AS no_reff,
  e.kode_sales,
  a.kode_cust,
  a.kode_ttb,
  e.kode_fj,
  e.kode_mu,
  e.kurs,
  e.kurs_pajak,
  e.kena_pajak,
  e.diskon_dok,
  e.total_mu,
  e.diskon_dok_mu,
  e.total_diskon_mu,
  e.total_pajak_mu,
  e.netto_mu,
  a.total_rp,
  e.diskon_dok_rp,
  e.total_diskon_rp,
  a.total_pajak_rp,
  a.netto_rp,
  NULL AS kode_akun_diskon_dok,
  a.keterangan,
  "Terbuka" AS STATUS,
  "${body.DBExport_UpdateUserId}" AS userid,
  NOW() AS tgl_update,
  a.kode_jual,
  f.kode_pajak 
FROM
  tb_m_ttb a
  LEFT JOIN tb_d_ttb b ON b.kode_ttb = a.kode_ttb
  LEFT JOIN tb_d_fj c ON c.kode_sj = b.kode_sj 
  AND c.id_sj = b.id_sj
  LEFT JOIN tb_m_fj e ON e.kode_fj = c.kode_fj
  LEFT JOIN tb_m_cust f ON f.kode_cust = e.kode_cust
  LEFT JOIN tb_m_sj g ON g.kode_sj = c.kode_sj
  LEFT JOIN tb_d_sj h ON h.kode_sj = g.kode_sj
  LEFT JOIN tb_m_do i ON i.kode_do = h.kode_do
  LEFT JOIN tb_d_do j ON j.kode_do = i.kode_do
  LEFT JOIN tb_m_so k ON k.kode_so = j.kode_so 
WHERE
  k.no_reff = "${body.DBExport_nomorFPAC}" 
GROUP BY
  a.kode_ttb
  `;
    const QueryMKDetail = `SELECT
  a.kode_ttb AS kode_mk,
  a.id_ttb AS id_mk,
  a.kode_ttb,
  a.id_ttb,
  b.kode_fj,
  b.id_fj,
  a.kode_sj,
  a.id_sj,
  a.kode_do,
  a.id_do,
  a.kode_so,
  a.id_so,
  a.kode_item,
  a.diskripsi,
  a.satuan,
  a.qty,
  a.sat_std,
  a.qty_std,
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
  a.jumlah_rp,
  a.kode_dept,
  a.kode_kerja,
  a.hpp,
  b.qty_std qty_fj,
  b.pajak_mu pajak_fj,
  CONVERT ((
      IFNULL( c.diskon_dok_mu, 0 )*(
      IFNULL( b.jumlah_mu, 0 )/ IFNULL( c.total_mu, 0 ))),
  DECIMAL ( 8, 4 )) disc_per_item 
FROM
  tb_d_ttb a
  LEFT JOIN tb_d_fj b ON b.kode_sj = a.kode_sj 
  AND b.id_sj = a.id_sj
  LEFT JOIN tb_m_fj c ON c.kode_fj = b.kode_fj
  LEFT JOIN tb_m_sj g ON g.kode_sj = b.kode_sj
  LEFT JOIN tb_d_sj h ON h.kode_sj = g.kode_sj
  LEFT JOIN tb_m_do i ON i.kode_do = h.kode_do
  LEFT JOIN tb_d_do j ON j.kode_do = i.kode_do
  LEFT JOIN tb_m_so k ON k.kode_so = j.kode_so 
WHERE
  k.no_reff = "${body.DBExport_nomorFPAC}" 
GROUP BY
  a.kode_ttb,
  a.id_ttb;`;

    const [resultMaster] = await connection.query(QueryMKMaster);
    const [resultDetail] = await connection.query(QueryMKDetail);

    const quMK = `INSERT INTO tb_m_mk ( kode_mk, no_mk, tgl_mk, no_reff, kode_sales, kode_cust, kode_ttb, kode_fj, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, netto_rp, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, kode_jual ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDMK = `INSERT INTO tb_d_mk ( kode_mk, id_mk, kode_ttb, id_ttb, kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, hpp ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quJurnal = `INSERT INTO tb_d_jurnal ( kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const [kodeMKPusatRes] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'MK');
    kodeMKPusat = kodeMKPusatRes[0]['@pUcode'];
    newMaster.push({
      kode_mk: kodeMKPusat,
      no_dokumen: body.no_dokumen[0].no_mk_pusat,
      tgl_mk: body.resetTimePusat,
      no_reff: resultMaster[0].no_reff,
      kode_sales: resultMaster[0].kode_sales,
      kode_cust: resultMaster[0].kode_cust,
      kode_ttb: resultMaster[0].kode_ttb,
      kode_fj: resultMaster[0].kode_fj,
      kode_mu: resultMaster[0].kode_mu,
      kurs: resultMaster[0].kurs,
      kurs_pajak: resultMaster[0].kurs_pajak,
      kena_pajak: resultMaster[0].kena_pajak,
      diskon_dok: resultMaster[0].diskon_dok,
      total_mu: resultMaster[0].total_mu,
      diskon_dok_mu: resultMaster[0].diskon_dok_mu,
      total_diskon_mu: resultMaster[0].total_diskon_mu,
      total_pajak_mu: resultMaster[0].total_pajak_mu,
      netto_mu: resultMaster[0].netto_mu,
      total_rp: resultMaster[0].total_rp,
      diskon_dok_rp: resultMaster[0].diskon_dok_rp,
      total_diskon_rp: resultMaster[0].total_diskon_rp,
      total_pajak_rp: resultMaster[0].total_pajak_rp,
      netto_rp: resultMaster[0].netto_rp,
      kode_akun_diskon_dok: resultMaster[0].kode_akun_diskon_dok,
      keterangan: resultMaster[0].keterangan,
      STATUS: resultMaster[0].STATUS,
      userid: resultMaster[0].userid,
      tgl_update: resultMaster[0].tgl_update,
      kode_jual: resultMaster[0].kode_jual,
    });

    for (const detailMKPusat of resultDetail) {
      const value = {
        kode_mk: kodeMKPusat,
        id_mk: detailMKPusat.id_mk,
        kode_ttb: detailMKPusat.kode_ttb,
        id_ttb: detailMKPusat.id_ttb,
        kode_fj: detailMKPusat.kode_fj,
        id_fj: detailMKPusat.id_fj,
        kode_sj: detailMKPusat.kode_sj,
        id_sj: detailMKPusat.id_sj,
        kode_do: detailMKPusat.kode_do,
        id_do: detailMKPusat.id_do,
        kode_so: detailMKPusat.kode_so,
        id_so: detailMKPusat.id_so,
        kode_item: detailMKPusat.kode_item,
        diskripsi: detailMKPusat.diskripsi,
        satuan: detailMKPusat.satuan,
        qty: detailMKPusat.qty,
        sat_std: detailMKPusat.sat_std,
        qty_std: detailMKPusat.qty_std,
        kode_mu: detailMKPusat.kode_mu,
        kurs: detailMKPusat.kurs,
        kurs_pajak: detailMKPusat.kurs_pajak,
        harga_mu: detailMKPusat.harga_mu,
        diskon: detailMKPusat.diskon,
        diskon_mu: detailMKPusat.diskon_mu,
        potongan_mu: detailMKPusat.potongan_mu,
        kode_pajak: detailMKPusat.kode_pajak,
        pajak: detailMKPusat.pajak,
        include: detailMKPusat.include,
        pajak_mu: detailMKPusat.pajak_mu,
        jumlah_mu: detailMKPusat.jumlah_mu,
        jumlah_rp: detailMKPusat.jumlah_rp,
        kode_dept: detailMKPusat.kode_dept,
        kode_kerja: detailMKPusat.kode_kerja,
        hpp: detailMKPusat.hpp,
        qty_fj: detailMKPusat.qty_fj,
        pajak_fj: detailMKPusat.pajak_fj,
        disc_per_item: detailMKPusat.disc_per_item,
      };
      newDetail.push(value);
    }
    const resultMKRecalc = Recalc_MemoKredit(newMaster, newDetail);
    const valueMasterMK = [
      resultMKRecalc.master.kode_mk,
      resultMKRecalc.master.no_dokumen,
      resultMKRecalc.master.tgl_mk,
      resultMKRecalc.master.no_reff,
      resultMKRecalc.master.kode_sales,
      resultMKRecalc.master.kode_cust,
      resultMKRecalc.master.kode_ttb,
      resultMKRecalc.master.kode_fj,
      resultMKRecalc.master.kode_mu,
      resultMKRecalc.master.kurs,
      resultMKRecalc.master.kurs_pajak,
      resultMKRecalc.master.kena_pajak,
      resultMKRecalc.master.diskon_dok,
      resultMKRecalc.master.total_mu,
      resultMKRecalc.master.diskon_dok_mu,
      resultMKRecalc.master.total_diskon_mu,
      resultMKRecalc.master.total_pajak_mu,
      resultMKRecalc.master.netto_mu,
      resultMKRecalc.master.total_rp,
      resultMKRecalc.master.diskon_dok_rp,
      resultMKRecalc.master.total_diskon_rp,
      resultMKRecalc.master.total_pajak_rp,
      resultMKRecalc.master.netto_rp,
      resultMKRecalc.master.kode_akun_diskon_dok,
      resultMKRecalc.master.keterangan,
      resultMKRecalc.master.STATUS,
      resultMKRecalc.master.userid,
      resultMKRecalc.master.tgl_update,
      resultMKRecalc.master.kode_jual,
    ];
    await connection.query(quMK, valueMasterMK);
    for (const detailMKPusat of resultMKRecalc.details) {
      const value = [
        detailMKPusat.kode_mk,
        detailMKPusat.id_mk,
        detailMKPusat.kode_ttb,
        detailMKPusat.id_ttb,
        detailMKPusat.kode_fj,
        detailMKPusat.id_fj,
        detailMKPusat.kode_sj,
        detailMKPusat.id_sj,
        detailMKPusat.kode_do,
        detailMKPusat.id_do,
        detailMKPusat.kode_so,
        detailMKPusat.id_so,
        detailMKPusat.kode_item,
        detailMKPusat.diskripsi,
        detailMKPusat.satuan,
        detailMKPusat.qty,
        detailMKPusat.sat_std,
        detailMKPusat.qty_std,
        detailMKPusat.kode_mu,
        detailMKPusat.kurs,
        detailMKPusat.kurs_pajak,
        detailMKPusat.harga_mu,
        detailMKPusat.diskon,
        detailMKPusat.diskon_mu,
        detailMKPusat.potongan_mu,
        detailMKPusat.kode_pajak,
        detailMKPusat.pajak,
        detailMKPusat.include,
        detailMKPusat.pajak_mu,
        detailMKPusat.jumlah_mu,
        detailMKPusat.jumlah_rp,
        detailMKPusat.kode_dept,
        detailMKPusat.kode_kerja,
        detailMKPusat.hpp,
      ];
      await connection.query(quDMK, value);
    }
    const [quSet] = await quSetting(body.entitas_pusat);
    const [kodeAkun] = await quKodeAkunPiutang(body.entitas_pusat, resultMKRecalc.master.kode_cust);

    let currentIdDokumen = 1;
    const quJMK = {
      kode_dokumen: 'quMKPusatkode_mk.AsString',
      id_dokumen: 0,
      dokumen: 'MK',
      tgl_dokumen: 'quMKPusattgl_mk.AsDateTime',
      kode_akun: "quSettingPusat.FieldByName('kode_akun_retjual').AsString",
      kode_subledger: null,
      kurs: 'quMKPusatkurs.AsFloat',
      debet_rp:
        '(quMKPusatnetto_mu.AsFloat + quMKPusatdiskon_dok_mu.AsFloat + quMKPusattotal_diskon_mu.AsFloat - quMKPusattotal_pajak_mu.AsFloat)*quJMKPusatkurs.AsFloat',
      kredit_rp: 0,
      jumlah_rp: ' quJMKPusatdebet_rp.AsFloat',
      jumlah_mu: 'quJMKPusatjumlah_rp.AsFloat/quJMKPusatkurs.AsFloat',
      catatan: "'Retur MK:'+ quMKPusatno_mk.AsString+' atas Faktur Penjualan:'+ quMKPusatno_reff.AsString",
      no_warkat: null,
      tgl_valuta: 'quJMKPusattgl_dokumen.AsDateTime',
      persen: 0,
      kode_dept: null,
      kode_kerja: null,
      approval: 'N',
      posting: 'N',
      rekonsiliasi: 'N',
      tgl_rekonsil: null,
      userid: 'quMKPusatuserid.AsString',
      tgl_update: 'quMKPusattgl_update.AsDateTime',
      audit: null,
      kode_kry: null,
      kode_jual: null,
    };
    const journalEntries = [];
    let totalDebet =
      (resultMKRecalc.master.netto_mu +
        resultMKRecalc.master.diskon_dok_mu +
        resultMKRecalc.master.total_diskon_mu -
        resultMKRecalc.master.total_pajak_mu) *
      parseFloat(resultMKRecalc.master.kurs);

    const JurnalReturPenjualan = {
      ...quJMK,
      kode_dokumen: resultMKRecalc.master.kode_mk,
      id_dokumen: currentIdDokumen++,
      tgl_dokumen: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
      kurs: resultMKRecalc.master.kurs,
      debet_rp: totalDebet,
      kredit_rp: 0,
      jumlah_rp: totalDebet,
      jumlah_mu: totalDebet / parseFloat(resultMKRecalc.master.kurs),
      catatan: `Retur MK: ${body.no_dokumen[0].no_mk_pusat} atas Faktur Penjualan: ${resultMKRecalc.master.no_reff}`,
      tgl_valuta: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
      userid: body.DBExport_UpdateUserId.toUpperCase(),
      tgl_update: moment(resultMKRecalc.master.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
      kode_jual: resultMKRecalc.master.kode_jual === '' ? null : resultMKRecalc.master.kode_jual,
      kode_akun: quSet[0]['kode_akun_retjual'],
    };
    journalEntries.push(JurnalReturPenjualan);

    if (resultMKRecalc.master.kena_pajak !== 'N' && resultMKRecalc.master.total_pajak_mu > 0) {
      const totalDebetPajak = resultMKRecalc.master.total_pajak_mu * parseFloat(resultMKRecalc.master.kurs_pajak);
      const JurnalPajak = {
        ...quJMK,
        kode_dokumen: resultMKRecalc.master.kode_mk,
        id_dokumen: currentIdDokumen++,
        tgl_dokumen: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        kurs: parseFloat(resultMKRecalc.master.kurs),
        debet_rp: totalDebetPajak,
        jumlah_rp: totalDebetPajak,
        jumlah_mu: totalDebetPajak / parseFloat(resultMKRecalc.master.kurs),
        catatan: `Pajak MK: ${body.no_dokumen[0].no_mk_pusat} atas Faktur Penjualan: ${resultMKRecalc.master.no_reff}`,
        tgl_valuta: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        userid: body.DBExport_UpdateUserId.toUpperCase(),
        tgl_update: moment(resultMKRecalc.master.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        kode_jual: resultMKRecalc.master.kode_jual === '' ? null : resultMKRecalc.master.kode_jual,
        kode_akun: quSet[0]['kode_akun_pajakjual'],
      };
      journalEntries.push(JurnalPajak);
    }
    if (resultMKRecalc.master.netto_mu > 0) {
      const totalKreditPiutang = resultMKRecalc.master.netto_mu * parseFloat(resultMKRecalc.master.kurs);
      const JurnalPiutangDagang = {
        ...quJMK,
        kode_dokumen: resultMKRecalc.master.kode_mk,
        id_dokumen: currentIdDokumen++,
        tgl_dokumen: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        kurs: parseFloat(resultMKRecalc.master.kurs),
        debet_rp: 0,
        kredit_rp: totalKreditPiutang,
        jumlah_rp: totalKreditPiutang * -1,
        jumlah_mu: (totalKreditPiutang / parseFloat(resultMKRecalc.master.kurs)) * -1,
        catatan: `Pengurangan Piutang ${kodeAkun[0].nama_relasi} MK: ${resultMKRecalc.master.no_mk} atas Faktur Penjualan: ${resultMKRecalc.master.no_reff}`,
        tgl_valuta: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        userid: resultMKRecalc.master.userid,
        tgl_update: moment(resultMKRecalc.master.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        kode_jual: resultMKRecalc.master.kode_jual === '' ? null : resultMKRecalc.master.kode_jual,
        kode_akun: kodeAkun[0].kode_akun_piutang,
      };
      journalEntries.push(JurnalPiutangDagang);
    }

    if (parseFloat(resultMKRecalc.master.total_diskon_mu) > 0) {
      const totalKreditPiutang =
        parseFloat(resultMKRecalc.master.total_diskon_mu) * parseFloat(resultMKRecalc.master.kurs);
      const jurnalPotonganBarang = {
        ...quJMK,
        kode_dokumen: resultMKRecalc.master.kode_mk,
        id_dokumen: currentIdDokumen++,
        tgl_dokumen: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        kurs: parseFloat(resultMKRecalc.master.kurs),
        debet_rp: 0,
        kredit_rp: totalKreditPiutang,
        jumlah_rp: totalKreditPiutang * -1,
        jumlah_mu: (totalKreditPiutang / parseFloat(resultMKRecalc.master.kurs)) * -1,
        catatan: `Potongan MK: ${resultMKRecalc.master.no_mk} atas Faktur Penjualan: ${resultMKRecalc.master.no_reff}`,
        tgl_valuta: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        userid: resultMKRecalc.master.userid,
        tgl_update: moment(resultMKRecalc.master.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        kode_jual: resultMKRecalc.master.kode_jual === '' ? null : resultMKRecalc.master.kode_jual,
      };
      journalEntries.push(jurnalPotonganBarang);
    }

    if (parseFloat(resultMKRecalc.master.diskon_dok_mu) > 0) {
      const totalKreditPiutang = resultMKRecalc.master.diskon_dok_mu * parseFloat(resultMKRecalc.master.kurs);
      const jurnalPotonganPenjualanLangsung = {
        ...quJMK,
        kode_dokumen: resultMKRecalc.master.kode_mk,
        id_dokumen: currentIdDokumen++,
        tgl_dokumen: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        kurs: parseFloat(resultMKRecalc.master.kurs),
        debet_rp: 0,
        kredit_rp: totalKreditPiutang,
        jumlah_rp: totalKreditPiutang * -1,
        jumlah_mu: (totalKreditPiutang / parseFloat(resultMKRecalc.master.kurs)) * -1,
        catatan: `Potongan Langsung MK: ${resultMKRecalc.master.no_mk} atas Faktur Penjualan: ${resultMKRecalc.master.no_reff}`,
        tgl_valuta: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        userid: resultMKRecalc.master.userid,
        tgl_update: moment(resultMKRecalc.master.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        kode_jual: resultMKRecalc.master.kode_jual === '' ? null : resultMKRecalc.master.kode_jual,
      };
      journalEntries.push(jurnalPotonganPenjualanLangsung);
    }
    for (jurnalItem of journalEntries) {
      const value = [
        kodeMKPusat,
        jurnalItem.id_dokumen,
        jurnalItem.dokumen,
        jurnalItem.tgl_dokumen,
        jurnalItem.kode_akun,
        jurnalItem.kode_subledger,
        jurnalItem.kurs,
        jurnalItem.debet_rp,
        jurnalItem.kredit_rp,
        jurnalItem.jumlah_rp,
        jurnalItem.jumlah_mu,
        jurnalItem.catatan,
        jurnalItem.no_warkat,
        jurnalItem.tgl_valuta,
        jurnalItem.persen,
        jurnalItem.kode_dept,
        jurnalItem.kode_kerja,
        jurnalItem.approval,
        jurnalItem.posting,
        jurnalItem.rekonsiliasi,
        jurnalItem.tgl_rekonsil,
        jurnalItem.userid,
        jurnalItem.tgl_update,
        jurnalItem.audit,
        jurnalItem.kode_kry,
        jurnalItem.kode_jual,
      ];

      await connection.query(quJurnal, value);
    }

    const [uCodeAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
    const auditQuery = `INSERT INTO tb_audit (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

    const auditValue = [
      uCodeAudit[0]['@pUcode'],
      'MK',
      kodeMKPusat,
      body.no_dokumen[0].no_audit_mk_pusat,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      'NEW',
      `MK item = ${resultMKRecalc.details.length} nilai transaksi = ${
        resultMKRecalc.master.netto_mu % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(resultMKRecalc.master.netto_mu)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(resultMKRecalc.master.netto_mu)
      }`,
      body.DBExport_UpdateUserId.toUpperCase(),
      '',
      '',
      '',
    ];
    await connection.query(auditQuery, auditValue);

    return true;
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};
function calculatePsdAndTax(quMPBBeli, quDMPBBeli) {
  let KodeAkunPsd = [];
  let NilaiPsd = [];
  let TotalPsd = 0;
  let ada = false;
  let j = 0;

  const isPajakBeli = quMPBBeli.kena_pajak === 'I';

  quDMPBBeli.forEach((record) => {
    ada = false;
    for (let i = 0; i < KodeAkunPsd.length; i++) {
      if (KodeAkunPsd[i] === record.kode_akun_persediaan) {
        ada = true;
        break;
      }
    }

    if (!ada) {
      KodeAkunPsd.push(record.kode_akun_persediaan);
      j++;
    }

    if (isPajakBeli && record.kode_pajak === quMPBBeli.kode_pajak) {
      TotalPsd += parseFloat(record.jumlah_rp) - parseFloat(record.pajak_mu) * parseFloat(record.kurs_pajak);
    } else {
      TotalPsd += parseFloat(record.jumlah_rp);
    }
  });

  NilaiPsd = new Array(j).fill(0);

  KodeAkunPsd.forEach((kodeAkun, index) => {
    let filteredRecords = quDMPBBeli.filter((record) => record.kode_akun_persediaan === kodeAkun);

    filteredRecords.forEach((record) => {
      if (isPajakBeli && record.kode_pajak === quMPBBeli.kode_pajak) {
        NilaiPsd[index] += parseFloat(record.jumlah_rp) - parseFloat(record.pajak_mu) * parseFloat(record.kurs_pajak);
      } else {
        NilaiPsd[index] += parseFloat(record.jumlah_rp);
      }
    });
  });

  let NilaiPajak = 0;
  quDMPBBeli.forEach((record) => {
    NilaiPajak += parseFloat(record.pajak_mu) * parseFloat(record.kurs_pajak);
  });

  return {
    TotalPsd: TotalPsd,
    NilaiPsd: NilaiPsd,
    NilaiPajak: NilaiPajak,
    j: j,
    KodeAkunPsd: KodeAkunPsd,
  };
}
const DBExport_MPB_Beli = async (connection, body) => {
  let newMaster = [];
  let newDetail = [];
  try {
    const QueryMaster = `
        SELECT DISTINCT
  a.kode_lpb AS kode_mpb,
  a.no_lpb AS no_mpb,
  a.tgl_lpb AS tgl_mpb,
  a.kode_gudang,
  a.kode_supp,
  a.via,
  a.pengemudi,
  a.nopol,
  a.total_rp,
  a.total_diskon_rp,
  a.total_pajak_rp,
  a.netto_rp,
  a.keterangan,
  "Terbuka" AS STATUS,
  "${body.DBExport_UpdateUserId.toUpperCase()}" AS userid,
  NOW() AS tgl_update,
  c.nama_relasi AS nama_supp,
  b.kode_akun_hutang,
  d.kode_akun_pajakbeli,
  a.kena_pajak,
  b.kode_pajak 
FROM
  tb_m_lpb a
  LEFT JOIN tb_m_supp b ON b.kode_supp = a.kode_supp
  LEFT JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
  LEFT JOIN tb_m_pajak d ON d.kode_pajak = b.kode_pajak
  LEFT JOIN tb_d_lpb e ON e.kode_lpb = a.kode_lpb
  LEFT JOIN tb_m_sp f ON f.kode_sp = e.kode_sp
  LEFT JOIN tb_d_sp g ON g.kode_sp = f.kode_sp
  LEFT JOIN tb_m_pp h ON h.kode_pp = g.kode_pp 
WHERE
  SUBSTRING( h.keterangan, 11, 15 ) = "${body.DBExport_nomorFPAC}";
   `;
    const QueryDetail = `SELECT DISTINCT
  a.kode_lpb AS kode_mpb,
  a.id_lpb AS id_mpb,
  a.kode_lpb,
  a.id_lpb,
  a.kode_sp,
  a.id_sp,
  a.kode_pp,
  a.id_pp,
  a.kode_item,
  a.diskripsi,
  a.satuan,
  a.qty,
  a.sat_std,
  a.qty_std,
  a.qty_std AS qty_sisa,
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
  a.jumlah_rp,
  a.ket,
  a.kode_dept,
  a.kode_kerja,
  c.kode_akun_persediaan 
FROM
  tb_d_lpb a
  LEFT JOIN tb_m_lpb b ON b.kode_lpb = a.kode_lpb
  LEFT JOIN tb_m_item c ON c.kode_item = a.kode_item
  LEFT JOIN tb_m_sp d ON d.kode_sp = a.kode_sp
  LEFT JOIN tb_d_sp e ON e.kode_sp = d.kode_sp
  LEFT JOIN tb_m_pp f ON f.kode_pp = e.kode_pp 
WHERE
  SUBSTRING( f.keterangan, 11, 15 ) = "${body.DBExport_nomorFPAC}"`;
    const quMPB = `INSERT INTO tb_m_mpb ( kode_mpb, no_mpb, tgl_mpb, kode_gudang, kode_supp, via, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, status, userid, tgl_update ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDMPB = `INSERT INTO tb_d_mpb ( kode_mpb, id_mpb, kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quJurnal = `INSERT INTO tb_d_jurnal ( kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const [resultMaster] = await connection.query(QueryMaster);
    const [resultDetail] = await connection.query(QueryDetail);

    const [kodeMPBBeliRes] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'RB');
    let kodeMPB = kodeMPBBeliRes[0]['@pUcode'];
    const [backTime] = await globalModels.backTime(
      body.entitas_pembeli,
      moment(body.DBExport_tanggalFPAC, 'DD-MM-YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss'),
    );
    const valueMaster = [
      kodeMPB,
      body.no_dokumen[0].no_mpb_beli,
      backTime[0]['pDate'],
      resultMaster[0].kode_gudang,
      resultMaster[0].kode_supp,
      resultMaster[0].via,
      resultMaster[0].pengemudi,
      resultMaster[0].nopol,
      resultMaster[0].total_rp,
      resultMaster[0].total_diskon_rp,
      resultMaster[0].total_pajak_rp,
      resultMaster[0].netto_rp,
      `Pembatalan FPAC Otomatis [] ${resultMaster[0].keterangan} `,
      resultMaster[0].STATUS,
      body.DBExport_UpdateUserId.toUpperCase(),
      resultMaster[0].tgl_update,
    ];
    const master = {
      kode_mpb: kodeMPB,
      no_mpb: valueMaster[1],
      tgl_mpb: valueMaster[2],
      kode_gudang: valueMaster[3],
      kode_supp: valueMaster[4],
      via: valueMaster[5],
      pengemudi: valueMaster[6],
      nopol: valueMaster[7],
      total_rp: valueMaster[8],
      total_diskon_rp: valueMaster[9],
      total_pajak_rp: valueMaster[10],
      netto_rp: valueMaster[11],
      keterangan: valueMaster[12],
      STATUS: valueMaster[13],
      userid: valueMaster[14],
      tgl_update: valueMaster[15],
      nama_supp: resultMaster[0].nama_supp,
      kode_akun_hutang: resultMaster[0].kode_akun_hutang,
      kode_akun_pajakbeli: resultMaster[0].kode_akun_pajakbeli,
      kena_pajak: resultMaster[0].kena_pajak,
      kode_pajak: resultMaster[0].kode_pajak,
    };
    newMaster.push(master);
    await connection.query(quMPB, valueMaster);

    for (const detail of resultDetail) {
      const valueDetail = [
        kodeMPB,
        detail.id_mpb,
        detail.kode_lpb,
        detail.id_lpb,
        detail.kode_sp,
        detail.id_sp,
        detail.kode_pp,
        detail.id_pp,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.ket,
        detail.kode_dept === '' ? null : detail.kode_dept,
        detail.kode_kerja === '' ? null : detail.kode_kerja,
      ];
      const nDetail = {
        kode_mpb: valueDetail[0],
        id_mpb: valueDetail[1],
        kode_lpb: valueDetail[2],
        id_lpb: valueDetail[3],
        kode_sp: valueDetail[4],
        id_sp: valueDetail[5],
        kode_pp: valueDetail[6],
        id_pp: valueDetail[7],
        kode_item: valueDetail[8],
        diskripsi: valueDetail[9],
        satuan: valueDetail[10],
        qty: valueDetail[11],
        sat_std: valueDetail[12],
        qty_std: valueDetail[13],
        qty_sisa: valueDetail[14],
        kode_mu: valueDetail[15],
        kurs: valueDetail[16],
        kurs_pajak: valueDetail[17],
        harga_mu: valueDetail[18],
        diskon: valueDetail[19],
        diskon_mu: valueDetail[20],
        potongan_mu: valueDetail[21],
        kode_pajak: valueDetail[22],
        pajak: valueDetail[23],
        include: valueDetail[24],
        pajak_mu: valueDetail[25],
        jumlah_mu: valueDetail[26],
        jumlah_rp: valueDetail[27],
        ket: valueDetail[28],
        kode_dept: valueDetail[29],
        kode_kerja: valueDetail[30],
        kode_akun_persediaan: detail.kode_akun_persediaan,
      };

      newDetail.push(nDetail);
      await connection.query(quDMPB, valueDetail);
    }

    const resultCalculatePsdAndTax = calculatePsdAndTax(newMaster[0], newDetail);
    let currentIdDokumen = 1;
    const jurnalEntrie = [];
    const jurnalHutangDagang = {
      kode_dokumen: kodeMPB,
      id_dokumen: currentIdDokumen++,
      dokumen: 'MP',
      tgl_dokumen: newMaster[0].tgl_mpb,
      kode_akun: newMaster[0].kode_akun_hutang,
      kode_subledger: newMaster[0].kode_supp,
      kurs: parseFloat(newDetail[0].kurs),
      debet_rp: resultCalculatePsdAndTax.TotalPsd + resultCalculatePsdAndTax.NilaiPajak,
      kredit_rp: 0,
      jumlah_rp: resultCalculatePsdAndTax.TotalPsd + resultCalculatePsdAndTax.NilaiPajak,
      jumlah_mu:
        resultCalculatePsdAndTax.TotalPsd + resultCalculatePsdAndTax.NilaiPajak / parseFloat(newDetail[0].kurs),
      catatan: 'Pengurangan ' + newMaster[0].nama_supp + ' MPB No: ' + newMaster[0].no_mpb,
      no_warkat: null,
      tgl_valuta: newMaster[0].tgl_mpb,
      persen: 0,
      kode_dept: null,
      kode_kerja: null,
      approval: 'N',
      posting: 'N',
      rekonsiliasi: 'N',
      tgl_rekonsil: null,
      userid: newMaster[0].userid,
      tgl_update: newMaster[0].tgl_update,
      audit: null,
      kode_kry: null,
      kode_jual: null,
    };
    jurnalEntrie.push(jurnalHutangDagang);
    if (resultCalculatePsdAndTax.NilaiPajak > 0) {
      const jurnalPPNMasukan = {
        kode_dokumen: newMaster[0].kode_mpb,
        id_dokumen: currentIdDokumen++,
        dokumen: 'MP',
        tgl_dokumen: newMaster[0].tgl_mpb,
        kode_akun: newMaster[0].kode_akun_pajakbeli,
        kode_subledger: null,
        kurs: parseFloat(newDetail[0].kurs),
        debet_rp: resultCalculatePsdAndTax.NilaiPajak,
        kredit_rp: 0,
        jumlah_rp: resultCalculatePsdAndTax.NilaiPajak,
        jumlah_mu: resultCalculatePsdAndTax.NilaiPajak / parseFloat(newDetail[0].kurs),
        catatan: 'Pengurangan Pajak ' + newMaster[0].nama_supp + ' MPB No: ' + newMaster[0].no_mpb,
        no_warkat: null,
        tgl_valuta: newMaster[0].tgl_mpb,
        persen: 0,
        kode_dept: null,
        kode_kerja: null,
        approval: 'N',
        posting: 'N',
        rekonsiliasi: 'N',
        tgl_rekonsil: null,
        userid: newMaster[0].userid,
        tgl_update: newMaster[0].tgl_update,
        audit: null,
        kode_kry: null,
        kode_jual: null,
      };
      jurnalEntrie.push(jurnalPPNMasukan);
    }

    for (let i = 0; i < resultCalculatePsdAndTax.j; i++) {
      const jurnalPS = {
        kode_dokumen: newMaster[0].kode_mpb,
        id_dokumen: currentIdDokumen++,
        dokumen: 'MP',
        tgl_dokumen: newMaster[0].tgl_mpb,
        kode_akun: resultCalculatePsdAndTax.KodeAkunPsd[i],
        kode_subledger: null,
        kurs: parseFloat(newDetail[0].kurs),
        debet_rp: 0,
        kredit_rp: resultCalculatePsdAndTax.NilaiPsd[i],
        jumlah_rp: resultCalculatePsdAndTax.NilaiPsd[i] * -1,
        jumlah_mu: (resultCalculatePsdAndTax.NilaiPsd[i] / parseFloat(newDetail[0].kurs)) * -1,
        catatan: 'Memo Pengembalian Barang No: ' + newMaster[0].no_mpb,
        no_warkat: null,
        tgl_valuta: newMaster[0].tgl_mpb,
        persen: 0,
        kode_dept: null,
        kode_kerja: null,
        approval: 'N',
        posting: 'N',
        rekonsiliasi: 'N',
        tgl_rekonsil: null,
        userid: newMaster[0].userid,
        tgl_update: newMaster[0].tgl_update,
        audit: null,
        kode_kry: null,
        kode_jual: null,
      };
      jurnalEntrie.push(jurnalPS);
    }
    for (const jurnal of jurnalEntrie) {
      const valueJurnal = [
        jurnal.kode_dokumen,
        jurnal.id_dokumen,
        jurnal.dokumen,
        jurnal.tgl_dokumen,
        jurnal.kode_akun,
        jurnal.kode_subledger,
        jurnal.kurs,
        jurnal.debet_rp,
        jurnal.kredit_rp,
        jurnal.jumlah_rp,
        jurnal.jumlah_mu,
        jurnal.catatan,
        jurnal.no_warkat,
        jurnal.tgl_valuta,
        jurnal.persen,
        jurnal.kode_dept,
        jurnal.kode_kerja,
        jurnal.approval,
        jurnal.posting,
        jurnal.rekonsiliasi,
        jurnal.tgl_rekonsil,
        jurnal.userid,
        jurnal.tgl_update,
        jurnal.audit,
        jurnal.kode_kry,
        jurnal.kode_jual,
      ];
      await connection.query(quJurnal, valueJurnal);
    }
    const [uCodeAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'AU');
    const auditQuery = `INSERT INTO tb_audit (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const auditValue = [
      uCodeAudit[0]['@pUcode'],
      'MP',
      kodeMPB,
      body.no_dokumen[0].no_audit_mpb_beli,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      'NEW',
      `MPB item = ${newDetail.length} nilai transaksi = ${
        newMaster[0].netto_rp % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(newMaster[0].netto_rp)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(newMaster[0].netto_rp)
      }`,
      body.DBExport_UpdateUserId.toUpperCase(),
      '',
      '',
      '',
    ];

    await connection.query(auditQuery, auditValue);
    return true;
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};
const DBExport_MPB_Pusat = async (connection, body) => {
  let newMaster = [];
  let newDetail = [];
  try {
    const QueryMaster = `SELECT DISTINCT
  a.kode_lpb AS kode_mpb,
  a.no_lpb AS no_mpb,
  a.tgl_lpb AS tgl_mpb,
  a.kode_gudang,
  a.kode_supp,
  a.via,
  a.pengemudi,
  a.nopol,
  a.total_rp,
  a.total_diskon_rp,
  a.total_pajak_rp,
  a.netto_rp,
  a.keterangan,
  "Terbuka" AS STATUS,
  "${body.DBExport_UpdateUserId.toUpperCase()}" AS userid,
  NOW() AS tgl_update,
  c.nama_relasi AS nama_supp,
  b.kode_akun_hutang,
  d.kode_akun_pajakbeli,
  a.kena_pajak,
  b.kode_pajak 
FROM
  tb_m_lpb a
  LEFT JOIN tb_m_supp b ON b.kode_supp = a.kode_supp
  LEFT JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
  LEFT JOIN tb_m_pajak d ON d.kode_pajak = b.kode_pajak
  LEFT JOIN tb_d_lpb e ON e.kode_lpb = a.kode_lpb
  LEFT JOIN tb_m_sp f ON f.kode_sp = e.kode_sp
  LEFT JOIN tb_d_sp g ON g.kode_sp = f.kode_sp 
WHERE
  SUBSTRING( f.keterangan, 12, 15 ) = "${body.DBExport_nomorFPAC}";
   `;
    const QueryDetail = `SELECT DISTINCT
  a.kode_lpb AS kode_mpb,
  a.id_lpb AS id_mpb,
  a.kode_lpb,
  a.id_lpb,
  a.kode_sp,
  a.id_sp,
  a.kode_pp,
  a.id_pp,
  a.kode_item,
  a.diskripsi,
  a.satuan,
  a.qty,
  a.sat_std,
  a.qty_std,
  a.qty_std AS qty_sisa,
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
  a.jumlah_rp,
  a.ket,
  a.kode_dept,
  a.kode_kerja,
  c.kode_akun_persediaan 
FROM
  tb_d_lpb a
  LEFT JOIN tb_m_lpb b ON b.kode_lpb = a.kode_lpb
  LEFT JOIN tb_m_item c ON c.kode_item = a.kode_item
  LEFT JOIN tb_m_sp d ON d.kode_sp = a.kode_sp
  LEFT JOIN tb_d_sp e ON e.kode_sp = d.kode_sp 
WHERE
  SUBSTRING( d.keterangan, 12, 15 ) = "${body.DBExport_nomorFPAC}"`;
    const quMPB = `INSERT INTO tb_m_mpb ( kode_mpb, no_mpb, tgl_mpb, kode_gudang, kode_supp, via, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, status, userid, tgl_update ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDMPB = `INSERT INTO tb_d_mpb ( kode_mpb, id_mpb, kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quJurnal = `INSERT INTO tb_d_jurnal ( kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const [resultMaster] = await connection.query(QueryMaster);
    const [resultDetail] = await connection.query(QueryDetail);

    const [kodeMPBBeliRes] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'RB');
    let kodeMPB = kodeMPBBeliRes[0]['@pUcode'];
    const [backTime] = await globalModels.backTime(
      body.entitas_pusat,
      moment(body.DBExport_tanggalFPAC, 'DD-MM-YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss'),
    );
    const valueMaster = [
      kodeMPB,
      body.no_dokumen[0].no_mpb_pusat,
      backTime[0]['pDate'],
      resultMaster[0].kode_gudang,
      resultMaster[0].kode_supp,
      resultMaster[0].via,
      resultMaster[0].pengemudi,
      resultMaster[0].nopol,
      resultMaster[0].total_rp,
      resultMaster[0].total_diskon_rp,
      resultMaster[0].total_pajak_rp,
      resultMaster[0].netto_rp,
      `Pembatalan FPAC Otomatis [] ${resultMaster[0].keterangan} `,
      resultMaster[0].STATUS,
      body.DBExport_UpdateUserId.toUpperCase(),
      resultMaster[0].tgl_update,
    ];
    const master = {
      kode_mpb: kodeMPB,
      no_mpb: valueMaster[1],
      tgl_mpb: valueMaster[2],
      kode_gudang: valueMaster[3],
      kode_supp: valueMaster[4],
      via: valueMaster[5],
      pengemudi: valueMaster[6],
      nopol: valueMaster[7],
      total_rp: valueMaster[8],
      total_diskon_rp: valueMaster[9],
      total_pajak_rp: valueMaster[10],
      netto_rp: valueMaster[11],
      keterangan: valueMaster[12],
      STATUS: valueMaster[13],
      userid: valueMaster[14],
      tgl_update: valueMaster[15],
      nama_supp: resultMaster[0].nama_supp,
      kode_akun_hutang: resultMaster[0].kode_akun_hutang,
      kode_akun_pajakbeli: resultMaster[0].kode_akun_pajakbeli,
      kena_pajak: resultMaster[0].kena_pajak,
      kode_pajak: resultMaster[0].kode_pajak,
    };
    newMaster.push(master);
    await connection.query(quMPB, valueMaster);

    for (const detail of resultDetail) {
      const valueDetail = [
        kodeMPB,
        detail.id_mpb,
        detail.kode_lpb,
        detail.id_lpb,
        detail.kode_sp,
        detail.id_sp,
        detail.kode_pp,
        detail.id_pp,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.ket,
        detail.kode_dept === '' ? null : detail.kode_dept,
        detail.kode_kerja === '' ? null : detail.kode_kerja,
      ];
      const nDetail = {
        kode_mpb: valueDetail[0],
        id_mpb: valueDetail[1],
        kode_lpb: valueDetail[2],
        id_lpb: valueDetail[3],
        kode_sp: valueDetail[4],
        id_sp: valueDetail[5],
        kode_pp: valueDetail[6],
        id_pp: valueDetail[7],
        kode_item: valueDetail[8],
        diskripsi: valueDetail[9],
        satuan: valueDetail[10],
        qty: valueDetail[11],
        sat_std: valueDetail[12],
        qty_std: valueDetail[13],
        qty_sisa: valueDetail[14],
        kode_mu: valueDetail[15],
        kurs: valueDetail[16],
        kurs_pajak: valueDetail[17],
        harga_mu: valueDetail[18],
        diskon: valueDetail[19],
        diskon_mu: valueDetail[20],
        potongan_mu: valueDetail[21],
        kode_pajak: valueDetail[22],
        pajak: valueDetail[23],
        include: valueDetail[24],
        pajak_mu: valueDetail[25],
        jumlah_mu: valueDetail[26],
        jumlah_rp: valueDetail[27],
        ket: valueDetail[28],
        kode_dept: valueDetail[29],
        kode_kerja: valueDetail[30],
        kode_akun_persediaan: detail.kode_akun_persediaan,
      };

      newDetail.push(nDetail);
      await connection.query(quDMPB, valueDetail);
    }

    const resultCalculatePsdAndTax = calculatePsdAndTax(newMaster[0], newDetail);
    let currentIdDokumen = 1;
    const jurnalEntrie = [];
    const jurnalHutangDagang = {
      kode_dokumen: kodeMPB,
      id_dokumen: currentIdDokumen++,
      dokumen: 'MP',
      tgl_dokumen: newMaster[0].tgl_mpb,
      kode_akun: newMaster[0].kode_akun_hutang,
      kode_subledger: newMaster[0].kode_supp,
      kurs: parseFloat(newDetail[0].kurs),
      debet_rp: resultCalculatePsdAndTax.TotalPsd + resultCalculatePsdAndTax.NilaiPajak,
      kredit_rp: 0,
      jumlah_rp: resultCalculatePsdAndTax.TotalPsd + resultCalculatePsdAndTax.NilaiPajak,
      jumlah_mu:
        resultCalculatePsdAndTax.TotalPsd + resultCalculatePsdAndTax.NilaiPajak / parseFloat(newDetail[0].kurs),
      catatan: 'Pengurangan ' + newMaster[0].nama_supp + ' MPB No: ' + newMaster[0].no_mpb,
      no_warkat: null,
      tgl_valuta: newMaster[0].tgl_mpb,
      persen: 0,
      kode_dept: null,
      kode_kerja: null,
      approval: 'N',
      posting: 'N',
      rekonsiliasi: 'N',
      tgl_rekonsil: null,
      userid: newMaster[0].userid,
      tgl_update: newMaster[0].tgl_update,
      audit: null,
      kode_kry: null,
      kode_jual: null,
    };
    jurnalEntrie.push(jurnalHutangDagang);
    if (resultCalculatePsdAndTax.NilaiPajak > 0) {
      const jurnalPPNMasukan = {
        kode_dokumen: newMaster[0].kode_mpb,
        id_dokumen: currentIdDokumen++,
        dokumen: 'MP',
        tgl_dokumen: newMaster[0].tgl_mpb,
        kode_akun: newMaster[0].kode_akun_pajakbeli,
        kode_subledger: null,
        kurs: parseFloat(newDetail[0].kurs),
        debet_rp: resultCalculatePsdAndTax.NilaiPajak,
        kredit_rp: 0,
        jumlah_rp: resultCalculatePsdAndTax.NilaiPajak,
        jumlah_mu: resultCalculatePsdAndTax.NilaiPajak / parseFloat(newDetail[0].kurs),
        catatan: 'Pengurangan Pajak ' + newMaster[0].nama_supp + ' MPB No: ' + newMaster[0].no_mpb,
        no_warkat: null,
        tgl_valuta: newMaster[0].tgl_mpb,
        persen: 0,
        kode_dept: null,
        kode_kerja: null,
        approval: 'N',
        posting: 'N',
        rekonsiliasi: 'N',
        tgl_rekonsil: null,
        userid: newMaster[0].userid,
        tgl_update: newMaster[0].tgl_update,
        audit: null,
        kode_kry: null,
        kode_jual: null,
      };
      jurnalEntrie.push(jurnalPPNMasukan);
    }

    for (let i = 0; i < resultCalculatePsdAndTax.j; i++) {
      const jurnalPS = {
        kode_dokumen: newMaster[0].kode_mpb,
        id_dokumen: currentIdDokumen++,
        dokumen: 'MP',
        tgl_dokumen: newMaster[0].tgl_mpb,
        kode_akun: resultCalculatePsdAndTax.KodeAkunPsd[i],
        kode_subledger: null,
        kurs: parseFloat(newDetail[0].kurs),
        debet_rp: 0,
        kredit_rp: resultCalculatePsdAndTax.NilaiPsd[i],
        jumlah_rp: resultCalculatePsdAndTax.NilaiPsd[i] * -1,
        jumlah_mu: (resultCalculatePsdAndTax.NilaiPsd[i] / parseFloat(newDetail[0].kurs)) * -1,
        catatan: 'Memo Pengembalian Barang No: ' + newMaster[0].no_mpb,
        no_warkat: null,
        tgl_valuta: newMaster[0].tgl_mpb,
        persen: 0,
        kode_dept: null,
        kode_kerja: null,
        approval: 'N',
        posting: 'N',
        rekonsiliasi: 'N',
        tgl_rekonsil: null,
        userid: newMaster[0].userid,
        tgl_update: newMaster[0].tgl_update,
        audit: null,
        kode_kry: null,
        kode_jual: null,
      };
      jurnalEntrie.push(jurnalPS);
    }
    for (const jurnal of jurnalEntrie) {
      const valueJurnal = [
        jurnal.kode_dokumen,
        jurnal.id_dokumen,
        jurnal.dokumen,
        jurnal.tgl_dokumen,
        jurnal.kode_akun,
        jurnal.kode_subledger,
        jurnal.kurs,
        jurnal.debet_rp,
        jurnal.kredit_rp,
        jurnal.jumlah_rp,
        jurnal.jumlah_mu,
        jurnal.catatan,
        jurnal.no_warkat,
        jurnal.tgl_valuta,
        jurnal.persen,
        jurnal.kode_dept,
        jurnal.kode_kerja,
        jurnal.approval,
        jurnal.posting,
        jurnal.rekonsiliasi,
        jurnal.tgl_rekonsil,
        jurnal.userid,
        jurnal.tgl_update,
        jurnal.audit,
        jurnal.kode_kry,
        jurnal.kode_jual,
      ];
      await connection.query(quJurnal, valueJurnal);
    }
    const [uCodeAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
    const auditQuery = `INSERT INTO tb_audit (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const auditValue = [
      uCodeAudit[0]['@pUcode'],
      'MP',
      kodeMPB,
      body.no_dokumen[0].no_audit_mpb_pusat,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      'NEW',
      `MPB item = ${newDetail.length} nilai transaksi = ${
        newMaster[0].netto_rp % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(newMaster[0].netto_rp)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(newMaster[0].netto_rp)
      }`,
      body.DBExport_UpdateUserId.toUpperCase(),
      '',
      '',
      '',
    ];

    await connection.query(auditQuery, auditValue);
    return true;
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};

const DBExport_TTB_Jual = async (connection, body) => {
  let kodeTTB;
  let TotalHPP = 0;
  try {
    const QueryMaster = `
    SELECT
      a.kode_sj AS kode_ttb,
      a.no_sj AS no_ttb,
      a.tgl_sj AS tgl_ttb,
      a.tgl_sj AS tgl_buku,
      a.no_sj AS no_reff,
      a.fob AS dokumen,
      a.kode_gudang,
      a.kode_cust,
      a.via,
      a.pengemudi,
      a.nopol,
      a.total_rp,
      a.total_diskon_rp,
      a.total_pajak_rp,
      a.netto_rp,
      a.keterangan,
      "Terbuka" AS STATUS,
      "Userid" AS userid,
      NOW() AS tgl_update,
      a.kode_jual,
      a.fdo AS alasan 
    FROM tb_m_sj a
  `;
    const QueryDetail = `
    SELECT
      a.kode_sj AS kode_ttb,
      a.id_sj AS id_ttb,
      a.kode_sj,
      a.id_sj,
      a.kode_do,
      a.id_do,
      a.kode_so,
      a.id_so,
      a.kode_item,
      a.diskripsi,
      a.satuan,
      a.qty,
      a.sat_std,
      a.qty_std,
      a.qty_std AS qty_sisa,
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
      a.jumlah_rp,
      NULL AS ket,
      a.kode_dept,
      a.kode_kerja,
      a.hpp,
      a.qty_std AS qty_sisa_lkb 
    FROM tb_d_sj a`;
    const JoinMaster = `LEFT JOIN tb_d_sj b ON b.kode_sj = a.kode_sj 
           LEFT JOIN tb_m_do c ON c.kode_do = b.kode_do 
           LEFT JOIN tb_d_do d ON d.kode_do = c.kode_do 
           LEFT JOIN tb_m_so e ON e.kode_so = d.kode_so`;
    const JoinDetail = `LEFT JOIN tb_m_do c ON c.kode_do = a.kode_do 
      LEFT JOIN tb_d_do d ON d.kode_do = c.kode_do 
        LEFT JOIN tb_m_so e ON e.kode_so = d.kode_so `;
    const where = `WHERE e.no_reff = "${body.DBExport_nomorFPAC}"`;
    const [resultTTBMaster] = await connection.query(QueryMaster + ' ' + JoinMaster + ' ' + where);
    const [resultTTBDetail] = await connection.query(QueryDetail + ' ' + JoinDetail + ' ' + where);

    const quTTB = `INSERT INTO tb_m_ttb ( kode_ttb, no_ttb, tgl_ttb, tgl_buku, no_reff, dokumen, kode_gudang, kode_cust, via, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, status, userid, tgl_update, kode_jual, alasan, jenis_ttb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDetailTTB = `INSERT INTO tb_d_ttb ( kode_ttb, id_ttb, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, hpp, qty_sisa_lkb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const [kodeTTBPenjualRes] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'TB');
    kodeTTB = kodeTTBPenjualRes[0]['@pUcode'];

    const valueTTB = [
      kodeTTB,
      body.no_dokumen[0].no_ttb_penjual,
      body.resetTimePenjual,
      body.resetTimePenjual,
      resultTTBMaster[0].no_reff,
      resultTTBMaster[0].dokumen,
      resultTTBMaster[0].kode_gudang,
      resultTTBMaster[0].kode_cust,
      resultTTBMaster[0].via,
      resultTTBMaster[0].pengemudi,
      resultTTBMaster[0].nopol,
      resultTTBMaster[0].total_rp,
      resultTTBMaster[0].total_diskon_rp,
      resultTTBMaster[0].total_pajak_rp,
      resultTTBMaster[0].netto_rp,
      `Pembatalan FPAC Otomatis [] ${resultTTBMaster[0].keterangan} `,
      resultTTBMaster[0].STATUS,
      body.DBExport_UpdateUserId.toUpperCase(),
      resultTTBMaster[0].tgl_update,
      resultTTBMaster[0].kode_jual,
      'Pembatalan Otomatis',
      null,
    ];

    await connection.query(quTTB, valueTTB);

    for (const detail of resultTTBDetail) {
      const valueDetailTTB = [
        kodeTTB,
        detail.id_ttb,
        detail.kode_sj,
        detail.id_sj,
        detail.kode_do,
        detail.id_do,
        detail.kode_so,
        detail.id_so,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.ket,
        detail.kode_dept,
        detail.kode_kerja,
        detail.hpp,
        detail.qty_sisa_lkb,
      ];
      await connection.query(quDetailTTB, valueDetailTTB);

      TotalHPP += TotalHPP + parseFloat(detail.hpp) * detail.qty_std;
    }
    const [quSet] = await quSetting(body.entitas_penjual);

    const quJurnal = `INSERT INTO tb_d_jurnal ( kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;

    const valueJurnalPersedian = [
      kodeTTB,
      1,
      'TB',
      valueTTB[2],
      quSet[0]['kode_akun_persediaan'],
      null,
      1,
      TotalHPP,
      0,
      TotalHPP,
      TotalHPP / 1,
      `Persedian TTB No: ${body.no_dokumen[0].no_ttb_penjual}`,
      null,
      valueTTB[2],
      0,
      null,
      null,
      'N',
      'N',
      'N',
      null,
      body.DBExport_UpdateUserId.toUpperCase(),
      resultTTBMaster[0].tgl_update,
      null,
      null,
      resultTTBMaster[0].kode_jual,
    ];
    const valueJurnalHPP = [
      kodeTTB,
      2,
      'TB',
      valueTTB[2],
      quSet[0]['kode_akun_hpp'],
      null,
      1,
      0,
      TotalHPP,
      TotalHPP * -1,
      (TotalHPP / 1) * -1,
      'Harga Pokok TTB No: ' + body.no_dokumen[0].no_ttb_penjual,
      null,
      valueTTB[2],
      0,
      null,
      null,
      'N',
      'N',
      'N',
      null,
      body.DBExport_UpdateUserId.toUpperCase(),
      resultTTBMaster[0].tgl_update,
      null,
      null,
      null,
    ];

    await connection.query(quJurnal, valueJurnalPersedian);
    await connection.query(quJurnal, valueJurnalHPP);

    const [uCodeAudit] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'AU');
    const auditQuery = `INSERT INTO tb_audit (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

    const auditValue = [
      uCodeAudit[0]['@pUcode'],
      'TTB',
      kodeTTB,
      body.no_dokumen[0].no_audit_ttb_penjual,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      'NEW',
      `TTB item = ${resultTTBDetail.length} nilai transaksi = ${
        resultTTBMaster[0].netto_rp % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(resultTTBMaster[0].netto_rp)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(resultTTBMaster[0].netto_rp)
      }`,
      body.DBExport_UpdateUserId.toUpperCase(),
      '',
      '',
      '',
    ];

    await connection.query(auditQuery, auditValue);
    return true;
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};

const DBExport_MemoKredit_Jual = async (connection, body) => {
  let kodeMKPenjual;
  let newMaster = [];
  let newDetail = [];
  try {
    const QueryMKMaster = `
        SELECT
  a.kode_ttb AS kode_mk,
  a.no_ttb AS no_mk,
  a.tgl_ttb AS tgl_mk,
  e.no_fj AS no_reff,
  e.kode_sales,
  a.kode_cust,
  a.kode_ttb,
  e.kode_fj,
  e.kode_mu,
  e.kurs,
  e.kurs_pajak,
  e.kena_pajak,
  e.diskon_dok,
  e.total_mu,
  e.diskon_dok_mu,
  e.total_diskon_mu,
  e.total_pajak_mu,
  e.netto_mu,
  a.total_rp,
  e.diskon_dok_rp,
  e.total_diskon_rp,
  a.total_pajak_rp,
  a.netto_rp,
  NULL AS kode_akun_diskon_dok,
  a.keterangan,
  "Terbuka" AS STATUS,
  "${body.DBExport_UpdateUserId.toUpperCase()}" AS userid,
  NOW() AS tgl_update,
  a.kode_jual,
  f.kode_pajak 
FROM
  tb_m_ttb a
  LEFT JOIN tb_d_ttb b ON b.kode_ttb = a.kode_ttb
  LEFT JOIN tb_d_fj c ON c.kode_sj = b.kode_sj 
  AND c.id_sj = b.id_sj
  LEFT JOIN tb_m_fj e ON e.kode_fj = c.kode_fj
  LEFT JOIN tb_m_cust f ON f.kode_cust = e.kode_cust
  LEFT JOIN tb_m_sj g ON g.kode_sj = c.kode_sj
  LEFT JOIN tb_d_sj h ON h.kode_sj = g.kode_sj
  LEFT JOIN tb_m_do i ON i.kode_do = h.kode_do
  LEFT JOIN tb_d_do j ON j.kode_do = i.kode_do
  LEFT JOIN tb_m_so k ON k.kode_so = j.kode_so 
WHERE
  k.no_reff = "${body.DBExport_nomorFPAC}" 
GROUP BY
  a.kode_ttb;`;
    const QueryMKDetail = `SELECT
  a.kode_ttb AS kode_mk,
  a.id_ttb AS id_mk,
  a.kode_ttb,
  a.id_ttb,
  b.kode_fj,
  b.id_fj,
  a.kode_sj,
  a.id_sj,
  a.kode_do,
  a.id_do,
  a.kode_so,
  a.id_so,
  a.kode_item,
  a.diskripsi,
  a.satuan,
  a.qty,
  a.sat_std,
  a.qty_std,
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
  a.jumlah_rp,
  a.kode_dept,
  a.kode_kerja,
  a.hpp,
  b.qty_std qty_fj,
  b.pajak_mu pajak_fj,
  CONVERT ((
      IFNULL( c.diskon_dok_mu, 0 )*(
      IFNULL( b.jumlah_mu, 0 )/ IFNULL( c.total_mu, 0 ))),
  DECIMAL ( 8, 4 )) disc_per_item 
FROM
  tb_d_ttb a
  LEFT JOIN tb_d_fj b ON b.kode_sj = a.kode_sj 
  AND b.id_sj = a.id_sj
  LEFT JOIN tb_m_fj c ON c.kode_fj = b.kode_fj
  LEFT JOIN tb_m_sj g ON g.kode_sj = b.kode_sj
  LEFT JOIN tb_d_sj h ON h.kode_sj = g.kode_sj
  LEFT JOIN tb_m_do i ON i.kode_do = h.kode_do
  LEFT JOIN tb_d_do j ON j.kode_do = i.kode_do
  LEFT JOIN tb_m_so k ON k.kode_so = j.kode_so 
WHERE
  k.no_reff = "${body.DBExport_nomorFPAC}" 
GROUP BY
  a.kode_ttb,
  a.id_ttb;`;

    const [resultMaster] = await connection.query(QueryMKMaster);
    const [resultDetail] = await connection.query(QueryMKDetail);

    const quMK = `INSERT INTO tb_m_mk ( kode_mk, no_mk, tgl_mk, no_reff, kode_sales, kode_cust, kode_ttb, kode_fj, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, netto_rp, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, kode_jual ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDMK = `INSERT INTO tb_d_mk ( kode_mk, id_mk, kode_ttb, id_ttb, kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, hpp ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quJurnal = `INSERT INTO tb_d_jurnal ( kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const [kodeMKPenjualRes] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'MK');
    kodeMKPenjual = kodeMKPenjualRes[0]['@pUcode'];
    newMaster.push({
      kode_mk: kodeMKPenjual,
      no_dokumen: body.no_dokumen[0].no_mk_penjual,
      tgl_mk: body.resetTimePenjual,
      no_reff: resultMaster[0].no_reff,
      kode_sales: resultMaster[0].kode_sales,
      kode_cust: resultMaster[0].kode_cust,
      kode_ttb: resultMaster[0].kode_ttb,
      kode_fj: resultMaster[0].kode_fj,
      kode_mu: resultMaster[0].kode_mu,
      kurs: resultMaster[0].kurs,
      kurs_pajak: resultMaster[0].kurs_pajak,
      kena_pajak: resultMaster[0].kena_pajak,
      diskon_dok: resultMaster[0].diskon_dok,
      total_mu: resultMaster[0].total_mu,
      diskon_dok_mu: resultMaster[0].diskon_dok_mu,
      total_diskon_mu: resultMaster[0].total_diskon_mu,
      total_pajak_mu: resultMaster[0].total_pajak_mu,
      netto_mu: resultMaster[0].netto_mu,
      total_rp: resultMaster[0].total_rp,
      diskon_dok_rp: resultMaster[0].diskon_dok_rp,
      total_diskon_rp: resultMaster[0].total_diskon_rp,
      total_pajak_rp: resultMaster[0].total_pajak_rp,
      netto_rp: resultMaster[0].netto_rp,
      kode_akun_diskon_dok: resultMaster[0].kode_akun_diskon_dok,
      keterangan: resultMaster[0].keterangan,
      STATUS: resultMaster[0].STATUS,
      userid: resultMaster[0].userid,
      tgl_update: resultMaster[0].tgl_update,
      kode_jual: resultMaster[0].kode_jual,
    });

    for (const detailMKPenjual of resultDetail) {
      const value = {
        kode_mk: kodeMKPenjual,
        id_mk: detailMKPenjual.id_mk,
        kode_ttb: detailMKPenjual.kode_ttb,
        id_ttb: detailMKPenjual.id_ttb,
        kode_fj: detailMKPenjual.kode_fj,
        id_fj: detailMKPenjual.id_fj,
        kode_sj: detailMKPenjual.kode_sj,
        id_sj: detailMKPenjual.id_sj,
        kode_do: detailMKPenjual.kode_do,
        id_do: detailMKPenjual.id_do,
        kode_so: detailMKPenjual.kode_so,
        id_so: detailMKPenjual.id_so,
        kode_item: detailMKPenjual.kode_item,
        diskripsi: detailMKPenjual.diskripsi,
        satuan: detailMKPenjual.satuan,
        qty: detailMKPenjual.qty,
        sat_std: detailMKPenjual.sat_std,
        qty_std: detailMKPenjual.qty_std,
        kode_mu: detailMKPenjual.kode_mu,
        kurs: detailMKPenjual.kurs,
        kurs_pajak: detailMKPenjual.kurs_pajak,
        harga_mu: detailMKPenjual.harga_mu,
        diskon: detailMKPenjual.diskon === null ? '0.0000' : detailMKPenjual.diskon,
        diskon_mu: detailMKPenjual.diskon_mu,
        potongan_mu: detailMKPenjual.potongan_mu,
        kode_pajak: detailMKPenjual.kode_pajak,
        pajak: detailMKPenjual.pajak,
        include: detailMKPenjual.include,
        pajak_mu: detailMKPenjual.pajak_mu,
        jumlah_mu: detailMKPenjual.jumlah_mu,
        jumlah_rp: detailMKPenjual.jumlah_rp,
        kode_dept: detailMKPenjual.kode_dept,
        kode_kerja: detailMKPenjual.kode_kerja,
        hpp: detailMKPenjual.hpp,
        qty_fj: detailMKPenjual.qty_fj,
        pajak_fj: detailMKPenjual.pajak_fj,
        disc_per_item: detailMKPenjual.disc_per_item === null ? '0.0000' : detailMKPenjual.disc_per_item,
      };
      newDetail.push(value);
    }

    const resultMKRecalc = Recalc_MemoKredit(newMaster, newDetail);
    const valueMasterMK = [
      resultMKRecalc.master.kode_mk,
      resultMKRecalc.master.no_dokumen,
      resultMKRecalc.master.tgl_mk,
      resultMKRecalc.master.no_reff,
      resultMKRecalc.master.kode_sales,
      resultMKRecalc.master.kode_cust,
      resultMKRecalc.master.kode_ttb,
      resultMKRecalc.master.kode_fj,
      resultMKRecalc.master.kode_mu,
      resultMKRecalc.master.kurs,
      resultMKRecalc.master.kurs_pajak,
      resultMKRecalc.master.kena_pajak,
      resultMKRecalc.master.diskon_dok,
      resultMKRecalc.master.total_mu,
      resultMKRecalc.master.diskon_dok_mu,
      resultMKRecalc.master.total_diskon_mu,
      resultMKRecalc.master.total_pajak_mu,
      resultMKRecalc.master.netto_mu,
      resultMKRecalc.master.total_rp,
      resultMKRecalc.master.diskon_dok_rp,
      resultMKRecalc.master.total_diskon_rp,
      resultMKRecalc.master.total_pajak_rp,
      resultMKRecalc.master.netto_rp,
      resultMKRecalc.master.kode_akun_diskon_dok,
      resultMKRecalc.master.keterangan,
      resultMKRecalc.master.STATUS,
      resultMKRecalc.master.userid,
      resultMKRecalc.master.tgl_update,
      resultMKRecalc.master.kode_jual,
    ];

    await connection.query(quMK, valueMasterMK);
    for (const detailMKPenjual of resultMKRecalc.details) {
      const value = [
        detailMKPenjual.kode_mk,
        detailMKPenjual.id_mk,
        detailMKPenjual.kode_ttb,
        detailMKPenjual.id_ttb,
        detailMKPenjual.kode_fj,
        detailMKPenjual.id_fj,
        detailMKPenjual.kode_sj,
        detailMKPenjual.id_sj,
        detailMKPenjual.kode_do,
        detailMKPenjual.id_do,
        detailMKPenjual.kode_so,
        detailMKPenjual.id_so,
        detailMKPenjual.kode_item,
        detailMKPenjual.diskripsi,
        detailMKPenjual.satuan,
        detailMKPenjual.qty,
        detailMKPenjual.sat_std,
        detailMKPenjual.qty_std,
        detailMKPenjual.kode_mu,
        detailMKPenjual.kurs,
        detailMKPenjual.kurs_pajak,
        detailMKPenjual.harga_mu,
        detailMKPenjual.diskon,
        detailMKPenjual.diskon_mu,
        detailMKPenjual.potongan_mu,
        detailMKPenjual.kode_pajak,
        detailMKPenjual.pajak,
        detailMKPenjual.include,
        detailMKPenjual.pajak_mu,
        detailMKPenjual.jumlah_mu,
        detailMKPenjual.jumlah_rp,
        detailMKPenjual.kode_dept,
        detailMKPenjual.kode_kerja,
        detailMKPenjual.hpp,
      ];
      await connection.query(quDMK, value);
    }
    const [quSet] = await quSetting(body.entitas_penjual);
    const [kodeAkun] = await quKodeAkunPiutang(body.entitas_penjual, resultMKRecalc.master.kode_cust);

    let currentIdDokumen = 1;
    const quJMK = {
      kode_dokumen: 'quMKPenjualkode_mk.AsString',
      id_dokumen: 0,
      dokumen: 'MK',
      tgl_dokumen: 'quMKPenjualtgl_mk.AsDateTime',
      kode_akun: "quSettingPenjual.FieldByName('kode_akun_retjual').AsString",
      kode_subledger: null,
      kurs: 'quMKPenjualkurs.AsFloat',
      debet_rp:
        '(quMKPenjualnetto_mu.AsFloat + quMKPenjualdiskon_dok_mu.AsFloat + quMKPenjualtotal_diskon_mu.AsFloat - quMKPenjualtotal_pajak_mu.AsFloat)*quJMKPenjualkurs.AsFloat',
      kredit_rp: 0,
      jumlah_rp: ' quJMKPenjualdebet_rp.AsFloat',
      jumlah_mu: 'quJMKPenjualjumlah_rp.AsFloat/quJMKPenjualkurs.AsFloat',
      catatan: "'Retur MK:'+ quMKPenjualno_mk.AsString+' atas Faktur Penjualan:'+ quMKPenjualno_reff.AsString",
      no_warkat: null,
      tgl_valuta: 'quJMKPenjualtgl_dokumen.AsDateTime',
      persen: 0,
      kode_dept: null,
      kode_kerja: null,
      approval: 'N',
      posting: 'N',
      rekonsiliasi: 'N',
      tgl_rekonsil: null,
      userid: 'quMKPenjualuserid.AsString',
      tgl_update: 'quMKPenjualtgl_update.AsDateTime',
      audit: null,
      kode_kry: null,
      kode_jual: null,
    };
    const journalEntries = [];
    let totalDebet =
      (resultMKRecalc.master.netto_mu +
        resultMKRecalc.master.diskon_dok_mu +
        resultMKRecalc.master.total_diskon_mu -
        resultMKRecalc.master.total_pajak_mu) *
      parseFloat(resultMKRecalc.master.kurs);

    const JurnalReturPenjualan = {
      ...quJMK,
      kode_dokumen: resultMKRecalc.master.kode_mk,
      id_dokumen: currentIdDokumen++,
      tgl_dokumen: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
      kurs: resultMKRecalc.master.kurs,
      debet_rp: totalDebet,
      kredit_rp: 0,
      jumlah_rp: totalDebet,
      jumlah_mu: totalDebet / parseFloat(resultMKRecalc.master.kurs),
      catatan: `Retur MK: ${body.no_dokumen[0].no_mk_penjual} atas Faktur Penjualan: ${resultMKRecalc.master.no_reff}`,
      tgl_valuta: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
      userid: body.DBExport_UpdateUserId.toUpperCase(),
      tgl_update: moment(resultMKRecalc.master.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
      kode_jual: resultMKRecalc.master.kode_jual === '' ? null : resultMKRecalc.master.kode_jual,
      kode_akun: quSet[0]['kode_akun_retjual'],
    };
    journalEntries.push(JurnalReturPenjualan);

    if (resultMKRecalc.master.kena_pajak !== 'N' && resultMKRecalc.master.total_pajak_mu > 0) {
      const totalDebetPajak = resultMKRecalc.master.total_pajak_mu * parseFloat(resultMKRecalc.master.kurs_pajak);
      const JurnalPajak = {
        ...quJMK,
        kode_dokumen: resultMKRecalc.master.kode_mk,
        id_dokumen: currentIdDokumen++,
        tgl_dokumen: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        kurs: parseFloat(resultMKRecalc.master.kurs),
        debet_rp: totalDebetPajak,
        jumlah_rp: totalDebetPajak,
        jumlah_mu: totalDebetPajak / parseFloat(resultMKRecalc.master.kurs),
        catatan: `Pajak MK: ${body.no_dokumen[0].no_mk_penjual} atas Faktur Penjualan: ${resultMKRecalc.master.no_reff}`,
        tgl_valuta: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        userid: body.DBExport_UpdateUserId.toUpperCase(),
        tgl_update: moment(resultMKRecalc.master.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        kode_jual: resultMKRecalc.master.kode_jual === '' ? null : resultMKRecalc.master.kode_jual,
        kode_akun: quSet[0]['kode_akun_pajakjual'],
      };
      journalEntries.push(JurnalPajak);
    }
    if (resultMKRecalc.master.netto_mu > 0) {
      const totalKreditPiutang = resultMKRecalc.master.netto_mu * parseFloat(resultMKRecalc.master.kurs);
      const JurnalPiutangDagang = {
        ...quJMK,
        kode_dokumen: resultMKRecalc.master.kode_mk,
        id_dokumen: currentIdDokumen++,
        tgl_dokumen: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        kurs: parseFloat(resultMKRecalc.master.kurs),
        debet_rp: 0,
        kredit_rp: totalKreditPiutang,
        jumlah_rp: totalKreditPiutang * -1,
        jumlah_mu: (totalKreditPiutang / parseFloat(resultMKRecalc.master.kurs)) * -1,
        catatan: `Pengurangan Piutang ${kodeAkun[0].nama_relasi} MK: ${resultMKRecalc.master.no_mk} atas Faktur Penjualan: ${resultMKRecalc.master.no_reff}`,
        tgl_valuta: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        userid: resultMKRecalc.master.userid,
        tgl_update: moment(resultMKRecalc.master.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        kode_jual: resultMKRecalc.master.kode_jual === '' ? null : resultMKRecalc.master.kode_jual,
        kode_akun: kodeAkun[0].kode_akun_piutang,
      };
      journalEntries.push(JurnalPiutangDagang);
    }

    if (parseFloat(resultMKRecalc.master.total_diskon_mu) > 0) {
      const totalKreditPiutang =
        parseFloat(resultMKRecalc.master.total_diskon_mu) * parseFloat(resultMKRecalc.master.kurs);
      const jurnalPotonganBarang = {
        ...quJMK,
        kode_dokumen: resultMKRecalc.master.kode_mk,
        id_dokumen: currentIdDokumen++,
        tgl_dokumen: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        kurs: parseFloat(resultMKRecalc.master.kurs),
        debet_rp: 0,
        kredit_rp: totalKreditPiutang,
        jumlah_rp: totalKreditPiutang * -1,
        jumlah_mu: (totalKreditPiutang / parseFloat(resultMKRecalc.master.kurs)) * -1,
        catatan: `Potongan MK: ${resultMKRecalc.master.no_mk} atas Faktur Penjualan: ${resultMKRecalc.master.no_reff}`,
        tgl_valuta: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        userid: resultMKRecalc.master.userid,
        tgl_update: moment(resultMKRecalc.master.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        kode_jual: resultMKRecalc.master.kode_jual === '' ? null : resultMKRecalc.master.kode_jual,
      };
      journalEntries.push(jurnalPotonganBarang);
    }

    if (parseFloat(resultMKRecalc.master.diskon_dok_mu) > 0) {
      const totalKreditPiutang = resultMKRecalc.master.diskon_dok_mu * parseFloat(resultMKRecalc.master.kurs);
      const jurnalPotonganPenjualanLangsung = {
        ...quJMK,
        kode_dokumen: resultMKRecalc.master.kode_mk,
        id_dokumen: currentIdDokumen++,
        tgl_dokumen: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        kurs: parseFloat(resultMKRecalc.master.kurs),
        debet_rp: 0,
        kredit_rp: totalKreditPiutang,
        jumlah_rp: totalKreditPiutang * -1,
        jumlah_mu: (totalKreditPiutang / parseFloat(resultMKRecalc.master.kurs)) * -1,
        catatan: `Potongan Langsung MK: ${resultMKRecalc.master.no_mk} atas Faktur Penjualan: ${resultMKRecalc.master.no_reff}`,
        tgl_valuta: moment(resultMKRecalc.master.tgl_mk).format('YYYY-MM-DD HH:mm:ss'),
        userid: resultMKRecalc.master.userid,
        tgl_update: moment(resultMKRecalc.master.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
        kode_jual: resultMKRecalc.master.kode_jual === '' ? null : resultMKRecalc.master.kode_jual,
      };
      journalEntries.push(jurnalPotonganPenjualanLangsung);
    }
    for (jurnalItem of journalEntries) {
      const value = [
        kodeMKPenjual,
        jurnalItem.id_dokumen,
        jurnalItem.dokumen,
        jurnalItem.tgl_dokumen,
        jurnalItem.kode_akun,
        jurnalItem.kode_subledger,
        jurnalItem.kurs,
        jurnalItem.debet_rp,
        jurnalItem.kredit_rp,
        jurnalItem.jumlah_rp,
        jurnalItem.jumlah_mu,
        jurnalItem.catatan,
        jurnalItem.no_warkat,
        jurnalItem.tgl_valuta,
        jurnalItem.persen,
        jurnalItem.kode_dept,
        jurnalItem.kode_kerja,
        jurnalItem.approval,
        jurnalItem.posting,
        jurnalItem.rekonsiliasi,
        jurnalItem.tgl_rekonsil,
        jurnalItem.userid,
        jurnalItem.tgl_update,
        jurnalItem.audit,
        jurnalItem.kode_kry,
        jurnalItem.kode_jual,
      ];

      await connection.query(quJurnal, value);
    }

    const [uCodeAudit] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'AU');
    const auditQuery = `INSERT INTO tb_audit (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

    const auditValue = [
      uCodeAudit[0]['@pUcode'],
      'MK',
      kodeMKPenjual,
      body.no_dokumen[0].no_audit_mk_penjual,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      'NEW',
      `MK item = ${resultMKRecalc.details.length} nilai transaksi = ${
        resultMKRecalc.master.netto_mu % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(resultMKRecalc.master.netto_mu)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(resultMKRecalc.master.netto_mu)
      }`,
      body.DBExport_UpdateUserId.toUpperCase(),
      '',
      '',
      '',
    ];
    await connection.query(auditQuery, auditValue);

    return true;
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};
const DBExport_MBBalik_Jual = async (connection, body) => {
  let kodeMBPenjual;
  let newMaster = [];
  let newDetail = [];
  let jurnalEntries = [];
  let nNetto = 0;
  let nBerat = 0;
  function calculateNilaiPsd(quDMPBBeli) {
    let KodeAkunPsd = [];
    let NilaiPsd = [];
    let ada = false;
    let j = 0;

    // Loop through quDMPBBeli and find unique kode_akun_persediaan values
    quDMPBBeli.forEach((entry) => {
      ada = false;
      // Check if the kode_akun_persediaan already exists in KodeAkunPsd
      for (let i = 0; i < KodeAkunPsd.length; i++) {
        if (KodeAkunPsd[i] === entry.kode_akun_persediaan) {
          ada = true;
          break;
        }
      }

      // If not found, add it to KodeAkunPsd and initialize corresponding NilaiPsd value
      if (!ada) {
        KodeAkunPsd.push(entry.kode_akun_persediaan);
        NilaiPsd.push(0); // Initialize NilaiPsd with 0 for each unique KodeAkunPsd
        j++;
      }
    });

    // Calculate NilaiPsd for each KodeAkunPsd
    KodeAkunPsd.forEach((kodeAkun, i) => {
      let totalNilai = 0;

      quDMPBBeli.forEach((entry) => {
        if (entry.kode_akun_persediaan === kodeAkun) {
          totalNilai += entry.jumlah_rp;
        }
      });

      NilaiPsd[i] = totalNilai;
    });

    // Return the results
    return {
      KodeAkunPsd,
      NilaiPsd,
      j,
    };
  }
  try {
    const quMaster = `SELECT
  a.*,
  ga.nama_gudang AS Gudang_Asal,
  gt.nama_gudang AS Gudang_Tujuan,
  CAST(
  NULL AS CHAR ( 12 )) AS kode_akun_persediaan 
FROM
  tb_m_mb a
  LEFT OUTER JOIN tb_m_gudang ga ON ga.kode_gudang = a.kode_gudang
  LEFT OUTER JOIN tb_m_gudang gt ON gt.kode_gudang = a.kode_tujuan 
WHERE
  SUBSTRING( keterangan, 12, 15 ) = "${body.DBExport_nomorFPAC}";`;

    const quDetail = `SELECT
  a.* 
FROM
  tb_d_mb a
  LEFT JOIN tb_m_mb b ON b.kode_mb = a.kode_mb 
WHERE
  SUBSTRING( b.keterangan, 12, 15 ) = "${body.DBExport_nomorFPAC}"`;
    const quInsertMasterMb = `INSERT INTO tb_m_mb ( kode_mb, no_mb, tgl_mb, tgl_valuta, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, status, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak, status_export, kode_gudang_cabang, nama_gudang_cabang, fdo, fbm ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quInsertDetailMB = `INSERT INTO tb_d_mb ( kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, berat, hpp, no_kontrak, kode_fpb, id_fpb, export, no_refkontrak, fbm_id_so, fbm_kode_so, nota, berat_cetak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const [resultMaster] = await connection.query(quMaster);
    const [resultDetail] = await connection.query(quDetail);
    const [kodeMBPenjualRes] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'MB');
    kodeMBPenjual = kodeMBPenjualRes[0]['@pUcode'];
    const [backTimer] = await globalModels.backTime(
      body.entitas_penjual,
      moment(body.DBExport_tanggalFPAC).format('YYYY-MM-DD'),
    );
    const pDateFormattedDate = moment(backTimer[0].pDate).format('YYYY-MM-DD HH:mm:ss');
    const valueMaster = {
      kode_mb: kodeMBPenjual,
      no_mb: body.no_dokumen[0].no_mpb_penjual,
      tgl_mb: pDateFormattedDate,
      tgl_valuta: pDateFormattedDate,
      kode_gudang: resultMaster[0].kode_tujuan,
      kode_tujuan: resultMaster[0].kode_gudang,
      netto_rp: resultMaster[0].netto_rp,
      total_berat: resultMaster[0].total_berat,
      keterangan:
        'Pembatalan DO Pabrik No : [' +
        resultMaster[0].no_mb +
        '] ' +
        moment(body.DBExport_tanggalFPAC).format('DD-MM-YYYY'),
      status: 'Tertutup',
      userid: body.DBExport_UpdateUserId.toUpperCase(),
      tgl_update: moment(body.DBExport_UpdateFPAC).format('YYYY-MM-DD HH:mm:ss'),
      persediaan: 'Persediaan',
      no_reff: body.DBExport_noreffFPAC,
      kode_supp: null,
      kode_cust: null,
      nopol: null,
      via: null,
      alamat_kirim: null,
      kontrak: 'Y',
      status_export: null,
      kode_gudang_cabang: resultMaster[0].kode_mb,
      nama_gudang_cabang: 'BATAL DO PABRIK',
      fdo: null,
      fbm: null,
    };
    newMaster.push(valueMaster);
    const [quSet] = await quSetting(body.entitas_penjual);

    for (const detail of resultDetail) {
      const [getHPPJual] = await connection.query(`select ifnull(udf_hppgudang(?,?,?),0)  as hppj`, [
        detail.kode_item,
        valueMaster.tgl_mb,
        valueMaster.kode_gudang,
      ]);

      const value = {
        kode_mb: valueMaster.kode_mb,
        id_mb: detail.id_mb,
        kode_pmb: null,
        id_pmb: null,
        kode_item: detail.kode_item,
        satuan: detail.satuan,
        qty: detail.qty,
        sat_std: detail.satuan,
        qty_std: detail.qty_std,
        harga_rp: getHPPJual[0].hppj,
        jumlah_rp: detail.qty_std * getHPPJual[0].hppj,
        berat: null,
        hpp: getHPPJual[0].hppj,
        no_kontrak: detail.no_kontrak,
        kode_fpb: null,
        id_fpb: null,
        export: null,
        no_refkontrak: detail.no_kontrak,
        fbm_id_so: null,
        fbm_kode_so: null,
        nota: null,
        berat_cetak: null,
        no_mbref: resultMaster[0].no_mb,
        kode_akun_persediaan: quSet[0].kode_akun_persediaan,
      };
      newDetail.push(value);

      nNetto += value.jumlah_rp;
      nBerat += value.berat;
    }

    await connection.query(quInsertMasterMb, [
      valueMaster.kode_mb,
      valueMaster.no_mb,
      valueMaster.tgl_mb,
      valueMaster.tgl_valuta,
      valueMaster.kode_gudang,
      valueMaster.kode_tujuan,
      nNetto,
      nBerat,
      valueMaster.keterangan,
      valueMaster.status,
      valueMaster.userid,
      valueMaster.tgl_update,
      valueMaster.persediaan,
      valueMaster.no_reff,
      valueMaster.kode_supp,
      valueMaster.kode_cust,
      valueMaster.nopol,
      valueMaster.via,
      valueMaster.alamat_kirim,
      valueMaster.kontrak,
      valueMaster.status_export,
      valueMaster.kode_gudang_cabang,
      valueMaster.nama_gudang_cabang,
      valueMaster.fdo,
      valueMaster.fbm,
    ]);
    for (const detail of newDetail) {
      await connection.query(quInsertDetailMB, [
        detail.kode_mb,
        detail.id_mb,
        detail.kode_pmb,
        detail.id_pmb,
        detail.kode_item,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.harga_rp,
        detail.jumlah_rp,
        detail.berat,
        detail.hpp,
        detail.no_kontrak,
        detail.kode_fpb,
        detail.id_fpb,
        detail.export,
        detail.no_refkontrak,
        detail.fbm_id_so,
        detail.fbm_kode_so,
        detail.nota,
        detail.berat_cetak,
        detail.no_mbref,
      ]);
    }
    const resultCalculatePsdAndTax = calculateNilaiPsd(newDetail);
    let currentIdDokumen = 1;
    for (let i = 0; i < resultCalculatePsdAndTax.j; i++) {
      const jurnalPS = {
        kode_dokumen: newMaster[0].kode_mb,
        id_dokumen: currentIdDokumen++,
        dokumen: 'MB',
        tgl_dokumen: newMaster[0].tgl_mb,
        kode_akun: resultCalculatePsdAndTax.KodeAkunPsd[i],
        kode_subledger: null,
        kurs: 1,
        debet_rp: resultCalculatePsdAndTax.NilaiPsd[i],
        kredit_rp: 0,
        jumlah_rp: resultCalculatePsdAndTax.NilaiPsd[i],
        jumlah_mu: resultCalculatePsdAndTax.NilaiPsd[i] / 1,
        catatan: 'Mutasi barang ke gudang ' + resultMaster[0].Gudang_Tujuan,
        no_warkat: null,
        tgl_valuta: newMaster[0].tgl_mb,
        persen: 0,
        kode_dept: null,
        kode_kerja: null,
        approval: 'N',
        posting: 'N',
        rekonsiliasi: 'N',
        tgl_rekonsil: null,
        userid: newMaster[0].userid,
        tgl_update: newMaster[0].tgl_update,
        audit: null,
        kode_kry: null,
        kode_jual: null,
      };
      jurnalEntries.push(jurnalPS);
    }
    for (let i = 0; i < resultCalculatePsdAndTax.j; i++) {
      const jurnalPS = {
        kode_dokumen: newMaster[0].kode_mb,
        id_dokumen: currentIdDokumen++,
        dokumen: 'MB',
        tgl_dokumen: newMaster[0].tgl_mb,
        kode_akun: resultCalculatePsdAndTax.KodeAkunPsd[i],
        kode_subledger: null,
        kurs: 1,
        debet_rp: 0,
        kredit_rp: resultCalculatePsdAndTax.NilaiPsd[i] * -1,
        jumlah_rp: resultCalculatePsdAndTax.NilaiPsd[i],
        jumlah_mu: (resultCalculatePsdAndTax.NilaiPsd[i] / 1) * -1,
        catatan: 'Mutasi barang dari gudang ' + resultMaster[0].Gudang_Asal,
        no_warkat: null,
        tgl_valuta: newMaster[0].tgl_mb,
        persen: 0,
        kode_dept: null,
        kode_kerja: null,
        approval: 'N',
        posting: 'N',
        rekonsiliasi: 'N',
        tgl_rekonsil: null,
        userid: newMaster[0].userid,
        tgl_update: newMaster[0].tgl_update,
        audit: null,
        kode_kry: null,
        kode_jual: null,
      };
      jurnalEntries.push(jurnalPS);
    }

    const [uCodeAudit] = await globalModels.getSp_GenerateUcode(body.entitas_penjual, 'AU');
    const auditQuery = `INSERT INTO tb_audit (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

    const auditValue = [
      uCodeAudit[0]['@pUcode'],
      'MK',
      kodeMBPenjual,
      body.no_dokumen[0].no_audit_mpb_penjual,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      'NEW',
      `MB item = ${newDetail.length} nilai transaksi = ${
        nNetto % 1 >= 0.5
          ? new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }).format(nNetto)
          : new Intl.NumberFormat('en-US', {
              maximumFractionDigits: 2,
            }).format(nNetto)
      }`,
      body.DBExport_UpdateUserId.toUpperCase(),
      '',
      '',
      '',
    ];
    await connection.query(auditQuery, auditValue);

    return true;
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};

const ExportUpdateStatusBatalFpac = async (connection, body) => {
  try {
    const quDetailPusat = `SELECT  * from tb_d_fpac where kode_fpac = ?`;
    const quMasterPusat = `select * from tb_m_fpac a where a.kode_fpac = ?`;
    const quUpdateMaster = `UPDATE tb_m_fpac SET status_export = ?, tgl_update = ?, userid = ? WHERE kode_fpac = ?`;
    const quUpdateDetail = `UPDATE tb_d_fpac SET qty_batal = ?, qty_sisa = ? WHERE kode_fpac = ?`;
    const [resultDetailPusat] = await connection.query(quDetailPusat, [body.DBExport_kodeFPAC]);
    const [resultMasterPusat] = await connection.query(quMasterPusat, [body.DBExport_kodeFPAC]);
    if (resultMasterPusat) {
      await connection.query(quUpdateMaster, [
        'Dibatalkan',
        moment(body.DBExport_UpdateFPAC).format('YYYY-MM-DD HH:mm:ss'),
        body.DBExport_UpdateUserId.toUpperCase(),
        body.DBExport_kodeFPAC,
      ]);
    }

    if (resultDetailPusat.length) {
      for (const detail of resultDetailPusat) {
        await connection.query(quUpdateDetail, [detail.qty, detail.qty, detail.kode_fpac]);
      }
    }
    return true;
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};
module.exports = {
  getListFPAC,
  getNoReffKontrak,
  getMasterFPAC,
  getDetailFPAC,
  getDetailDokFPAC,
  postSimpanFPACKontrak,
  patchUpdateFPACKontrak,
  postApprovalCabangFPAC,
  exportCabangJual,
  exportPusat,
  exportCabangBeli,
  getDetailCustomerFPAC,
  DBExport_TTB_Pusat,
  DBExport_MemoKredit_Pusat,
  DBExport_MPB_Beli,
  DBExport_MPB_Pusat,
  DBExport_TTB_Jual,
  DBExport_MemoKredit_Jual,
  DBExport_MBBalik_Jual,
  ExportUpdateStatusBatalFpac,
};
