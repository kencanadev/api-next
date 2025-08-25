const { initializeBranchConnections } = require('../../../../../config/orm');
const { ansiReplaceText } = require('../../../../../lib');

const generateSTRSales = (params, key, field = 'a.') => {
  const salesParams = params[key].split(';');
  let sales = salesParams.map((sales) => field + `kode_sales = '${sales}'`).join(' OR ');
  return sales;
};
const generateSTRSales2 = (params, key, field = 'a.') => {
  const salesParams = params[key].split(',');
  let sales = salesParams.map((sales) => field + `kode_sales = '${sales}'`).join(' OR ');
  return sales;
};

const quPiutang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  let havings = [];
  const TAkhir = `SET @TAkhir = IFNULL(:TAkhir,NOW());`;
  const ID = `SET @ID = 0;`;
  const HariOpname = `SET @HariOpname = :HariOpname;`;
  selectSql = `
  SELECT DISTINCT @ID:=@ID+1 AS id,
 a.*,
  IF(b.kode_fj IS NULL,'N','Y') AS keluar,
  b.kode_sales AS kode_keluar,
  IF(c.status_opname='Y' AND DATEDIFF(NOW(),c.tgl_opname)<@HariOpname,'Y','N') AS opname,
  CAST(IF(c.status_opname='Y' AND DATEDIFF(NOW(),c.tgl_opname)<@HariOpname,c.tgl_opname,NULL) AS DATETIME) AS tgl_opname,
  c.tgl_opname_akhir AS tgl_opname_akhir,
  c.catatan,
  s.no_sj,s.tgl_sj,
  IF(d.kode_sj IS NULL,'N','Y') AS keluar_sj,
  d.kode_sales AS kode_keluar_sj,  
  IF(e.status_opname='Y' AND DATEDIFF(NOW(),e.tgl_opname)<@HariOpname,'Y','N') AS opname_sj,
  CAST(IF(e.status_opname='Y' AND DATEDIFF(NOW(),e.tgl_opname)<@HariOpname,e.tgl_opname,NULL) AS DATETIME) AS tgl_opname_sj,
  e.tgl_opname_akhir AS tgl_opname_akhir_sj,
  e.catatan AS catatan_sj,
  #b.filegambar, IF(IFNULL(b.filegambar,'')='','N','Y') AS tombol  
  IFNULL(b.filegambar,f.filegambar) AS filegambar, IF(IFNULL(IFNULL(b.filegambar,f.filegambar),'')='','N','Y') AS tombol 
FROM
(
SELECT
       sl.nama_sales,r.nama_relasi, a.no_fj,a.tgl_fj,a.netto_mu,
       ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fj)) * -1 AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY))))*-1 AS od,        
       ROUND(SUM(a.kurang),2) AS sisa_piutang, 
       t.tempo,t.nama_termin,
       a.kode_fj,a.kode_cust,sl.kode_sales,
       (SELECT kode_sj FROM tb_d_fj WHERE kode_fj=a.kode_fj LIMIT 1) AS kode_sj 
FROM
(
SELECT
  a.kode_fj, a.kode_cust, a.kode_sales, a.kode_termin, a.no_fj, IFNULL(a.tgl_trxfj,a.tgl_fj) AS tgl_fj, a.netto_mu, 
  IF(DATEDIFF(@TAkhir,a.tgl_fj)>=0,

  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
  # ============== Memo Kredit =====================
  IFNULL((SELECT SUM(netto_mu) FROM tb_m_mk  
          WHERE DATE(tgl_mk) <= DATE(@TAkhir) AND kode_fj=a.kode_fj
  ),0) -
  # ============== Penerimaan Piutang ==============
  (IF(
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND DATE(bb.tgl_dokumen) <= DATE(@TAkhir)
      AND IF(DATE(@TAkhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) >0, 
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND DATE(bb.tgl_dokumen) <= DATE(@TAkhir)
      AND IF(DATE(@TAkhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0),
  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) 
   
  , 0)
  AS kurang
FROM tb_m_fj a
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
WHERE DATE(a.tgl_fj) <= DATE(@TAkhir) #P1#
) AS a
LEFT OUTER JOIN tb_m_cust s ON s.kode_cust = a.kode_cust
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT OUTER JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
LEFT OUTER JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
WHERE a.kurang > 0 AND LOWER(s.tipe)<>"cabang" #PA#
GROUP BY a.no_fj
) a
LEFT JOIN tb_d_fj_keluar b ON b.kode_fj=a.kode_fj AND b.status_keluar='K'
LEFT JOIN tb_d_fj_opname c ON c.kode_fj=a.kode_fj 
LEFT JOIN tb_d_sj_keluar d ON d.kode_sj=a.kode_sj AND d.status_keluar='K' 
LEFT JOIN tb_d_sj_opname e ON e.kode_sj=a.kode_sj
LEFT JOIN tb_m_sj s ON s.kode_sj=a.kode_sj
LEFT JOIN tb_d_fj_keluar f ON f.kode_fj=a.kode_fj AND f.status_keluar<>'K'
WHERE a.sisa_piutang>0 AND (DATE(a.tgl_fj) <= DATE(@TAkhir))`;
  if (params.param3 && params.param3 !== 'all') {
    let replacement = `AND (${generateSTRSales2(params, 'param3')})`;
    if (params.param4 && params.param4 !== 'all') {
      replacement += ` AND (r.nama_relasi LIKE '%${sanitize(params.param4)}%')`;
    }
    selectSql = ansiReplaceText(selectSql, '#PA#', replacement);
  }
  if (params.param9 == 1) {
    selectSql = ansiReplaceText(selectSql, '#P1#', 'AND a.kode_fj=""');
  }
  selectSql = ansiReplaceText(selectSql, '#P2#', 'AND a.kode_dokumen=""');

  if (params.param5 == 1) {
    havings.push('od > 0');
  }
  if (params.param6 == 1) {
    havings.push('keluar="N" AND opname="N"');
  }
  if (params.param7 == 1) {
    havings.push('opname_sj="N" AND keluar_sj <>"Y"');
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  }
  if (havings.length > 0) {
    selectSql += '\n' + ` HAVING ${havings.join(' AND ')} `;
  }
  selectSql += ` ORDER BY a.nama_sales,a.nama_relasi,a.jatuh_tempo `;
  await dbEnt.query(TAkhir, {
    replacements: {
      TAkhir: params.param2,
    },
  });
  dbEnt.query(ID);
  await dbEnt.query(HariOpname, {
    replacements: {
      HariOpname: params.param8,
    },
  });
  return dbEnt.query(selectSql);
};
const quWarkat = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  let havings = [];
  const TAkhir = `SET @TAkhir = IFNULL(:TAkhir,NOW());`;
  const HariOpname = `SET @HariOpname = :HariOpname;`;
  selectSql = `
  SELECT 
  a.*,
  b.kode_sales AS kode_keluar,
  IF(b.kode_fj IS NULL,'N','Y') AS keluar,
  IF(c.status_opname="Y" AND DATEDIFF(NOW(),c.tgl_opname)<@HariOpname,"Y","N") AS opname,
  CAST(IF(c.status_opname="Y" AND DATEDIFF(NOW(),c.tgl_opname)<@HariOpname,c.tgl_opname,NULL) AS DATETIME) AS tgl_opname,
  c.tgl_opname_akhir AS tgl_opname_akhir,
  IF(a.faktur='Y',IFNULL(c.catatan,'Giro tolakan pengganti faktur'),c.catatan) AS catatan
FROM (
SELECT sl.nama_sales,r.nama_relasi,
       a.no_dokumen, a.tgl_dokumen, a.no_warkat, a.tgl_valuta AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_valuta)) * -1
       AS od,
       a.jumlah_mu AS sisa_warkat, 
       a.kode_dokumen,a.kode_cust,sl.kode_sales,a.faktur,a.barcode
       #IF(a.tgl_setorgiro IS NULL OR a.faktur="Y","N","Y") AS keluar
FROM tb_m_keuangan a
LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
WHERE ((a.dokumen="PU") 
  AND (a.kosong="B" OR a.kosong="W" OR (a.kosong="0" AND TRIM(IFNULL(a.no_warkat,""))<>"")) 
  AND DATE(a.tgl_dokumen) <= DATE(@TAkhir)
  #OR (a.faktur="Y" AND a.kosong="T")
) #PA# #P2#
) a
LEFT JOIN tb_d_fj_keluar b ON b.kode_fj=a.kode_dokumen AND b.status_keluar="K"
LEFT JOIN tb_d_fj_opname c ON c.kode_fj=a.kode_dokumen 
#ORDER BY a.nama_sales,a.nama_relasi,a.jatuh_tempo `;
  if (params.param3 && params.param3 !== 'all') {
    let replacement = `AND (${generateSTRSales(params, 'param3')})`;
    if (params.param4 && params.param4 !== 'all') {
      replacement += ` AND (r.nama_relasi LIKE '%${sanitize(params.param4)}%')`;
    }
    selectSql = ansiReplaceText(selectSql, '#PA#', replacement);
  }
  if (params.param8 == 1) {
    // selectSql = ansiReplaceText(selectSql, '#P1#', 'AND a.kode_fj=""');
    selectSql = ansiReplaceText(selectSql, '#P2#', 'AND a.kode_dokumen=""');
  }

  if (params.param5 == 1) {
    havings.push('od > 0');
  }
  if (params.param6 == 1) {
    havings.push('keluar="N" AND opname="N"');
  }
  // if (params.param7 == 1) {
  //   havings.push('opname_sj="N" AND keluar_sj <>"Y"');
  // }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  }
  if (havings.length > 0) {
    selectSql += '\n' + ` HAVING ${havings.join(' AND ')} `;
  }
  selectSql += ` ORDER BY a.nama_sales,a.nama_relasi,a.jatuh_tempo `;
  await dbEnt.query(TAkhir, {
    replacements: {
      TAkhir: params.param2,
    },
  });
  await dbEnt.query(HariOpname, {
    replacements: {
      HariOpname: params.param7,
    },
  });
  return dbEnt.query(selectSql);
};
const quFK8 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `SELECT DISTINCT * FROM(
SELECT 	(e.nama_relasi) AS nama_cust, 	
	c.nama_sales, 
	(fj.tgl_trxfj) AS tgl_faktur, 
	(fj.netto_mu) AS nilai_faktur,
        fj.tgl_fj,
--	IFNULL(e.nama_relasi, g.nama_relasi) AS nama_cust, 
--	c.nama_sales,
--	IFNULL(fj.tgl_trxfj, keua.tgl_dokumen) AS tgl_faktur, 
--	IFNULL(fj.netto_mu, keua.jumlah_rp) AS nilai_faktur,
	
        DATE_FORMAT((fj.tgl_fj + INTERVAL t.tempo DAY),"%d-%m-%Y") AS jatuh_tempo,
        CAST(IFNULL(fj.netto_mu,fj.netto_rp)-IFNULL(fj.lunas_mu,0)-IFNULL(fj.memo_mu,0) AS DECIMAL(18,2)) AS sisa_piutang,
	IF(a.jangka >= 8, IF(a.status_opname = 'Y','TRUE','FALSE'),'FALSE') AS STATUS, 
			IF(fj.netto_mu = (IFNULL(fj.lunas_mu,0)+IFNULL(fj.memo_mu,0))
			 OR fj.netto_mu <(IFNULL(fj.lunas_mu,0)+IFNULL(fj.memo_mu,0))
			 OR fj.netto_mu =(IFNULL(fj.uang_muka_mu,0)+IFNULL(fj.lunas_mu,0)), 'TRUE', 'FALSE') status_lunas_ppi,
--	IFNULL(fj.no_fj, keua.no_dokumen) AS no_fj, 
	(fj.no_fj) AS no_fj,
        a.* 
--	(fj.no_fj) AS no_fj, a.* 
FROM (
--	fj.no_fj, keua.no_dokumen, a.* FROM (
	SELECT DATEDIFF(NOW(),a.tgl_keluar) AS jangka, a.*, b.status_opname,
        IF(IFNULL(a.filegambar,'')='','N','Y') AS tombol 
	FROM tb_d_fj_keluar a 
	LEFT JOIN tb_d_fj_opname b ON b.kode_fj = a.kode_fj
	-- WHERE a.kode_fj in ('FJ0000014120','')
	WHERE a.status_keluar = 'K'
	)a 
LEFT JOIN tb_m_fj fj ON fj.kode_fj = a.kode_fj
LEFT JOIN tb_m_keuangan keua ON keua.kode_dokumen = a.kode_fj
LEFT JOIN tb_m_sales c ON c.kode_sales = a.kode_sales	
LEFT JOIN tb_m_cust d ON d.kode_cust = fj.kode_cust
LEFT JOIN tb_m_relasi e ON e.kode_relasi = d.kode_relasi
LEFT JOIN tb_m_cust f ON f.kode_cust = keua.kode_cust
LEFT JOIN tb_m_relasi g ON g.kode_relasi = f.kode_relasi
LEFT JOIN tb_m_termin t ON t.kode_termin=fj.kode_termin
WHERE a.jangka >= 8 -- AND keua.kosong <> 'C'
)a 
`;
  if (params.param2 !== 'all') {
    conditions.push(`(${generateSTRSales(params, 'param2')})`);
  }
  if (params.param3 !== 'all') {
    if (params.param3 === 'Y') {
      conditions.push(`YEAR(a.tgl_faktur)<"2020"`);
    } else if (params.param3 === 'N') {
      conditions.push(`YEAR(a.tgl_faktur)>="2020"`);
    }
  }
  conditions.push(`a.status="FALSE" AND a.status_lunas_ppi ="FALSE" AND SUBSTRING(a.kode_fj,1,2)<>"PU"`);
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` order by a.tgl_faktur, a.nama_cust `;
  return dbEnt.query(selectSql);
};

