const { initializeBranchConnections } = require('../../../../../config/orm');

const ListHistoryMembershipCustomer = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT m.kode_cust,m.no_cust,r.nama_relasi
FROM tb_m_cust m 
LEFT JOIN tb_m_relasi r ON r.kode_relasi=m.kode_relasi
LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
   `;
  if (params.param1 !== 'all') {
    conditions.push(`m.no_cust like '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`r.nama_relasi like '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`r.personal like '${params.param3}%'`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`m.kode_area = '${params.param4}'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`m.kode_sub_area = '${params.param5}'`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`s.nama_sales like '${params.param6}%'`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`m.tipe= "${params.param7}"`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`r.kota like '${params.param8}%'`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`r.kecamatan like '${params.param9}%'`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`r.kelurahan like '${params.param10}%'`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`r.propinsi like '${params.param11}%'`);
  }

  conditions.push(`m.aktif LIKE "${params.param12}"`);
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` ORDER BY no_cust`;
  return dbEnt.query(selectSql);
};
const Wilayah = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = ``;
  if (params.param1 === 'provinsi') {
    selectSql = `SELECT DISTINCT nama_propinsi FROM tb_m_propinsi ORDER BY nama_propinsi`;
  } else if (params.param1 === 'kota') {
    selectSql = `SELECT DISTINCT nama_kota FROM tb_m_kota ORDER BY nama_kota`;
  } else if (params.param1 === 'kecamatan') {
    selectSql = `SELECT DISTINCT nama_kecamatan FROM tb_m_kecamatan ORDER BY nama_kecamatan`;
  } else if (params.param1 === 'kelurahan') {
    selectSql = `SELECT DISTINCT nama_kelurahan FROM tb_m_kelurahan ORDER BY nama_kelurahan`;
  } else {
    throw new Error("Invalid 'param1' Value");
  }
  return dbEnt.query(selectSql);
};

const quMember = async (ent, KodeCustomerParams, APeriode) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const KodeCustomer = `SET @KodeCustomer = :kodecustomer;`;
  const Periode = `SET @Periode = :periode;`;
  const Toleransi = `SET @Toleransi = 0.1;  `;
  await dbEnt.query(KodeCustomer, {
    replacements: {
      kodecustomer: KodeCustomerParams,
    },
  });
  await dbEnt.query(Periode, {
    replacements: {
      periode: APeriode,
    },
  });
  await dbEnt.query(Toleransi);
  let selectSql = `SELECT *,udf_gethms_member_jenis(berat) AS jenis  
FROM (
#Cari pencapaian tonase bulan sebelumnya diambil dari faktur dikurangi retur sesuai customer
SELECT kode_cust,ROUND(SUM(a.qty*udf_berat_item(a.kode_item,@Toleransi)),2) AS berat
FROM (
  SELECT kode_cust,kode_item,SUM(qty) AS qty
  FROM (
  SELECT a.kode_cust,b.kode_item,SUM(b.qty_std) AS qty
  FROM tb_m_fj a
  LEFT JOIN tb_d_fj b ON b.kode_fj=a.kode_fj
  WHERE DATE_FORMAT(a.tgl_trxfj, '%Y%m') = @Periode
    AND a.kode_cust LIKE @KodeCustomer
  GROUP BY a.kode_cust,b.kode_item  
  UNION ALL
  SELECT a.kode_cust,b.kode_item,SUM(b.qty_std)*-1 AS qty
  FROM tb_m_mk a
  LEFT JOIN tb_d_mk b ON b.kode_mk=a.kode_mk
  WHERE DATE_FORMAT(a.tgl_mk, '%Y%m') = @Periode
    AND a.kode_cust LIKE @KodeCustomer
  GROUP BY a.kode_cust,b.kode_item  
  ) a GROUP BY kode_item 
) a 
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
GROUP BY kode_cust
) a`;
  return dbEnt.query(selectSql);
};
module.exports = {
  ListHistoryMembershipCustomer,
  Wilayah,
  quMember,
};
