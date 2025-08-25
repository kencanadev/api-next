const { initializeBranchConnections } = require('../../../../config/orm');

const ListActualStock = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let q = [];
  let selectSql = [];
  let leftJoin = '';
  const gd = params.param1.split(';');
  const [getPeriode] = await dbEnt.query(`select date(adddate(akhir, interval 1 day)) tglawal, periode
        from tb_periode where akhir < "${params.param2} 23:59:59"  order by akhir desc limit 1`);
  if (params.param1 !== 'all' && gd.length > 0) {
   gd.map((item, index) => {
    q.push(`item.q${index + 1}`);
    selectSql.push(`IF(ROUND(IFNULL((IFNULL(s${index + 1}.stok, 0)+IFNULL(lpb${index + 1}.q, 0)+IFNULL(lpsb${index + 1}.q, 0)-IFNULL(lkb${index + 1}.q, 0)-IFNULL(mb${index + 1}.q, 0)+IFNULL(mbt${index + 1}.q, 0)+IFNULL(ttb${index + 1}.q, 0)-IFNULL(sj${index + 1}.q, 0)-IFNULL(mpb${index + 1}.q, 0)+IFNULL(ps${index + 1}.q, 0)),0), 2) BETWEEN -0.01 AND 0.01, 0, ROUND(IFNULL((IFNULL(s${index + 1}.stok, 0)+IFNULL(lpb${index + 1}.q, 0)+IFNULL(lpsb${index + 1}.q, 0)-IFNULL(lkb${index + 1}.q, 0)-IFNULL(mb${index + 1}.q, 0)+IFNULL(mbt${index + 1}.q, 0)+IFNULL(ttb${index + 1}.q, 0)-IFNULL(sj${index + 1}.q, 0)-IFNULL(mpb${index + 1}.q, 0)+IFNULL(ps${index + 1}.q, 0)),0), 4)) AS q${index + 1}`);
    leftJoin += `
   LEFT OUTER JOIN
     (SELECT s.kode_item,
             ROUND(IFNULL(s.awal, 0)+IFNULL(s.pb, 0)+IFNULL(s.psb, 0)+ IFNULL(s.kb, 0)+IFNULL(s.mb, 0)+IFNULL(s.tb, 0)+IFNULL(s.sj, 0)+ IFNULL(s.rbb, 0)+IFNULL(s.ps, 0), 2) stok
      FROM tb_stok s
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=s.kode_item
      WHERE s.kode_gudang = "${item}"
        AND s.periode = "${getPeriode[0].tglawal}"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%") s${index + 1} ON s${index + 1}.kode_item=i.kode_item
   LEFT OUTER JOIN
     (SELECT d.kode_item,
             SUM(IFNULL(d.qty_std, 0)) q
      FROM tb_d_lpb d
      LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE m.kode_gudang = "${item}"
        AND tgl_lpb BETWEEN "${getPeriode[0].tglawal}" AND "${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) lpb${index + 1} ON lpb${index + 1}.kode_item=i.kode_item
   LEFT OUTER JOIN
     (SELECT d.kode_item,
             SUM(IFNULL(d.qty_std, 0)) q
      FROM tb_d_lpsb d
      LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE m.kode_gudang = "${item}"
        AND tgl_lpsb BETWEEN "${getPeriode[0].tglawal}" AND "${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) lpsb${index + 1} ON lpsb${index + 1}.kode_item=i.kode_item
   LEFT OUTER JOIN
     (SELECT d.kode_item,
             SUM(IFNULL(d.qty_std, 0)) q
      FROM tb_d_lkb d
      LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE m.kode_gudang = "${item}"
        AND tgl_lkb BETWEEN "${getPeriode[0].tglawal}" AND "${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) lkb${index + 1} ON lkb${index + 1}.kode_item=i.kode_item
   LEFT OUTER JOIN
     (SELECT d.kode_item,
             SUM(IFNULL(d.qty_std, 0)) q
      FROM tb_d_mb d
      LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE m.kode_gudang = "${item}"
        AND tgl_mb BETWEEN "${getPeriode[0].tglawal}" AND "${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) mb${index + 1} ON mb${index + 1}.kode_item=i.kode_item
   LEFT OUTER JOIN
     (SELECT d.kode_item,
             SUM(IFNULL(d.qty_std, 0)) q
      FROM tb_d_mb d
      LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE m.kode_tujuan = "${item}"
        AND tgl_mb BETWEEN "${getPeriode[0].tglawal}" AND "${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) mbt${index + 1} ON mbt${index + 1}.kode_item=i.kode_item
   LEFT OUTER JOIN
     (SELECT d.kode_item,
             SUM(IFNULL(d.qty_std, 0)) q
      FROM tb_d_ttb d
      LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE m.kode_gudang = "${item}"
        AND tgl_ttb BETWEEN "${getPeriode[0].tglawal}" AND "${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) ttb${index + 1} ON ttb${index + 1}.kode_item=i.kode_item
   LEFT OUTER JOIN
     (SELECT d.kode_item,
             SUM(IFNULL(d.qty_std, 0)) q
      FROM tb_d_sj d
      LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE m.kode_gudang = "${item}"
        AND tgl_sj BETWEEN "${getPeriode[0].tglawal}" AND "${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) sj${index + 1} ON sj${index + 1}.kode_item=i.kode_item
   LEFT OUTER JOIN
     (SELECT d.kode_item,
             SUM(IFNULL(d.qty_std, 0)) q
      FROM tb_d_mpb d
      LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE m.kode_gudang = "${item}"
        AND tgl_mpb BETWEEN "${getPeriode[0].tglawal}" AND "${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) mpb${index + 1} ON mpb${index + 1}.kode_item=i.kode_item
   LEFT OUTER JOIN
     (SELECT d.kode_item,
             SUM(IFNULL(d.qty_std, 0)) q
      FROM tb_d_ps d
      LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE m.kode_gudang = "${item}"
        AND tgl_ps BETWEEN "${getPeriode[0].tglawal}" AND "${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) ps${index + 1} ON ps${index + 1}.kode_item=i.kode_item`;
   });
  }
  let fullSql = `
  SELECT item.*,
       ${q.join('+')}-item.dijual stok,
       CAST(IF(${q.join('+')}-item.dijual=0, "Habis", IF(${q.join('+')}-item.dijual>0, "Tersedia dijual", "Stok Minus")) AS CHAR(15)) kondisi
  FROM (
    SELECT
      i.kode_item,
      i.no_item,
      i.nama_item,
      i.harga1,
      i.harga2,
      i.harga3,
      udf_berat_item(i.kode_item, 0) AS berat,
      i.satuan,
      i.minimal,
      i.status,
      ${selectSql.join(',\n')},
      IFNULL(ft.q, 0)+IFNULL(so.q, 0)+IFNULL(do.q, 0) dijual,
      IFNULL(sp.q, 0) dibeli
    FROM tb_m_item i 
    ${leftJoin}
    LEFT OUTER JOIN
     (SELECT d.kode_item,
             IFNULL(SUM(CONVERT(IFNULL(d.qty_std, 0), DECIMAL(18, 4))), 0) q
      FROM tb_d_fj d
      LEFT OUTER JOIN tb_m_fj m ON m.kode_fj = d.kode_fj
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE LEFT(d.kode_fj, 2)="FT"
        AND m.status="Terbuka"
        AND m.tgl_fj<="${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) ft ON ft.kode_item = i.kode_item
   LEFT OUTER JOIN
     (SELECT d.kode_item,
             IFNULL(SUM(CONVERT(IFNULL(d.qty_sisa, 0), DECIMAL(18, 4))), 0) q
      FROM tb_d_so d
      LEFT OUTER JOIN tb_m_so m ON m.kode_so = d.kode_so
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE d.qty_sisa>0
        AND m.approval = 1
        AND m.tgl_so<="${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) so ON so.kode_item = i.kode_item
   LEFT OUTER JOIN
     (SELECT d.kode_item,
             IFNULL(SUM(IFNULL(d.qty_sisa, 0)), 0) q
      FROM tb_d_do d
      LEFT OUTER JOIN tb_m_do m ON m.kode_do = d.kode_do
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE d.qty_sisa>0
        AND m.tgl_do<="${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) DO ON do.kode_item = i.kode_item
   LEFT OUTER JOIN
     (SELECT d.kode_item,
             IFNULL(SUM(IFNULL(d.qty_sisa, 0)), 0) q
      FROM tb_d_sp d
      LEFT OUTER JOIN tb_m_sp m ON m.kode_sp=d.kode_sp
      LEFT OUTER JOIN tb_m_item i ON i.kode_item=d.kode_item
      WHERE d.qty_sisa>0
        AND m.approval="Y"
        AND m.tgl_sp<="${params.param2} 23:59:59"
        AND i.no_item LIKE "%"
        AND i.nama_item LIKE "%"
      GROUP BY d.kode_item) sp ON sp.kode_item=i.kode_item
    WHERE 
`;
let conditions = [];
let havingConditions = '';
  if (params.param3 !== 'all') {
    havingConditions = `HAVING kondisi LIKE "${params.param3}%"`;
  }
  if (params.param4 !== 'all') {
    conditions.push(`i.status LIKE "${params.param4}%"`);
  } else {
    conditions.push(`i.status <> "Non Aktif"`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`i.kode_item LIKE "${params.param5}%"`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`i.grp LIKE "${params.param6}%"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`i.kustom10 LIKE "${params.param7}%"`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`i.kustom4 LIKE "${params.param8}%"`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`ifnull(i.kustom9,"") LIKE "${params.param9}%"`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`ifnull(i.kustom8,"") LIKE "${params.param10}%"`);
  }
  
  if (conditions.length > 0) {
      fullSql += conditions.join(' AND ');
  }
    else {
      fullSql += '1';
  }

  fullSql += `
    ORDER BY i.no_item, i.nama_item
  ) item ${havingConditions}`;

  return dbEnt.query(fullSql);
};

const quStokAwal = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setAwal = `set @awal= :awal`;
  let selectSql = `
select i.no_item, :akhir as tglakhir,
       IF(IFNULL( :nama_cetak ,'Y')='Y',IF(IFNULL(i.nama_cetak,"")="",i.nama_item,nama_cetak),i.nama_item) AS nama_item, 
       i.nama_item,
       concat("[",left(i.no_item,3),"] ",i.grp) as jenis,
       round(udf_stokawal_qty(i.kode_item,@awal),2) as awal,
       round(udf_stokawal( :kodegudang ,i.kode_item,@awal),2) as awalgd,
      (select nama_gudang from tb_m_gudang 
       where kode_gudang= :kodegudang ) as nama_gudang
from tb_m_item i
where i.kode_item = :kodeitem;
   `;

  return dbEnt
    .query(setAwal, {
      replacements: {
        awal: params.param2,
      },
    })
    .then(() =>
      dbEnt.query(selectSql, {
        replacements: {
          akhir: params.param3,
          nama_cetak: params.param4,
          kodegudang: params.param5,
          kodeitem: params.param6,
        },
      }),
    );
};
const quKpAllGD = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setAwal = `SET @awal= :awal`;
  const setakhir = `SET @akhir= :akhir`;
  const setkodeitem = `SET @kodeitem= :kodeitem`;

  let selectSql = `
        SELECT 
       a.kode_item,a.tgl,a.no_bukti,a.dokumen,a.keterangan,
       CAST(IFNULL(a.penerimaan,0) AS DECIMAL(18,2)) AS penerimaan,
       CAST(IFNULL(a.pengurangan,0) AS DECIMAL(18,2)) AS pengurangan
FROM
(
SELECT d.kode_item,m.tgl_lpb AS tgl,m.no_lpb AS no_bukti,
		d.kode_lpb AS kode,"LPB" AS dokumen,
        TRIM(CONCAT(r.nama_relasi,
          IF(IFNULL(m.nopol,'')='','','  No.Kend: '),IFNULL(m.nopol,''),
          IF(IFNULL(m.no_reff,'')='','','  No.SJ/Kontrak: '),IFNULL(m.no_reff,''),
          IF(IFNULL(m.keterangan,'')='','','  Ket: '), IFNULL(m.keterangan,''))) AS keterangan,
                d.qty_std AS penerimaan,NULL pengurangan                       
                FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb=d.kode_lpb
                LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=m.kode_supp
		LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
		WHERE  (m.tgl_lpb BETWEEN  @awal AND @akhir)
                        AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_lkb AS tgl,m.no_lkb AS no_bukti,
		d.kode_lkb AS kode,"LKB" AS dokumen,
                CONCAT(IF(r.nama_relasi IS NULL,r2.nama_relasi,r.nama_relasi),
                       IF(IFNULL(m.keterangan,'')='','',', '),
                       IFNULL(m.keterangan,''))AS keterangan,
                NULL penerimaan,d.qty_std AS pengurangan                       
                FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb=d.kode_lkb
		LEFT OUTER JOIN tb_m_lpb l ON l.kode_lpb=d.kode_lpb
                LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=l.kode_supp
		LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
		LEFT OUTER JOIN tb_m_ttb t ON t.kode_ttb=d.kode_ttb
                LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=t.kode_cust
		LEFT OUTER JOIN tb_m_relasi r2 ON r2.kode_relasi=c.kode_relasi
		WHERE  (m.tgl_lkb BETWEEN  @awal AND @akhir)
                       AND d.kode_item=@kodeitem
/*union all
select  d.kode_item,m.tgl_mb as tgl,m.no_mb as no_bukti,
		d.kode_mb as kode,"MB" as dokumen,m.keterangan,
                null penerimaan,d.qty_std as pengurangan                       
                from tb_d_mb d
		left outer join tb_m_mb m on m.kode_mb=d.kode_mb
		where  (m.tgl_mb BETWEEN  @awal and @akhir)
                        and d.kode_item=@kodeitem
*/
UNION ALL
SELECT  d.kode_item,m.tgl_lpsb AS tgl,m.no_lpsb AS no_bukti,
		d.kode_lpsb AS kode,"LPSB" AS dokumen,m.keterangan,
                d.qty_std AS penerimaan,NULL pengurangan                       
                FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb=d.kode_lpsb
		WHERE  (m.tgl_lpsb BETWEEN  @awal AND @akhir)
                        AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,ADDDATE(m.tgl_sj,INTERVAL +1 SECOND) AS tgl,m.no_sj AS no_bukti,
 		d.kode_sj AS kode,"SJ" AS dokumen,
        TRIM(CONCAT(IF(r.nama_relasi='TUNAI',CONCAT(r.nama_relasi,'  ',IFNULL(m.alamat_kirim,'')),r.nama_relasi),
          IF(IFNULL(m.nopol,'')='','','  No.Kend: '),IFNULL(m.nopol,''),' ',IFNULL(m.pengemudi,''),
          IF(IFNULL(m.keterangan,'')='','',' Ket: '),IFNULL(m.keterangan,''))) AS keterangan,
                NULL penerimaan,d.qty_std AS pengurangan                       
                FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj=d.kode_sj
                LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
		LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
		WHERE  (m.tgl_sj BETWEEN  @awal AND @akhir)
                        AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_mpb AS tgl,m.no_mpb AS no_bukti,
		d.kode_mpb AS kode,"MPB" AS dokumen,
                CONCAT(r.nama_relasi,IF(IFNULL(m.keterangan,'')='','',', '),
                       IFNULL(m.keterangan,''))AS keterangan,
                NULL penerimaan,d.qty_std AS pengurangan                    
                FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb=d.kode_mpb
                LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=m.kode_supp
		LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
		WHERE  (m.tgl_mpb BETWEEN  @awal AND @akhir)
                        AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_ttb AS tgl,m.no_ttb AS no_bukti,
		d.kode_ttb AS kode,"TTB" AS dokumen,
                CONCAT(IF(r.nama_relasi='TUNAI',CONCAT(r.nama_relasi,'  ',IFNULL(s.alamat_kirim,'')),r.nama_relasi),
                IF(IFNULL(m.keterangan,'')='','',', '),
                IFNULL(m.keterangan,''))AS keterangan,
                d.qty_std AS penerimaan,NULL pengurangan                       
                FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb=d.kode_ttb
		LEFT OUTER JOIN tb_m_sj s ON s.kode_sj=d.kode_sj
                LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
		LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
		WHERE  (m.tgl_ttb BETWEEN  @awal AND @akhir)
                        AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_ps AS tgl,m.no_ps AS no_bukti,
		d.kode_ps AS kode,"PS" AS dokumen,m.keterangan,
                IF(d.qty_std >= 0,d.qty_std,NULL) AS penerimaan,
                IF(d.qty_std <0,ABS(d.qty_std),NULL)AS pengurangan                       
                FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps=d.kode_ps
		WHERE  (m.tgl_ps BETWEEN  @awal AND @akhir)
                        AND d.kode_item=@kodeitem
) a
ORDER BY a.tgl
   `;
  return dbEnt
    .query(setAwal, {
      replacements: {
        awal: params.param2,
      },
    })
    .then(() =>
      dbEnt.query(setakhir, {
        replacements: {
          akhir: params.param3 + ' 23:59:59',
        },
      }),
    )
    .then(() =>
      dbEnt.query(setkodeitem, {
        replacements: {
          kodeitem: params.param6,
        },
      }),
    )
    .then(() => dbEnt.query(selectSql));
};
const quKartuPersediaan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setAwal = 'SET @awal= :awal';
  const setAkhir = 'SET @akhir= :akhir';
  const setKodeitem = 'SET @kodeitem= :kodeitem';
  const setKodegudang = 'SET @kodegudang= :kodegudang';
  let selectSql = `
        SELECT 
       a.kode_item,a.tgl,a.no_bukti,a.dokumen,a.keterangan,
       CAST(IFNULL(a.penerimaan,0) AS DECIMAL(18,2)) AS penerimaan,
       CAST(IFNULL(a.pengurangan,0) AS DECIMAL(18,2)) AS pengurangan
FROM
(SELECT d.kode_item,m.tgl_lpb AS tgl,m.no_lpb AS no_bukti,
	d.kode_lpb AS kode,"LPB" AS dokumen,
        TRIM(CONCAT(r.nama_relasi,
          IF(IFNULL(m.nopol,'')='','','  No.Kend: '),IFNULL(m.nopol,''),
          IF(IFNULL(m.no_reff,'')='','','  No.SJ/Kontrak: '),IFNULL(m.no_reff,''),
          IF(IFNULL(m.keterangan,'')='','','  Ket: '), IFNULL(m.keterangan,''))) AS keterangan,
        d.qty_std AS penerimaan,NULL pengurangan
        FROM tb_d_lpb d
	LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb=d.kode_lpb
                LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=m.kode_supp
		LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
	WHERE  (m.tgl_lpb BETWEEN @awal AND @akhir)
        AND m.kode_gudang=@kodegudang AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_lkb AS tgl,m.no_lkb AS no_bukti,
        d.kode_lkb AS kode,"LKB" AS dokumen,
        CONCAT(IF(r.nama_relasi IS NULL,r2.nama_relasi,r.nama_relasi),
          IF(IFNULL(m.keterangan,'')='','',', '),
          IFNULL(m.keterangan,''))AS keterangan,
        NULL penerimaan,d.qty_std AS pengurangan
        FROM tb_d_lkb d
	LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb=d.kode_lkb
	LEFT OUTER JOIN tb_m_lpb l ON l.kode_lpb=d.kode_lpb
        LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=l.kode_supp
	LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
	LEFT OUTER JOIN tb_m_ttb t ON t.kode_ttb=d.kode_ttb
        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=t.kode_cust
	LEFT OUTER JOIN tb_m_relasi r2 ON r2.kode_relasi=c.kode_relasi
	WHERE  (m.tgl_lkb BETWEEN @awal AND @akhir)
        AND m.kode_gudang=@kodegudang AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,ADDDATE(m.tgl_mb,INTERVAL +2 SECOND) AS tgl,m.no_mb AS no_bukti,
	d.kode_mb AS kode,"MB" AS dokumen, #m.keterangan,
        TRIM(CONCAT(IF(IFNULL(m.nopol,'')='','','No.Kend: '),IFNULL(m.nopol,''),
          IF(IFNULL(d.no_kontrak,'')='','','  No.SJ/Kontrak: '),IFNULL(d.no_kontrak,''),
          IF(IFNULL(m.keterangan,'')='','','  Ket: '), IFNULL(m.keterangan,''))) AS keterangan,	
        NULL penerimaan,d.qty_std AS pengurangan
        FROM tb_d_mb d
	LEFT OUTER JOIN tb_m_mb m ON m.kode_mb=d.kode_mb
	WHERE  (m.tgl_mb BETWEEN @awal AND @akhir)
        AND m.kode_gudang=@kodegudang AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,ADDDATE(m.tgl_mb,INTERVAL +1 SECOND) AS tgl,m.no_mb AS no_bukti,
	d.kode_mb AS kode,"MB" AS dokumen, #m.keterangan,
        TRIM(CONCAT(IF(IFNULL(m.nopol,'')='','','No.Kend: '),IFNULL(m.nopol,''),
          IF(IFNULL(d.no_kontrak,'')='','','  No.SJ/Kontrak: '),IFNULL(d.no_kontrak,''),
          IF(IFNULL(m.keterangan,'')='','','  Ket: '), IFNULL(m.keterangan,''))) AS keterangan,		
        d.qty_std penerimaan,NULL AS pengurangan
        FROM tb_d_mb d
	LEFT OUTER JOIN tb_m_mb m ON m.kode_mb=d.kode_mb
	WHERE  (m.tgl_mb BETWEEN @awal AND @akhir)
        AND m.kode_tujuan=@kodegudang AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_lpsb AS tgl,m.no_lpsb AS no_bukti,
	d.kode_lpsb AS kode,"LPSB" AS dokumen,m.keterangan,
        d.qty_std AS penerimaan,NULL pengurangan
        FROM tb_d_lpsb d
	LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb=d.kode_lpsb
	WHERE  (m.tgl_lpsb BETWEEN @awal AND @akhir)
        AND m.kode_gudang=@kodegudang AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,ADDDATE(m.tgl_sj,INTERVAL +1 SECOND) AS tgl,m.no_sj AS no_bukti,
	d.kode_sj AS kode,"SJ" AS dokumen,
        TRIM(CONCAT(IF(r.nama_relasi='TUNAI',CONCAT(r.nama_relasi,'  ',IFNULL(m.alamat_kirim,'')),r.nama_relasi),
          IF(IFNULL(m.nopol,'')='','','  No.Kend: '),IFNULL(m.nopol,''),' ',IFNULL(m.pengemudi,''),
          IF(IFNULL(m.keterangan,'')='','',' Ket: '),IFNULL(m.keterangan,''))) AS keterangan,
        NULL penerimaan,d.qty_std AS pengurangan
        FROM tb_d_sj d
	LEFT OUTER JOIN tb_m_sj m ON m.kode_sj=d.kode_sj
        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
	LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi	
	WHERE  (m.tgl_sj BETWEEN @awal AND @akhir)
        AND m.kode_gudang=@kodegudang AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_mpb AS tgl,m.no_mpb AS no_bukti,
	d.kode_mpb AS kode,"MPB" AS dokumen,
        CONCAT(r.nama_relasi,IF(IFNULL(m.keterangan,'')='','',', '),
          IFNULL(m.keterangan,''))AS keterangan,
        NULL penerimaan,d.qty_std AS pengurangan
        FROM tb_d_mpb d
	LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb=d.kode_mpb
        LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=m.kode_supp
	LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
	WHERE  (m.tgl_mpb BETWEEN @awal AND @akhir)
        AND m.kode_gudang=@kodegudang AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_ttb AS tgl,m.no_ttb AS no_bukti,
	d.kode_ttb AS kode,"TTB" AS dokumen,
        CONCAT(IF(r.nama_relasi='TUNAI',CONCAT(r.nama_relasi,'  ',IFNULL(s.alamat_kirim,'')),r.nama_relasi),
          IF(IFNULL(m.keterangan,'')='','',', '),
          IFNULL(m.keterangan,''))AS keterangan,
        d.qty_std AS penerimaan,NULL pengurangan
        FROM tb_d_ttb d
	LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb=d.kode_ttb
        LEFT OUTER JOIN tb_m_sj s ON s.kode_sj=d.kode_sj
        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
	LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
	WHERE  (m.tgl_ttb BETWEEN @awal AND @akhir)
        AND m.kode_gudang=@kodegudang AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_ps AS tgl,m.no_ps AS no_bukti,
	d.kode_ps AS kode,"PS" AS dokumen,m.keterangan,
        IF(d.qty_std >= 0,d.qty_std,NULL) AS penerimaan,
        IF(d.qty_std <0,ABS(d.qty_std),NULL)AS pengurangan
        FROM tb_d_ps d
	LEFT OUTER JOIN tb_m_ps m ON m.kode_ps=d.kode_ps
	WHERE  (m.tgl_ps BETWEEN @awal AND @akhir)
        AND m.kode_gudang=@kodegudang AND d.kode_item=@kodeitem
) a 
ORDER BY a.tgl;
   `;
  return dbEnt
    .query(setAwal, {
      replacements: {
        awal: params.param2,
      },
    })
    .then(() =>
      dbEnt.query(setAkhir, {
        replacements: {
          akhir: params.param3 + ' 23:59:59',
        },
      }),
    )
    .then(() =>
      dbEnt.query(setKodeitem, {
        replacements: {
          kodeitem: params.param6,
        },
      }),
    )
    .then(() =>
      dbEnt.query(setKodegudang, {
        replacements: {
          kodegudang: params.param5,
        },
      }),
    )
    .then(() => dbEnt.query(selectSql));
};

const quInfoPaket = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select b.no_item, b.nama_item, a.qty as stok from tb_m_itempak a left outer join tb_m_item b on b.kode_item=a.kode_itempak where a.kode_item = :kode_item`;

  return dbEnt.query(selectSql, {
    replacements: {
      kode_item: params.param2,
    },
  });
};

