const { initializeBranchConnections } = require('../../../../../config/orm');
const getPeriode = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select periode from tb_periode order by akhir desc limit 1
   `;
  return dbEnt.query(selectSql);
};
const ODSJ = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
       select kode_sj from tb_m_sj 
        where tgl_sj between :awal and :akhir
         and (status="Terbuka")
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param2,
      akhir: params.param3,
    },
  });
};
const ODLPB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
       select kode_lpb from tb_m_lpb 
        where tgl_lpb between :awal and :akhir
         and (status="Terbuka")
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param2,
      akhir: params.param3,
    },
  });
};

const quMutasi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const tgl = `SET @tgl = :tanggal;`;
  const period = `SET @period = udf_getperiode(@tgl);`;
  const tglawal = `SET @tglawal = (SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode = @period);`;
  const Y = `SET @Y = LEFT(@tgl,4);`;
  const M = `SET @M = SUBSTRING(@tgl,6,2);`;
  const D = `SET @D = IF((@M='04') OR (@M='06') OR (@M='09') OR (@M='11'), '30', '31');`;
  const D1 = `SET @D = IF(@M='02', IF((CONVERT(@Y,SIGNED) MOD 4) = 0, '29', '28') ,@D);`;
  const tglakhir = `SET @tglakhir = CONCAT(@Y,'-', @M,'-', @D,' 23:59:59');`;
  await dbEnt.query(tgl, {
    replacements: {
      tanggal: params.param2,
    },
  });
  await dbEnt.query(period);
  await dbEnt.query(tglawal);
  await dbEnt.query(Y);
  await dbEnt.query(M);
  await dbEnt.query(D);
  await dbEnt.query(D1);
  await dbEnt.query(tglakhir);

  let selectSql = `
  SELECT 
  kode_item,kode_gudang,tgl,dokumen,kode_dokumen,id,qty,
  CAST(jumlah AS DECIMAL(18,4)) AS jumlah 
#  CAST(jumlah/qty AS DECIMAL(18,4)) AS pokok       
FROM
(
SELECT d.kode_item,m.kode_gudang,m.tgl_lpb AS tgl,m.tgl_update, "LPB" AS dokumen,
                d.kode_lpb AS kode_dokumen, d.id_lpb AS id,
                IFNULL(d.qty_std,0) AS qty,
                IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*d.kurs_pajak),d.jumlah_rp),0) AS jumlah                 
                FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb=d.kode_lpb
		WHERE  (m.tgl_lpb BETWEEN  @tglawal AND @tglakhir)
                        #AND d.kode_item = @kodeitem 
                        #AND (m.kode_gudang LIKE @kodegudang)
UNION ALL
SELECT  d.kode_item,m.kode_gudang,m.tgl_lkb AS tgl,m.tgl_update, "LKB" AS dokumen,
                d.kode_lkb AS kode_dokumen, d.id_lkb AS id,
                IFNULL(d.qty_std,0)*-1 AS qty,
                IFNULL(IFNULL(d.hpp, 0)*IFNULL(d.qty_std, 0),0)*-1 AS jumlah                      
                FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb=d.kode_lkb
		WHERE  (m.tgl_lkb BETWEEN  @tglawal AND @tglakhir)
                        #AND d.kode_item = @kodeitem 
                        #AND (m.kode_gudang LIKE @kodegudang)		
UNION ALL
SELECT  d.kode_item,m.kode_gudang,ADDDATE(m.tgl_mb,INTERVAL +1 SECOND) AS tgl,m.tgl_update, "MB(-)" AS dokumen,
                d.kode_mb AS kode_dokumen, d.id_mb AS id,
                IFNULL(d.qty_std,0)*-1 AS qty, 
                IFNULL(IFNULL(d.hpp, 0)*IFNULL(d.qty_std, 0),0)*-1 AS jumlah    
                FROM tb_d_mb d
	        LEFT OUTER JOIN tb_m_mb m ON m.kode_mb=d.kode_mb
		WHERE  (m.tgl_mb BETWEEN  @tglawal AND @tglakhir)
                        #AND d.kode_item = @kodeitem 
                        #AND (m.kode_gudang LIKE @kodegudang)	        
