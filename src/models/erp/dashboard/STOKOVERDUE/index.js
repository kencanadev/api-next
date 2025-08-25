const { initializeBranchConnections } = require('../../../../config/orm');
const {
  whereStrSQL,
  ansiReplaceText,
  whereStr,
  vtLocate,
  applyIndexFieldNames,
  vtSetFilter,
  validateAndConvertValue,
} = require('../../../../lib');

const quDetail = async (dbEnt, where) => {
  try {
    let query = `#quDetail
SELECT *,qty_jual*berat_item AS berat_jual
from (
SELECT a.*,
  udf_berat_item(a.kode_item,0) AS berat_item,
  IFNULL((
  SELECT SUM(d.qty_std)
  FROM tb_d_fj d 
  LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj
  LEFT JOIN tb_m_sj mj ON mj.kode_sj=d.kode_sj
  WHERE m.tgl_fj BETWEEN a.tgl_data AND ADDDATE(a.tgl_data, INTERVAL 1 WEEK)
    AND d.kode_item=a.kode_item
    AND (mj.kode_gudang=a.kode_gudang OR mj.kode_gudang IS NULL)
  ),0) AS qty_jual,
  IFNULL((
  SELECT SUM(d.jumlah_mu) 
  FROM tb_d_fj d 
  LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj
  LEFT JOIN tb_m_sj mj ON mj.kode_sj=d.kode_sj
  WHERE m.tgl_fj BETWEEN a.tgl_data AND ADDDATE(a.tgl_data, INTERVAL 1 WEEK)
    AND d.kode_item=a.kode_item
    AND (mj.kode_gudang=a.kode_gudang OR mj.kode_gudang IS NULL)
  ),0) AS nilai_jual 
FROM (
SELECT a.kode_gudang,a.kode_item,a.tgl_data,a.id,
  #IFNULL(j.produk,'NON BESI') AS produk,
  IF(IFNULL(i.kustom7,'NON BESI')='BESI','BESI','NON BESI') AS produk,
  g.nama_gudang,
  IF((LEFT(g.nama_gudang,2)='GD'),'1',
  IF((LEFT(g.nama_gudang,2)='GU'),'2',
  IF((LEFT(g.nama_gudang,2)='GB'),'3','3'))) AS jenis, 
  IF(LEFT(g.nama_gudang,2)='GD','PABRIK',
  IF(LEFT(g.nama_gudang,2)='GU','CABANG',
  IF(LEFT(g.nama_gudang,2)='GB','BS',''))) AS gudang,
  i.no_item,i.nama_item,a.tgl_masuk,a.dok,a.no_dokumen,a.umur,a.batas,a.stok,a.stok_od,a.berat_od,a.hpp,a.nilai_od,a.keterangan 
FROM tb_stok_overdue a
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
LEFT JOIN tb_d_insentif_jenis j ON j.grp=i.grp AND j.kelompok=i.kustom10
#WHR#
) a
ORDER BY tgl_data,jenis,nama_gudang,no_item,nama_item,tgl_masuk
) a
`;
    if (where === null) {
      query = ansiReplaceText(query, '#WHR#', 'WHERE FALSE');
    } else {
      query = ansiReplaceText(query, '#WHR#', 'WHERE ' + where);
    }

    return dbEnt.query(query);
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const quListTgl = async (dbEnt, where) => {
  try {
    let query = `#quListTgl
SELECT DISTINCT tgl_data FROM
(
SELECT a.*,
  IFNULL((
  SELECT SUM(d.qty_std)
  FROM tb_d_fj d 
  LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj
  LEFT JOIN tb_m_sj mj ON mj.kode_sj=d.kode_sj
  WHERE m.tgl_fj BETWEEN a.tgl_data AND ADDDATE(a.tgl_data, INTERVAL 1 WEEK)
    AND d.kode_item=a.kode_item
    AND (mj.kode_gudang=a.kode_gudang OR mj.kode_gudang IS NULL)
  ),0) AS qty_jual,
  IFNULL((
  SELECT SUM(d.jumlah_mu) 
  FROM tb_d_fj d 
  LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj
  LEFT JOIN tb_m_sj mj ON mj.kode_sj=d.kode_sj
  WHERE m.tgl_fj BETWEEN a.tgl_data AND ADDDATE(a.tgl_data, INTERVAL 1 WEEK)
    AND d.kode_item=a.kode_item
    AND (mj.kode_gudang=a.kode_gudang OR mj.kode_gudang IS NULL)
  ),0) AS nilai_jual 
FROM (
SELECT a.kode_gudang,a.kode_item,a.tgl_data,a.id,
  #IFNULL(j.produk,'NON BESI') AS produk,
  IF(IFNULL(i.kustom7,'NON BESI')='BESI','BESI','NON BESI') AS produk,
  g.nama_gudang,
  IF((LEFT(g.nama_gudang,2)='GD'),'1',
  IF((LEFT(g.nama_gudang,2)='GU'),'2',
  IF((LEFT(g.nama_gudang,2)='GB'),'3','3'))) AS jenis, 
  IF(LEFT(g.nama_gudang,2)='GD','PABRIK',
  IF(LEFT(g.nama_gudang,2)='GU','CABANG',
  IF(LEFT(g.nama_gudang,2)='GB','BS',''))) AS gudang,
  i.no_item,i.nama_item,a.tgl_masuk,a.dok,a.no_dokumen,a.umur,a.batas,a.stok_od,a.berat_od,a.hpp,a.nilai_od,a.keterangan 
FROM tb_stok_overdue a
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
LEFT JOIN tb_d_insentif_jenis j ON j.grp=i.grp AND j.kelompok=i.kustom10
#WHR#
) a
ORDER BY tgl_data,jenis,nama_gudang,no_item,nama_item,tgl_masuk
) AS tgl_data`;
    if (where === null) {
      query = ansiReplaceText(query, '#WHR#', 'WHERE FALSE');
    } else {
      query = ansiReplaceText(query, '#WHR#', 'WHERE ' + where);
    }

    return dbEnt.query(query);
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const generateParameterStokOverdue = async (params) => {
  let conditions = [];
  if (params.param2 !== 'all') {
    conditions.push(`FIND_IN_SET(YEAR(a.tgl_data), "${params.param2}")`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`MONTH(a.tgl_data) = '${params.param3}'`);
  }
  if (params.param4 !== 'all') {
    const gdField = params.param4.split(';');
    const gudang = gdField.map((code) => `g.nama_gudang = "${code}"`).join(' OR ');
    conditions.push(`((${gudang}))`);
  }
  const umurStr = [
    '(a.umur BETWEEN 30 AND 45)',
    '(a.umur BETWEEN 46 AND 60)',
    '(a.umur BETWEEN 61 AND 75)',
    '(a.umur BETWEEN 76 AND 90)',
    '(a.umur > 90)',
  ];

  if (params.param5 !== 'all') {
    const umurStok = params.param5.split(';');
    const umurFilter = umurStok.map((index) => umurStr[parseInt(index, 10)]).filter(Boolean);

    if (umurFilter.length > 0) {
      whereUmurSTR = '(' + umurFilter.join(' OR ') + ')';
    }
    conditions.push(whereUmurSTR);
  }
  if (params.param6 == 1) {
    conditions.push(`(IF(IFNULL(i.kustom7,"NON BESI")="BESI","BESI","NON BESI")="BESI")`);
  } else if (params.param6 == 2) {
    conditions.push(`(IF(IFNULL(i.kustom7,"NON BESI")="BESI","BESI","NON BESI")<>"BESI")`);
  } else {
    conditions.push(`TRUE`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`(i.no_item LIKE "${params.param7}%")`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`(i.nama_item LIKE "${params.param8}%")`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`(i.grp LIKE "${params.param9}%")`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`(i.kustom10 LIKE "${params.param10}%")`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`(i.kustom4 LIKE "${params.param11}%")`);
  }
  if (conditions.length > 0) {
    return conditions.join(' AND ');
  } else {
    return null;
  }
};

const buDetailRefreshClick = async (ent, params) => {
  try {
    let vtStokOD = [];
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
    const conditions = await generateParameterStokOverdue(params);
    if (params.param12 !== 'HEADER') {
      let variable = {
        bln: '',
        FilterJual: '',
        nStok1: 0.0,
        nOD1: 0.0,
        nJual1: 0.0,
        vnStok1: 0.0,
        vnOD1: 0.0,
        vnJual1: 0.0,
        nStok2: 0.0,
        nOD2: 0.0,
        nJual2: 0.0,
        vnStok2: 0.0,
        vnOD2: 0.0,
        vnJual2: 0.0,
        nStok3: 0.0,
        nOD3: 0.0,
        nJual3: 0.0,
        vnStok3: 0.0,
        vnOD3: 0.0,
        vnJual3: 0.0,
        nStok4: 0.0,
        nOD4: 0.0,
        nJual4: 0.0,
        vnStok4: 0.0,
        vnOD4: 0.0,
        vnJual4: 0.0,
        nStok5: 0.0,
        nOD5: 0.0,
        nJual5: 0.0,
        vnStok5: 0.0,
        vnOD5: 0.0,
        vnJual5: 0.0,
        nStok6: 0.0,
        nOD6: 0.0,
        nJual6: 0.0,
        vnStok6: 0.0,
        vnOD6: 0.0,
        vnJual6: 0.0,
        sGudang: '',
        i: 0,
        tgl1: '',
        tgl2: '',
        m: 0,
        jum: 0,
      };
      await quDetail(dbEnt, null);
      await quListTgl(dbEnt, null);

      const [DetailRes] = await quDetail(dbEnt, conditions);
      const [ListTglRes] = await quListTgl(dbEnt, conditions);
      if (DetailRes.length > 0) {
        variable.jum = 0;
        variable.m = 0;

        for (const tgl of ListTglRes) {
          variable.m += 1;
          variable.jum += 1;

          // Filter DetailRes berdasarkan tgl_data
          const filteredDetails = DetailRes.filter(
            (detail) =>
              detail.tgl_data &&
              new Date(detail.tgl_data).toISOString().split('T')[0] ===
                new Date(tgl.tgl_data).toISOString().split('T')[0],
          );

          if (variable.m === 1) {
            variable.FilterJual = '';
            for (const detail of filteredDetails) {
              const record = {
                kode_gudang: detail.kode_gudang || '',
                kode_item: detail.kode_item || '',
                tgl_data: detail.tgl_data ? new Date(detail.tgl_data).toISOString().split('T')[0] : null,
                id: detail.id || '',
                produk: detail.produk || '',
                nama_gudang: detail.nama_gudang || '',
                gudang: detail.gudang || '',
                no_item: detail.no_item || '',
                nama_item: detail.nama_item || '',
                tgl_masuk: detail.tgl_masuk ? new Date(detail.tgl_masuk).toISOString().split('T')[0] : null,
                dok: detail.dok || '',
                no_dokumen: detail.no_dokumen || '',
                batas: detail.batas || 0,
                [`umur_m${variable.m}`]: detail.umur || 0,
                [`stok_od_m${variable.m}`]: detail.stok_od || 0,
                [`berat_od_m${variable.m}`]: detail.berat_od || 0,
                [`hpp_m${variable.m}`]: detail.hpp || 0,
                [`nilai_od_m${variable.m}`]: detail.nilai_od || 0,
                [`keterangan_m${variable.m}`]: detail.keterangan || '',
                [`tgl_data_m${variable.m}`]: detail.tgl_data
                  ? new Date(detail.tgl_data).toISOString().split('T')[0]
                  : null,
              };

              const currentFilterJual = `${detail.kode_gudang}${detail.kode_item}`;
              if (variable.FilterJual !== currentFilterJual) {
                record[`qty_jual_m${variable.m}`] = detail.qty_jual || 0;
                record[`berat_jual_m${variable.m}`] = detail.berat_jual || 0;
                record[`nilai_jual_m${variable.m}`] = detail.nilai_jual || 0;
                record[`stok${variable.m}`] = detail.stok || 0;
                variable.FilterJual = currentFilterJual;
              } else {
                record[`qty_jual_m${variable.m}`] = 0;
                record[`berat_jual_m${variable.m}`] = 0;
                record[`nilai_jual_m${variable.m}`] = 0;
                record[`stok${variable.m}`] = 0;
              }

              vtStokOD.push(record);
            }
          } else {
            variable.FilterJual = '';
            for (const detail of filteredDetails) {
              const filterKey = `${detail.kode_gudang}_${detail.kode_item}_${detail.no_dokumen}`;
              let existingRecord = vtStokOD.find(
                (r) =>
                  r.kode_gudang === detail.kode_gudang &&
                  r.kode_item === detail.kode_item &&
                  r.no_dokumen === detail.no_dokumen,
              );

              if (!existingRecord) {
                const record = {
                  kode_gudang: detail.kode_gudang || '',
                  kode_item: detail.kode_item || '',
                  tgl_data: detail.tgl_data ? new Date(detail.tgl_data).toISOString().split('T')[0] : null,
                  id: detail.id || '',
                  produk: detail.produk || '',
                  nama_gudang: detail.nama_gudang || '',
                  gudang: detail.gudang || '',
                  no_item: detail.no_item || '',
                  nama_item: detail.nama_item || '',
                  tgl_masuk: detail.tgl_masuk ? new Date(detail.tgl_masuk).toISOString().split('T')[0] : null,
                  dok: detail.dok || '',
                  no_dokumen: detail.no_dokumen || '',
                  batas: detail.batas || 0,
                  [`umur_m1`]: detail.umur || 0,
                  [`stok_od_m1`]: detail.stok_od || 0,
                  [`berat_od_m1`]: detail.berat_od || 0,
                  [`hpp_m1`]: detail.hpp || 0,
                  [`nilai_od_m1`]: detail.nilai_od || 0,
                  [`keterangan_m1`]: detail.keterangan || '',
                  [`tgl_data_m1`]: detail.tgl_data ? new Date(detail.tgl_data).toISOString().split('T')[0] : null,
                };

                const currentFilterJual = `${detail.kode_gudang}${detail.kode_item}`;
                if (variable.FilterJual !== currentFilterJual) {
                  record[`qty_jual_m1`] = detail.qty_jual || 0;
                  record[`berat_jual_m1`] = detail.berat_jual || 0;
                  record[`nilai_jual_m1`] = detail.nilai_jual || 0;
                  record[`stok1`] = detail.stok || 0;
                  variable.FilterJual = currentFilterJual;
                } else {
                  record[`qty_jual_m1`] = 0;
                  record[`berat_jual_m1`] = 0;
                  record[`nilai_jual_m1`] = 0;
                  record[`stok1`] = detail.stok || 0;
                }

                vtStokOD.push(record);
                existingRecord = record;
              }

              existingRecord[`umur_m${variable.m}`] = detail.umur || 0;
              existingRecord[`stok_od_m${variable.m}`] = detail.stok_od || 0;
              existingRecord[`berat_od_m${variable.m}`] = detail.berat_od || 0;
              existingRecord[`hpp_m${variable.m}`] = detail.hpp || 0;
              existingRecord[`nilai_od_m${variable.m}`] = detail.nilai_od || 0;
              existingRecord[`keterangan_m${variable.m}`] = detail.keterangan || '';
              existingRecord[`tgl_data_m${variable.m}`] = detail.tgl_data
                ? new Date(detail.tgl_data).toISOString().split('T')[0]
                : null;

              const currentFilterJual = `${detail.kode_gudang}${detail.kode_item}`;
              if (variable.FilterJual !== currentFilterJual) {
                existingRecord[`qty_jual_m${variable.m}`] = detail.qty_jual || 0;
                existingRecord[`berat_jual_m${variable.m}`] = detail.berat_jual || 0;
                existingRecord[`nilai_jual_m${variable.m}`] = detail.nilai_jual || 0;
                existingRecord[`stok${variable.m}`] = detail.stok || 0;
                variable.FilterJual = currentFilterJual;
              } else {
                existingRecord[`qty_jual_m${variable.m}`] = 0;
                existingRecord[`berat_jual_m${variable.m}`] = 0;
                existingRecord[`nilai_jual_m${variable.m}`] = 0;
                existingRecord[`stok${variable.m}`] = 0;
              }
            }
          }
        }
      }
      return vtStokOD;
    } else {
      const [ListTglRes] = await quListTgl(dbEnt, conditions);
      return ListTglRes;
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const dataQuList = async (dbEnt, params) => {
  try {
    const tahun = `SET @tahun = :tahun;`;
    const bulan = `SET @bulan = :bulan;`;
    const tgl_awal = `SET @tgl_awal=ADDDATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01"), INTERVAL -1 SECOND);`;
    const tgl_akhir = `SET @tgl_akhir=CONCAT(LAST_DAY(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01"))," 23:59:59");`;
    const query = `SELECT @tgl_awal AS awal,@tgl_akhir AS akhir, udf_WeekOfMonth(@tgl_akhir) AS minggu`;
    await dbEnt.query(tahun, {
      replacements: { tahun: params.param1 },
    });
    await dbEnt.query(bulan, {
      replacements: { bulan: params.param2 },
    });
    await dbEnt.query(tgl_awal);
    await dbEnt.query(tgl_akhir);
    return dbEnt.query(query);
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error ?? error.original}`);
  }
};
const quSales = async (dbEnt, params) => {
  try {
    const tahun = `SET @tahun = :tahun;`;
    const bulan = `SET @bulan = :bulan;`;
    const tgl_awal = `SET @tgl_awal=DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')); `;
    const tgl_akhir = `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`;
    const kode_item = `SET @kode_item=:kode_item;`;
    const kode_gudang = `SET @kode_gudang=:kode_gudang; `;
    const query = `SELECT 
  SUM(a.qty) AS qty,
  SUM(a.berat) AS berat,
  SUM(a.nilai) AS nilai,
  SUM(IF(a.minggu=1,a.qty,0)) AS qty1,
  SUM(IF(a.minggu=1,a.berat,0)) AS berat1,
  SUM(IF(a.minggu=1,a.nilai,0)) AS nilai1,
  SUM(IF(a.minggu=2,a.qty,0)) AS qty2,
  SUM(IF(a.minggu=2,a.berat,0)) AS berat2,
  SUM(IF(a.minggu=2,a.nilai,0)) AS nilai2,
  SUM(IF(a.minggu=3,a.qty,0)) AS qty3,
  SUM(IF(a.minggu=3,a.berat,0)) AS berat3,
  SUM(IF(a.minggu=3,a.nilai,0)) AS nilai3,
  SUM(IF(a.minggu=4,a.qty,0)) AS qty4,
  SUM(IF(a.minggu=4,a.berat,0)) AS berat4,
  SUM(IF(a.minggu=4,a.nilai,0)) AS nilai4,
  SUM(IF(a.minggu=5,a.qty,0)) AS qty5,
  SUM(IF(a.minggu=5,a.berat,0)) AS berat5,
  SUM(IF(a.minggu=5,a.nilai,0)) AS nilai5,
  SUM(IF(a.minggu=6,a.qty,0)) AS qty6,
  SUM(IF(a.minggu=6,a.berat,0)) AS berat6,
  SUM(IF(a.minggu=6,a.nilai,0)) AS nilai6
FROM (
SELECT a.minggu,s.nama_sales,
  SUM(a.qty_std) AS qty,
  SUM(a.qty_std*a.berat) AS berat,
  SUM(a.jumlah_mu) AS nilai
FROM (
SELECT 
  CAST(udf_WeekOfMonth(m.tgl_fj) AS CHAR(1)) AS minggu,
  m.kode_penjual,m.kode_cust,d.qty_std,
  CAST(
    udf_berat_item(d.kode_item,0)
  *d.qty_std AS DECIMAL(16,2)) AS berat,   
  d.jumlah_mu
FROM tb_d_fj d
LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj
LEFT JOIN tb_m_sj mj ON mj.kode_sj=d.kode_sj
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
WHERE m.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir
  AND d.kode_item = @kode_item
  AND (mj.kode_gudang = @kode_gudang) # OR mj.kode_gudang IS NULL)
) a
LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
LEFT JOIN tb_m_sales s ON s.kode_sales=a.kode_penjual
#WHR#
GROUP BY a.minggu,a.kode_penjual
ORDER BY a.minggu,s.nama_sales
) a

`;
    await dbEnt.query(tahun, {
      replacements: { tahun: params.param1 },
    });
    await dbEnt.query(bulan, {
      replacements: { bulan: params.param2 },
    });
    await dbEnt.query(tgl_awal);
    await dbEnt.query(tgl_akhir);
    await dbEnt.query(kode_item, {
      replacements: { kode_item: params.param3 },
    });
    await dbEnt.query(kode_gudang, {
      replacements: { kode_gudang: params.param4 },
    });
    return dbEnt.query(query);
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error ?? error.original}`);
  }
};
const quData = async (dbEnt, where, tanggal) => {
  try {
    const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
    const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
    const _tanggal = `SET @_tanggal = :tanggal;`;
    const _periode = `SET @_periode = udf_getperiode(@_tanggal);`;
    const _awal = `SET @_awal    = (SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@_periode LIMIT 1);`;
    const _akhir = `SET @_akhir   = @_tanggal;`;
    // #Inisialisasi =======================
    const _id = `SET @_id  = 0;`;
    const _id2 = `SET @_id2 = 0;`;
    const _id3 = `SET @_id3 = 0;`;
    const _stok1 = `SET @_stok1 = 0.0000;`;
    const _stok2 = `SET @_stok2 = 0.0000;`;
    const _umur_gd = `SET @_umur_gd = 90;`;
    const _umur_gu = `SET @_umur_gu = 90;`;
    const _umur_gb = `SET @_umur_gb = 150;`;
    let query = `SELECT *
FROM
(
SELECT 
  kode_gudang,nama_gudang,gudang,kode_item,no_item,nama_item,grp,kustom10,kustom4,produk,
  berat,DATE(@_tanggal) AS tgl_data,batas,stok,umur,hpp,
  overdue AS stok_od, overdue*berat AS berat_od, overdue*hpp AS nilai_od,
  qty AS qty_stok, qty*berat AS berat_stok, qty*hpp AS nilai_stok 
FROM (
SELECT *, 
  ROUND(IF(umur>=batas,stok2,0),4) AS overdue
FROM (
SELECT *, 
  ROUND(IF(id2<>id3,@_stok1:=LEAST(stok,qty),IF(@_stok2<0,@_stok1:=0,LEAST(@_stok1:=@_stok2,qty))),4) AS stok2,
  ROUND(IF(id2<>id3,@_stok2:=stok-qty,@_stok2:=@_stok1-qty),4) AS stok3
FROM (
SELECT *, 
  IF(@_id2=0,@_id3:=0,@_id3:=@_id2) AS id2, @_id2:=id AS id3
FROM (
SELECT a.*,
  t.tgl,t.dok,t.no_dokumen,t.id_dokumen,TIMESTAMPDIFF(DAY,t.tgl,@_akhir) AS umur,
  ROUND(t.qty,4) AS qty
FROM (
SELECT a.*,
  udf_hppgudang(a.kode_item,@_akhir,a.kode_gudang) AS hpp
FROM
(
SELECT g.kode_gudang,g.nama_gudang,i.kode_item,i.no_item,i.nama_item, 
  i.grp, i.kustom10, kustom4,
  IF(IFNULL(i.kustom7,'NON BESI')='BESI','BESI','NON BESI') AS produk,
  IF((LEFT(g.nama_gudang,2)='GD'),'PABRIK',
  IF((LEFT(g.nama_gudang,2)='GU'),'CABANG',
  IF((LEFT(g.nama_gudang,2)='GB'),'BS',''))) AS gudang,    
  IF((LEFT(g.nama_gudang,2)='GD'),'1',
  IF((LEFT(g.nama_gudang,2)='GU'),'2',
  IF((LEFT(g.nama_gudang,2)='GB'),'3','3'))) AS jenis,     
  IF((LEFT(g.nama_gudang,2)='GD'),@_umur_gd,
  IF((LEFT(g.nama_gudang,2)='GU'),@_umur_gu,
  IF((LEFT(g.nama_gudang,2)='GB'),@_umur_gb,@_umur_gu))) AS batas, 
  (@_id:=@_id+1) AS id,
  CAST(
    IF(IFNULL(i.tebal,0)>0 AND IFNULL(i.panjang,0)>0, 
       IFNULL(i.tebal,0)*IFNULL(i.tebal,0)*0.006165*IFNULL(i.panjang,0),IFNULL(i.berat,0))
  AS DECIMAL(16,2)) AS berat,     
  ROUND(
    IFNULL(
     (SELECT SUM(IFNULL(s.awal,0)+IFNULL(s.pb,0)+IFNULL(s.psb,0)+IFNULL(s.kb,0)+
                 IFNULL(s.mb,0)+IFNULL(s.tb,0)+IFNULL(s.sj,0)+IFNULL(s.rbb,0)+IFNULL(s.ps,0))
      FROM tb_stok  s
      WHERE  (s.periode=@_periode) AND (s.kode_item=i.kode_item) AND (s.kode_gudang=g.kode_gudang)
     ),0) +
     IFNULL(pb.qty,0) + IFNULL(kb.qty,0) + IFNULL(mb.qty,0) + IFNULL(mbp.qty,0) +
     IFNULL(sb.qty,0) + IFNULL(sj.qty,0) + IFNULL(mpb.qty,0) + IFNULL(tb.qty,0) + IFNULL(ps.qty,0)     
   ,4) AS stok        
FROM tb_m_item i
LEFT JOIN tb_m_gudang g ON (g.aktif='Y') 

  # Filter untuk gudang yang ditampilkan = Gudang Pabrik, Utama , BS
  AND (LEFT(g.nama_gudang,2)='GD' OR LEFT(g.nama_gudang,2)='GU' OR LEFT(g.nama_gudang,2)='GB')
  AND (IFNULL(g.kpi,'Y')='Y')

LEFT JOIN
 #Penerimaan Barang
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)) AS qty               
                FROM tb_d_lpb d
		LEFT JOIN tb_m_lpb m ON m.kode_lpb=d.kode_lpb
		WHERE (m.tgl_lpb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) pb ON pb.kode_item=i.kode_item AND pb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Kerusakan Barang                   
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)*-1) AS qty                   
                FROM tb_d_lkb d
		LEFT JOIN tb_m_lkb m ON m.kode_lkb=d.kode_lkb
		WHERE (m.tgl_lkb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) kb ON kb.kode_item=i.kode_item AND kb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Mutasi Barang Keluar -                   
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)*-1) AS qty 
                FROM tb_d_mb d
	        LEFT JOIN tb_m_mb m ON m.kode_mb=d.kode_mb
	        WHERE (m.tgl_mb  BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang  
 ) mb ON mb.kode_item=i.kode_item AND mb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Mutasi Barang Masuk +
 (SELECT d.kode_item,m.kode_tujuan,SUM(IFNULL(d.qty_std,0)) AS qty 
                FROM tb_d_mb d
	        LEFT JOIN tb_m_mb m ON m.kode_mb=d.kode_mb
	        WHERE (m.tgl_mb  BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_tujuan  
 ) mbp ON mbp.kode_item=i.kode_item AND mbp.kode_tujuan=g.kode_gudang
LEFT JOIN 
 #Perubahan Status Barang
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)) AS qty                      
                FROM tb_d_lpsb d
		LEFT JOIN tb_m_lpsb m ON m.kode_lpsb=d.kode_lpsb
		WHERE (m.tgl_lpsb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) sb ON sb.kode_item=i.kode_item AND sb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Surat Jalan
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)*-1) AS qty                            
                FROM tb_d_sj d
		LEFT JOIN tb_m_sj m ON m.kode_sj=d.kode_sj		
		WHERE (m.tgl_sj BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) sj ON sj.kode_item=i.kode_item AND sj.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Memo Pengembalian Barang
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)*-1) AS qty                 
                FROM tb_d_mpb d
		LEFT JOIN tb_m_mpb m ON m.kode_mpb=d.kode_mpb
		WHERE (m.tgl_mpb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) mpb ON mpb.kode_item=i.kode_item AND mpb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Tanda Terima Barang
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)) AS qty                  
                FROM tb_d_ttb d
		LEFT JOIN tb_m_ttb m ON m.kode_ttb=d.kode_ttb
		WHERE (m.tgl_ttb BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang   
 ) tb ON tb.kode_item=i.kode_item AND tb.kode_gudang=g.kode_gudang
LEFT JOIN 
 #Penyesuaian Stok
 (SELECT d.kode_item,m.kode_gudang,SUM(IFNULL(d.qty_std,0)) AS qty 
                FROM tb_d_ps d
		LEFT JOIN tb_m_ps m ON m.kode_ps=d.kode_ps
		WHERE (m.tgl_ps BETWEEN @_awal AND @_akhir)
                GROUP BY d.kode_item,m.kode_gudang  
 ) ps ON ps.kode_item=i.kode_item AND ps.kode_gudang=g.kode_gudang

WHERE (i.tipe = 'Persediaan') AND ('Y' = 'Y') 

HAVING stok > 0
) a
) a
LEFT JOIN
 #Transaksi pemasukan barang
 (SELECT d.kode_item,DATE(m.tgl_lpb) AS tgl,'PB' AS dok,
         m.no_lpb AS no_dokumen,d.id_lpb AS id_dokumen,IFNULL(d.qty_std,0) AS qty               
    FROM tb_d_lpb d
    LEFT JOIN tb_m_lpb m ON m.kode_lpb=d.kode_lpb
    WHERE (m.tgl_lpb <= @_akhir)
  UNION ALL
  SELECT d.kode_item,DATE(m.tgl_ps) AS tgl,'PS' AS dok,
         m.no_ps AS no_dokumen,d.id_ps AS id_dokumen,IFNULL(d.qty_std,0) AS qty 
    FROM tb_d_ps d
    LEFT JOIN tb_m_ps m ON m.kode_ps=d.kode_ps
    WHERE (m.tgl_ps <= @_akhir) AND (IFNULL(d.qty_std,0)>0)
  ORDER BY kode_item   
 ) t ON t.kode_item=a.kode_item 