const quInfoPaketElse = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select i.no_item, i.nama_item, 
            sum(udf_stokawal_qty(p.kode_item, :tgl_awal)*p.qty) as stok 
          from tb_m_itempak p 
          left join tb_m_item i ON i.kode_item=p.kode_item 
          where p.kode_itempak= :kode_item 
          group by p.kode_item,p.kode_itempak;`;

  return dbEnt.query(selectSql, {
    replacements: {
      tgl_awal: params.param1 + ' 23:59:59',
      kode_item: params.param2,
    },
  });
};
const quAlternatif = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select b.no_item, b.nama_item, cast(0 as decimal(18,4)) as stok  
        from tb_m_itemalt a 
        left outer join tb_m_item b on b.kode_item=a.kode_itemalt 
        where a.kode_item = :kode_item;`;

  return dbEnt.query(selectSql, {
    replacements: {
      kode_item: params.param2,
    },
  });
};

const DetailActualStock = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setKodeitem = `SET @kodeitem= :kodeitem`;
  const setTanggal = `SET @tanggal= :tanggal`;
  const setAkhir = `SET @akhir= (SELECT ADDDATE(ADDDATE(ADDDATE(DATE(@tanggal),
                         INTERVAL 23 HOUR),
                         INTERVAL 59 MINUTE), 
                         INTERVAL 59 SECOND))`;
  const setPeriod1 = `SET @period1=udf_getperiode(@akhir);`;
  const setPeriod2 = `SET @period2= IF(EXISTS(SELECT periode FROM tb_stok WHERE periode=@period1), @period1,(SELECT MAX(periode) FROM tb_stok));`;
  const setPeriod = `SET @period= IF(@period2>(SELECT periode FROM tb_perusahaan LIMIT 1), (SELECT periode FROM tb_perusahaan LIMIT 1),@period2);`;
  const setAwal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY) FROM tb_periode WHERE periode=@period);`;
  let selectSql = `
        SELECT kode_gudang,nama_gudang,jenis_gudang,LEFT(nama_gudang,2) AS gudang,
  kode_item,no_item,nama_item,
  IF(ROUND(IFNULL(stok,0),2) BETWEEN -0.01 AND 0.01,0,ROUND(IFNULL(stok,0),4)) AS stok,
  IF(jenis_gudang='I',
    IF(ROUND(stok,4)>0,udf_umurstok_deden(kode_item,kode_gudang,@akhir,ROUND(stok,4)),0),
    IF(ROUND(stok,4)>0,udf_umurstok(kode_item,kode_gudang,@akhir,ROUND(stok,4)),0) 
   ) AS hari,
  @akhir AS tanggal