UNION ALL
SELECT  d.kode_item,m.kode_tujuan AS kode_gudang,ADDDATE(m.tgl_mb,INTERVAL -1 SECOND) AS tgl,m.tgl_update, "MB(+)" AS dokumen,
	        d.kode_mb AS kode_dokumen, d.id_mb AS id,
                IFNULL(d.qty_std,0) AS qty, 
                IFNULL(IFNULL(d.hpp, 0)*IFNULL(d.qty_std, 0),0) AS jumlah   
                FROM tb_d_mb d
	        LEFT OUTER JOIN tb_m_mb m ON m.kode_mb=d.kode_mb
	        WHERE  (m.tgl_mb  BETWEEN  @tglawal AND @tglakhir)
                        #AND d.kode_item = @kodeitem 
                        #AND (m.kode_tujuan LIKE @kodegudang)
UNION ALL
SELECT  d.kode_item,m.kode_gudang,m.tgl_lpsb AS tgl,m.tgl_update, "LPSB" AS dokumen,
		d.kode_lpsb AS kode_dokumen, d.id_lpsb AS id,
                IFNULL(d.qty_std,0) AS qty, 
                IFNULL(IFNULL(d.hpp, 0)*IFNULL(d.qty_std, 0),0) AS jumlah                       
                FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb=d.kode_lpsb
		WHERE  (m.tgl_lpsb BETWEEN  @tglawal AND @tglakhir)
                        #AND d.kode_item = @kodeitem 
                        #AND (m.kode_gudang LIKE @kodegudang)
UNION ALL
SELECT  d.kode_item,m.kode_gudang,m.tgl_sj AS tgl,m.tgl_update, "SJ" AS dokumen,
 		d.kode_sj AS kode_dokumen, d.id_sj AS id,
                IFNULL(d.qty_std,0)*-1 AS qty, 
               # IF(LOWER(c.tipe)='cabang',
               #    IFNULL(d.jumlah_rp,0),
               #    IFNULL(IFNULL(d.hpp,0)*IFNULL(d.qty_std, 0),0)
               #    )*-1 AS jumlah                                                            
                IFNULL(IFNULL(d.hpp,0)*IFNULL(d.qty_std, 0),0)*-1 AS jumlah                                                           
                FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj=d.kode_sj
                LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust		
		WHERE  (m.tgl_sj BETWEEN  @tglawal AND @tglakhir)                                                        
                        #AND d.kode_item = @kodeitem 
                        #AND (m.kode_gudang LIKE @kodegudang)
UNION ALL
SELECT  d.kode_item,m.kode_gudang,m.tgl_mpb AS tgl,m.tgl_update, "MPB" AS dokumen,
		d.kode_mpb AS kode_dokumen, d.id_mpb AS id,
                IFNULL(d.qty_std,0)*-1 AS qty, 
                IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*d.kurs_pajak),d.jumlah_rp),0)*-1 AS jumlah                    
                FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb=d.kode_mpb
		WHERE  (m.tgl_mpb BETWEEN  @tglawal AND @tglakhir)
                        #AND d.kode_item = @kodeitem 
                        #AND (m.kode_gudang LIKE @kodegudang)
UNION ALL
SELECT  d.kode_item,m.kode_gudang,m.tgl_ttb AS tgl,m.tgl_update, "TTB" AS dokumen,
		d.kode_ttb AS kode_dokumen, d.id_ttb AS id,
                IFNULL(d.qty_std,0) AS qty, 
                IFNULL(IFNULL(d.hpp,0)*IFNULL(d.qty_std, 0),0) AS jumlah                     
                #IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*d.kurs_pajak),d.jumlah_rp),0) AS jumlah                     
                FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb=d.kode_ttb
		WHERE  (m.tgl_ttb BETWEEN  @tglawal AND @tglakhir)
                        #AND d.kode_item = @kodeitem 
                        #AND (m.kode_gudang LIKE @kodegudang)
UNION ALL
SELECT  d.kode_item,m.kode_gudang,m.tgl_ps AS tgl,m.tgl_update, "PS" AS dokumen,
		d.kode_ps AS kode_dokumen, d.id_ps AS id,
                IFNULL(d.qty_std,0) AS qty, 
                IFNULL(d.jumlah_rp,0) AS jumlah
                FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps=d.kode_ps
		WHERE  (m.tgl_ps BETWEEN @tglawal AND @tglakhir)
                        #AND d.kode_item = @kodeitem 
                        #AND (m.kode_gudang LIKE @kodegudang)
) a
ORDER BY kode_item,kode_gudang,tgl,kode_dokumen
  `;

  return dbEnt.query(selectSql);
};
const quDocument = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql = `SELECT a.dokumen,a.kode_item,a.kode_gudang,a.kode,a.id,a.tanggal,a.no_dokumen,
       CONVERT(a.qty,DECIMAL(18,4)) AS qty, a.hpp, a.harga, a.jumlah, i.no_item  
