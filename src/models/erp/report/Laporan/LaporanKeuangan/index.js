const { initializeBranchConnections } = require('../../../../../config/orm');

const quNeracaStandarActiva = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  const setPeriode = `set @tgl = :tgl`;
  selectSql = `SELECT
  tipe,
  no_akun,
IF
  (
    ifnull( tingkat, 1 )= 1,
    nama_akun,
  IF
    (
      grp = 'Y',(
      CASE
          tingkat 
          WHEN 2 THEN
          concat( space( 2 ), nama_akun ) 
          WHEN 3 THEN
          concat( space( 4 ), nama_akun ) 
          WHEN 4 THEN
          concat( space( 6 ), nama_akun ) ELSE concat( space( 8 ), nama_akun ) 
        END 
        ),
        (
        CASE
            tingkat 
            WHEN 2 THEN
            concat( space( 4 ), nama_akun ) 
            WHEN 3 THEN
            concat( space( 6 ), nama_akun ) 
            WHEN 4 THEN
            concat( space( 8 ), nama_akun ) ELSE concat( space( 10 ), nama_akun ) 
          END 
          ))) AS namaakun,
      tingkat,
      header,
      normal,
      udf_saldogl ( kode_akun, @tgl ) AS balance 
    FROM
      tb_m_akun 
    WHERE
      ((
          tipe = "Kas" 
          OR tipe = "Piutang" 
          OR tipe = "Persediaan" 
          OR tipe = "Aktiva Lancar Lainnya" 
          OR tipe = "Aktiva Tetap" 
          OR tipe = "Akumulasi Penyusutan" 
        OR tipe = "Aktiva Lain-Lain" 
  )) AND `;
  if (params.param2 == 0) {
    conditions.push(`round( abs( udf_saldogl ( kode_akun, @tgl)), 0 )> 0`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += ' 1 ';
  }
  selectSql += ` ORDER BY
  no_akun`;
  const tgl = params.param1;
  return dbEnt
    .query(setPeriode, {
      replacements: {
        tgl: tgl,
      },
    })
    .then(() => dbEnt.query(selectSql));
};
const quLBStandarActiva = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  console.log(params);
  const setPeriode = `set @tgl = :tgl`;
  const setBal = `set @bal=udf_saldomutasilr(@tgl);`;
  const setBalBi = `set @balbi=udf_saldomutasilr(@tgl - INTERVAL (DAYOFMONTH(@tgl)) DAY);`;
  selectSql = `
SELECT 
  @bal AS balance,
  @balbi AS saldo_Bl_lalu,
  CAST(@bal- @balbi AS DECIMAL(18,4)) AS selisih,
  CAST((((@bal-@balbi)/@balbi)*100) AS DECIMAL(18,4)) AS prosen
   `;

  return dbEnt
    .query(setPeriode, {
      replacements: {
        tgl: params.param1,
      },
    })
    .then(() => dbEnt.query(setBal))
    .then(() => dbEnt.query(setBalBi))
    .then(() => dbEnt.query(selectSql));
};

const quNeracaStandarPasiva = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  const setPeriode = `set @tgl = :tgl`;
  selectSql = `SELECT
  tipe,
  no_akun,
IF
  (
    ifnull( tingkat, 1 )= 1,
    nama_akun,
  IF
    (
      grp = 'Y',(
      CASE
          tingkat 
          WHEN 2 THEN
          concat( space( 2 ), nama_akun ) 
          WHEN 3 THEN
          concat( space( 4 ), nama_akun ) 
          WHEN 4 THEN
          concat( space( 6 ), nama_akun ) ELSE concat( space( 8 ), nama_akun ) 
        END 
        ),
        (
        CASE
            tingkat 
            WHEN 2 THEN
            concat( space( 4 ), nama_akun ) 
            WHEN 3 THEN
            concat( space( 6 ), nama_akun ) 
            WHEN 4 THEN
            concat( space( 8 ), nama_akun ) ELSE concat( space( 10 ), nama_akun ) 
          END 
          ))) AS namaakun,
      tingkat,
      header,
      normal,
      udf_saldogl ( kode_akun, @tgl ) AS balance 
    FROM
      tb_m_akun 
    WHERE
      ((tipe="Hutang" or tipe="Hutang Lancar Lainnya" or 
          tipe="Hutang Jangka Panjang" or tipe="Ekuitas")) AND `;
  if (params.param2 == 0) {
    conditions.push(`round(abs(udf_saldogl(kode_akun,@tgl)),0)>0 or no_akun="${params.param4}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += ' 1 ';
  }
  selectSql += ` ORDER BY
  no_akun`;
  const tgl = params.param1;
  return dbEnt
    .query(setPeriode, {
      replacements: {
        tgl: tgl,
      },
    })
    .then(() => dbEnt.query(selectSql));
};

const LaporanKeuanganLabaRugiStandar = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
SELECT a.*,
  (IFNULL(a.LR_kotor,0)+IFNULL(a.LR_Usaha_lain,0)+IFNULL(a.LR_Luar_Usaha,0))AS "Laba Bersih"
FROM 
(SELECT a.tipe,a.no_akun,
   IF(IFNULL(a.tingkat,1)=1,a.nama_akun,
     IF(a.grp='Y',(CASE tingkat
                 WHEN 2 THEN CONCAT(SPACE(2),a.nama_akun)
                 WHEN 3 THEN CONCAT(SPACE(4),a.nama_akun)
                 WHEN 4 THEN CONCAT(SPACE(6),a.nama_akun)
                 ELSE CONCAT(SPACE(8),a.nama_akun) END),
                (CASE a.tingkat
                 WHEN 2 THEN CONCAT(SPACE(4),a.nama_akun)
                 WHEN 3 THEN CONCAT(SPACE(6),a.nama_akun)
                 WHEN 4 THEN CONCAT(SPACE(8),a.nama_akun)
                 ELSE CONCAT(SPACE(10),a.nama_akun) END)))
   AS namaakun,
   a.tingkat,a.header,a.normal,

   (SELECT (SUM(udf_saldomutasigl(kode_akun,:awal,:akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1)
        AS "Penjualan Bersih",

   (SELECT SUM(udf_saldomutasigl(kode_akun,:awal,:akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum")
        AND tingkat=1)
        AS "Jumlah BB Opp",

   ((SELECT (SUM(udf_saldomutasigl(kode_akun,:awal,:akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1)-
       (SELECT SUM(udf_saldomutasigl(kode_akun,:awal,:akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum")
        AND tingkat=1))
        AS "LR_Kotor",

   (SELECT (SUM(udf_saldomutasigl(kode_akun,:awal,:akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha Lain" OR subtipe="Beban Usaha Lain")
              AND tingkat=1)AS "LR_Usaha_Lain",

   (SELECT (SUM(udf_saldomutasigl(kode_akun,:awal,:akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Lain-Lain" OR subtipe="Beban Lain-Lain")
              AND tingkat=1)
        AS "LR_Luar_Usaha",

  IF(a.tipe="Pendapatan" OR a.tipe="Pendapatan Lain-lain" OR a.tipe="HPP",
    (udf_saldomutasigl(a.kode_akun,:awal,:akhir)*-1),
    (udf_saldomutasigl(a.kode_akun,:awal,:akhir))) AS mutasi,

  (CASE a.subtipe
   WHEN "Pendapatan Usaha" THEN 1
   WHEN "HPP" THEN 2
   WHEN "Beban Usaha" THEN 3
   WHEN "Beban Adm dan Umum" THEN 4
   WHEN "Pendapatan Usaha Lain" THEN 5
   WHEN "Beban Usaha Lain" THEN 6
   WHEN "Pendapatan Lain-lain" THEN 7
   WHEN "Beban Lain-lain" THEN 8
   END) AS id

FROM tb_m_akun a
WHERE #a.aktif="Y" AND
  (a.tipe="Pendapatan" OR a.tipe ="Pendapatan Lain-lain" OR a.tipe="HPP"
   OR a.tipe="Beban" OR a.tipe="Beban Lain-lain")
-- and udf_saldomutasigl(a.kode_akun,:awal,:akhir) <> 0
-- group by a.no_akun
ORDER BY id, a.no_akun
) a
WHERE 
   `;

  if (params.param3 == 0) {
    conditions.push(`a.mutasi <> 0`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ``;
  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param1,
      akhir: params.param2 + ' 23:59:59',
    },
  });
};