FROM (
SELECT j.kode_gudang,j.nama_gudang,j.jenis AS jenis_gudang,i.kode_item,i.no_item,i.nama_item,
       ROUND(
       IFNULL(ROUND((SELECT
		IFNULL(SUM(a.awal),0)+IFNULL(SUM(a.pb),0)+IFNULL(SUM(a.psb),0)+IFNULL(SUM(a.kb),0)+
		IFNULL(SUM(a.mb),0)+IFNULL(SUM(a.tb),0)+IFNULL(SUM(a.sj),0)+IFNULL(SUM(a.rbb),0)+IFNULL(SUM(a.ps),0)
		FROM tb_stok a 
		WHERE a.kode_item=i.kode_item AND a.kode_gudang=j.kode_gudang		
                AND a.periode=@period),2),0) 
                + IFNULL(pb.pb,0) + IFNULL(psb.psb,0) + IFNULL(tb.tb,0) + IFNULL(ps.ps,0)
                + IFNULL(mb.mb,0) - IFNULL(kb.kb,0) - IFNULL(mpb.mpb,0) - IFNULL(mbn.mbn,0) 
                - IFNULL(sj.sj,0)    
	,2) AS stok
	
FROM tb_m_item i
LEFT JOIN tb_m_gudang j ON j.aktif='Y'

LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS pb
		FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
         WHERE (DATE(m.tgl_lpb) BETWEEN @awal AND @akhir) 
         GROUP BY m.kode_gudang,d.kode_item) pb