const quFO30 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  let selectSql = ``;
  if (params.param3 === 'Y') {
    selectSql = `SELECT DISTINCT a.*, b.nama_sales, c.status_keluar AS status_keluar_fj FROM ( 
        SELECT 
        a.kode_fj, 
        a.tgl_trxfj, 
        a.no_fj, 
        IFNULL(a.status_opname,"Y") AS status_opname, 
        a.tgl_opname_akhir, 
        a.netto_mu, 
        a.lunas_mu, 
        a.status_lunas_ppi, 
        a.catatan_fj_opname, 
        a.userid_fj_opname, 
        a.nama_cust, 
        a.tgl_opname, 
        a.jangka, 
        a.munculkan, 
        b.kode_fj AS kode_fj_keluar, 
        IF(a.lunas_mu = 0 AND IFNULL(b.kode_fj,"") <> "", "TRUE", "FALSE" ) AS status_fj_keluar, 
        b.status_keluar,
  #      IF(a.jangka >30 , IF(IFNULL(a.status_opname,"Y")= "Y","TRUE","FALSE"),"FALSE") AS STATUS_30,
        IF(a.jangka >30 , IF(a.status_opname="N","TRUE",IF(IFNULL(a.status_opname,"Y")= "Y","TRUE","FALSE")), "FALSE") AS STATUS_30, 
        IF(a.status_opname="Y" AND DATEDIFF(NOW(),a.tgl_opname)<30,"Y","N") AS opname, 
        IF(b.kode_fj IS NULL,"N","Y") AS keluar, a.kode_sales, 
        IF((a.munculkan <= 30) AND (a.munculkan<>""),"N","Y") AS munculkan_30, a.jatuh_tempo, a.sisa_piutang 
        FROM ( 
        SELECT a.kode_fj, a.tgl_trxfj, a.no_fj, b.status_opname, b.tgl_opname_akhir, a.netto_mu, a.lunas_mu, 
        #TAMBAH TRELLO 13-12-2022,
        DATE_FORMAT((a.tgl_fj + INTERVAL t.tempo DAY),"%d-%m-%Y") AS jatuh_tempo, 
        CAST(IFNULL(a.netto_mu,a.netto_rp)-IFNULL(a.lunas_mu,0)-IFNULL(a.memo_mu,0) AS DECIMAL(18,2)) AS sisa_piutang, 
  
        IF(a.netto_mu = (IFNULL(a.lunas_mu,0)+IFNULL(a.memo_mu,0)) 
        OR a.netto_mu <(IFNULL(a.lunas_mu,0)+IFNULL(a.memo_mu,0)) 
        OR a.netto_mu =(IFNULL(a.uang_muka_mu,0)+IFNULL(a.lunas_mu,0)), "TRUE", "FALSE") status_lunas_ppi, 
        b.catatan AS catatan_fj_opname, b.userid AS userid_fj_opname, 
        d.nama_relasi AS nama_cust, b.tgl_opname, DATEDIFF(NOW(), a.tgl_trxfj) AS jangka, 
        IFNULL(DATEDIFF(NOW(), e.tgl_opname_akhir),"") AS Munculkan, 
        a.kode_sales 
        FROM tb_m_fj a 
        LEFT JOIN tb_d_fj_opname b ON b.kode_fj = a.kode_fj 
        LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust 
        LEFT JOIN tb_m_relasi d ON d.kode_relasi = c.kode_relasi 
        LEFT JOIN tb_d_fj_opname e ON e.kode_fj = a.kode_fj 
        LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin 
        WHERE 
        a.tgl_trxfj < DATE(NOW()) 
        )a 
        LEFT JOIN ( 
           SELECT b.kode_penjual, b.kode_fj AS kode_faktur, a.* 
              FROM tb_d_fj_keluar a 
                LEFT JOIN tb_m_fj b ON b.kode_fj = a.kode_fj AND b.kode_penjual = a.kode_sales 
               WHERE 
               a.status_keluar ="K" 
                     AND 
                     b.tgl_trxfj < DATE(NOW()) 
            )b ON b.kode_fj = a.kode_fj 
          WHERE a.status_lunas_ppi = "FALSE" 
        )a 
        LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales 
        LEFT JOIN tb_d_fj_keluar c ON c.kode_fj = a.kode_fj`;
    if (params.param2 !== 'all') {
      conditions.push(`(${generateSTRSales(params, 'param2')})`);
    }
    conditions.push(`a.status_fj_keluar = "FALSE" AND a.status_30 = "TRUE" 
      AND IFNULL(a.status_keluar,"") <> "M" 
      AND IFNULL(a.status_keluar,"") <> "K" 
      AND a.opname="N" AND a.keluar = "N" 
      AND b.nama_sales<> "PABRIK" 
      AND b.nama_sales<> "EKSPEDISI" 
      AND b.nama_sales<> "EXPEDISI" 
      AND b.nama_sales<> "ANTAR CABANG" 
      AND b.nama_sales<> "ANTAR CABANG" 
      AND b.jabatan <> "Sales Counter" 
      AND a.munculkan_30 <> "N" 
      AND a.munculkan <= 30 
      OR (a.status_opname = "N" AND IFNULL(a.tgl_opname_akhir,"") = "" AND IFNULL(a.tgl_opname,"")="") 
      AND a.status_opname <> "N" 
      AND YEAR(a.tgl_trxfj)<"2020" `);

    if (conditions.length > 0) {
      selectSql += ' WHERE ';
      selectSql += conditions.join(' AND ');
    }
    selectSql += ` ORDER BY b.nama_sales,a.nama_cust `;
    return dbEnt.query(selectSql);
  } else if (params.param3 === 'all') {
    selectSql = `SELECT DISTINCT a.*, b.nama_sales, c.status_keluar AS status_keluar_fj FROM ( 
      SELECT 
      a.kode_fj, 
      a.tgl_trxfj, 
      a.no_fj, 
      IFNULL(a.status_opname,"Y") AS status_opname, 
      a.tgl_opname_akhir, 
      a.netto_mu, 
      a.lunas_mu, 
      a.status_lunas_ppi, 
      a.catatan_fj_opname, 
      a.userid_fj_opname, 
      a.nama_cust, 
      a.tgl_opname, 
      a.jangka, 
      a.munculkan, 
      b.kode_fj AS kode_fj_keluar, 
      IF(a.lunas_mu = 0 AND IFNULL(b.kode_fj,"") <> "", "TRUE", "FALSE" ) AS status_fj_keluar, 
      b.status_keluar, 
      IF(a.jangka >30 , IF(a.status_opname="N","TRUE",IF(IFNULL(a.status_opname,"Y")= "Y","TRUE","FALSE")), "FALSE") AS STATUS_30, 
      IF(a.status_opname="Y" AND DATEDIFF(NOW(),a.tgl_opname)<30,"Y","N") AS opname, 
      IF(b.kode_fj IS NULL,"N","Y") AS keluar, a.kode_sales, 
      IF((a.munculkan <= 30) AND (a.munculkan<>""),"N","Y") AS munculkan_30, a.jatuh_tempo, a.sisa_piutang 
      FROM ( 
      SELECT a.kode_fj, a.tgl_trxfj, a.no_fj, b.status_opname, b.tgl_opname_akhir, a.netto_mu, a.lunas_mu, 

      DATE_FORMAT((a.tgl_fj + INTERVAL t.tempo DAY),"%d-%m-%Y") AS jatuh_tempo, 
      CAST(IFNULL(a.netto_mu,a.netto_rp)-IFNULL(a.lunas_mu,0)-IFNULL(a.memo_mu,0) AS DECIMAL(18,2)) AS sisa_piutang, 

      IF(a.netto_mu = (IFNULL(a.lunas_mu,0)+IFNULL(a.memo_mu,0)) 
      OR a.netto_mu <(IFNULL(a.lunas_mu,0)+IFNULL(a.memo_mu,0)) 
      OR a.netto_mu =(IFNULL(a.uang_muka_mu,0)+IFNULL(a.lunas_mu,0)), "TRUE", "FALSE") status_lunas_ppi, 
      b.catatan AS catatan_fj_opname, b.userid AS userid_fj_opname, 
      d.nama_relasi AS nama_cust, b.tgl_opname, DATEDIFF(NOW(), a.tgl_trxfj) AS jangka, 
      IFNULL(DATEDIFF(NOW(), e.tgl_opname_akhir),"") AS Munculkan, 
      a.kode_sales 
      FROM tb_m_fj a 
      LEFT JOIN tb_d_fj_opname b ON b.kode_fj = a.kode_fj 
      LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust 
      LEFT JOIN tb_m_relasi d ON d.kode_relasi = c.kode_relasi 
      LEFT JOIN tb_d_fj_opname e ON e.kode_fj = a.kode_fj 
      LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin 
      WHERE 
      a.tgl_trxfj < DATE(NOW()) 
      )a 
      LEFT JOIN ( 
         SELECT b.kode_penjual, b.kode_fj AS kode_faktur, a.* 
            FROM tb_d_fj_keluar a 
              LEFT JOIN tb_m_fj b ON b.kode_fj = a.kode_fj AND b.kode_penjual = a.kode_sales 
             WHERE 
             a.status_keluar ="K" 
                   AND 
                   b.tgl_trxfj < DATE(NOW()) 
          )b ON b.kode_fj = a.kode_fj 
        WHERE a.status_lunas_ppi = "FALSE" 
      )a 
      LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales 
      LEFT JOIN tb_d_fj_keluar c ON c.kode_fj = a.kode_fj `;
    if (params.param2 !== 'all') {
      conditions.push(`(${generateSTRSales(params, 'param2')})`);
    }
    conditions.push(`a.status_fj_keluar = "FALSE" AND a.status_30 = "TRUE" 
      AND IFNULL(a.status_keluar,"") <> "M" 
      AND IFNULL(a.status_keluar,"") <> "K" 
      AND a.opname="N" AND a.keluar = "N" 
      AND b.nama_sales<> "PABRIK" 
      AND b.nama_sales<> "EKSPEDISI" 
      AND b.nama_sales<> "EXPEDISI" 
      AND b.nama_sales<> "ANTAR CABANG" 
      AND b.jabatan <> "Sales Counter" 
      AND a.munculkan_30 <> "N" 
      AND a.munculkan <= 30 
      OR (a.status_opname = "N" AND IFNULL(a.tgl_opname_akhir,"") = "" AND IFNULL(a.tgl_opname,"")="") 
      AND a.status_opname <> "N" `);

    if (conditions.length > 0) {
      selectSql += ' WHERE ';
      selectSql += conditions.join(' AND ');
    }
    selectSql += ` ORDER BY b.nama_sales,a.nama_cust `;
    return dbEnt.query(selectSql);
  } else if (params.param3 === '' || params.param3 === 'N') {
    selectSql = `SELECT DISTINCT a.*, b.nama_sales, c.status_keluar AS status_keluar_fj FROM (
	SELECT 
	-- a.*,
	a.kode_fj,
	a.tgl_trxfj,
	a.no_fj,
	IFNULL(a.status_opname,'Y') AS status_opname,
	-- a.status_opname as opname_status,
	a.tgl_opname_akhir,
	a.netto_mu,
	a.lunas_mu,
	a.status_lunas_ppi,
	a.catatan_fj_opname,
	a.userid_fj_opname,
	a.nama_cust,
	a.tgl_opname,
	a.jangka,
	a.munculkan,
	b.kode_fj AS kode_fj_keluar, 
		IF(a.lunas_mu = 0 AND IFNULL(b.kode_fj,'') <> '', 'TRUE', 'FALSE' ) AS status_fj_keluar,
	       b.status_keluar,
## DIPAKE       IF(a.jangka >30 , IF(IFNULL(a.status_opname,'Y')= 'Y','TRUE','FALSE'),'FALSE') AS STATUS_30,
                IF(a.jangka >30 , IF(a.status_opname="N","TRUE",IF(IFNULL(a.status_opname,"Y")= "Y","TRUE","FALSE")), "FALSE") AS STATUS_30, 
                IF(a.status_opname='Y' AND DATEDIFF(NOW(),a.tgl_opname)<30,'Y','N') AS opname,
                IF(b.kode_fj IS NULL,'N','Y') AS keluar, a.kode_sales,
                IF((a.munculkan <= 30) AND (a.munculkan<>""),"N","Y") AS munculkan_30,
                a.jatuh_tempo, a.sisa_piutang
## TIDAK DIPAKE IF(a.jangka >30 , IF(IFNULL(a.status_opname,'Y')= 'Y','FALSE','TRUE'),'FALSE') AS STATUS_30 

	       FROM (
		SELECT a.kode_fj, a.tgl_trxfj, a.no_fj, b.status_opname, b.tgl_opname_akhir, a.netto_mu, a.lunas_mu,

                       ## TAMBAH TRELLO 13-12-2022
                       DATE_FORMAT((a.tgl_fj + INTERVAL t.tempo DAY),"%d-%m-%Y") AS jatuh_tempo,
                       CAST(IFNULL(a.netto_mu,a.netto_rp)-IFNULL(a.lunas_mu,0)-IFNULL(a.memo_mu,0) AS DECIMAL(18,2)) AS sisa_piutang,
			
                       IF(a.netto_mu = (IFNULL(a.lunas_mu,0)+IFNULL(a.memo_mu,0))
			 OR a.netto_mu <(IFNULL(a.lunas_mu,0)+IFNULL(a.memo_mu,0))
			 OR a.netto_mu =(IFNULL(a.uang_muka_mu,0)+IFNULL(a.lunas_mu,0)), 'TRUE', 'FALSE') status_lunas_ppi,
			b.catatan AS catatan_fj_opname, b.userid AS userid_fj_opname,
			d.nama_relasi AS nama_cust, b.tgl_opname, DATEDIFF(NOW(), a.tgl_trxfj) AS jangka,
                        IFNULL(DATEDIFF(NOW(), e.tgl_opname_akhir),"") AS Munculkan,
			a.kode_sales
			FROM tb_m_fj a
				LEFT JOIN tb_d_fj_opname b ON b.kode_fj = a.kode_fj #AND b.status_opname = 'N'
				LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
				LEFT JOIN tb_m_relasi d ON d.kode_relasi = c.kode_relasi
                                LEFT JOIN tb_d_fj_opname e ON e.kode_fj = a.kode_fj 
                                LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
		WHERE a.tgl_trxfj >= '2020-12-01'
		      AND a.tgl_trxfj < DATE(NOW())
	)a 
	   LEFT JOIN (
		SELECT b.kode_penjual, b.kode_fj AS kode_faktur, a.* 
			FROM tb_d_fj_keluar a
				LEFT JOIN tb_m_fj b ON b.kode_fj = a.kode_fj AND b.kode_penjual = a.kode_sales
		   WHERE b.tgl_trxfj >= '2020-12-01'
		   AND a.status_keluar ='K'
		         AND b.tgl_trxfj < DATE(NOW())
	   )b ON b.kode_fj = a.kode_fj
	WHERE a.status_lunas_ppi = 'FALSE'
)a 

LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
LEFT JOIN tb_d_fj_keluar c ON c.kode_fj = a.kode_fj `;
    if (params.param2 !== 'all') {
      conditions.push(`(${generateSTRSales(params, 'param2')})`);
    }
    conditions.push(`a.status_fj_keluar = "FALSE" AND a.status_30 = "TRUE"  
   AND IFNULL(a.status_keluar,"") <> "M" AND IFNULL(a.status_keluar,"") <> "K" 
   AND a.opname="N" AND a.keluar = "N" AND b.nama_sales<> "PABRIK" 
   AND b.nama_sales<> "EKSPEDISI"  AND b.nama_sales<> "EXPEDISI" AND b.nama_sales<> "ANTAR CABANG" 
   AND b.jabatan <> "Sales Counter" 
   AND a.munculkan_30 <> "N" 
  AND a.munculkan <= 30  #13+
   OR (a.status_opname = "N" AND IFNULL(a.tgl_opname_akhir,"") = "" AND IFNULL(a.tgl_opname,"")="") 
   AND a.status_opname <> "N" `);

    if (conditions.length > 0) {
      selectSql += ' WHERE ';
      selectSql += conditions.join(' AND ');
    }
    selectSql += ` ORDER BY b.nama_sales,a.nama_cust `;
    return dbEnt.query(selectSql);
  }
};
const quFOT30 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  let selectSql = ``;
  if (params.param3 === 'Y') {
    selectSql = `SELECT * FROM (SELECT DISTINCT 
      a.kode_fj, a.tgl_trxfj, a.no_fj, b.status_opname, b.tgl_opname_akhir, a.netto_mu, a.lunas_mu, 
      IF(a.netto_mu = (IFNULL(a.lunas_mu,0)+IFNULL(a.memo_mu,0)) 
      OR a.netto_mu <(IFNULL(a.lunas_mu,0)+IFNULL(a.memo_mu,0)) 
      OR a.netto_mu =(IFNULL(a.uang_muka_mu,0)+IFNULL(a.lunas_mu,0)), "TRUE", "FALSE") status_lunas_ppi, 
      b.catatan AS catatan_fj_opname, b.userid AS userid_fj_opname, 
      d.nama_relasi AS nama_cust, b.tgl_opname, DATEDIFF(NOW(), a.tgl_trxfj) AS jangka, a.kode_sales, sl.nama_sales, 
      DATE_FORMAT((a.tgl_fj + INTERVAL t.tempo DAY),"%d-%m-%Y") AS jatuh_tempo, 
      CAST(IFNULL(a.netto_mu,a.netto_rp)-IFNULL(a.lunas_mu,0)-IFNULL(a.memo_mu,0) AS DECIMAL(18,2)) AS sisa_piutang 
      FROM tb_m_fj a 
      LEFT JOIN tb_d_fj_opname b ON b.kode_fj = a.kode_fj 
      LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust 
      LEFT JOIN tb_m_relasi d ON d.kode_relasi = c.kode_relasi 
      LEFT OUTER JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales 
      LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin 
      WHERE b.status_opname ="Y" and YEAR(a.tgl_trxfj)<"2020" 
      ) alias`;
    if (params.param2 !== 'all') {
      conditions.push(`(${generateSTRSales(params, 'param2', 'alias.')})`);
    }
    conditions.push(`alias.status_lunas_ppi <> "TRUE"`);

    if (conditions.length > 0) {
      selectSql += ' WHERE ';
      selectSql += conditions.join(' AND ');
    }
    selectSql += ` ORDER BY alias.nama_sales,alias.nama_cust `;
    return dbEnt.query(selectSql);
  } else if (params.param3 === 'all') {
    selectSql = `SELECT * FROM (SELECT DISTINCT 
      a.kode_fj, a.tgl_trxfj, a.no_fj, b.status_opname, b.tgl_opname_akhir, a.netto_mu, a.lunas_mu, 
      IF(a.netto_mu = (IFNULL(a.lunas_mu,0)+IFNULL(a.memo_mu,0)) 
      OR a.netto_mu <(IFNULL(a.lunas_mu,0)+IFNULL(a.memo_mu,0)) 
      OR a.netto_mu =(IFNULL(a.uang_muka_mu,0)+IFNULL(a.lunas_mu,0)), "TRUE", "FALSE") status_lunas_ppi,       
      b.catatan AS catatan_fj_opname, b.userid AS userid_fj_opname, 
      d.nama_relasi AS nama_cust, b.tgl_opname, DATEDIFF(NOW(), a.tgl_trxfj) AS jangka, a.kode_sales, sl.nama_sales, 
      DATE_FORMAT((a.tgl_fj + INTERVAL t.tempo DAY),"%d-%m-%Y") AS jatuh_tempo, 
      CAST(IFNULL(a.netto_mu,a.netto_rp)-IFNULL(a.lunas_mu,0)-IFNULL(a.memo_mu,0) AS DECIMAL(18,2)) AS sisa_piutang 
      FROM tb_m_fj a 
      LEFT JOIN tb_d_fj_opname b ON b.kode_fj = a.kode_fj 
      LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust 
      LEFT JOIN tb_m_relasi d ON d.kode_relasi = c.kode_relasi 
      LEFT OUTER JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales 
      LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin 
      WHERE b.status_opname ="Y" 
      ) alias`;
    if (params.param2 !== 'all') {
      conditions.push(`(${generateSTRSales(params, 'param2', 'alias.')})`);
    }
    conditions.push(`alias.status_lunas_ppi <> "TRUE"`);

    if (conditions.length > 0) {
      selectSql += ' WHERE ';
      selectSql += conditions.join(' AND ');
    }
    selectSql += ` ORDER BY alias.nama_sales,alias.nama_cust `;
    return dbEnt.query(selectSql);
  } else if (params.param3 === '' || params.param3 === 'N') {
    selectSql = `select * from (SELECT DISTINCT a.kode_fj, a.tgl_trxfj, a.no_fj, b.status_opname, b.tgl_opname_akhir, a.netto_mu, a.lunas_mu,
			IF(a.netto_mu = (IFNULL(a.lunas_mu,0)+IFNULL(a.memo_mu,0))
			OR a.netto_mu <(IFNULL(a.lunas_mu,0)+IFNULL(a.memo_mu,0))
			OR a.netto_mu =(IFNULL(a.uang_muka_mu,0)+IFNULL(a.lunas_mu,0)), 'TRUE', 'FALSE') status_lunas_ppi,
			b.catatan AS catatan_fj_opname, b.userid AS userid_fj_opname,
			d.nama_relasi AS nama_cust, b.tgl_opname, DATEDIFF(NOW(), a.tgl_trxfj) AS jangka,
                        a.kode_sales, sl.nama_sales,
                        DATE_FORMAT((a.tgl_fj + INTERVAL t.tempo DAY),"%d-%m-%Y") AS jatuh_tempo,
                        CAST(IFNULL(a.netto_mu,a.netto_rp)-IFNULL(a.lunas_mu,0)-IFNULL(a.memo_mu,0) AS DECIMAL(18,2)) AS sisa_piutang
			FROM tb_m_fj a
				LEFT JOIN tb_d_fj_opname b ON b.kode_fj = a.kode_fj #AND b.status_opname = 'N'
				LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
				LEFT JOIN tb_m_relasi d ON d.kode_relasi = c.kode_relasi
                                LEFT OUTER JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
                                LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
		WHERE b.status_opname ="Y" AND DATEDIFF(NOW(), b.tgl_opname_akhir)>=30

) alias`;
    if (params.param2 !== 'all') {
      conditions.push(`(${generateSTRSales(params, 'param2', 'alias.')})`);
    }
    conditions.push(`alias.status_lunas_ppi <> "TRUE"`);

    if (conditions.length > 0) {
      selectSql += ' WHERE ';
      selectSql += conditions.join(' AND ');
    }
    selectSql += ` ORDER BY alias.nama_sales,alias.nama_cust `;
    return dbEnt.query(selectSql);
  }
};

