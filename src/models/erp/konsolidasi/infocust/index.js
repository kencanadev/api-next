const { initializeBranchConnections } = require('../../../../config/orm');

const getListInfoCust = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];

  selectSql = `
  SELECT m.*,
     ar.lokasi,ar.area,asb.subarea, s.nama_sales,
     r.nama_relasi,r.personal,r.alamat,r.telp,r.hp,r.hp2,r.kecamatan,kelurahan,
     0.0000 AS balance,rb.nama_bank,rb.no_rekening,rb.nama_rekening,t.nama_termin,
     r.ktp,fm.latitude,fm.longitude
FROM tb_m_cust m 
LEFT JOIN tb_m_relasi r ON r.kode_relasi=m.kode_relasi
LEFT JOIN tb_m_area ar ON ar.kode_area=m.kode_area
LEFT JOIN tb_m_area_sub asb ON (asb.kode_sub_area=m.kode_sub_area)
LEFT JOIN tb_m_sales s ON (s.kode_sales=m.kode_sales)
LEFT JOIN tb_m_termin t ON (t.kode_termin=m.kode_termin)
LEFT JOIN tb_fasmap fm ON fm.kode_cust=m.kode_cust
LEFT JOIN (
  SELECT kode_cust,nama_bank,no_rekening,nama_rekening
  FROM tb_d_cust_bank
  WHERE aktif='Y'
  GROUP BY kode_cust
) rb ON rb.kode_cust=m.kode_cust WHERE
  `;

  if (params.param1 !== 'all') {
    conditions.push(`no_cust LIKE'${params.param1}%'`);
  }

  if (params.param2 !== 'all') {
    conditions.push(`nama_relasi LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`personal LIKE '${params.param3}%'`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`m.kode_area = '${params.param4}'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`m.kode_sub_area = '${params.param5}%'`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`s.nama_sales LIKE '${params.param6}%'`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`m.tipe = '${params.param7}'`);
  }

  if (params.param8 !== 'all') {
    conditions.push(`m.tgl_cust between '${params.param8}'`);
    if (params.params9 !== 'all') {
      conditions.push(`'${params.param9} 23:59:59'`);
    }
  }

  if (params.param10 !== 'all') {
    conditions.push(`r.kota LIKE '${params.param10}%'`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`r.kecamatan LIKE '${params.param11}%'`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`r.kelurahan LIKE '${params.param12}%'`);
  }
  if (params.param13 !== 'all') {
    conditions.push(`r.propinsi LIKE '${params.param13}%'`);
  }
  if (params.param14 !== 'all') {
    conditions.push(`rb.no_rekening LIKE '${params.param14}%'`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`rb.nama_rekening LIKE '${params.param15}%'`);
  }

  if (params.param16 !== 'all') {
    conditions.push(`r.hp2 LIKE '${params.param16}%'`);
  }
  if (params.param17 !== 'all') {
    conditions.push(`r.ktp LIKE '${params.param17}%'`);
  }
  if (params.param18 !== 'all') {
    conditions.push(`m.rks LIKE '${params.param18}%'`);
  }
  if (params.param26 !== 'all') {
    conditions.push(`m.aktif LIKE '${params.param26}'`);
  }
  if (params.param19 !== 'all') {
    if (params.param19 === 'AF') {
      conditions.push(`(m.kelas between 'A' AND 'F')`);
    } else {
      conditions.push(`(m.kelas LIKE '${params.param19}')`);
    }
  }
  if (params.param20 !== 'all') {
    if (params.param20 == 0) {
      conditions.push(`ifnull(m.plafond,0) > 0`);
    } else {
      conditions.push(`ifnull(m.plafond,0) = 0`);
    }
  }

  if (params.param21 !== 'all') {
    if (params.param21 == 0) {
      conditions.push(`m.bayar_tunai = 'Y'`);
    } else {
      conditions.push(`m.bayar_tunai <> 'Y'`);
    }
  }
  if (params.param22 !== 'all') {
    conditions.push(`m.terima_dokumen LIKE '${params.param22}'`);
  }
  if (params.param23 !== 'all') {
    if (params.param23 == 0) {
      conditions.push(`EXISTS(SELECT DISTINCT so.kode_cust FROM tb_m_so so WHERE so.kode_cust=m.kode_cust)`);
    } else {
      conditions.push(`NOT EXISTS(SELECT DISTINCT so.kode_cust FROM tb_m_so so WHERE so.kode_cust=m.kode_cust)`);
    }
  }

  if (params.param24 !== 'all' && params.param25 !== 'all') {
    conditions.push(`m.kode_cust in (select kode_cust from tb_d_potensial
                   where kategori="${params.param24}" and kelompok="${params.param25}")`);
  } else if (params.param24 !== 'all') {
    conditions.push(`m.kode_cust in (select kode_cust from tb_d_potensial
                   where kategori="${params.param24}")`);
  } else if (params.param25 !== 'all') {
    conditions.push(`m.kode_cust in (select kode_cust from tb_d_potensial
                   where kelompok="${params.param25}")`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }

  return dbEnt.query(selectSql);
};

module.exports = {
  getListInfoCust,
};