FROM ( 
SELECT "PS" dokumen, d.kode_item, d.kode_ps AS kode, d.id_ps AS id, m.tgl_ps AS tanggal, m.no_ps AS no_dokumen, 
    CONVERT(IFNULL(d.qty_std,0),DECIMAL(18,4)) qty, IFNULL(d.hpp,0) AS hpp, IFNULL(d.harga_rp,0) AS harga, CONVERT(IFNULL(d.jumlah_rp,0),DECIMAL(18,4)) jumlah  
    , m.kode_gudang    
    FROM tb_d_ps d  
    LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps  
    WHERE (m.tgl_ps BETWEEN :awalStr AND :akhirStr) AND (m.nilai_adj<>"Y") 
UNION ALL 
SELECT "PA" dokumen, d.kode_item, d.kode_ps AS kode, d.id_ps AS id, m.tgl_ps AS tanggal, m.no_ps AS no_dokumen, 
    CONVERT(IFNULL(d.qty_std,0),DECIMAL(18,4)) qty, 
    CONVERT(IFNULL(IFNULL(d.jumlah_rp,0)/IFNULL(d.qty_std,0),0),DECIMAL(18,4)) hpp, 
    IFNULL(d.harga_rp,0) AS harga, CONVERT(IFNULL(d.jumlah_rp,0),DECIMAL(18,4)) jumlah  
    , m.kode_gudang    
    FROM tb_d_ps d  
    LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps 
    WHERE (m.tgl_ps BETWEEN :awalStr AND :akhirStr) AND (m.nilai_adj="Y")  
UNION ALL   
SELECT "SJ" dokumen, d.kode_item, d.kode_sj AS kode, d.id_sj AS id, m.tgl_sj AS tanggal, m.no_sj AS no_dokumen, 
    CONVERT(IFNULL(d.qty_std,0),DECIMAL(18,4)) qty, IFNULL(d.hpp,0) AS hpp, IFNULL(d.harga_mu,0) AS harga, CONVERT(IFNULL(d.jumlah_rp,0),DECIMAL(18,4)) jumlah  
    , m.kode_gudang    
    FROM tb_d_sj d  
    LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj  
    LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
    WHERE (m.tgl_sj BETWEEN :awalStr AND :akhirStr) AND LEFT(IFNULL(d.kode_so,""),2)<>"FT" #AND (LOWER(c.tipe)<>"cabang") 
UNION ALL  
SELECT "SJ" dokumen, d.kode_item, d.kode_sj AS kode, d.id_sj AS id, m.tgl_sj AS tanggal, m.no_sj AS no_dokumen, 
#SELECT "SJ" dokumen, d.kode_item, d.kode_sj AS kode, d.id_sj AS id, f.tgl_fj AS tanggal, m.no_sj AS no_dokumen, 
    CONVERT(IFNULL(d.qty_std,0),DECIMAL(18,4)) qty, IFNULL(d.hpp,0) AS hpp, IFNULL(d.harga_mu,0) AS harga, CONVERT(IFNULL(d.jumlah_rp,0),DECIMAL(18,4)) jumlah  
    , m.kode_gudang     
    FROM tb_d_sj d  
    LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj  
    LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
#    LEFT JOIN tb_m_fj f ON f.kode_fj=d.kode_so
    WHERE (m.tgl_sj BETWEEN :awalStr AND :akhirStr) AND LEFT(IFNULL(d.kode_so,""),2)="FT" #AND (LOWER(c.tipe)<>"cabang")
UNION ALL  
SELECT "FJ" dokumen, d.kode_item, d.kode_fj AS kode, d.id_fj AS id, msj.tgl_sj AS tanggal, m.no_fj AS no_dokumen, 
    CONVERT(IFNULL(d.qty_std,0),DECIMAL(18,4)) qty, IFNULL(d.hpp,0) AS hpp, IFNULL(d.harga_mu,0) AS harga, CONVERT(IFNULL(d.jumlah_rp,0),DECIMAL(18,4)) jumlah  
    , msj.kode_gudang    
    FROM tb_d_fj d  
    LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj
    LEFT OUTER JOIN tb_m_sj msj ON msj.kode_sj = d.kode_sj
    LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
    WHERE (m.tgl_fj BETWEEN :awalStr AND :akhirStr) AND LEFT(d.kode_fj,2)="FJ" #AND (LOWER(c.tipe)<>"cabang") 
      AND (msj.kode_gudang IS NOT NULL)
UNION ALL  
SELECT "FT" dokumen, d.kode_item, d.kode_fj AS kode, d.id_fj AS id, m.tgl_fj AS tanggal, m.no_fj AS no_dokumen, 
    CONVERT(IFNULL(d.qty_std,0),DECIMAL(18,4)) qty, IFNULL(d.hpp,0) AS hpp, IFNULL(d.harga_mu,0) AS harga, CONVERT(IFNULL(d.jumlah_rp,0),DECIMAL(18,4)) jumlah  
    , msj.kode_gudang    
    FROM tb_d_fj d  
    LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj
    LEFT OUTER JOIN tb_m_sj msj ON msj.kode_sj = d.kode_sj
    LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
    WHERE (m.tgl_fj BETWEEN :awalStr AND :akhirStr) AND LEFT(d.kode_fj,2)="FT" #AND (LOWER(c.tipe)<>"cabang")
      AND (msj.kode_gudang IS NOT NULL)
UNION ALL  
SELECT "MK" dokumen, d.kode_item, d.kode_mk AS kode, d.id_mk AS id, mtb.tgl_ttb AS tanggal, m.no_mk AS no_dokumen, 
    CONVERT(IFNULL(d.qty_std,0),DECIMAL(18,4)) qty, IFNULL(d.hpp,0) AS hpp, IFNULL(d.harga_mu,0) AS harga, CONVERT(IFNULL(d.jumlah_rp,0),DECIMAL(18,4)) jumlah  
    , mtb.kode_gudang    
    FROM tb_d_mk d  
    LEFT JOIN tb_m_mk m ON m.kode_mk=d.kode_mk
    LEFT OUTER JOIN tb_m_ttb mtb ON mtb.kode_ttb = d.kode_ttb
    LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
    WHERE (m.tgl_mk BETWEEN :awalStr AND :akhirStr) #AND (LOWER(c.tipe)<>"cabang")
       AND (mtb.tgl_ttb IS NOT NULL)
UNION ALL  
SELECT "SB" dokumen, d.kode_item, d.kode_lpsb AS kode, d.id_lpsb AS id, m.tgl_lpsb AS tanggal, m.no_lpsb AS no_dokumen, 
    CONVERT(IFNULL(d.qty_std,0),DECIMAL(18,4)) qty, IFNULL(d.hpp,0) AS hpp, IFNULL(d.harga_rp,0) AS harga, CONVERT(IFNULL(d.jumlah_rp,0),DECIMAL(18,4)) jumlah  
    , m.kode_gudang    
    FROM tb_d_lpsb d  
    LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb  
    WHERE (m.tgl_lpsb BETWEEN :awalStr AND :akhirStr)  
UNION ALL  
SELECT "KB" dokumen, d.kode_item, d.kode_lkb AS kode, d.id_lkb AS id, m.tgl_lkb AS tanggal, m.no_lkb AS no_dokumen, 
    CONVERT(IFNULL(d.qty_std,0),DECIMAL(18,4)) qty, IFNULL(d.hpp,0) AS hpp, IFNULL(d.harga_rp,0) AS harga, CONVERT(IFNULL(d.jumlah_rp,0),DECIMAL(18,4)) jumlah  
    , m.kode_gudang    
    FROM tb_d_lkb d  
    LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb  
    WHERE (m.tgl_lkb BETWEEN :awalStr AND :akhirStr) AND m.persediaan<>"A" 
UNION ALL  
SELECT "TB" dokumen, d.kode_item, d.kode_ttb AS kode, d.id_ttb AS id, m.tgl_ttb AS tanggal, m.no_ttb AS no_dokumen, 
    CONVERT(IFNULL(d.qty_std,0),DECIMAL(18,4)) qty, IFNULL(d.hpp,0) AS hpp, IFNULL(d.harga_mu,0) AS harga, CONVERT(IFNULL(d.jumlah_rp,0),DECIMAL(18,4)) jumlah   
    , m.kode_gudang    
    FROM tb_d_ttb d  
    LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb 
    LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust 
    WHERE (m.tgl_ttb BETWEEN :awalStr AND :akhirStr) #AND (LOWER(c.tipe)<>"cabang")  
UNION ALL  
SELECT "MB" dokumen, d.kode_item, d.kode_mb AS kode, d.id_mb AS id, m.tgl_mb AS tanggal, m.no_mb AS no_dokumen, 
    CONVERT(IFNULL(d.qty_std,0),DECIMAL(18,4)) qty, IFNULL(d.hpp,0) AS hpp, IFNULL(d.harga_rp,0) AS harga, CONVERT(IFNULL(d.jumlah_rp,0),DECIMAL(18,4)) jumlah    
    , m.kode_gudang    
    FROM tb_d_mb d  
    LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb  
    WHERE (m.tgl_mb BETWEEN :awalStr AND :akhirStr)
) a  
LEFT OUTER JOIN tb_m_item i ON i.kode_item=a.kode_item
ORDER BY tanggal`;

  return dbEnt.query(selectSql, {
    replacements: {
      awalStr: params.param2,
      akhirStr: params.param3,
    },
  });
};
const quSuratJalan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT IFNULL(b.hpp,0) AS hpp
FROM tb_d_ttb a
LEFT JOIN tb_d_sj b ON b.kode_sj=a.kode_sj AND b.id_sj=a.id_sj
WHERE a.kode_ttb=:kode_ttb AND a.id_ttb=:id_ttb
`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_ttb: params.param2,
      id_ttb: params.param3,
    },
  });
};
const quHpp = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`set collation_connection='latin1_general_ci';`);
  await dbEnt.query(`set @kode=:kd_item;`, {
    replacements: {
      kd_item: params.param2,
    },
  });
  let selectSql = `select ifnull(udf_hppgudang(@kode,:ptgl, :kode_gudang),0)  as hppj`;
  return dbEnt.query(selectSql, {
    replacements: {
      ptgl: params.param3,
      kode_gudang: params.param4,
    },
  });
};
const UpdateNilai = async (body, dbEnt, t) => {
  try {
    await dbEnt.query(Buffer.from(body.cmd, 'base64').toString('utf-8'), {
      type: t,
    });
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const quJurnal = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT kode_dokumen, id_dokumen, j.kurs, 
       IF(j.dokumen='SJ' AND LOWER(c1.tipe)='cabang',CONCAT(j.dokumen,'C'), 
       IF(j.dokumen='TB' AND LOWER(c2.tipe)='cabang',CONCAT(j.dokumen,'C'),j.dokumen)) dokumen, 
       tgl_dokumen, j.kode_akun,
       IFNULL(debet_rp,0) debet_rp,
       IFNULL(kredit_rp,0) kredit_rp,
       IFNULL(jumlah_rp,0) jumlah_rp,
       IFNULL(jumlah_mu,0) jumlah_mu,
       CAST(CASE j.dokumen
 	      WHEN 'SJ' THEN CONCAT('SJ ',a.no_sj,', tanggal ', DATE_FORMAT(tgl_dokumen,'%d %M %Y'))
	      WHEN 'KB' THEN CONCAT('LKB ',b.no_lkb,', tanggal ', DATE_FORMAT(tgl_dokumen,'%d %M %Y'))
	      WHEN 'SB' THEN CONCAT('LPSB ',c.no_lpsb,', tanggal ',DATE_FORMAT(tgl_dokumen,'%d %M %Y'))
              WHEN 'TB' THEN CONCAT('TTB ',d.no_ttb,', tanggal ', DATE_FORMAT(tgl_dokumen,'%d %M %Y'))
	      WHEN 'PS' THEN CONCAT('PS ',e.no_ps,', tanggal ', DATE_FORMAT(tgl_dokumen,'%d %M %Y'))
	      WHEN 'MB' THEN CONCAT('MB ',f.no_mb,', tanggal ', DATE_FORMAT(tgl_dokumen,'%d %M %Y'))
/*      when 'FJ' then concat('FJ ',g.no_fj,', tanggal ', date_format(tgl_dokumen,'%d %M %Y'))
        when 'FT' then concat('FT ',g.no_fj,', tanggal ', date_format(tgl_dokumen,'%d %M %Y'))
	      when 'MK' then concat('MK ',h.no_mk,', tanggal ', date_format(tgl_dokumen,'%d %M %Y')) */
	    END AS CHAR(160)) ctt,
       b.kode_ttb,
       i.tipe, i.nama_akun,
       j.userid,
       j.tgl_update
FROM tb_d_jurnal j
     LEFT OUTER JOIN tb_m_sj a ON a.kode_sj = kode_dokumen
     LEFT OUTER JOIN tb_m_cust c1 ON c1.kode_cust=a.kode_cust
     LEFT OUTER JOIN tb_m_lkb b ON b.kode_lkb = kode_dokumen
     LEFT OUTER JOIN tb_m_lpsb c ON c.kode_lpsb = kode_dokumen
     LEFT OUTER JOIN tb_m_ttb d ON d.kode_ttb = kode_dokumen
     LEFT OUTER JOIN tb_m_cust c2 ON c2.kode_cust=d.kode_cust
     LEFT OUTER JOIN tb_m_ps e ON e.kode_ps = kode_dokumen
     LEFT OUTER JOIN tb_m_mb f ON f.kode_mb = kode_dokumen
#    left join tb_m_fj g on (g.kode_fj = kode_dokumen)
#     left join tb_m_cust c3 on (c3.kode_cust=g.kode_cust)
#     left join tb_m_mk h on (h.kode_mk = kode_dokumen)
#     left join tb_m_cust c4 on (c4.kode_cust=h.kode_cust) 
     LEFT OUTER JOIN tb_m_akun i ON i.kode_akun = j.kode_akun
WHERE j.dokumen IN ("SJ","KB","SB","TB","PS","MB") #,"FJ","MK")  
      AND tgl_dokumen BETWEEN :awal AND :akhir 
#      and if(j.dokumen='SJ',lower(c1.tipe)<>'cabang',1) 
#      and if((j.dokumen='FJ' or j.dokumen='FT'),lower(c3.tipe)<>'cabang',1) 
#      and if(j.dokumen='MK',lower(c4.tipe)<>'cabang',1) 
#      and if((j.dokumen='FJ' or j.dokumen='FT' or j.dokumen='MK'),(
#          j.kode_akun=(select kode_akun_hpp from tb_preferensi limit 1) or
#          j.kode_akun=(select kode_akun_hpp_trans from tb_preferensi limit 1)),1
#      ) 
#      and IF(j.dokumen='KB',b.persediaan<>'A',1) 
#      and if(j.dokumen='TB',lower(c2.tipe)<>'cabang',1)
ORDER BY tgl_dokumen, j.dokumen, j.kode_dokumen

   `;
  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param2,
      akhir: params.param3,
    },
  });
};
const CheckJurnal = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(Buffer.from(params.param2, 'base64').toString('utf-8'));
};
const UpdateJurnal = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_d_jurnal SET debet_rp = ?, kredit_rp = ?, jumlah_rp = ?, jumlah_mu = ?, userid = ?, tgl_update = ? WHERE kode_dokumen = ? AND id_dokumen = ?`;
    for (const jurnal of body.jurnal) {
      const values = [
        jurnal.debet_rp,
        jurnal.kredit_rp,
        jurnal.jumlah_rp,
        jurnal.jumlah_mu,
        jurnal.userid,
        jurnal.tgl_update,
        jurnal.kode_dokumen,
        jurnal.id_dokumen,
      ];
      await dbEnt.query(query, { replacements: values, type: t });
    }
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const quStok = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_stok
where periode=:periode
order by kode_gudang,kode_item LIMIT 50`;
  return dbEnt.query(selectSql, {
    replacements: {
      periode: params.param2,
    },
  });
};
const UpdateStok = async (body, dbEnt, t) => {
  try {
    const querySelect = `SELECT * FROM tb_stok WHERE kode_gudang = :kode_gudang AND kode_item = :kode_item AND periode = :periode`;
    const queryInsert = `INSERT INTO tb_stok (kode_gudang, kode_item, periode, awal, awal_rp, pb, pb_rp, psb, psb_rp, kb, kb_rp, mb, mb_rp, tb, tb_rp, sj, sj_rp, rbb, rbb_rp, ps, ps_rp, userid, tgl_update, hpp_periode) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const queryUpdate = `UPDATE tb_stok SET kode_gudang = ?, kode_item = ?, periode = ?, awal = ?, awal_rp = ?, pb = ?, pb_rp = ?, psb = ?, psb_rp = ?, kb = ?, kb_rp = ?, mb = ?, mb_rp = ?, tb = ?, tb_rp = ?, sj = ?, sj_rp = ?, rbb = ?, rbb_rp = ?, ps = ?, ps_rp = ?, userid = ?, tgl_update = ?, hpp_periode = ? WHERE kode_gudang = ? AND kode_item = ? AND periode = ?`;
    for (const stok of body.stok) {
      const selectResult = await dbEnt.query(querySelect, {
        replacements: {
          kode_gudang: stok.kode_gudang,
          kode_item: stok.kode_item,
          periode: stok.periode,
        },
      });
      if (selectResult.length > 0) {
        const updateValues = [
          stok.kode_gudang,
          stok.kode_item,
          stok.periode,
          stok.awal,
          stok.awal_rp,
          stok.pb,
          stok.pb_rp,
          stok.psb,
          stok.psb_rp,
          stok.kb,
          stok.kb_rp,
          stok.mb,
          stok.mb_rp,
          stok.tb,
          stok.tb_rp,
          stok.sj,
          stok.sj_rp,
          stok.rbb,
          stok.rbb_rp,
          stok.ps,
          stok.ps_rp,
          stok.userid,
          stok.tgl_update,
          stok.hpp_periode,
          stok.kode_gudang,
          stok.kode_item,
          stok.periode,
        ];
        await dbEnt.query(queryUpdate, { replacements: updateValues, type: t });
      } else {
        const insertValues = [
          stok.kode_gudang,
          stok.kode_item,
          stok.periode,
          stok.awal,
          stok.awal_rp,
          stok.pb,
          stok.pb_rp,
          stok.psb,
          stok.psb_rp,
          stok.kb,
          stok.kb_rp,
          stok.mb,
          stok.mb_rp,
          stok.tb,
          stok.tb_rp,
          stok.sj,
          stok.sj_rp,
          stok.rbb,
          stok.rbb_rp,
          stok.ps,
          stok.ps_rp,
          stok.userid,
          stok.tgl_update,
          stok.hpp_periode,
        ];
        await dbEnt.query(queryInsert, { replacements: insertValues, type: t });
      }
    }
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const quList3 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select s.*,i.no_item from tb_stok s  
                left outer join tb_m_item i on i.kode_item= s.kode_item  
                where i.tipe="Persediaan" and s.periode = :LastPeriod
                order by s.kode_gudang, s.kode_item LIMIT 50;`;
  return dbEnt.query(selectSql, {
    replacements: {
      LastPeriod: params.param2,
    },
  });
};
const quList4 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select a.dokumen,a.gudang,a.kode_item,i.no_item, 
             cast(sum(qty) as decimal(18,4)) qty, cast(sum(nilai_hpp) as decimal(18,4)) nilai_hpp 
      from ( 
      select "PB" dokumen, m.kode_gudang gudang, d.kode_item, 
                 sum(ifnull(d.qty_std,0))as qty, 
                 sum(ifnull(if(d.include="I",d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0))as nilai_hpp 
          from tb_d_lpb d 
          left outer join tb_m_lpb m on m.kode_lpb = d.kode_lpb 
          where (m.tgl_lpb between :awalStr and :akhirStr)  
          group by m.kode_gudang, d.kode_item 
      union all 
      select "SB" dokumen, m.kode_gudang gudang, d.kode_item, 
                 sum(ifnull(d.qty_std,0))as qty, 
                 sum(ifnull(d.hpp,0)*cast(ifnull(d.qty_std,0) as decimal(18,4)))as nilai_hpp 
          from tb_d_lpsb d 
          left outer join tb_m_lpsb m on m.kode_lpsb = d.kode_lpsb 
          where (m.tgl_lpsb between :awalStr and :akhirStr) 
          group by m.kode_gudang, d.kode_item 
      union all 
      select "KB" dokumen, m.kode_gudang gudang, d.kode_item, 
                 sum(ifnull(d.qty_std,0))*-1 as qty, 
                   if(ifnull(d.kode_lpb,"")<>"", 
                      sum(ifnull(d.jumlah_rp, 0)), 
             sum(ifnull(d.hpp, 0)*cast(ifnull(d.qty_std, 0) as decimal(18,4))))*-1 as nilai_hpp 
          from tb_d_lkb d 
          left outer join tb_m_lkb m on m.kode_lkb = d.kode_lkb 
          where (m.tgl_lkb between :awalStr and :akhirStr) 
          group by m.kode_gudang, d.kode_item 
      union all 
      select "TB" dokumen, m.kode_gudang gudang, d.kode_item, 
                 sum(ifnull(d.qty_std,0))as qty, 
                 sum(ifnull(d.jumlah_rp,0))as nilai_hpp 
          from tb_d_ttb d 
          left outer join tb_m_ttb m on m.kode_ttb = d.kode_ttb 
          left outer join tb_m_cust c on c.kode_cust = m.kode_cust 
          where (m.tgl_ttb between :awalStr and :akhirStr) and lower(c.tipe)="cabang" 
          group by m.kode_gudang, d.kode_item 
      union all 
      select "TB" dokumen, m.kode_gudang gudang, d.kode_item, 
                 sum(ifnull(d.qty_std,0))as qty, 
                 sum(ifnull(d.hpp,0)*cast(ifnull(d.qty_std,0) as decimal(18,4)))as nilai_hpp 
          from tb_d_ttb d 
          left outer join tb_m_ttb m on m.kode_ttb = d.kode_ttb 
          left outer join tb_m_cust c on c.kode_cust = m.kode_cust 
          where (m.tgl_ttb between :awalStr and :akhirStr) and lower(c.tipe)<>"cabang" 
          group by m.kode_gudang, d.kode_item 
      union all 
      select "SJ" dokumen, m.kode_gudang gudang, d.kode_item, 
                 sum(ifnull(d.qty_std,0))*-1 as qty, 
                 sum(ifnull(d.jumlah_rp,0))*-1 as nilai_hpp 
          from tb_d_sj d 
          left outer join tb_m_sj m on m.kode_sj = d.kode_sj 
          left outer join tb_m_cust c on c.kode_cust = m.kode_cust 
          where (m.tgl_sj between :awalStr and :akhirStr) and lower(c.tipe)="cabang" 
          group by m.kode_gudang, d.kode_item 
      union all 
      select "SJ" dokumen, m.kode_gudang gudang, d.kode_item, 
                 sum(ifnull(d.qty_std,0))*-1 as qty, 
                 sum(ifnull(d.hpp,0)*cast(ifnull(d.qty_std,0) as decimal(18,4)))*-1 as nilai_hpp 
          from tb_d_sj d 
          left outer join tb_m_sj m on m.kode_sj = d.kode_sj 
          left outer join tb_m_cust c on c.kode_cust = m.kode_cust 
          where (m.tgl_sj between :awalStr and :akhirStr) and lower(c.tipe)<>"cabang" 
          group by m.kode_gudang, d.kode_item 
      union all 
      select "RBB" dokumen, m.kode_gudang gudang, d.kode_item, 
                 sum(ifnull(d.qty_std,0))*-1 as qty, 
                 sum(ifnull(if(d.include="I",d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0))*-1 as nilai_hpp 
          from tb_d_mpb d 
          left outer join tb_m_mpb m on m.kode_mpb = d.kode_mpb 
          where (m.tgl_mpb between :awalStr and :akhirStr) 
          group by m.kode_gudang, d.kode_item 
      union all 
      select "PS" dokumen, m.kode_gudang gudang, d.kode_item, 
                 sum(ifnull(d.qty_std,0)) as qty, 
                 sum(ifnull(d.jumlah_rp,0)) as nilai_hpp 
          from tb_d_ps d 
          left outer join tb_m_ps m on m.kode_ps = d.kode_ps 
          where (m.tgl_ps between :awalStr and :akhirStr) and d.qty_std<0 
          group by m.kode_gudang, d.kode_item 
      union all 
      select "PS" dokumen, m.kode_gudang gudang, d.kode_item, 
                 sum(ifnull(d.qty_std,0)) as qty, 
                 sum(ifnull(d.jumlah_rp,0)) as nilai_hpp 
          from tb_d_ps d 
          left outer join tb_m_ps m on m.kode_ps = d.kode_ps 
          where (m.tgl_ps between :awalStr and :akhirStr) and d.qty_std>=0 
          group by m.kode_gudang, d.kode_item 
      union all 
      select "MBA" dokumen, m.kode_gudang gudang, d.kode_item, 
                 sum(ifnull(d.qty_std,0))*-1 as qty, 
                 sum(ifnull(d.jumlah_rp,0))*-1 as nilai_hpp 
          from tb_d_mb d 
          left outer join tb_m_mb m on m.kode_mb = d.kode_mb 
          where (m.tgl_mb between :awalStr and :akhirStr) 
          group by m.kode_gudang, d.kode_item 
      union all 
      select "MBT" dokumen, m.kode_tujuan gudang, d.kode_item, 
                 sum(ifnull(d.qty_std,0))as qty, 
                 sum(ifnull(d.jumlah_rp,0))as nilai_hpp 
          from tb_d_mb d 
          left outer join tb_m_mb m on m.kode_mb = d.kode_mb 
          where (m.tgl_mb between :awalStr and :akhirStr) 
          group by m.kode_tujuan, d.kode_item 
      ) a 
      left outer join tb_m_item i on i.kode_item=a.kode_item 
      group by a.dokumen,a.gudang,a.kode_item, i.no_item LIMIT 50`;
  return dbEnt.query(selectSql, {
    replacements: {
      awalStr: params.param2,
      akhirStr: params.param3,
    },
  });
};
module.exports = {
  getPeriode,
  ODSJ,
  ODLPB,
  quMutasi,
  quDocument,
  quSuratJalan,
  quHpp,
  UpdateNilai,
  quJurnal,
  UpdateJurnal,
  CheckJurnal,
  quStok,
  quList3,
  quList4,
  UpdateStok,
};
