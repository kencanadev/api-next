const { createBranchDBPools } = require('../../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../../config/orm');

const ListFPACNonKontrak = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
        select a.*,
       cast(a.keterangan as char(150)) ket,
       c.nama_relasi,
       d.nama_termin,     
       cast(case a.approval
              when 'Y' then 'Disetujui'
              when 'N' then 'Ditolak'
              when 'C' then 'Koreksi'
              else 'Baru'
            end
         as char(10)) status_app,
     cast(case a.approval2
              when 'Y' then 'Disetujui'
              when 'N' then 'Ditolak'
              when 'C' then 'Koreksi'
              else 'Baru'
            end
         as char(10)) status_app2,   
     if(ifnull(e.btl,0)>0 and approval<>'N','Y','N') as status_batal 
from tb_m_fpac a
     left outer join tb_m_supp b on b.kode_supp=a.kode_supp
     left outer join tb_m_relasi c on c.kode_relasi=b.kode_relasi
     left outer join tb_m_termin d on d.kode_termin = a.kode_termin
     left outer join
     (select kode_fpac,sum(qty_batal) btl from tb_d_fpac group by kode_fpac) e on e.kode_fpac=a.kode_fpac
     where (a.kontrak <>'Y') AND 
   `;
  if (params.param1 !== 'all') {
    conditions.push(`no_fpac like '%${params.param1}%'`);
  }

  if (params.param2 !== 'all') {
    conditions.push(`tgl_fpac between '${params.param2}'`);
    if (params.param3 !== 'all') {
      conditions.push(`'${params.param3} 23:59:59'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD HH:mm:ss')}'`);
    }
  }
  if (params.param4 !== 'all') {
    conditions.push(`tgl_trxfpac between '${params.param4}'`);
    if (params.param5 !== 'all') {
      conditions.push(`'${params.param5} 23:59:59'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD HH:mm:ss')}'`);
    }
  }
  if (params.param6 !== 'all') {
    conditions.push(`tgl_berlaku between '${params.param6}'`);
    if (params.param7 !== 'all') {
      conditions.push(`'${params.param7} 23:59:59'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD HH:mm:ss')}'`);
    }
  }
  if (params.param8 !== 'all') {
    conditions.push(`tgl_kirim between '${params.param8}'`);
    if (params.param9 !== 'all') {
      conditions.push(`'${params.param9} 23:59:59'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD HH:mm:ss')}'`);
    }
  }
  if (params.param10 !== 'all') {
    conditions.push(`nama_relasi like '${params.param10}%'`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`nama_cust like '${params.param11}%'`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`status like '${params.param12}%'`);
  }
  if (params.param13 !== 'all') {
    conditions.push(`kode_entitas like '${params.param13}%'`);
  }
  if (params.param14 !== 'all') {
    conditions.push(`having status_app like '${params.param15}%'`);
  }
  if (params.param15 !== 'all') {
    conditions.push(`(ifnull(e.btl,0)>0 and approval<>'5')`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += ` order by no_fpac desc`;
  return dbEnt.query(selectSql);
};

const ListFJFPAC = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        #quView
select * FROM (
SELECT 
DISTINCTROW 
  fj.tarik_fpac, fj.kode_termin, ter.nama_termin, d.kode_gudang, gud.nama_gudang, r.nama_relasi, fj.kode_cust, fj.no_fj, fj.kode_jual, fj.status, fj.tgl_trxfj,
  IF((IFNULL(fj.lunas_mu,0)+IFNULL(fj.memo_mu,0)+IFNULL(fj.uang_muka_mu,0)<=0), "Belum Lunas",
  IF((IFNULL(fj.lunas_mu,0)+IFNULL(fj.memo_mu,0)+IFNULL(fj.uang_muka_mu,0)>0) AND 
     (ROUND(IFNULL(fj.netto_mu,0),2)>ROUND(IFNULL(fj.lunas_mu,0)+IFNULL(fj.memo_mu,0)+IFNULL(fj.uang_muka_mu,0),2)), "Lunas Sebagian",
   "Lunas")) AS lunas, 
  a.*,
  IF(g.tipe="grup",e.harga4,e.min_kredit) harga_min,
  b.nama_dept,
  c.nama_kerja AS kegiatan,no_kerja,
  d.no_sj,
  d.tgl_sj,
  IFNULL(IF(IFNULL(f.qty_sisa,0)-IFNULL(f.qty_retur,0)<0,0,IFNULL(f.qty_sisa,0)-IFNULL(f.qty_retur,0)),0)+IFNULL(a.qty_std,0) AS jml_mak,
  e.no_item  
FROM tb_d_fj a 
LEFT OUTER JOIN tb_m_fj fj ON fj.kode_fj = a.kode_fj
LEFT OUTER JOIN tb_m_termin ter ON ter.kode_termin = fj.kode_termin
LEFT OUTER JOIN tb_m_cust cus ON cus.kode_cust = fj.kode_cust
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = cus.kode_relasi
LEFT OUTER JOIN tb_m_dept b ON b.kode_dept=a.kode_dept 
LEFT OUTER JOIN tb_m_kerja c ON c.kode_kerja=a.kode_kerja 
LEFT OUTER JOIN tb_m_sj d ON d.kode_sj=a.kode_sj 
LEFT OUTER JOIN tb_m_gudang gud ON gud.kode_gudang = d.kode_gudang
LEFT OUTER JOIN tb_m_item e ON e.kode_item=a.kode_item 
LEFT OUTER JOIN tb_d_sj f ON f.kode_sj=a.kode_sj AND f.id_sj=a.id_sj
LEFT JOIN tb_m_cust g ON (g.kode_cust=d.kode_cust)
where fj.kode_jual = "AC" AND fj.status ="Terbuka" ##AND e.kustom7 = "NON BESI"
AND  fj.tarik_fpac = "N" 
group by fj.no_fj
) a
where a.lunas = "Belum Lunas" OR a.lunas ="Lunas Sebagian"
ORDER BY a.tgl_trxfj DESC;
   `;
  return dbEnt.query(selectSql);
};
const ListDetailFJFPAC = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        #quDfj
select * from (
SELECT 
  fj.tarik_fpac, fj.kode_termin, ter.nama_termin, d.kode_gudang, gud.nama_gudang, r.nama_relasi, fj.kode_cust, fj.no_fj, fj.kode_jual, fj.status,
  IF((IFNULL(fj.lunas_mu,0)+IFNULL(fj.memo_mu,0)+IFNULL(fj.uang_muka_mu,0)<=0), "Belum Lunas",
  IF((IFNULL(fj.lunas_mu,0)+IFNULL(fj.memo_mu,0)+IFNULL(fj.uang_muka_mu,0)>0) AND 
     (ROUND(IFNULL(fj.netto_mu,0),2)>ROUND(IFNULL(fj.lunas_mu,0)+IFNULL(fj.memo_mu,0)+IFNULL(fj.uang_muka_mu,0),2)), "Lunas Sebagian",
   "Lunas")) AS lunas, 
  a.*,
  IF(g.tipe="grup",e.harga4,e.min_kredit) harga_min,
  b.nama_dept,
  c.nama_kerja AS kegiatan,no_kerja,
  d.no_sj,
  d.tgl_sj,
  IFNULL(IF(IFNULL(f.qty_sisa,0)-IFNULL(f.qty_retur,0)<0,0,IFNULL(f.qty_sisa,0)-IFNULL(f.qty_retur,0)),0)+IFNULL(a.qty_std,0) AS jml_mak,
  e.no_item  
FROM tb_d_fj a 
#LEFT OUTER JOIN tb_m_fj fj ON fj.kode_fj = a.kode_fj
#LEFT OUTER JOIN tb_m_dept b ON b.kode_dept=a.kode_dept 
#LEFT OUTER JOIN tb_m_kerja c ON c.kode_kerja=a.kode_kerja 
#LEFT OUTER JOIN tb_m_sj d ON d.kode_sj=a.kode_sj 
#LEFT OUTER JOIN tb_m_item e ON e.kode_item=a.kode_item 
#LEFT OUTER JOIN tb_d_sj f ON f.kode_sj=a.kode_sj AND f.id_sj=a.id_sj
#LEFT JOIN tb_m_cust g ON (g.kode_cust=d.kode_cust)

LEFT OUTER JOIN tb_m_fj fj ON fj.kode_fj = a.kode_fj
LEFT OUTER JOIN tb_m_termin ter ON ter.kode_termin = fj.kode_termin
LEFT OUTER JOIN tb_m_cust cus ON cus.kode_cust = fj.kode_cust
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = cus.kode_relasi
LEFT OUTER JOIN tb_m_dept b ON b.kode_dept=a.kode_dept 
LEFT OUTER JOIN tb_m_kerja c ON c.kode_kerja=a.kode_kerja 
LEFT OUTER JOIN tb_m_sj d ON d.kode_sj=a.kode_sj 
LEFT OUTER JOIN tb_m_gudang gud ON gud.kode_gudang = d.kode_gudang
LEFT OUTER JOIN tb_m_item e ON e.kode_item=a.kode_item 
LEFT OUTER JOIN tb_d_sj f ON f.kode_sj=a.kode_sj AND f.id_sj=a.id_sj
LEFT JOIN tb_m_cust g ON (g.kode_cust=d.kode_cust)

where fj.kode_jual = 'AC' AND fj.status ="Terbuka" AND  fj.tarik_fpac = "N"  
#AND  fj.no_fj = :noFj 

) a
where (a.lunas = "Belum Lunas") AND a.no_fj = "${params.param1}"
   `;
  return dbEnt.query(selectSql);
};

const DataEntitasPembeli = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        SELECT
  g.nama_gudang,
  r.nama_relasi,
  x.kode_gudang,
  x.kode_cust,
  x.kode_kirim,
  x.kode_supp_cabang,
  x.kode_dept_pembelian_cabang,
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
  ) AS alamat_kirim1 
FROM
  tb_m_cust_maping x
  LEFT OUTER JOIN tb_m_cust a ON a.kode_cust = x.kode_cust
  LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = a.kode_relasi
  LEFT JOIN tb_m_gudang g ON g.kode_gudang = x.kode_gudang 
WHERE
  x.kode_entitas = "${params.param1}"
   `;
  return dbEnt.query(selectSql);
};
module.exports = {
  ListFPACNonKontrak,
  ListFJFPAC,
  ListDetailFJFPAC,
  DataEntitasPembeli,
};