ORDER BY a.nama_gudang,a.nama_item,t.tgl DESC,t.no_dokumen,t.id_dokumen
) a
) a
) a
) a
WHERE (overdue>0) 
ORDER BY jenis,nama_gudang,no_item,nama_item,umur,no_dokumen,id_dokumen
) a
#WHR#
ORDER BY umur`;
    await dbEnt.query(Collation_Connection);
    await dbEnt.query(SQL_WARNINGS);
    await dbEnt.query(_tanggal, {
      replacements: {
        tanggal: tanggal,
      },
    });
    await dbEnt.query(_periode);
    await dbEnt.query(_awal);
    await dbEnt.query(_akhir);
    await dbEnt.query(_id);
    await dbEnt.query(_id2);
    await dbEnt.query(_id3);
    await dbEnt.query(_stok1);
    await dbEnt.query(_stok2);
    await dbEnt.query(_umur_gd);
    await dbEnt.query(_umur_gu);
    await dbEnt.query(_umur_gb);
    query = ansiReplaceText(query, '#WHR#', ' WHERE ' + where);
    return dbEnt.query(query);
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error ?? error.original}`);
  }
};
const buDetailRefreshRekapClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const persales = params.param3 == 1 ? true : false;
  const perminggu = params.param4 == 1 ? true : false;
  let conditions = ['TRUE'];
  let whereStr = '';
  if (params.param9 !== 'all') {
    conditions.push(`(a.no_item LIKE "${params.param9}%")`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`(a.nama_item LIKE "${params.param10}%")`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`(a.grp LIKE "${params.param11}%")`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`(a.kustom10 LIKE "${params.param12}%")`);
  }
  if (params.param13 !== 'all') {
    conditions.push(`(a.kustom4 LIKE "${params.param13}%")`);
  }
  if (params.param6 !== 'all') {
    const gdField = params.param6.split(';');
    const gudang = gdField.map((code) => `a.nama_gudang = "${code}"`).join(' OR ');
    conditions.push(`((${gudang}))`);
  }
  const umurStr = [
    '(a.umur BETWEEN 30 AND 45)',
    '(a.umur BETWEEN 46 AND 60)',
    '(a.umur BETWEEN 61 AND 75)',
    '(a.umur BETWEEN 76 AND 90)',
    '(a.umur > 90)',
  ];

  if (params.param7 !== 'all') {
    const umurStok = params.param7.split(';');
    const umurFilter = umurStok.map((index) => umurStr[parseInt(index, 10)]).filter(Boolean);
    let whereUmurSTR = '';
    if (umurFilter.length > 0) {
      whereUmurSTR = '(' + umurFilter.join(' OR ') + ')';
    }
    conditions.push(whereUmurSTR);
  }
  if (params.param8 === 1) {
    conditions.push('(a.produk="BESI")');
  } else if (params.param8 === 2) {
    conditions.push('(a.produk<>"BESI")');
  } else {
    conditions.push('TRUE');
  }
  if (conditions.length > 0) {
    whereStr = conditions.join(' AND ');
  } else {
    whereStr = null;
  }
  const [dataQulistRes] = await dataQuList(dbEnt, {
    param1: params.param1,
    param2: params.param2,
  });
  const { awal, akhir, minggu } = dataQulistRes[0];
  const fieldDefs = {
    kode_gudang: { type: 'string', length: 12 },
    kode_item: { type: 'string', length: 12 },
    line_color: { type: 'number' },
    line_umur: { type: 'number' },
    line: { type: 'number' },
    id: { type: 'number' },
    num: { type: 'number' },
    nama_gudang: { type: 'string', length: 35 },
    gudang: { type: 'string', length: 6 },
    no_item: { type: 'string', length: 35 },
    nama_item: { type: 'string', length: 50 },
    produk: { type: 'string', length: 50 },
    umur: { type: 'number' },
    hpp: { type: 'number' },
    qty_stok: { type: 'number' },
    berat_stok: { type: 'number' },
    nilai_stok: { type: 'number' },
    qty_awal: { type: 'number' },
    berat_awal: { type: 'number' },
    nilai_awal: { type: 'number' },
    qty_akhir: { type: 'number' },
    berat_akhir: { type: 'number' },
    nilai_akhir: { type: 'number' },
    qty_jual: { type: 'number' },
    berat_jual: { type: 'number' },
    nilai_jual: { type: 'number' },
    target: { type: 'number' },
  };
  if (perminggu) {
    for (let i = 1; i <= minggu; i++) {
      fieldDefs[`qty_jual_${i}`] = { type: 'number' };
      fieldDefs[`berat_jual_${i}`] = { type: 'number' };
      fieldDefs[`nilai_jual_${i}`] = { type: 'number' };
      fieldDefs[`persen_jual_${i}`] = { type: 'number' };
    }
  }

  if (persales) {
    fieldDefs.nama_sales = { type: 'string', length: 40 };
    fieldDefs.qty_sl = { type: 'number' };
    fieldDefs.berat_sl = { type: 'number' };
    fieldDefs.nilai_sl = { type: 'number' };
    if (perminggu) {
      for (let i = 1; i <= minggu; i++) {
        fieldDefs[`qty_sl_${i}`] = { type: 'number' };
        fieldDefs[`berat_sl_${i}`] = { type: 'number' };
        fieldDefs[`nilai_sl_${i}`] = { type: 'number' };
        fieldDefs[`persen_sl_${i}`] = { type: 'number' };
      }
    }
  }

  const vtData = [];
  const [quDataResAkhir] = await quData(dbEnt, whereStr, akhir.toString('utf8'));

  quDataResAkhir.forEach((row) => {
    const record = {};
    for (const [field, def] of Object.entries(fieldDefs)) {
      record[field] = validateAndConvertValue(field, row[field] || null, def);
    }
    record.kode_gudang = row.kode_gudang;
    record.kode_item = row.kode_item;
    record.line_color = 0;
    record.line_umur = row.umur;
    record.line = 0;
    record.id = 0;
    record.num = 0;
    record.nama_gudang = row.nama_gudang;
    record.gudang = row.gudang;
    record.no_item = row.no_item;
    record.nama_item = row.nama_item;
    record.produk = row.produk;
    record.umur = row.umur;
    record.hpp = row.hpp;
    record.qty_stok = row.qty_stok;
    record.berat_stok = row.berat_stok;
    record.nilai_stok = row.nilai_stok;
    record.qty_awal = 0;
    record.berat_awal = 0;
    record.nilai_awal = 0;
    record.qty_akhir = row.stok_od;
    record.berat_akhir = row.berat_od;
    record.nilai_akhir = row.nilai_od;
    record.qty_jual = 0;
    record.berat_jual = 0;
    record.nilai_jual = 0;
    record.target = 0;
    vtData.push(record);
  });
  const [quDataResAwal] = await quData(dbEnt, whereStr, awal.toString('utf8'));

  quDataResAwal.forEach((row) => {
    const existing = vtData.find((d) => d.kode_gudang === row.kode_gudang && d.kode_item === row.kode_item);
    console.log('row : ', row);
    if (existing) {
      existing.qty_stok = validateAndConvertValue('qty_stok', row.qty_stok || null, fieldDefs.qty_stok);
      existing.berat_stok = validateAndConvertValue('berat_stok', row.berat_stok || null, fieldDefs.berat_stok);
      existing.nilai_stok = validateAndConvertValue('nilai_stok', row.nilai_stok || null, fieldDefs.nilai_stok);
      existing.qty_awal = validateAndConvertValue('qty_awal', row.stok_od || null, fieldDefs.qty_awal);
      existing.berat_awal = validateAndConvertValue('berat_awal', row.berat_od || null, fieldDefs.berat_awal);
      existing.nilai_awal = validateAndConvertValue('nilai_awal', row.nilai_od || null, fieldDefs.nilai_awal);
      existing.target =
        params.param5 === 0 ? row.stok_od : params.param5 === 1 ? row.berat_od : params.param5 === 2 ? row.nilai_od : 0;
    } else {
      const record = {};
      for (const [field, def] of Object.entries(fieldDefs)) {
        record[field] = validateAndConvertValue(field, row[field] || null, def);
      }
      record.kode_gudang = row.kode_gudang;
      record.kode_item = row.kode_item;
      record.line_color = 0;
      record.line_umur = row.umur;
      record.line = 0;
      record.id = 0;
      record.num = 0;
      record.nama_gudang = row.nama_gudang;
      record.gudang = row.gudang;
      record.no_item = row.no_item;
      record.nama_item = row.nama_item;
      record.produk = row.produk;
      record.umur = row.umur;
      record.hpp = row.hpp;
      record.qty_stok = row.qty_stok;
      record.berat_stok = row.berat_stok;
      record.nilai_stok = row.nilai_stok;
      record.qty_awal = row.stok_od;
      record.berat_awal = row.berat_od;
      record.nilai_awal = row.nilai_od;
      record.qty_akhir = 0;
      record.berat_akhir = 0;
      record.nilai_akhir = 0;
      record.qty_jual = 0;
      record.berat_jual = 0;
      record.nilai_jual = 0;
      record.target =
        params.param5 === 0 ? row.stok_od : params.param5 === 1 ? row.berat_od : params.param5 === 2 ? row.nilai_od : 0;
      vtData.push(record);
    }
  });
  for (const data of vtData) {
    if (data.gudang !== 'PABRIK') {
      const [salesData] = await quSales(dbEnt, {
        param1: params.param1,
        param2: params.param2,
        param3: data.kode_item,
        param4: data.kode_gudang,
      });
      if (salesData.length > 0) {
        const salesRow = salesData[0];
        data.qty_jual = validateAndConvertValue('qty_jual', salesRow.qty || null, fieldDefs.qty_jual);
        data.berat_jual = validateAndConvertValue('berat_jual', salesRow.berat || null, fieldDefs.berat_jual);
        data.nilai_jual = validateAndConvertValue('nilai_jual', salesRow.nilai || null, fieldDefs.nilai_jual);
        if (perminggu) {
          for (let i = 1; i <= minggu; i++) {
            data[`qty_jual_${i}`] = validateAndConvertValue(
              `qty_jual_${i}`,
              salesRow[`qty${i}`] || null,
              fieldDefs[`qty_jual_${i}`],
            );
            data[`berat_jual_${i}`] = validateAndConvertValue(
              `berat_jual_${i}`,
              salesRow[`berat${i}`] || null,
              fieldDefs[`berat_jual_${i}`],
            );
            data[`nilai_jual_${i}`] = validateAndConvertValue(
              `nilai_jual_${i}`,
              salesRow[`nilai${i}`] || null,
              fieldDefs[`nilai_jual_${i}`],
            );
            try {
              data[`persen_jual_${i}`] =
                ((params.param5 === 0
                  ? data[`qty_jual_${i}`]
                  : params.param5 === 1
                  ? data[`berat_jual_${i}`]
                  : params.param5 === 2
                  ? data[`nilai_jual_${i}`]
                  : 0) /
                  (data.target || 1)) *
                100;
            } catch {
              data[`persen_jual_${i}`] = 0;
            }
          }
        }
      }
    }
  }
  applyIndexFieldNames(vtData, 'line_umur;nama_gudang;nama_item');
  let line = 0;
  vtData.forEach((data, index) => {
    line += 1;
    data.line = line;
    data.num = line;
    data.line_color = line % 2 === 0 ? 0 : 1;
  });
  applyIndexFieldNames(vtData, 'line_umur;line');
  if (persales) {
    const tempData = [...vtData];
    for (const data of tempData) {
      if (data.id === 0 && data.gudang !== 'PABRIK') {
        const [salesData] = await await quSales(dbEnt, {
          param1: params.param1,
          param2: params.param2,
          param3: data.kode_item,
          param4: data.kode_gudang,
        });
        let line = 0;
        if (salesData.length === 0) {
          data.id = 1;
        } else {
          salesData.forEach((salesRow, idx) => {
            line += 1;
            if (line === 1) {
              data.id = line;
              data.nama_sales = validateAndConvertValue(
                'nama_sales',
                salesRow.nama_sales || null,
                fieldDefs.nama_sales,
              );
              data.qty_sl = validateAndConvertValue('qty_sl', salesRow.qty || null, fieldDefs.qty_sl);
              data.berat_sl = validateAndConvertValue('berat_sl', salesRow.berat || null, fieldDefs.berat_sl);
              data.nilai_sl = validateAndConvertValue('nilai_sl', salesRow.nilai || null, fieldDefs.nilai_sl);
              if (perminggu) {
                for (let i = 1; i <= minggu; i++) {
                  data[`qty_sl_${i}`] = validateAndConvertValue(
                    `qty_sl_${i}`,
                    salesRow[`qty${i}`] || null,
                    fieldDefs[`qty_sl_${i}`],
                  );
                  data[`berat_sl_${i}`] = validateAndConvertValue(
                    `berat_sl_${i}`,
                    salesRow[`berat${i}`] || null,
                    fieldDefs[`berat_sl_${i}`],
                  );
                  data[`nilai_sl_${i}`] = validateAndConvertValue(
                    `nilai_sl_${i}`,
                    salesRow[`nilai${i}`] || null,
                    fieldDefs[`nilai_sl_${i}`],
                  );
                  try {
                    data[`persen_sl_${i}`] =
                      ((params.param5 === 0
                        ? data[`qty_sl_${i}`]
                        : params.param5 === 1
                        ? data[`berat_sl_${i}`]
                        : params.param5 === 2
                        ? data[`nilai_sl_${i}`]
                        : 0) /
                        (data.target || 1)) *
                      100;
                  } catch {
                    data[`persen_sl_${i}`] = 0;
                  }
                }
              }
            } else {
              const newData = {};
              for (const [field, def] of Object.entries(fieldDefs)) {
                newData[field] = validateAndConvertValue(field, data[field] || null, def);
              }
              newData.id = line;
              newData.nama_sales = validateAndConvertValue(
                'nama_sales',
                salesRow.nama_sales || null,
                fieldDefs.nama_sales,
              );
              newData.qty_sl = validateAndConvertValue('qty_sl', salesRow.qty || null, fieldDefs.qty_sl);
              newData.berat_sl = validateAndConvertValue('berat_sl', salesRow.berat || null, fieldDefs.berat_sl);
              newData.nilai_sl = validateAndConvertValue('nilai_sl', salesRow.nilai || null, fieldDefs.nilai_sl);
              if (perminggu) {
                for (let i = 1; i <= minggu; i++) {
                  newData[`qty_sl_${i}`] = validateAndConvertValue(
                    `qty_sl_${i}`,
                    salesRow[`qty${i}`] || null,
                    fieldDefs[`qty_sl_${i}`],
                  );
                  newData[`berat_sl_${i}`] = validateAndConvertValue(
                    `berat_sl_${i}`,
                    salesRow[`berat${i}`] || null,
                    fieldDefs[`berat_sl_${i}`],
                  );
                  newData[`nilai_sl_${i}`] = validateAndConvertValue(
                    `nilai_sl_${i}`,
                    salesRow[`nilai${i}`] || null,
                    fieldDefs[`nilai_sl_${i}`],
                  );
                  try {
                    newData[`persen_sl_${i}`] =
                      ((params.param5 === 0
                        ? newData[`qty_sl_${i}`]
                        : params.param5 === 1
                        ? newData[`berat_sl_${i}`]
                        : params.param5 === 2
                        ? newData[`nilai_sl_${i}`]
                        : 0) /
                        (newData.target || 1)) *
                      100;
                  } catch {
                    newData[`persen_sl_${i}`] = 0;
                  }
                }
              }
              vtData.push(newData);
            }
          });
        }
      }
    }
    applyIndexFieldNames(vtData, 'line_umur;line');
  }
  applyIndexFieldNames(vtData, 'line_umur;line;id');

  return vtData;
};
module.exports = { buDetailRefreshClick, buDetailRefreshRekapClick };