ON pb.kode_gudang=j.kode_gudang AND pb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS psb   
		FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
         WHERE (DATE(m.tgl_lpsb) BETWEEN @awal AND @akhir) 
         GROUP BY m.kode_gudang,d.kode_item) psb
ON psb.kode_gudang=j.kode_gudang AND psb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS kb
		FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
         WHERE (DATE(m.tgl_lkb) BETWEEN @awal AND @akhir) 		
         GROUP BY m.kode_gudang,d.kode_item) kb
ON kb.kode_gudang=j.kode_gudang AND kb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS tb     
		FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
         WHERE (DATE(m.tgl_ttb) BETWEEN @awal AND @akhir) 
         GROUP BY m.kode_gudang,d.kode_item) tb
ON tb.kode_gudang=j.kode_gudang AND tb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS ps
		FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
         WHERE (DATE(m.tgl_ps) BETWEEN @awal AND @akhir) 
         GROUP BY m.kode_gudang,d.kode_item) ps
ON ps.kode_gudang=j.kode_gudang AND ps.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mpb
		FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
         WHERE (DATE(m.tgl_mpb) BETWEEN @awal AND @akhir)  
         GROUP BY m.kode_gudang,d.kode_item) mpb
ON mpb.kode_gudang=j.kode_gudang AND mpb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_tujuan,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mb
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
		LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) 
         GROUP BY m.kode_tujuan,d.kode_item)mb