const ListSalesman = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT DISTINCT a.kode_sales,a.nama_sales
FROM
(
(
SELECT
  sl.nama_sales,sl.kode_sales,SUM(a.kurang) AS sisa_piutang,0 AS sisa_warkat
FROM
(
SELECT
  a.kode_fj, a.kode_cust, a.kode_sales, a.no_fj, a.tgl_fj, 
  IF(DATEDIFF(@TAkhir,a.tgl_fJ)>=0,

  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
  # ============== Memo Kredit =====================
  IFNULL((SELECT SUM(netto_mu) FROM tb_m_mk  
          WHERE tgl_mk <= @TAkhir AND kode_fj=a.kode_fj
  ),0) -
  # ============== Penerimaan Piutang ==============
  (IF(
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @TAkhir 
      AND IF(DATE(@TAkhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) >0, 
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @TAkhir 
      AND IF(DATE(@TAkhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0),
  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) 
   
  , 0)
  AS kurang
FROM tb_m_fj a
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
WHERE a.tgl_fj <= @TAkhir 
) AS a
LEFT JOIN tb_m_cust s ON s.kode_cust = a.kode_cust
LEFT JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
WHERE a.kurang>0 AND LOWER(s.tipe)<>"cabang" 
GROUP BY a.no_fj
)
UNION ALL
(
SELECT
  sl.nama_sales,sl.kode_sales,0 AS sisa_piutang,SUM(a.kurang) AS sisa_warkat
FROM
(
SELECT
  c.kode_fj, c.kode_cust, c.kode_sales, c.no_fj, c.tgl_fj, a.tgl_valuta,
  IF(DATEDIFF(@TAkhir,c.tgl_fj) >= 0,
    IFNULL(b.bayar_mu,0)
  , 0)
  AS kurang
FROM
tb_m_keuangan a
LEFT JOIN tb_d_penerimaan b ON b.kode_dokumen=a.kode_dokumen
LEFT JOIN tb_m_fj c ON c.kode_fj=b.kode_fj
LEFT JOIN tb_m_termin t ON t.kode_termin=c.kode_termin
WHERE a.dokumen="PU"
   AND
  (
   a.kosong="B"
   OR (a.kosong="T" AND tgl_pengakuan > @TAkhir)
   OR (a.kosong="C" AND tgl_pengakuan > @TAkhir)
   )
   AND a.tgl_dokumen <= @TAkhir 
) AS a
LEFT JOIN tb_m_cust s ON s.kode_cust=a.kode_cust
LEFT JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
WHERE a.kurang>0 AND LOWER(s.tipe)<>"cabang" 
GROUP BY a.no_fj, a.tgl_valuta
) 
UNION ALL
(
SELECT DISTINCT
  sl.nama_sales,sl.kode_sales,1 AS sisa_piutang,1 AS sisa_warkat
FROM tb_m_keuangan a
LEFT JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
WHERE a.dokumen="PU" AND a.kosong="T" AND a.faktur="Y"
  AND a.tgl_dokumen <= @TAkhir
)  
) a
LEFT JOIN tb_m_sales b ON b.kode_sales=a.kode_sales
#WHERE (a.sisa_piutang>0 OR a.sisa_warkat>0) AND b.opname="Y"
WHERE (a.sisa_piutang>0 OR a.sisa_warkat>0) and b.nama_sales not in ("ANTAR CABANG","PABRIK","EXPEDISI","EKSPEDISI","BAD STOCK")
ORDER BY a.nama_sales`;
  await dbEnt.query('SET @TAkhir = NOW();');
  return dbEnt.query(selectSql);
};

const quSales = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT  DISTINCT a.kode_sales,a.nama_sales, a.status_opname FROM
(
SELECT  a.kode_sales,b.nama_sales, c.status_opname, d.netto_mu,IFNULL(d.lunas_mu,0)+IFNULL(d.memo_mu,0) AS naon
FROM tb_d_fj_keluar a
LEFT JOIN tb_m_sales b ON b.kode_sales=a.kode_sales
LEFT JOIN tb_d_fj_opname c ON c.kode_fj=a.kode_fj  
LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
LEFT JOIN tb_m_mk e ON e.kode_fj = a.kode_fj
WHERE a.status_keluar='K'
 AND NOT(a.status_keluar='K' AND c.status_opname='Y')
 AND IFNULL(d.memo_mu,0) <= 0
 AND d.netto_mu <> IFNULL(d.lunas_mu,0)+IFNULL(d.memo_mu,0)
ORDER BY b.nama_sales
) a`;
  return dbEnt.query(selectSql);
};
const quTanggal = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT DISTINCT DATE_FORMAT(a.tgl_keluar,'%d-%m-%Y') AS tgl_keluar
FROM tb_d_fj_keluar a
LEFT JOIN tb_m_fj m ON m.kode_fj = a.kode_fj
LEFT JOIN tb_d_fj_opname b ON b.kode_fj=a.kode_fj
WHERE a.status_keluar='K' 
 AND m.status<>'tertutup'
 AND NOT(a.status_keluar='K' AND b.status_opname='Y')
 AND a.kode_sales=:kode_sales
ORDER BY DATE(a.tgl_keluar)`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_sales: params.param2,
    },
  });
};
const quKW = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT sl.nama_sales,r.nama_relasi,
       a.no_dokumen, a.tgl_dokumen, a.no_warkat, a.tgl_valuta AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_valuta)) * -1
       AS od,
       a.jumlah_mu AS sisa_warkat, 
       a.kode_dokumen,a.kode_cust,sl.kode_sales,a.faktur,
       DATE_FORMAT(b.tgl_keluar,'%d-%m-%Y') AS tgl_keluar
FROM tb_m_keuangan a
LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
LEFT JOIN tb_d_fj_keluar b ON b.kode_fj=a.kode_dokumen 
WHERE b.kode_sales=:kode_sales AND b.status_keluar='K' 
  -- #AND DATE_FORMAT(b.tgl_keluar,'%d-%m-%Y')=:tgl_keluar
  AND ((a.dokumen="PU") 
  AND (a.kosong="B" OR a.kosong="W" OR (a.kosong="0" AND TRIM(IFNULL(a.no_warkat,""))<>"")) 
  AND a.tgl_dokumen <= NOW()  
  OR (a.faktur="Y" AND a.kosong="T"))
ORDER BY r.nama_relasi,a.tgl_valuta
`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_sales: params.param2,
    },
  });
};
const quKeluar = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  // const tglKeluarParams = params.param3.split(';');
  // const tglKeluar = tglKeluarParams.map((code) => `tgl_keluar = "${code}"`).join(' OR ');
  let selectSql = `SELECT a.*,
  (SELECT nama_sales FROM tb_m_sales WHERE kode_sales=:kode_sales) AS kolektor,
  IF(IFNULL(a.sisa_piutang,0)>0,'N','Y') AS keluar
FROM
(
(
SELECT
       sl.nama_sales,r.nama_relasi, a.no_fj,a.tgl_fj,a.tgl_trxfj, a.netto_mu,
#       ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,
       ADDDATE(DATE(IFNULL(a.tgl_trxfj,a.tgl_fj)), INTERVAL t.tempo DAY) AS jatuh_tempo,
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fj)) * -1 AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY))))*-1 AS od,         
       SUM(a.kurang) AS sisa_piutang, 
       t.tempo,t.nama_termin,
       a.kode_fj,a.kode_cust,sl.kode_sales,a.tgl_keluar,
       (SELECT kode_sj FROM tb_d_fj WHERE kode_fj=a.kode_fj LIMIT 1) AS kode_sj  
FROM
(
SELECT
  a.kode_fj, a.kode_cust, a.kode_sales, a.kode_termin, a.no_fj, a.tgl_fj, tgl_trxfj, a.netto_mu, 
#  IF(DATEDIFF(NOW(),a.tgl_fJ)>=0,
  IF(DATEDIFF(NOW(),a.tgl_trxfJ)>=0,
  
  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
  # ============== Memo Kredit =====================
  IFNULL((SELECT SUM(netto_mu) FROM tb_m_mk  
          WHERE tgl_mk <= NOW() AND kode_fj=a.kode_fj
  ),0) -
  # ============== Penerimaan Piutang ==============
  (IF(
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= NOW() 
      AND IF(DATE(NOW())>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) >0, 
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= NOW() 
      AND IF(DATE(NOW())>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0),
  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) 
   
  , 0)
  AS kurang,
  DATE_FORMAT(b.tgl_keluar,'%d-%m-%Y') AS tgl_keluar
FROM tb_m_fj a
LEFT JOIN tb_d_fj_keluar b ON b.kode_fj=a.kode_fj
LEFT JOIN tb_d_fj_opname c ON c.kode_fj=a.kode_fj
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
WHERE b.kode_sales=:kode_sales AND b.status_keluar='K'
  AND NOT(b.status_keluar='K' AND c.status_opname='Y') 
  -- AND DATE_FORMAT(b.tgl_keluar,'%d-%m-%Y')=:tgl_keluar
) AS a
LEFT JOIN tb_m_cust s ON s.kode_cust = a.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
WHERE #a.kurang > 0 AND 
  LOWER(s.tipe)<>'cabang' 
GROUP BY a.no_fj
)
) a
LEFT JOIN tb_d_sj_keluar b ON b.kode_sj=a.kode_sj
LEFT JOIN tb_d_sj_opname c ON c.kode_sj=a.kode_sj
WHERE b.status_keluar='K' and a.sisa_piutang>0
  AND NOT(b.status_keluar='K' AND c.status_opname='Y')
ORDER BY a.nama_relasi,a.jatuh_tempo

`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_sales: params.param2,
    },
  });
};

const UpdateFJOpname = async (body, dbEnt, t) => {
  try {
    const query = `INSERT INTO tb_d_fj_opname SET kode_fj= ? ,tgl_opname=NOW(), status_opname="N",userid= ?,catatan=? ON DUPLICATE KEY UPDATE kode_fj= ?, userid= ?,catatan= ?`;
    await dbEnt.query(query, {
      replacements: [body.kode_fj, body.userid, body.catatan, body.kode_fj, body.userid, body.catatan],
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdateFJKeluar = async (body, dbEnt, t) => {
  try {
    const query = `update tb_d_fj_keluar set filegambar = ? where kode_fj = ?`;
    await dbEnt.query(query, {
      replacements: [body.filegambar, body.kode_fj],
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  quPiutang,
  quWarkat,
  quFK8,
  quFO30,
  quFOT30,
  ListSalesman,
  quSales,
  quTanggal,
  quKeluar,
  quKW,
  UpdateFJKeluar,
  UpdateFJOpname,
};