const LaporanKeuanganNeracaSkontro = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  const setPeriode = `set @tgl = :tgl`;
  selectSql = `
SELECT
  tipe,
  no_akun,
IF
  (
    ifnull( tingkat, 1 )= 1,
    nama_akun,
  IF
    (
      grp = 'Y',(
      CASE
          tingkat 
          WHEN 2 THEN
          concat( space( 2 ), nama_akun ) 
          WHEN 3 THEN
          concat( space( 4 ), nama_akun ) 
          WHEN 4 THEN
          concat( space( 6 ), nama_akun ) ELSE concat( space( 8 ), nama_akun ) 
        END 
        ),
        (
        CASE
            tingkat 
            WHEN 2 THEN
            concat( space( 4 ), nama_akun ) 
            WHEN 3 THEN
            concat( space( 6 ), nama_akun ) 
            WHEN 4 THEN
            concat( space( 8 ), nama_akun ) ELSE concat( space( 10 ), nama_akun ) 
          END 
          ))) AS namaakun,
      tingkat,
      header,
      normal,
      udf_saldogl ( kode_akun, @tgl ) AS balance 
  FROM
  tb_m_akun WHERE
   `;

  if (params.param3) {
    conditions.push(`(${params.param3})`);
  }
  if (params.param2 == 0) {
    conditions.push(`round(abs(udf_saldogl(kode_akun,@tgl)),0)>0`);
  } else if (params.param2 == 1) {
    conditions.push(`round(abs(udf_saldogl(kode_akun,@tgl)),0)>0 OR no_akun = "${params.param4}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by no_akun`;
  const tgl = params.param1;
  return dbEnt
    .query(setPeriode, {
      replacements: {
        tgl: tgl,
      },
    })
    .then(() => dbEnt.query(selectSql));
};

const LaporanKeuanganCashFlowNew = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setAwal = `set @awal = :awal;`;
  const setAkhir = `set @akhir= :akhir;`;
  let conditions = [];
  selectSql = `
SELECT a.*
FROM
( 
(
 SELECT
       0 AS no_akun,"Saldo Awal" namaakun,"Saldo" AS tipe,"Y" kas,"Y" header,
       SUM(udf_saldogl(kode_akun,ADDDATE(@awal, INTERVAL -1 DAY))) AS saldo
 FROM tb_m_akun
 WHERE -- (aktif="Y") and
   (tipe="Kas") AND (tingkat=1) AND (header="Y")
 GROUP BY tipe
)
UNION ALL 
(
 SELECT
       no_akun,nama_akun,"Kas" AS tipe,"Y" kas,"Y" header,
       udf_saldogl(kode_akun,ADDDATE(@awal, INTERVAL -1 DAY)) AS saldo
 FROM tb_m_akun
 WHERE -- (aktif = "Y") and
   (tipe="Kas") AND (tingkat<>1) AND (header<>"Y")
) 
 UNION ALL 
( 
 SELECT 
	a.no_akun,a.nama_akun AS namaakun,a.tipe,a.kas,a.header,SUM(d.jumlah_rp*-1) AS saldo
 FROM tb_d_jurnal d
 LEFT OUTER JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
 WHERE (d.tgl_dokumen BETWEEN @awal AND @akhir) 
-- and (a.aktif = "Y") 
 AND (d.kode_dokumen 
        IN (
            SELECT DISTINCT dj.kode_dokumen FROM tb_d_jurnal dj
            LEFT OUTER JOIN tb_m_akun da ON da.kode_akun=dj.kode_akun
            WHERE (dj.tgl_dokumen BETWEEN @awal AND @akhir) 
            -- and (da.aktif = "Y") 
            AND (da.tipe="Kas")
            )
      ) 
 AND (a.tipe <> "Kas")
 AND NOT ((a.tipe = "Hutang Lancar Lainnya" AND a.kas="Y") OR a.tipe = "Hutang Jangka Panjang" OR a.tipe = "Ekuitas") 
 GROUP BY d.kode_akun ORDER BY a.no_akun
)
 UNION ALL 
( 
 SELECT 
	a.no_akun,a.nama_akun AS namaakun,a.tipe,a.kas,a.header,SUM(d.jumlah_rp*-1) AS saldo
 FROM tb_d_jurnal d
 LEFT OUTER JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
 WHERE (d.tgl_dokumen BETWEEN @awal AND @akhir) 
-- and (a.aktif = "Y") 
 AND (d.kode_dokumen 
        IN (
            SELECT DISTINCT dj.kode_dokumen FROM tb_d_jurnal dj
            LEFT OUTER JOIN tb_m_akun da ON da.kode_akun=dj.kode_akun
            WHERE (dj.tgl_dokumen BETWEEN @awal AND @akhir) 
            -- and (da.aktif = "Y") 
            AND (da.tipe="Kas")
            )
      ) 
 AND ((a.tipe = "Hutang Lancar Lainnya" AND a.kas="Y") OR a.tipe = "Hutang Jangka Panjang" OR a.tipe = "Ekuitas") 
 AND (d.jumlah_rp < 0) 
 GROUP BY d.kode_akun ORDER BY a.no_akun
)
 UNION ALL 
( 
 SELECT 
	a.no_akun,a.nama_akun AS namaakun,a.tipe,a.kas,a.header,SUM(d.jumlah_rp*-1) AS saldo
 FROM tb_d_jurnal d
 LEFT OUTER JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
 WHERE (d.tgl_dokumen BETWEEN @awal AND @akhir) 
-- and (a.aktif = "Y") 
 AND (d.kode_dokumen 
        IN (
            SELECT DISTINCT dj.kode_dokumen FROM tb_d_jurnal dj
            LEFT OUTER JOIN tb_m_akun da ON da.kode_akun=dj.kode_akun
            WHERE (dj.tgl_dokumen BETWEEN @awal AND @akhir)
            -- and (da.aktif = "Y")  
            AND (da.tipe="Kas")
            )
      ) 
 AND ((a.tipe = "Hutang Lancar Lainnya" AND a.kas="Y") OR a.tipe = "Hutang Jangka Panjang" OR a.tipe = "Ekuitas")
 AND (d.jumlah_rp > 0) 
 GROUP BY d.kode_akun ORDER BY a.no_akun
)
UNION ALL
(
 SELECT 
	a.no_akun,a.nama_akun AS namaakun,a.tipe,a.kas,a.header,SUM(d.jumlah_rp*-1) AS saldo
 FROM tb_d_jurnal d
 LEFT OUTER JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
 WHERE (d.tgl_dokumen BETWEEN @awal AND @akhir) 
-- and (a.aktif = "Y")  
 AND (d.kode_dokumen 
        IN (
            SELECT DISTINCT dj.kode_dokumen FROM tb_d_jurnal dj
            LEFT OUTER JOIN tb_m_akun da ON da.kode_akun=dj.kode_akun
            WHERE (dj.tgl_dokumen BETWEEN @awal AND @akhir)
            -- and (da.aktif = "Y") 
            AND ((da.tipe = "Hutang Lancar Lainnya" AND da.kas="Y") OR da.tipe = "Hutang Jangka Panjang" OR da.tipe = "Ekuitas")
            )
      )
 AND (d.kode_dokumen 
    NOT IN (
            SELECT DISTINCT dj.kode_dokumen FROM tb_d_jurnal dj
            LEFT OUTER JOIN tb_m_akun da ON da.kode_akun=dj.kode_akun
            WHERE (dj.tgl_dokumen BETWEEN @awal AND @akhir) 
            -- and (da.aktif = "Y")
            AND (da.tipe = "Kas")
            )
      )
 AND ((a.tipe = "Hutang Lancar Lainnya" AND a.kas="Y") OR a.tipe = "Hutang Jangka Panjang" OR a.tipe = "Ekuitas") 
 AND (d.jumlah_rp < 0)
 GROUP BY d.kode_akun ORDER BY a.no_akun
)
UNION ALL
(
 SELECT 
	a.no_akun,a.nama_akun AS namaakun,a.tipe,a.kas,a.header,SUM(d.jumlah_rp*-1) AS saldo
 FROM tb_d_jurnal d
 LEFT OUTER JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
 WHERE (d.tgl_dokumen BETWEEN @awal AND @akhir) 
-- and (a.aktif = "Y") 
 AND (d.kode_dokumen 
        IN (
            SELECT DISTINCT dj.kode_dokumen FROM tb_d_jurnal dj
            LEFT OUTER JOIN tb_m_akun da ON da.kode_akun=dj.kode_akun
            WHERE (dj.tgl_dokumen BETWEEN @awal AND @akhir)
            -- and (da.aktif = "Y") 
            AND ((da.tipe = "Hutang Lancar Lainnya" AND da.kas="Y") OR da.tipe = "Hutang Jangka Panjang" OR da.tipe = "Ekuitas")
            )
      )
 AND (d.kode_dokumen 
    NOT IN (
            SELECT DISTINCT dj.kode_dokumen FROM tb_d_jurnal dj
            LEFT OUTER JOIN tb_m_akun da ON da.kode_akun=dj.kode_akun
            WHERE (dj.tgl_dokumen BETWEEN @awal AND @akhir) 
            -- and (da.aktif = "Y")
            AND (da.tipe = "Kas")
            )
      )
 AND NOT ((a.tipe = "Hutang Lancar Lainnya" AND a.kas="Y") OR a.tipe = "Hutang Jangka Panjang" OR a.tipe = "Ekuitas") 
 AND (d.jumlah_rp < 0)
 GROUP BY d.kode_akun ORDER BY a.no_akun
)
UNION ALL
(
 SELECT 
	a.no_akun,a.nama_akun AS namaakun,a.tipe,a.kas,a.header,SUM(d.jumlah_rp*-1) AS saldo
 FROM tb_d_jurnal d
 LEFT OUTER JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
 WHERE (d.tgl_dokumen BETWEEN @awal AND @akhir) 
-- and (a.aktif = "Y") 
 AND (d.kode_dokumen 
        IN (
            SELECT DISTINCT dj.kode_dokumen FROM tb_d_jurnal dj
            LEFT OUTER JOIN tb_m_akun da ON da.kode_akun=dj.kode_akun
            WHERE (dj.tgl_dokumen BETWEEN @awal AND @akhir) 
            -- and (da.aktif = "Y")
            AND ((da.tipe = "Hutang Lancar Lainnya" AND da.kas="Y") OR da.tipe = "Hutang Jangka Panjang" OR da.tipe = "Ekuitas")
            )
      )
 AND (d.kode_dokumen 
     NOT IN (SELECT DISTINCT dj.kode_dokumen FROM tb_d_jurnal dj
             LEFT OUTER JOIN tb_m_akun da ON da.kode_akun=dj.kode_akun
             WHERE (dj.tgl_dokumen BETWEEN @awal AND @akhir) 
             -- and (da.aktif = "Y")
             AND (da.tipe = "Kas")
             )
      )
 AND ((a.tipe = "Hutang Lancar Lainnya" AND a.kas="Y") OR a.tipe = "Hutang Jangka Panjang" OR a.tipe = "Ekuitas") 
 AND (d.jumlah_rp > 0)
 GROUP BY d.kode_akun ORDER BY a.no_akun
)
UNION ALL
(
 SELECT 
	a.no_akun,a.nama_akun AS namaakun,a.tipe,a.kas,a.header,SUM(d.jumlah_rp*-1) AS saldo
 FROM tb_d_jurnal d
 LEFT OUTER JOIN tb_m_akun a ON a.kode_akun=d.kode_akun
 WHERE (d.tgl_dokumen BETWEEN @awal AND @akhir) 
-- and (a.aktif = "Y") 
 AND (d.kode_dokumen 
       IN (
           SELECT DISTINCT dj.kode_dokumen FROM tb_d_jurnal dj
           LEFT OUTER JOIN tb_m_akun da ON da.kode_akun=dj.kode_akun
           WHERE (dj.tgl_dokumen BETWEEN @awal AND @akhir) 
           -- and (da.aktif = "Y")
           AND ((da.tipe = "Hutang Lancar Lainnya" AND da.kas="Y") OR da.tipe = "Hutang Jangka Panjang" OR da.tipe = "Ekuitas")
           )
      )
 AND (d.kode_dokumen 
    NOT IN (
            SELECT DISTINCT dj.kode_dokumen FROM tb_d_jurnal dj
            LEFT OUTER JOIN tb_m_akun da ON da.kode_akun=dj.kode_akun
            WHERE (dj.tgl_dokumen BETWEEN @awal AND @akhir) 
            -- and (da.aktif = "Y")            
            AND (da.tipe = "Kas")
            )
      )
 AND NOT ((a.tipe = "Hutang Lancar Lainnya" AND a.kas="Y") OR a.tipe = "Hutang Jangka Panjang" OR a.tipe = "Ekuitas") 
 AND (d.jumlah_rp > 0)
 GROUP BY d.kode_akun ORDER BY a.no_akun
)
)a WHERE `;
  if (params.param3 !== 'all') {
    conditions.push(params.param3);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  return dbEnt
    .query(setAwal, {
      replacements: {
        awal: params.param1,
      },
    })
    .then(() =>
      dbEnt.query(setAkhir, {
        replacements: {
          akhir: params.param2 + ' 23:59:59',
        },
      }),
    )
    .then(() => dbEnt.query(selectSql));
};
const LaporanKeuanganCashFlow = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setAwal = `set @awal = :awal;`;
  const setAkhir = `set @akhir= :akhir;`;
  let conditions = [];
  selectSql = `
select a.no_akun,a.namaakun,a.tipe,a.kas,a.header,sum(a.saldo) as saldo
from
( 
(select
       0 as no_akun,"Saldo Awal" namaakun,"Saldo" as tipe,"Y" kas,"Y" header,
       sum(udf_saldogl(kode_akun,adddate(@awal, interval -1 day))) as saldo
 from tb_m_akun
 where tipe="Kas" and tingkat=1 and header="Y"
 group by tipe)
union all 
(select
       no_akun,nama_akun,"Kas" as tipe,"Y" kas,"Y" header,
       udf_saldogl(kode_akun,adddate(@awal, interval -1 day)) as saldo
 from tb_m_akun
 where tipe="Kas" and tingkat<>1 and header<>"Y") 
 union all 
( 
 select 
	a.no_akun,a.nama_akun as namaakun,a.tipe,a.kas,a.header,sum(d.jumlah_rp*-1) as saldo
 from tb_d_jurnal d
 left outer join tb_m_akun a on a.kode_akun=d.kode_akun
 where (d.tgl_dokumen BETWEEN @awal and @akhir) 
 and (d.kode_dokumen in (select distinct dj.kode_dokumen from tb_d_jurnal dj
                         left outer join tb_m_akun da on da.kode_akun=dj.kode_akun
             	         where (dj.tgl_dokumen BETWEEN @awal and @akhir) and da.tipe="Kas"))
 and (a.tipe <> "Kas")
 and not ((a.tipe = "Hutang Lancar Lainnya" and a.kas="Y") or a.tipe = "Hutang Jangka Panjang" or a.tipe = "Ekuitas") 
 group by d.kode_akun order by a.no_akun
)
 union all 
( 
 select 
	a.no_akun,a.nama_akun as namaakun,a.tipe,a.kas,a.header,sum(d.jumlah_rp*-1) as saldo
 from tb_d_jurnal d
 left outer join tb_m_akun a on a.kode_akun=d.kode_akun
 where (d.tgl_dokumen BETWEEN @awal and @akhir) 
 and (d.kode_dokumen in (select distinct dj.kode_dokumen from tb_d_jurnal dj
                         left outer join tb_m_akun da on da.kode_akun=dj.kode_akun
             	         where (dj.tgl_dokumen BETWEEN @awal and @akhir) and da.tipe="Kas"))
 and ((a.tipe = "Hutang Lancar Lainnya" and a.kas="Y") or a.tipe = "Hutang Jangka Panjang" or a.tipe = "Ekuitas") 
 and (d.jumlah_rp < 0) 
 group by d.kode_akun order by a.no_akun
)
 union all 
( 
 select 
	a.no_akun,a.nama_akun as namaakun,a.tipe,a.kas,a.header,sum(d.jumlah_rp*-1) as saldo
 from tb_d_jurnal d
 left outer join tb_m_akun a on a.kode_akun=d.kode_akun
 where (d.tgl_dokumen BETWEEN @awal and @akhir) 
 and (d.kode_dokumen in (select distinct dj.kode_dokumen from tb_d_jurnal dj
                         left outer join tb_m_akun da on da.kode_akun=dj.kode_akun
             	         where (dj.tgl_dokumen BETWEEN @awal and @akhir) and da.tipe="Kas"))
 and ((a.tipe = "Hutang Lancar Lainnya" and a.kas="Y") or a.tipe = "Hutang Jangka Panjang" or a.tipe = "Ekuitas")
 and (d.jumlah_rp > 0) 
 group by d.kode_akun order by a.no_akun
)
union all
(select 
	a.no_akun,a.nama_akun as namaakun,a.tipe,a.kas,a.header,sum(d.jumlah_rp*-1) as saldo
 from tb_d_jurnal d
 left outer join tb_m_akun a on a.kode_akun=d.kode_akun
 where (d.tgl_dokumen BETWEEN @awal and @akhir) 
 and (d.kode_dokumen in (select distinct dj.kode_dokumen from tb_d_jurnal dj
                         left outer join tb_m_akun da on da.kode_akun=dj.kode_akun
             	         where (dj.tgl_dokumen BETWEEN @awal and @akhir) 
           and ((da.tipe = "Hutang Lancar Lainnya" and da.kas="Y") or da.tipe = "Hutang Jangka Panjang" or da.tipe = "Ekuitas")))
 and (d.kode_dokumen not in (select distinct dj.kode_dokumen from tb_d_jurnal dj
                         left outer join tb_m_akun da on da.kode_akun=dj.kode_akun
             	         where (dj.tgl_dokumen BETWEEN @awal and @akhir) and da.tipe = "Kas"))
 and ((a.tipe = "Hutang Lancar Lainnya" and a.kas="Y") or a.tipe = "Hutang Jangka Panjang" or a.tipe = "Ekuitas") 
 and (d.jumlah_rp < 0)
 group by d.kode_akun order by a.no_akun
)
union all
(select 
	a.no_akun,a.nama_akun as namaakun,a.tipe,a.kas,a.header,sum(d.jumlah_rp*-1) as saldo
 from tb_d_jurnal d
 left outer join tb_m_akun a on a.kode_akun=d.kode_akun
 where (d.tgl_dokumen BETWEEN @awal and @akhir) 
 and (d.kode_dokumen in (select distinct dj.kode_dokumen from tb_d_jurnal dj
                         left outer join tb_m_akun da on da.kode_akun=dj.kode_akun
             	         where (dj.tgl_dokumen BETWEEN @awal and @akhir) 
           and ((da.tipe = "Hutang Lancar Lainnya" and da.kas="Y") or da.tipe = "Hutang Jangka Panjang" or da.tipe = "Ekuitas")))
 and (d.kode_dokumen not in (select distinct dj.kode_dokumen from tb_d_jurnal dj
                         left outer join tb_m_akun da on da.kode_akun=dj.kode_akun
             	         where (dj.tgl_dokumen BETWEEN @awal and @akhir) and da.tipe = "Kas"))
 and not ((a.tipe = "Hutang Lancar Lainnya" and a.kas="Y") or a.tipe = "Hutang Jangka Panjang" or a.tipe = "Ekuitas") 
 and (d.jumlah_rp < 0)
 group by d.kode_akun order by a.no_akun
)
union all
(select 
	a.no_akun,a.nama_akun as namaakun,a.tipe,a.kas,a.header,sum(d.jumlah_rp*-1) as saldo
 from tb_d_jurnal d
 left outer join tb_m_akun a on a.kode_akun=d.kode_akun
 where (d.tgl_dokumen BETWEEN @awal and @akhir) 
 and (d.kode_dokumen in (select distinct dj.kode_dokumen from tb_d_jurnal dj
                         left outer join tb_m_akun da on da.kode_akun=dj.kode_akun
             	         where (dj.tgl_dokumen BETWEEN @awal and @akhir) 
           and ((da.tipe = "Hutang Lancar Lainnya" and da.kas="Y") or da.tipe = "Hutang Jangka Panjang" or da.tipe = "Ekuitas")))
 and (d.kode_dokumen not in (select distinct dj.kode_dokumen from tb_d_jurnal dj
                         left outer join tb_m_akun da on da.kode_akun=dj.kode_akun
             	         where (dj.tgl_dokumen BETWEEN @awal and @akhir) and da.tipe = "Kas"))
 and ((a.tipe = "Hutang Lancar Lainnya" and a.kas="Y") or a.tipe = "Hutang Jangka Panjang" or a.tipe = "Ekuitas") 
 and (d.jumlah_rp > 0)
 group by d.kode_akun order by a.no_akun
)
union all
(select 
	a.no_akun,a.nama_akun as namaakun,a.tipe,a.kas,a.header,sum(d.jumlah_rp*-1) as saldo
 from tb_d_jurnal d
 left outer join tb_m_akun a on a.kode_akun=d.kode_akun
 where (d.tgl_dokumen BETWEEN @awal and @akhir) 
 and (d.kode_dokumen in (select distinct dj.kode_dokumen from tb_d_jurnal dj
                         left outer join tb_m_akun da on da.kode_akun=dj.kode_akun
             	         where (dj.tgl_dokumen BETWEEN @awal and @akhir) 
           and ((da.tipe = "Hutang Lancar Lainnya" and da.kas="Y") or da.tipe = "Hutang Jangka Panjang" or da.tipe = "Ekuitas")))
 and (d.kode_dokumen not in (select distinct dj.kode_dokumen from tb_d_jurnal dj
                         left outer join tb_m_akun da on da.kode_akun=dj.kode_akun
             	         where (dj.tgl_dokumen BETWEEN @awal and @akhir) and da.tipe = "Kas"))
 and not ((a.tipe = "Hutang Lancar Lainnya" and a.kas="Y") or a.tipe = "Hutang Jangka Panjang" or a.tipe = "Ekuitas") 
 and (d.jumlah_rp > 0)
 group by d.kode_akun order by a.no_akun
)
)a WHERE `;
  if (params.param3 !== 'all') {
    conditions.push(params.param3);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  return dbEnt
    .query(setAwal, {
      replacements: {
        awal: params.param1,
      },
    })
    .then(() =>
      dbEnt.query(setAkhir, {
        replacements: {
          akhir: params.param2 + ' 23:59:59',
        },
      }),
    )
    .then(() => dbEnt.query(selectSql));
};
const quLRG = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  const setAwal = `SET @awal = :awal;`;
  const setAkhir = `SET @akhir= :akhir;`;
  const setAwalTh = `SET @awalth= MAKEDATE(YEAR(@awal), 1) ;`;
  const setAw = `SET @aw= ((@awal - INTERVAL 1 MONTH) - INTERVAL(DAY(@awal)-1) DAY) ;`;
  const setAk = `SET @ak= (@akhir - INTERVAL (DAYOFMONTH(@akhir)) DAY);`;
  selectSql = `
        SELECT a.*,
  (a.LR_kotor_BL+a.LR_Usaha_lain_BL+a.LR_Luar_Usaha_BL)AS "Laba Bersih BL",
  (a.LR_kotor+a.LR_Usaha_lain+a.LR_Luar_Usaha)AS "Laba Bersih",
  (a.LR_kotor_ALL+a.LR_Usaha_lain_ALL+a.LR_Luar_Usaha_ALL)AS "Laba Bersih ALL"
FROM (
SELECT a.tipe,a.subtipe,a.no_akun,
   IF(IFNULL(a.tingkat,1)=1,a.nama_akun,
     IF(a.grp='Y',(CASE tingkat
                 WHEN 2 THEN CONCAT(SPACE(2),a.nama_akun)
                 WHEN 3 THEN CONCAT(SPACE(4),a.nama_akun)
                 WHEN 4 THEN CONCAT(SPACE(6),a.nama_akun)
                 ELSE CONCAT(SPACE(8),a.nama_akun) END),
                (CASE a.tingkat
                 WHEN 2 THEN CONCAT(SPACE(4),a.nama_akun)
                 WHEN 3 THEN CONCAT(SPACE(6),a.nama_akun)
                 WHEN 4 THEN CONCAT(SPACE(8),a.nama_akun)
                 ELSE CONCAT(SPACE(10),a.nama_akun) END)))
   AS namaakun,
   a.tingkat,a.header,a.normal,

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@aw,@ak))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha") AND tingkat=1),0)
      , 0)  
        AS "Penjualan BL",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@aw,@ak)))
        FROM tb_m_akun
        WHERE (subtipe="HPP") AND tingkat=1),0)
      , 0)  
        AS "HPP_BL",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha") AND tingkat=1),0)
      , 0)  
        AS "Penjualan",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awal,@akhir)))
        FROM tb_m_akun
        WHERE (subtipe="HPP") AND tingkat=1),0)
      , 0)  
        AS "HPP",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awalth,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha") AND tingkat=1),0)
      , 0)  
        AS "Penjualan ALL",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awalth,@akhir)))
        FROM tb_m_akun
        WHERE (subtipe="HPP") AND tingkat=1),0)
      , 0)  
        AS "HPP_ALL",
        
   IF(a.tingkat=1,   
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@aw,@ak))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1),0)
      , 0)  
        AS "Penjualan Bersih BL",

   IF(a.tingkat=1,   
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1),0)
      , 0)  
        AS "Penjualan Bersih",

   IF(a.tingkat=1,   
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awalth,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1),0)
      , 0)  
        AS "Penjualan Bersih ALL",
        
   IF(a.tingkat=1,
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@aw,@ak))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" AND tingkat=1) AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Usaha BL",

   IF(a.tingkat=1,
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" AND tingkat=1) AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Usaha",

   IF(a.tingkat=1,
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@awalth,@akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" AND tingkat=1) AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Usaha ALL",
        
   IF(a.tingkat=1,
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@aw,@ak))
        FROM tb_m_akun
        WHERE (subtipe="Beban Adm dan Umum" AND tingkat=1) AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Adm BL",

   IF(a.tingkat=1,   
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Adm dan Umum" AND tingkat=1) AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Adm",

   IF(a.tingkat=1,   
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@awalth,@akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Adm dan Umum" AND tingkat=1) AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Adm ALL",
        
   IF(a.tingkat=1,
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@aw,@ak))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum") AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Opp BL",

   IF(a.tingkat=1,
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum") AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Opp",

   IF(a.tingkat=1,
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@awalth,@akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum") AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Opp ALL",
        
   IF(a.tingkat=1,   
   (IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@aw,@ak))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1),0) -
       IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@aw,@ak))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum") AND tingkat=1),0)
        ) 
      , 0)
        AS "LR_Kotor_BL",

    IF(a.tingkat=1,
   (IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1),0) -
       IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum") AND tingkat=1),0)
        ) 
      , 0)  
        AS "LR_Kotor",

    IF(a.tingkat=1,
   (IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awalth,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1),0) -
       IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@awalth,@akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum") AND tingkat=1),0)
        ) 
      , 0)  
        AS "LR_Kotor_ALL",
        
   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@aw,@ak))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha Lain" OR subtipe="Beban Usaha Lain")
              AND tingkat=1),0)
      , 0)        
        AS "LR_Usaha_Lain_BL",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha Lain" OR subtipe="Beban Usaha Lain")
              AND tingkat=1),0)
      , 0)        
        AS "LR_Usaha_Lain",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awalth,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha Lain" OR subtipe="Beban Usaha Lain")
              AND tingkat=1),0)
      , 0)        
        AS "LR_Usaha_Lain_ALL",
        
   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@aw,@ak))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Lain-Lain" OR subtipe="Beban Lain-Lain")
              AND tingkat=1),0)
      , 0)        
        AS "LR_Luar_Usaha_BL",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Lain-Lain" OR subtipe="Beban Lain-Lain")
              AND tingkat=1),0)
      , 0)        
        AS "LR_Luar_Usaha",
        
   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awalth,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Lain-Lain" OR subtipe="Beban Lain-Lain")
              AND tingkat=1),0)
      , 0)        
        AS "LR_Luar_Usaha_ALL",       

  IF(a.tipe="Pendapatan" OR a.tipe="Pendapatan Lain-lain" OR a.tipe="HPP",
    (udf_saldomutasigl(a.kode_akun,@aw,@ak)*-1),
    (udf_saldomutasigl(a.kode_akun,@aw,@ak))) AS mutasi_bl,

  IF(a.tipe="Pendapatan" OR a.tipe="Pendapatan Lain-lain" OR a.tipe="HPP",
    (udf_saldomutasigl(a.kode_akun,@awal,@akhir)*-1),
    (udf_saldomutasigl(a.kode_akun,@awal,@akhir))) AS mutasi,

  IF(a.tipe="Pendapatan" OR a.tipe="Pendapatan Lain-lain" OR a.tipe="HPP",
    (udf_saldomutasigl(a.kode_akun,@awalth,@akhir)*-1),
    (udf_saldomutasigl(a.kode_akun,@awalth,@akhir))) AS mutasi_all,
    
  (CASE a.subtipe
   WHEN "Pendapatan Usaha" THEN 1
   WHEN "HPP" THEN 2
   WHEN "Beban Usaha" THEN 3
   WHEN "Beban Adm dan Umum" THEN 4
   WHEN "Pendapatan Usaha Lain" THEN 5
   WHEN "Beban Usaha Lain" THEN 6
   WHEN "Pendapatan Lain-lain" THEN 7
   WHEN "Beban Lain-lain" THEN 8
   END) AS id

FROM tb_m_akun a
WHERE #a.aktif="Y" AND
  (a.tipe="Pendapatan" OR a.tipe ="Pendapatan Lain-lain" OR a.tipe="HPP"
   OR a.tipe="Beban" OR a.tipe="Beban Lain-lain")
ORDER BY id, a.no_akun
) a WHERE 
   `;
  if (params.param2 == 0) {
    conditions.push(`a.mutasi_bl<>0 or a.mutasi<>0 or a.mutasi_all<>0`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  return dbEnt
    .query(setAwal, {
      replacements: {
        awal: params.param3,
      },
    })
    .then(() =>
      dbEnt.query(setAkhir, {
        replacements: {
          akhir: params.param4 + ' 23:59:59',
        },
      }),
    )
    .then(() => dbEnt.query(setAwalTh))
    .then(() => dbEnt.query(setAw))
    .then(() => dbEnt.query(setAk))
    .then(() => dbEnt.query(selectSql));
};
const quLRK = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  const setAwal = `SET @awal = :awal;`;
  const setAkhir = `SET @akhir= :akhir;`;
  const setAw = `SET @aw= ((@awal - INTERVAL 1 MONTH) - INTERVAL(DAY(@awal)-1) DAY) ;`;
  const setAk = `SET @ak= (@akhir - INTERVAL (DAYOFMONTH(@akhir)) DAY);`;
  selectSql = `
     SELECT a.*,
  (a.LR_kotor_BL+a.LR_Usaha_lain_BL+a.LR_Luar_Usaha_BL)AS "Laba Bersih BL",
  (a.LR_kotor+a.LR_Usaha_lain+a.LR_Luar_Usaha)AS "Laba Bersih"
FROM (
SELECT a.tipe,a.subtipe,a.no_akun,
   IF(IFNULL(a.tingkat,1)=1,a.nama_akun,
     IF(a.grp='Y',(CASE tingkat
                 WHEN 2 THEN CONCAT(SPACE(2),a.nama_akun)
                 WHEN 3 THEN CONCAT(SPACE(4),a.nama_akun)
                 WHEN 4 THEN CONCAT(SPACE(6),a.nama_akun)
                 ELSE CONCAT(SPACE(8),a.nama_akun) END),
                (CASE a.tingkat
                 WHEN 2 THEN CONCAT(SPACE(4),a.nama_akun)
                 WHEN 3 THEN CONCAT(SPACE(6),a.nama_akun)
                 WHEN 4 THEN CONCAT(SPACE(8),a.nama_akun)
                 ELSE CONCAT(SPACE(10),a.nama_akun) END)))
   AS namaakun,
   a.tingkat,a.header,a.normal,

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@aw,@ak))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha") AND tingkat=1),0)
      , 0)  
        AS "Penjualan BL",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@aw,@ak)))
        FROM tb_m_akun
        WHERE (subtipe="HPP") AND tingkat=1),0)
      , 0)  
        AS "HPP_BL",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha") AND tingkat=1),0)
      , 0)  
        AS "Penjualan",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awal,@akhir)))
        FROM tb_m_akun
        WHERE (subtipe="HPP") AND tingkat=1),0)
      , 0)  
        AS "HPP",

   IF(a.tingkat=1,   
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@aw,@ak))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1),0)
      , 0)  
        AS "Penjualan Bersih BL",

   IF(a.tingkat=1,   
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1),0)
      , 0)  
        AS "Penjualan Bersih",

   IF(a.tingkat=1,
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@aw,@ak))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" AND tingkat=1) AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Usaha BL",

   IF(a.tingkat=1,
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" AND tingkat=1) AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Usaha",

   IF(a.tingkat=1,
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@aw,@ak))
        FROM tb_m_akun
        WHERE (subtipe="Beban Adm dan Umum" AND tingkat=1) AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Adm BL",

   IF(a.tingkat=1,   
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Adm dan Umum" AND tingkat=1) AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Adm",

   IF(a.tingkat=1,
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@aw,@ak))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum") AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Opp BL",

   IF(a.tingkat=1,
   IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum") AND tingkat=1),0)
      , 0)  
        AS "Jumlah BB Opp",

   IF(a.tingkat=1,   
   (IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@aw,@ak))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1),0) -
       IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@aw,@ak))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum") AND tingkat=1),0)
        ) 
      , 0)
        AS "LR_Kotor_BL",

    IF(a.tingkat=1,
   (IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1),0) -
       IFNULL((SELECT SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum") AND tingkat=1),0)
        ) 
      , 0)  
        AS "LR_Kotor",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@aw,@ak))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha Lain" OR subtipe="Beban Usaha Lain")
              AND tingkat=1),0)
      , 0)        
        AS "LR_Usaha_Lain_BL",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha Lain" OR subtipe="Beban Usaha Lain")
              AND tingkat=1),0)
      , 0)        
        AS "LR_Usaha_Lain",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@aw,@ak))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Lain-Lain" OR subtipe="Beban Lain-Lain")
              AND tingkat=1),0)
      , 0)        
        AS "LR_Luar_Usaha_BL",

   IF(a.tingkat=1,
   IFNULL((SELECT (SUM(udf_saldomutasigl(kode_akun,@awal,@akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Lain-Lain" OR subtipe="Beban Lain-Lain")
              AND tingkat=1),0)
      , 0)        
        AS "LR_Luar_Usaha",

  IF(a.tipe="Pendapatan" OR a.tipe="Pendapatan Lain-lain" OR a.tipe="HPP",
    (udf_saldomutasigl(a.kode_akun,@aw,@ak)*-1),
    (udf_saldomutasigl(a.kode_akun,@aw,@ak))) AS mutasi_bl,

  IF(a.tipe="Pendapatan" OR a.tipe="Pendapatan Lain-lain" OR a.tipe="HPP",
    (udf_saldomutasigl(a.kode_akun,@awal,@akhir)*-1),
    (udf_saldomutasigl(a.kode_akun,@awal,@akhir))) AS mutasi,

  (CASE a.subtipe
   WHEN "Pendapatan Usaha" THEN 1
   WHEN "HPP" THEN 2
   WHEN "Beban Usaha" THEN 3
   WHEN "Beban Adm dan Umum" THEN 4
   WHEN "Pendapatan Usaha Lain" THEN 5
   WHEN "Beban Usaha Lain" THEN 6
   WHEN "Pendapatan Lain-lain" THEN 7
   WHEN "Beban Lain-lain" THEN 8
   END) AS id

FROM tb_m_akun a
WHERE #a.aktif="Y" AND
  (a.tipe="Pendapatan" OR a.tipe ="Pendapatan Lain-lain" OR a.tipe="HPP"
   OR a.tipe="Beban" OR a.tipe="Beban Lain-lain")
-- and udf_saldomutasigl(a.kode_akun,@awal,@akhir) <> 0
-- group by a.no_akun
ORDER BY id, a.no_akun
) a    WHERE 
   `;
  if (params.param2 == 0) {
    conditions.push(`a.mutasi_bl<>0 or a.mutasi<>0`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  return dbEnt
    .query(setAwal, {
      replacements: {
        awal: params.param3,
      },
    })
    .then(() =>
      dbEnt.query(setAkhir, {
        replacements: {
          akhir: params.param4 + ' 23:59:59',
        },
      }),
    )
    .then(() => dbEnt.query(setAw))
    .then(() => dbEnt.query(setAk))
    .then(() => dbEnt.query(selectSql));
};

const quNK = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  const setPeriode = `set @tgl= :periode;`;
  selectSql = `
        SELECT *,
  balance-balance_bl AS selisih,
  IFNULL(((balance-balance_bl)/balance_bl)*100, 0) AS prosen 
FROM
(
SELECT kode_akun,aktif,tipe,no_akun,
   IF(IFNULL(tingkat,1)=1,nama_akun,
     IF(grp='Y',(CASE tingkat
                 WHEN 2 THEN CONCAT(SPACE(2),nama_akun)
                 WHEN 3 THEN CONCAT(SPACE(4),nama_akun)
                 WHEN 4 THEN CONCAT(SPACE(6),nama_akun)
                 ELSE CONCAT(SPACE(8),nama_akun) END),
                (CASE tingkat
                 WHEN 2 THEN CONCAT(SPACE(4),nama_akun)
                 WHEN 3 THEN CONCAT(SPACE(6),nama_akun)
                 WHEN 4 THEN CONCAT(SPACE(8),nama_akun)
                 ELSE CONCAT(SPACE(10),nama_akun) END))) 
   AS namaakun,
   tingkat,header,normal,
   udf_saldogl(kode_akun,@tgl - INTERVAL (DAYOFMONTH(@tgl)) DAY) AS balance_bl,
   udf_saldogl(kode_akun,@tgl) AS balance,
   CAST(@tgl AS DATETIME) AS tanggal,
   CAST((@tgl - INTERVAL (DAYOFMONTH(@tgl)) DAY) AS DATETIME) AS tanggal_bl
FROM tb_m_akun
ORDER BY no_akun
) A WHERE 
   `;
  if (params.param3) {
    conditions.push(`${params.param3}`);
  }
  if (params.param2 == 0) {
    conditions.push(`(ROUND(ABS(udf_saldogl(kode_akun,@tgl - INTERVAL (DAYOFMONTH(@tgl)) DAY)),0)>0 OR ROUND(ABS(udf_saldogl(kode_akun,@tgl)),0)>0) ${params.param4 ? `OR no_akun = "${params.param4}"` : ''}`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  return dbEnt
    .query(setPeriode, {
      replacements: {
        periode: params.param1,
      },
    })
    .then(() => dbEnt.query(selectSql));
};

const quLRSub = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql = `
  SELECT a.*,
  (IFNULL(a.LR_kotor,0)+IFNULL(a.LR_Usaha_lain,0)+IFNULL(a.LR_Luar_Usaha,0))AS "Laba Bersih"
FROM 
(SELECT a.tipe,a.no_akun,
   IF(IFNULL(a.tingkat,1)=1,a.nama_akun,
     IF(a.grp='Y',(CASE tingkat
                 WHEN 2 THEN CONCAT(SPACE(2),a.nama_akun)
                 WHEN 3 THEN CONCAT(SPACE(4),a.nama_akun)
                 WHEN 4 THEN CONCAT(SPACE(6),a.nama_akun)
                 ELSE CONCAT(SPACE(8),a.nama_akun) END),
                (CASE a.tingkat
                 WHEN 2 THEN CONCAT(SPACE(4),a.nama_akun)
                 WHEN 3 THEN CONCAT(SPACE(6),a.nama_akun)
                 WHEN 4 THEN CONCAT(SPACE(8),a.nama_akun)
                 ELSE CONCAT(SPACE(10),a.nama_akun) END)))
   AS namaakun,
   a.tingkat,a.header,a.normal,

   (SELECT (SUM(udf_saldomutasigl_sub(kode_akun, :awal, :akhir,"kode_jual", :kode_sub))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1)
        AS "Penjualan Bersih",

   (SELECT SUM(udf_saldomutasigl_sub(kode_akun, :awal, :akhir,"kode_jual", :kode_sub))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum")
        AND tingkat=1)
        AS "Jumlah BB Opp",

   ((SELECT (SUM(udf_saldomutasigl_sub(kode_akun, :awal, :akhir,"kode_jual", :kode_sub))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1)-
       (SELECT SUM(udf_saldomutasigl_sub(kode_akun, :awal, :akhir,"kode_jual", :kode_sub))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum")
        AND tingkat=1))
        AS "LR_Kotor",

   (SELECT (SUM(udf_saldomutasigl_sub(kode_akun, :awal, :akhir,"kode_jual", :kode_sub))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha Lain" OR subtipe="Beban Usaha Lain")
              AND tingkat=1)AS "LR_Usaha_Lain",

   (SELECT (SUM(udf_saldomutasigl_sub(kode_akun, :awal, :akhir,"kode_jual", :kode_sub))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Lain-Lain" OR subtipe="Beban Lain-Lain")
              AND tingkat=1)
        AS "LR_Luar_Usaha",

  IF(a.tipe="Pendapatan" OR a.tipe="Pendapatan Lain-lain" OR a.tipe="HPP",
    (udf_saldomutasigl_sub(a.kode_akun, :awal, :akhir,"kode_jual", :kode_sub)*-1),
    (udf_saldomutasigl_sub(a.kode_akun, :awal, :akhir,"kode_jual", :kode_sub))) AS mutasi,

  (CASE a.subtipe
   WHEN "Pendapatan Usaha" THEN 1
   WHEN "HPP" THEN 2
   WHEN "Beban Usaha" THEN 3
   WHEN "Beban Adm dan Umum" THEN 4
   WHEN "Pendapatan Usaha Lain" THEN 5
   WHEN "Beban Usaha Lain" THEN 6
   WHEN "Pendapatan Lain-lain" THEN 7
   WHEN "Beban Lain-lain" THEN 8
   END) AS id

FROM tb_m_akun a
WHERE a.aktif="Y" AND
  (a.tipe="Pendapatan" OR a.tipe ="Pendapatan Lain-lain" OR a.tipe="HPP"
   OR a.tipe="Beban" OR a.tipe="Beban Lain-lain")
ORDER BY id, a.no_akun
) a ${params.param4 == 0 ? 'WHERE a.mutasi<> 0' : ''}
  `;

  return dbEnt.query(selectSql, {
    replacements: {
      awal: params.param1,
      akhir: params.param2 + ' 23:59:59',
      kode_sub: params.param3,
    },
  });
};
module.exports = {
  quNeracaStandarActiva,
  quNeracaStandarPasiva,
  quLBStandarActiva,
  LaporanKeuanganLabaRugiStandar,
  LaporanKeuanganNeracaSkontro,
  LaporanKeuanganCashFlowNew,
  LaporanKeuanganCashFlow,
  quLRG,
  quLRK,
  quNK,
  quLRSub,
};