ON mb.kode_tujuan=j.kode_gudang AND mb.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS mbn
		FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
         WHERE (DATE(m.tgl_mb) BETWEEN @awal AND @akhir) 
         GROUP BY m.kode_gudang,d.kode_item)mbn
ON mbn.kode_gudang=j.kode_gudang AND mbn.kode_item=i.kode_item
LEFT OUTER JOIN
(SELECT m.kode_gudang,d.kode_item,SUM(IFNULL(d.qty_std,0))AS sj     
		FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
         WHERE (DATE(m.tgl_sj) BETWEEN @awal AND @akhir) 
         GROUP BY m.kode_gudang,d.kode_item)sj
ON sj.kode_gudang=j.kode_gudang AND sj.kode_item=i.kode_item 
WHERE i.kode_item=@kodeitem
HAVING IF(ROUND(IFNULL(stok,0),2) BETWEEN -0.01 AND 0.01,0,ROUND(IFNULL(stok,0),4))<>0
ORDER BY j.nama_gudang
) a`;
  return dbEnt
    .query(setKodeitem, {
      replacements: {
        kodeitem: params.param1,
      },
    })
    .then(() =>
      dbEnt.query(setTanggal, {
        replacements: {
          tanggal: params.param2 + ' 23:59:59',
        },
      }),
    )
    .then(() => dbEnt.query(setAkhir))
    .then(() => dbEnt.query(setPeriod1))
    .then(() => dbEnt.query(setPeriod2))
    .then(() => dbEnt.query(setPeriod))
    .then(() => dbEnt.query(setAwal))
    .then(() => dbEnt.query(selectSql));
};

const quKPusat = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setTanggal = `SET @tanggal = (ADDDATE(ADDDATE(ADDDATE(DATE(IFNULL( :tanggal,NOW())), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
  const setNamaItem = `SET @nama_item = IFNULL(CONCAT('%',TRIM(IFNULL( :nama_item,'')),'%'),'%%');`;
  const setNamaGudang = `SET @nama_gudang = IFNULL(CONCAT('%',TRIM(IFNULL( :nama_gudang,'')),'%'),'%%');`;
  let selectSql = `
SELECT MAX(tgl_lpb) AS tanggal,no_reff AS no_kontrak,nama_item AS diskripsi,kode_item,
  SUM(qty_masuk) AS qty_masuk,
  SUM(qty_keluar) AS qty_keluar,
  SUM(qty_sisa) AS qty_sisa,
  DATEDIFF(@tanggal,MAX(tgl_lpb)) AS umur_beli  
FROM (
#=====================================================================
# LPB IN Pusat
SELECT no_reff,nama_item,kode_item,MAX(tgl_lpb) AS tgl_lpb,
  SUM(IFNULL(qty_masuk,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(qty_sisa,0)) AS qty_sisa 
FROM (
SELECT DISTINCT a.no_lpb,a.no_reff,i.nama_item,b.kode_item,a.tgl_lpb,
  IFNULL(b.qty_std,0) AS qty_masuk,
  0 AS qty_keluar, 
  IFNULL(b.qty_std,0) AS qty_sisa 
FROM tb_m_lpb a
LEFT JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb
LEFT JOIN tb_d_fdo c ON c.kode_lpb=b.kode_lpb AND c.id_lpb=b.id_lpb
LEFT JOIN tb_m_fdo f ON f.kode_fdo=c.kode_fdo
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
WHERE a.kontrak='Y' AND ((f.transaksi='K' AND c.kode_fdo IS NOT NULL) OR a.fdo='P')
  AND a.tgl_lpb <= @tanggal
  AND i.nama_item LIKE @nama_item
  AND g.nama_gudang LIKE @nama_gudang
) a
GROUP BY no_reff,kode_item
UNION ALL
# SJ OUT Pusat
SELECT c.reff_dokumen AS no_reff,i.nama_item,b.kode_item,NULL AS tgl_lpb,
  0 AS qty_masuk, 
  SUM(IFNULL(b.qty_std,0)) AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0))*-1 AS qty_sisa 
FROM tb_m_sj a
LEFT JOIN tb_d_sj b ON b.kode_sj=a.kode_sj
LEFT JOIN tb_m_fdo c ON c.no_fdo=a.fdo
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
WHERE IFNULL(a.fdo,'')<>'' AND c.transaksi='K'
  AND a.tgl_sj <= @tanggal 
  AND i.nama_item LIKE @nama_item
  AND g.nama_gudang LIKE @nama_gudang
GROUP BY c.reff_dokumen,b.kode_item
UNION ALL
# SJ OUT Pusat MANUAL
SELECT a.no_kontrak AS no_reff,i.nama_item,a.kode_item,NULL AS tgl_lpb,
  0 AS qty_masuk, 
  SUM(IFNULL(a.qty_std,0)) AS qty_keluar, 
  SUM(IFNULL(a.qty_std,0))*-1 AS qty_sisa 
FROM tb_d_sj a
LEFT JOIN tb_m_sj b ON b.kode_sj=a.kode_sj
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=b.kode_gudang
WHERE IFNULL(a.no_kontrak,'')<>'' 
  AND b.tgl_sj <= @tanggal
  AND i.nama_item LIKE @nama_item
  AND g.nama_gudang LIKE @nama_gudang
GROUP BY a.no_kontrak,a.kode_item
UNION ALL
# MPB OUT Pusat 
SELECT a.no_reff,i.nama_item,d.kode_item,NULL AS tgl_lpb,
  0 AS qty_masuk, 
  SUM(IFNULL(d.qty_std,0)) AS qty_keluar, 
  SUM(IFNULL(d.qty_std,0))*-1 AS qty_sisa 
FROM tb_d_mpb d
LEFT JOIN tb_m_mpb b ON b.kode_mpb=d.kode_mpb
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
LEFT JOIN tb_m_lpb a ON a.kode_lpb=d.kode_lpb
LEFT JOIN tb_d_fdo c ON c.kode_lpb=d.kode_lpb AND c.id_lpb=d.id_lpb
LEFT JOIN tb_m_fdo f ON f.kode_fdo=c.kode_fdo
LEFT JOIN tb_m_gudang g ON g.kode_gudang=b.kode_gudang
WHERE a.kontrak='Y' AND ((f.transaksi='K' AND c.kode_fdo IS NOT NULL) OR a.fdo='P') 
  AND b.tgl_mpb <= @tanggal
  AND i.nama_item LIKE @nama_item
  AND g.nama_gudang LIKE @nama_gudang
GROUP BY a.no_reff,d.kode_item
UNION ALL
# TTB IN Pusat
SELECT e.reff_dokumen AS no_reff,i.nama_item,b.kode_item,NULL AS tgl_lpb,
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa 
FROM tb_m_ttb a
LEFT JOIN tb_d_ttb b ON b.kode_ttb=a.kode_ttb
LEFT JOIN tb_d_sj c ON c.kode_sj=b.kode_sj AND c.id_sj=b.id_sj
LEFT JOIN tb_m_sj d ON d.kode_sj=c.kode_sj
LEFT JOIN tb_m_fdo e ON e.no_fdo=d.fdo
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
WHERE IFNULL(d.fdo,'')<>'' AND e.transaksi='K'
  AND a.tgl_ttb <= @tanggal 
  AND i.nama_item LIKE @nama_item
  AND g.nama_gudang LIKE @nama_gudang
GROUP BY e.reff_dokumen,b.kode_item
UNION ALL
# PS Kontrak Pusat
SELECT b.no_kontrak AS no_reff,i.nama_item,b.kode_item,NULL AS tgl_lpb,
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa
FROM tb_m_ps a
LEFT JOIN tb_d_ps b ON b.kode_ps=a.kode_ps
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
WHERE IFNULL(b.no_kontrak,'')<>'' 
  AND a.tgl_ps <= @tanggal 
  AND i.nama_item LIKE @nama_item
  AND g.nama_gudang LIKE @nama_gudang
GROUP BY b.no_kontrak,b.kode_item
UNION ALL
# MB OUT Pusat
SELECT no_reff,nama_item,kode_item,NULL AS tgl_lpb,
  0 AS qty_masuk, 
  SUM(IFNULL(qty_keluar,0)) AS qty_keluar, 
  SUM(IFNULL(qty_sisa,0)) AS qty_sisa 
FROM (  
SELECT DISTINCT a.no_mb,b.no_kontrak AS no_reff,i.no_item,i.nama_item,b.kode_item,
  IFNULL(b.qty_std,0) AS qty_keluar, 
  IFNULL(b.qty_std,0)*-1 AS qty_sisa
FROM tb_m_mb a
LEFT JOIN tb_d_mb b ON b.kode_mb=a.kode_mb
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
LEFT JOIN tb_m_lpb p ON p.no_reff=b.no_kontrak
WHERE ((a.kontrak='Y' AND a.ekspedisi='N') OR (a.jenis_kirim='KL' AND a.ekspedisi='Y'))
  AND (IFNULL(b.no_kontrak,'')<>'') 
  AND (IFNULL(p.fdo,'')<>'')
  AND a.tgl_mb <= @tanggal
  AND i.nama_item LIKE @nama_item
  AND g.nama_gudang LIKE @nama_gudang
) a
GROUP BY no_reff,kode_item
) a
GROUP BY no_reff,nama_item
HAVING qty_sisa>0
ORDER BY umur_beli


   `;
  return dbEnt
    .query(setTanggal, {
      replacements: {
        tanggal: params.param2 + ' 23:59:59',
      },
    })
    .then(() =>
      dbEnt.query(setNamaItem, {
        replacements: {
          nama_item: params.param3,
        },
      }),
    )
    .then(() =>
      dbEnt.query(setNamaGudang, {
        replacements: {
          nama_gudang: params.param4,
        },
      }),
    )
    .then(() => dbEnt.query(selectSql));
};

const quMutasi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setAkhir = `SET @akhir=:tanggal;`;
  const setGudang = `SET @gudang=:kode_gudang;`;
  const setKodeitem = `SET @kodeitem=:kode_item;`;
  const setTotal = `SET @total=:stok;`;
  const setKumulatif = `SET @kumulatif=0;`;
  const setSisa = `SET @sisa=@total;`;
  const setJenis = `SET @jenis= IFNULL( (SELECT ji.produk FROM tb_m_item a LEFT JOIN tb_d_insentif_jenis ji ON ji.grp=a.grp AND ji.kelompok=a.kustom10 WHERE kode_item=@kodeitem LIMIT 1 ), "BESI");`;
  let selectSql = `
SELECT *,
  #udf_umurstok_beli(@kodeitem,tanggal,@akhir,IF(sisa<0,total,kuantitas))
  CAST(udf_umurstok_beli(@kodeitem,tanggal,@akhir,kuantitas)  AS UNSIGNED INTEGER) AS umur_beli
  # yang ps ditutup mona tgl 14-02-2025
  #AST(IF(dokumen="PS",hari,udf_umurstok_beli(@kodeitem,tanggal,@akhir,kuantitas)) AS UNSIGNED INTEGER) AS umur_beli
FROM 
(
SELECT * 
FROM 
(
SELECT *,CAST(@jenis AS CHAR(10)) AS jenis,
   (@kumulatif := @kumulatif + jumlah) AS total,
   (@sisa := ROUND(@sisa - jumlah,2)) AS sisa,
   ROUND(IF(@sisa>0,jumlah,ROUND(jumlah + @sisa,2)),2) AS kuantitas
FROM (
SELECT "PB" AS dokumen,m.no_lpb AS noref,nopol,no_reff AS no_kontrak,
       m.tgl_lpb AS tanggal,d.qty_std AS jumlah,DATEDIFF(@akhir,m.tgl_lpb) AS hari
		FROM tb_d_lpb d
		LEFT JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
WHERE (m.tgl_lpb <= @akhir) AND m.kode_gudang=@gudang AND d.kode_item=@kodeitem
UNION ALL
SELECT "PSB" AS dokumen,m.no_lpsb AS noref,NULL AS nopol,NULL AS no_kontrak,
       m.tgl_lpsb AS tanggal,d.qty_std AS jumlah,DATEDIFF(@akhir,m.tgl_lpsb) AS hari  
		FROM tb_d_lpsb d
		LEFT JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
WHERE (m.tgl_lpsb <= @akhir) AND m.kode_gudang=@gudang AND d.kode_item=@kodeitem
UNION ALL
SELECT "TTB" AS dokumen,m.no_ttb AS noref,m.nopol,f.reff_dokumen AS no_kontrak,
       m.tgl_ttb AS tanggal,d.qty_std AS jumlah,DATEDIFF(@akhir,m.tgl_ttb) AS hari   
		FROM tb_d_ttb d
		LEFT JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                LEFT JOIN tb_d_sj c ON c.kode_sj=d.kode_sj AND c.id_sj=d.id_sj
                LEFT JOIN tb_m_sj e ON e.kode_sj=c.kode_sj
                LEFT JOIN tb_m_fdo f ON f.no_fdo=e.fdo	
WHERE (m.tgl_ttb <= @akhir) AND m.kode_gudang=@gudang AND d.kode_item=@kodeitem
UNION ALL
SELECT "PS" AS dokumen,m.no_ps AS noref,NULL AS nopol,NULL AS no_kontrak,
       m.tgl_ps AS tanggal,d.qty_std AS jumlah,DATEDIFF(@akhir,m.tgl_ps) AS hari
		FROM tb_d_ps d
		LEFT JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
WHERE (m.tgl_ps <= @akhir) AND (d.qty_std>0) AND m.kode_gudang=@gudang AND d.kode_item=@kodeitem
UNION ALL
SELECT "MB" AS dokumen,m.no_mb AS noref,nopol,IFNULL(d.no_kontrak,d.no_refkontrak) AS no_kontrak,
       m.tgl_mb AS tanggal,d.qty_std /*-IFNULL(b.jumlah,0)*/ AS jumlah,DATEDIFF(@akhir,m.tgl_mb) AS hari
		FROM tb_d_mb d
		LEFT JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
# Keluar Via FBM ===========================================		
#LEFT JOIN
#(
#  SELECT d.kode_mb,d.id_mb,SUM(d.qty_std) AS jumlah
#		FROM tb_d_fbm d
#		LEFT JOIN tb_m_fbm m ON m.kode_fbm = d.kode_fbm
#  WHERE (m.tgl_fbm <= @akhir) AND m.kode_gudang=@gudang AND d.kode_item=@kodeitem
#  GROUP BY d.kode_mb,d.id_mb
#) b ON b.kode_mb=d.kode_mb AND b.id_mb=d.id_mb		
WHERE (m.tgl_mb <= @akhir) AND m.kode_tujuan=@gudang AND d.kode_item=@kodeitem
) a  
WHERE a.jumlah>0
ORDER BY a.tanggal DESC LIMIT 1000 
) a
WHERE kuantitas>0 #FLOOR(kuantitas)>0
) a
;

   `;
  return dbEnt
    .query(setAkhir, {
      replacements: {
        tanggal: params.param2 + ' 23:59:59',
      },
    })
    .then(() =>
      dbEnt.query(setGudang, {
        replacements: {
          kode_gudang: params.param3,
        },
      }),
    )
    .then(() =>
      dbEnt.query(setKodeitem, {
        replacements: {
          kode_item: params.param4,
        },
      }),
    )
    .then(() =>
      dbEnt.query(setTotal, {
        replacements: {
          stok: params.param5,
        },
      }),
    )

    .then(() => dbEnt.query(setKumulatif))
    .then(() => dbEnt.query(setSisa))
    .then(() => dbEnt.query(setJenis))
    .then(() => dbEnt.query(selectSql));
};

const quMB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setAkhir = `SET @akhir=:tanggal;`;
  const setKodegudang = `SET @kodegudang=:kode_gudang;`;
  const setKodeitem = `SET @kodeitem=:kode_item;`;
  const setMulai = `SET @mulai="20220131";`;
  const setNamagudang = `SET @namagudang=:nama_gudang;`;
  const setMulai1 = `SET @mulai=IF(POSITION("CUSTOMER" IN @namagudang)>0,"20200201","20220131");`;
  const setJenis = `SET @jenis= IFNULL( (SELECT ji.produk FROM tb_m_item a LEFT JOIN tb_d_insentif_jenis ji ON ji.grp=a.grp AND ji.kelompok=a.kustom10 WHERE kode_item=@kodeitem LIMIT 1 ), "BESI"); `;
  let selectSql = `
  SELECT "MB" AS dokumen,b.no_mb AS noref,b.nopol,b.no_kontrak,
    b.tgl AS tanggal, ROUND(b.jumlah,2) AS jumlah,DATEDIFF(@akhir,b.tgl) AS hari,
    CAST(@jenis AS CHAR(10)) AS jenis,
    ROUND(b.stok,2) AS kuantitas,
    udf_umurstok_beli(@kodeitem,b.tgl2,@akhir,b.stok) AS umur_beli 
  FROM (
  SELECT b.no_mb,b.tgl,b.tgl2,MAX(b.no_kontrak) AS no_kontrak,b.nopol,b.kode_item,SUM(b.jumlah) AS jumlah,SUM(b.stok) AS stok 
  FROM (
  #IN MB
  SELECT m.no_mb,DATE(IF(POSITION("TRANSIT" IN @namagudang),m.tgl_valuta,m.tgl_mb)) AS tgl,
    IF(POSITION("TRANSIT" IN @namagudang),m.tgl_valuta,m.tgl_mb) AS tgl2,
    d.no_kontrak,m.nopol,d.kode_item,IFNULL(d.qty_std,0) AS jumlah,IFNULL(d.qty_std,0) AS stok
  FROM tb_d_mb d 
  LEFT JOIN tb_m_mb m ON m.kode_mb=d.kode_mb 
  WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai
    AND m.kode_tujuan=@kodegudang AND IFNULL(d.no_mbref,"")="" 
    AND d.kode_item=@kodeitem
  UNION ALL
  #OUT MB
  SELECT m.no_mb,DATE(IF(POSITION("TRANSIT" IN @namagudang),m.tgl_valuta,m.tgl_mb)) AS tgl,
    IF(POSITION("TRANSIT" IN @namagudang),m.tgl_valuta,m.tgl_mb) AS tgl2,
    NULL AS no_kontrak,m.nopol,d.kode_item,0 AS jumlah,IFNULL(d.qty_std,0)*-1 AS stok
  FROM tb_d_mb d
  LEFT JOIN tb_m_mb m ON m.no_mb=d.no_mbref
  WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai 
    AND m.kode_tujuan=@kodegudang AND IFNULL(d.no_mbref,"")<>"" 
    AND d.kode_item=@kodeitem
  UNION ALL
  #OUT SJ
  SELECT m.no_mb,DATE(IF(POSITION("TRANSIT" IN @namagudang),m.tgl_valuta,m.tgl_mb)) AS tgl,
    IF(POSITION("TRANSIT" IN @namagudang),m.tgl_valuta,m.tgl_mb) AS tgl2,
    NULL AS no_kontrak,m.nopol,d.kode_item,0 AS jumlah,IFNULL(d.qty_std,0)*-1 AS stok
  FROM tb_d_sj d
  LEFT JOIN tb_m_sj p ON p.kode_sj=d.kode_sj
  LEFT JOIN tb_m_mb m ON m.no_mb=d.no_mbref
  WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai 
    AND p.kode_gudang=@kodegudang AND IFNULL(d.no_mbref,"")<>"" 
    AND d.kode_item=@kodeitem
  UNION ALL
  #OUT PS 
  SELECT m.no_mb,DATE(IF(POSITION("TRANSIT" IN @namagudang),m.tgl_valuta,m.tgl_mb)) AS tgl,
    IF(POSITION("TRANSIT" IN @namagudang),m.tgl_valuta,m.tgl_mb) AS tgl2,
    NULL AS no_kontrak,m.nopol,d.kode_item,0 AS jumlah,IFNULL(d.qty_std,0) AS stok
  FROM tb_d_ps d 
  LEFT JOIN tb_m_ps p ON p.kode_ps=d.kode_ps
  LEFT JOIN tb_m_mb m ON m.no_mb=d.no_mbref 
  WHERE DATE_FORMAT(m.tgl_mb,"%Y%m%d") >= @mulai 
   AND p.kode_gudang=@kodegudang AND IFNULL(d.no_mbref,"")<>"" 
   AND IFNULL(d.qty_std,0)<0
   AND d.kode_item=@kodeitem
  ) b
  GROUP BY b.no_mb,b.tgl,b.nopol,b.kode_item
  HAVING stok>0
  ) b
  LEFT JOIN tb_m_item a ON a.kode_item=b.kode_item
  LEFT JOIN tb_d_mb_customer g ON g.no_mbref=b.no_mb AND g.kode_item=b.kode_item
  WHERE ROUND(b.stok,2)-ROUND(IFNULL(g.stok,0),2)>0
  ORDER BY hari
  
   `;

  return dbEnt
    .query(setAkhir, {
      replacements: {
        tanggal: params.param2 + ' 23:59:59',
      },
    })
    .then(() =>
      dbEnt.query(setKodegudang, {
        replacements: {
          kode_gudang: params.param3,
        },
      }),
    )
    .then(() =>
      dbEnt.query(setKodeitem, {
        replacements: {
          kode_item: params.param4,
        },
      }),
    )

    .then(() => dbEnt.query(setMulai))
    .then(() =>
      dbEnt.query(setNamagudang, {
        replacements: {
          nama_gudang: params.param5,
        },
      }),
    )
    .then(() => dbEnt.query(setMulai1))
    .then(() => dbEnt.query(setJenis))
    .then(() => dbEnt.query(selectSql));
};
const quKCabang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  console.log('Masukk Cabang');
  const setTanggal = `SET @tanggal = (ADDDATE(ADDDATE(ADDDATE(DATE(IFNULL(:tanggal,NOW())), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
  const setNamaItem = `SET @nama_item = IFNULL(CONCAT('%',TRIM(IFNULL(:nama_item,'')),'%'),'%%');`;
  const setNamaGudang = `SET @nama_gudang = IFNULL(CONCAT('%',TRIM(IFNULL(:nama_gudang,'')),'%'),'%%');`;
  let selectSql = `
SELECT CAST(MAX(tgl_lpb) AS DATETIME) AS tanggal,
  no_reff AS no_kontrak,nama_item AS diskripsi,kode_item,
  SUM(qty_masuk) AS qty_masuk,
  SUM(qty_keluar) AS qty_keluar,
  SUM(qty_sisa) AS qty_sisa,
  DATEDIFF(@tanggal,MAX(tgl_lpb)) AS umur_beli
FROM (
#=====================================================================
# LPB IN Cabang
SELECT a.no_reff,i.nama_item,b.kode_item,MAX(a.tgl_lpb) AS tgl_lpb,
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa 
FROM tb_m_lpb a
LEFT JOIN tb_d_lpb b ON b.kode_lpb=a.kode_lpb
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
WHERE a.kontrak='Y' 
  AND (IFNULL(a.fdo,'')<>'' OR 
      (IFNULL(b.kode_fpac,'')<>'' AND DATE_FORMAT(a.tgl_lpb,'%Y%m') >= '202005')) 
  AND g.jenis<>'I'
  AND a.tgl_lpb <= @tanggal
  AND i.nama_item LIKE @nama_item
  AND g.nama_gudang LIKE @nama_gudang
GROUP BY a.no_reff,b.kode_item
HAVING DATE_FORMAT(tgl_lpb,'%Y%m') >= '202005'
UNION ALL
# MB Masuk MANUAL
SELECT db.no_kontrak AS no_reff,i.nama_item,b.kode_item, i.no_item,  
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
WHERE mb.kontrak='Y' AND IFNULL(a.no_reff,'')<>'' AND IFNULL(b.no_mbref,'')<>'' 
  AND a.kode_tujuan=mb.kode_gudang 
  AND a.tgl_mb <= @tanggal 
  AND i.nama_item LIKE @nama_item
  AND g.nama_gudang LIKE @nama_gudang
GROUP BY db.no_kontrak,b.kode_item
UNION ALL
# TB In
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
# SJ OUT Cabang MANUAL
SELECT a.no_kontrak AS no_reff,i.nama_item,a.kode_item,NULL AS tgl_lpb,
  0 AS qty_masuk, 
  SUM(IFNULL(a.qty_std,0)) AS qty_keluar, 
  SUM(IFNULL(a.qty_std,0))*-1 AS qty_sisa 
FROM tb_d_sj a
LEFT JOIN tb_m_sj b ON b.kode_sj=a.kode_sj
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=b.kode_gudang
WHERE IFNULL(a.no_kontrak,'')<>'' AND g.jenis='P'
  AND b.tgl_sj <= @tanggal
  AND i.nama_item LIKE @nama_item 
  AND g.nama_gudang LIKE @nama_gudang 
GROUP BY a.no_kontrak,a.kode_item
UNION ALL
# MB OUT Cabang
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
WHERE a.kontrak='Y' AND IFNULL(b.no_kontrak,'')<>'' 
  AND (IFNULL(p.fdo,'')<>'' OR IFNULL(p.pengemudi,'')='Auto FPAC')
  AND a.tgl_mb <= @tanggal
  AND i.nama_item LIKE @nama_item
  AND g.nama_gudang LIKE @nama_gudang
) a
GROUP BY no_reff,kode_item
UNION ALL
# MPB OUT Cabang
SELECT p.no_reff AS no_reff,i.nama_item,b.kode_item,NULL AS tgl_lpb,
  0 AS qty_masuk, 
  SUM(IFNULL(b.qty_std,0)) AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0))*-1 AS qty_sisa 
