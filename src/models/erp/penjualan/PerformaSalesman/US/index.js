const { initializeBranchConnections } = require('../../../../../config/orm');

const quSalesman = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `select distinct kode_sales, nama_sales,jabatan from tb_m_sales 
where aktif="Y" and komisi="Y" and jabatan="Sales Supervisor" 
order by nama_sales ;`;
  return dbEnt.query(selectSql);
};
const quSalesman3 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `SELECT DISTINCT kode_sales, nama_sales,jabatan, tgl_out FROM tb_m_sales 
                WHERE 
                komisi="Y" AND jabatan <> "Sales Supervisor" 
                AND (tgl_out > ADDDATE(DATE(CONCAT(YEAR(NOW()),"-",LPAD(MONTH(NOW()),2,"0"),"-01")), INTERVAL -3 MONTH) 
                OR IFNULL(tgl_out,"")= "") 
                ORDER BY nama_sales;`;
  return dbEnt.query(selectSql);
};
const ListUangSaku = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [`entitas = "${ent}"`];
  selectSql = `
        select * from tb_uang_saku
   `;
  if (params.param1 !== 'all') conditions.push(`bulan = "${params.param1}"`);
  if (params.param2 !== 'all') conditions.push(`tahun = "${params.param2}"`);
  let kodeSales = [];
  if (params.param3 !== 'all') {
    const supervisor = params.param3.split(';');
    kodeSales.push(supervisor);
  }
  if (params.param4 !== 'all') {
    const sales = params.param4.split(';');
    kodeSales.push(sales);
  }
  if (kodeSales.length > 0) conditions.push(`FIND_IN_SET(kode_sales,"${kodeSales.join(',')}")`);

  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ``;
  return dbEnt.query(selectSql);
};

const quList = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql = '';
  if (params.param1 === 'quList1') {
    const salesCodes = params.param2.split(';');
    const whrsales = salesCodes.map((code) => `nama_sales = "${code}"`).join(' OR ');
    selectSql = `SELECT a.*, b.tgl_inout AS tgl_in_sales, c.tgl_inout AS tgl_out_sales FROM ( 

                SELECT DISTINCT kode_sales, nama_sales, nama_spv, nama_om, jabatan, 
                IF(tgl_out ="1899-12-30",NULL,tgl_out) AS tgl_out, bank_account, bank_code, account_name FROM tb_m_sales 
                WHERE 
                komisi="Y" 
                AND (tgl_out > ADDDATE(DATE(CONCAT(YEAR(NOW()),"-",LPAD(MONTH(NOW()),2,"0"),"-01")), INTERVAL -3 MONTH)
                OR IFNULL(tgl_out,"")= "" OR tgl_out ="1899-12-30" ) 
                 and  (${whrsales}) 
                ORDER BY nama_sales 
                )a 
                LEFT JOIN ( 
                  SELECT a.* 
                    FROM (    
                      SELECT a.* FROM tb_d_sales_spv a  
                        LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales 
                         WHERE b.jabatan = "Sales Supervisor"  
                     ) a 
                      LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_salesman 
                   WHERE a.tipe = "IN" 
                    AND a.kode_inout IN ( SELECT MAX(a.kode_inout) AS kode_inout 
                               FROM tb_d_sales_spv a 
                             LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales 
                          WHERE a.tipe = "IN" AND b.jabatan = "Sales Supervisor" 
                          GROUP BY a.kode_salesman 
                           ) 
                ) b ON b.kode_salesman = a.kode_sales AND b.tipe = "IN" 
                LEFT JOIN ( 
                  SELECT a.* 
                    FROM ( 
                      SELECT a.* FROM tb_d_sales_spv a 
                        LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales 
                         WHERE b.jabatan = "Sales Supervisor" 
                     ) a 
                      LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_salesman 
                   WHERE a.tipe = "OUT" 
                    AND a.kode_inout IN ( SELECT MAX(a.kode_inout) AS kode_inout 
                               FROM tb_d_sales_spv a 
                             LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales 
                          WHERE a.tipe = "OUT" AND b.jabatan = "Sales Supervisor" 
                          GROUP BY a.kode_salesman 
                           ) 
                ) c ON c.kode_salesman = a.kode_sales AND c.tipe = "OUT" ;`;
  }
  return dbEnt.query(selectSql);
};
const quListUangSaku = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql = `SELECT * FROM tb_uang_saku 
          WHERE kode_sales = :kode_sales 
          AND entitas = :entitas 
          AND bulan = :bulan 
          AND tahun = :tahun `;

  return dbEnt.query(selectSql, {
    replacements: {
      kode_sales: params.param2,
      entitas: ent,
      bulan: params.param3,
      tahun: params.param4,
    },
  });
};
const quUangSakuReg = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @tglaw=:tglAw;`, {
    replacements: {
      tglAw: params.param2,
    },
  });
  await dbEnt.query(`SET @tglak=:tglAk;`, {
    replacements: {
      tglAk: params.param3,
    },
  });
  await dbEnt.query(`SET @kode_sales=:kode_sales;`, {
    replacements: {
      kode_sales: params.param4,
    },
  });
  await dbEnt.query(`SET @kunjung=:kunjung;`, {
    replacements: {
      kunjung: params.param5,
    },
  });
  await dbEnt.query(`SET @tarif_maksimal = :maksimal;`, {
    replacements: {
      maksimal: params.param6,
    },
  });
  let selectSql = `SELECT a.*, IF(a.kunjung >= @kunjung, @tarif_maksimal, (@tarif_maksimal/@kunjung)*a.kunjung) AS total FROM (
SELECT a.kode_sales,  b.nama_sales, a.tanggal, COUNT(a.kunjung) AS kunjung, @tarif_maksimal AS tarif, COUNT(a.kunjung)*@tarif_maksimal AS total1
	FROM ( SELECT b.kode_sales, m.*, c.kelas, r.nama_relasi, r.alamat, 
		      DAY(m.tanggal) AS hari, IF(IFNULL(m.filegambar,'')='','N','Y') AS tombol
		      FROM tb_dsp_rks m
				LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
				LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
				LEFT OUTER JOIN tb_msp_rks b ON b.kode_rks = m.kode_rks
		   WHERE b.kode_sales = @kode_sales AND m.validasi = 'Y'  
			 -- AND MONTH(m.tanggal) = @bulan -- m.kode_rks='RK0000000881'
                         -- AND YEAR(m.tanggal) = IF(@bulan_akhir = '1', @tahun-1 , @tahun)
                          AND DATE(m.tanggal) BETWEEN @tglaw AND @tglak
			 AND m.kunjung = 'Y'
		    ORDER BY m.tanggal,m.rowid
	      )a 
	      LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales 
	GROUP BY  a.kode_sales, a.tanggal
	)a
`;
 return dbEnt.query(selectSql);
};
module.exports = {
  quSalesman,
  quSalesman3,
  ListUangSaku,
  quList,
  quListUangSaku,
  quUangSakuReg,
};