FROM tb_m_mpb a
LEFT JOIN tb_d_mpb b ON b.kode_mpb=a.kode_mpb
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_lpb p ON p.kode_lpb=b.kode_lpb
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
WHERE p.kontrak='Y' AND (IFNULL(p.fdo,'')<>'' OR IFNULL(p.pengemudi,'')='Auto FPAC')
  AND a.tgl_mpb <= @tanggal 
  AND i.nama_item LIKE @nama_item
  AND g.nama_gudang LIKE @nama_gudang
GROUP BY p.no_reff,b.kode_item
UNION ALL
# PS Kontrak Cabang
SELECT b.no_kontrak AS no_reff,i.nama_item,b.kode_item,NULL AS tgl_lpb,
  SUM(IFNULL(b.qty_std,0)) AS qty_masuk, 
  0 AS qty_keluar, 
  SUM(IFNULL(b.qty_std,0)) AS qty_sisa
FROM tb_m_ps a
LEFT JOIN tb_d_ps b ON b.kode_ps=a.kode_ps
LEFT JOIN tb_m_item i ON i.kode_item=b.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
WHERE IFNULL(b.no_kontrak,'')<>'' 
  AND a.tgl_ps <= @tanggal 
  AND i.nama_item LIKE @nama_item
  AND g.nama_gudang LIKE @nama_gudang
GROUP BY b.no_kontrak,b.kode_item
UNION ALL
# Tabel Temporary
SELECT 
  a.no_kontrak AS no_reff,b.nama_item,a.kode_item,NULL AS tgl_lpb,
  0 AS qty_masuk, 
  a.qty AS qty_keluar, 
  a.qty*-1 AS qty_sisa
FROM tb_kontrak_sampah a
LEFT JOIN tb_m_item b ON b.kode_item=a.kode_item
) a
GROUP BY no_reff,nama_item
HAVING qty_sisa>0
ORDER BY umur_beli


   `;
  return dbEnt
    .query(setTanggal, {
      replacements: {
        tanggal: params.param2 + ' 23:59:59',
      },
    })
    .then(() =>
      dbEnt.query(setNamaItem, {
        replacements: {
          nama_item: params.param3,
        },
      }),
    )
    .then(() =>
      dbEnt.query(setNamaGudang, {
        replacements: {
          nama_gudang: params.param4,
        },
      }),
    )
    .then(() => dbEnt.query(selectSql));
};
module.exports = {
  ListActualStock,
  quStokAwal,
  quStokAwal,
  quKpAllGD,
  quKartuPersediaan,
  quInfoPaket,
  quInfoPaketElse,
  quAlternatif,
  DetailActualStock,
  quKPusat,
  quKCabang,
  quMutasi,
  quMB,
};
