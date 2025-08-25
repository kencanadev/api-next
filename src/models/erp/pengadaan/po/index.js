const moment = require('moment');

const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');
const redisClient = require('../../../../redisClient');

const getListPO = async (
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
  param15,
  param16,
  param17,
  param18,
  param19,
  param20,
  param21,
) => {
  const currentDate = new Date().toISOString().slice(0, 10);
  if (param1 === 'all') {
    var param1Modified = '%';
  } else {
    var param1Modified = param1;
  }

  if (param2 === 'all') {
    var param2Modified = '2000-01-01';
  } else {
    var param2Modified = param2;
  }
  if (param3 === 'all') {
    var param3Modified = moment().endOf('month').format('YYYY-MM-DD');
  } else {
    var param3Modified = param3;
  }
  if (param4 === 'all') {
    var param4Modified = currentDate;
  } else {
    var param4Modified = param4;
  }
  if (param5 === 'all') {
    var param5Modified = moment().endOf('year').format('YYYY-MM-DD');
  } else {
    var param5Modified = param5;
  }
  if (param6 === 'all') {
    var param6Modified = currentDate;
  } else {
    var param6Modified = param6;
  }
  if (param7 === 'all') {
    var param7Modified = moment().endOf('year').format('YYYY-MM-DD');
  } else {
    var param7Modified = param7;
  }

  if (param8 === 'all') {
    var param8Modified = '%';
  } else {
    var param8Modified = param8;
  }
  if (param9 === 'all') {
    var param9Modified = '%';
  } else {
    var param9Modified = param9;
  }
  if (param10 === 'all') {
    var param10Modified = '%';
  } else {
    var param10Modified = param10;
  }
  if (param11 === 'all') {
    var param11Modified = '%';
  } else {
    var param11Modified = param11;
  }
  if (param12 === 'all') {
    var param12Modified = '%';
  } else {
    var param12Modified = param12;
  }
  if (param13 === 'all') {
    var param13Modified = '%';
  } else {
    var param13Modified = param13;
  }
  if (param13 === 'all') {
    var param13Modified = '%';
  } else {
    var param13Modified = param13;
  }
  if (param14 === 'Y') {
    var param14Modified = 'N';
  } else if (param14 === 'N') {
    var param14Modified = 'Y';
  }
  if (param15 === 'all') {
    var param15Modified = '%';
  } else {
    var param15Modified = param15;
  }
  if (param16 === 'all') {
    var param16Modified = '%';
  } else {
    var param16Modified = param16;
  }
  if (param17 === 'all') {
    var param17Modified = '%';
  } else {
    var param17Modified = param17;
  }
  if (param18 === 'all') {
    var param18Modified = ``;
  } else if (param18 === 'Y') {
    var param18Modified = `  AND (
      IFNULL(e.btl, 0)> 0 
      AND approval <> "N"
    ) `;
  }
  if (param19 === 'all') {
    var param19Modified = ``;
  } else if (param19 === 'Y') {
    var param19Modified = `AND (IFNULL(nip2,"")="")`;
  }
  if (param20 === 'all') {
    var param20Modified = ``;
  } else if (param20 === 'Y') {
    var param20Modified = `AND (IFNULL(nip2,"")<>"")`;
  }

  const setSqlTanggal = `SET @tanggalsp = CONCAT('${param3Modified}', ' 23:59:59')`;
  const setSqlTanggal2 = `SET @tanggalberlaku = CONCAT('${param5Modified}', ' 23:59:59')`;
  const setSqlTanggal3 = `SET @tanggalkirim = CONCAT('${param7Modified}', ' 23:59:59')`;
  const selectSql = `
  SELECT a.*,
  CAST(a.keterangan AS CHAR(150)) ket,
  c.nama_relasi,
  d.nama_termin,
  CAST(CASE a.approval
         WHEN 'Y' THEN 'Disetujui'
         WHEN 'N' THEN 'Ditolak'
         WHEN 'C' THEN 'Koreksi'
         ELSE 'Baru'
       END
    AS CHAR(10)) status_app,
IF(IFNULL(e.btl,0)>0 AND approval<>'N','Y','N') AS status_batal,
  CAST(CASE a.kena_pajak
         WHEN 'I' THEN 'Include'
         WHEN 'E' THEN 'Exclude'
         ELSE 'Tanpa Pajak'
       END
    AS CHAR(12)) AS pajak,
IF((IFNULL(a.fdo,'')<>'') OR (POSITION('No FPB :' IN a.keterangan)>0),'Y','N') AS auto,
h.nip2
FROM tb_m_sp a
LEFT OUTER JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
LEFT OUTER JOIN tb_m_termin d ON d.kode_termin = a.kode_termin
LEFT OUTER JOIN
 (SELECT kode_sp,SUM(qty_batal) btl FROM tb_d_sp GROUP BY kode_sp) e ON e.kode_sp=a.kode_sp
LEFT OUTER JOIN tb_cetakttd h ON h.kode_dokumen = a.kode_sp

WHERE 
 status LIKE '${param10Modified}%' 
  AND no_sp LIKE '${param1Modified}%' 
  AND tgl_sp BETWEEN "${param2Modified}" 
  AND @tanggalsp 
  -- AND tgl_berlaku BETWEEN ${param4Modified} 
  AND @tanggalberlaku 
  AND tgl_kirim BETWEEN ${param6Modified} 
  AND @tanggalkirim
  AND nama_relasi LIKE '${param8Modified}%' 
  AND a.kode_sp IN (
    SELECT 
      DISTINCT im.kode_sp 
    FROM 
      tb_d_sp im 
      LEFT JOIN tb_m_item ii ON (ii.kode_item = im.kode_item) 
    WHERE 
      ii.nama_item LIKE '${param9Modified}%'
  ) 
  AND b.kelas_barang LIKE '${param12Modified}%'
  AND kontrak LIKE '${param13Modified}%'
  AND kontrak <> "${param14Modified}"
  AND produksi LIKE '${param15Modified}%'
  AND a.kena_pajak LIKE '${param16Modified}%'
  AND kirim_langsung LIKE '${param17Modified}%'
  ${param18Modified}${param19Modified}${param20Modified}
  AND
  CAST(CASE a.approval
    WHEN 'Y' THEN 'Disetujui'
    WHEN 'N' THEN 'Ditolak'
    WHEN 'C' THEN 'Koreksi'
    ELSE 'Baru'
  END
AS CHAR(10)) LIKE '${param11Modified}%' 
ORDER BY 
  tgl_sp DESC
LIMIT 0,${param21}
           `;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt
    .query(setSqlTanggal)
    .then(() => dbEnt.query(setSqlTanggal2))
    .then(() => dbEnt.query(setSqlTanggal3))
    .then(() => dbEnt.query(selectSql));
};

const getListPOFilter = async (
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
  param15,
  param16,
  param17,
  param18,
  param19,
  param20,
  param21,
  param22,
) => {
  const currentDate = new Date().toISOString().slice(0, 10);
  if (param1 === 'all') {
    var param1Modified = '%';
  } else {
    var param1Modified = param1;
  }

  if (param2 === 'all') {
    var param2Modified = '2000-01-01';
  } else {
    var param2Modified = param2;
  }
  if (param3 === 'all') {
    var param3Modified = moment().endOf('month').format('YYYY-MM-DD');
  } else {
    var param3Modified = param3;
  }
  if (param4 === 'all') {
    var param4Modified = currentDate;
  } else {
    var param4Modified = param4;
  }
  if (param5 === 'all') {
    var param5Modified = moment().endOf('year').format('YYYY-MM-DD');
  } else {
    var param5Modified = param5;
  }
  if (param6 === 'all') {
    var param6Modified = currentDate;
  } else {
    var param6Modified = param6;
  }
  if (param7 === 'all') {
    var param7Modified = moment().endOf('year').format('YYYY-MM-DD');
  } else {
    var param7Modified = param7;
  }

  if (param8 === 'all') {
    var param8Modified = '%';
  } else {
    var param8Modified = param8;
  }
  if (param9 === 'all') {
    var param9Modified = '%';
  } else {
    var param9Modified = param9;
  }
  if (param10 === 'all') {
    var param10Modified = '%';
  } else {
    var param10Modified = param10;
  }
  if (param11 === 'all') {
    var param11Modified = '%';
  } else {
    var param11Modified = param11;
  }
  if (param12 === 'all') {
    var param12Modified = '%';
  } else {
    var param12Modified = param12;
  }
  if (param13 === 'all') {
    var param13Modified = '%';
  } else {
    var param13Modified = param13;
  }
  if (param13 === 'all') {
    var param13Modified = '%';
  } else {
    var param13Modified = param13;
  }
  if (param14 === 'Y') {
    var param14Modified = 'N';
  } else if (param14 === 'N') {
    var param14Modified = 'Y';
  }
  if (param15 === 'all') {
    var param15Modified = '%';
  } else {
    var param15Modified = param15;
  }
  if (param16 === 'all') {
    var param16Modified = '%';
  } else {
    var param16Modified = param16;
  }
  if (param17 === 'all') {
    var param17Modified = '%';
  } else {
    var param17Modified = param17;
  }
  if (param18 === 'all') {
    var param18Modified = ``;
  } else if (param18 === 'Y') {
    var param18Modified = `  AND (
      IFNULL(e.btl, 0)> 0 
      AND approval <> "N"
    ) `;
  }
  if (param19 === 'all') {
    var param19Modified = ``;
  } else if (param19 === 'Y') {
    var param19Modified = `AND (IFNULL(nip2,"")="")`;
  }
  if (param20 === 'all') {
    var param20Modified = ``;
  } else if (param20 === 'Y') {
    var param20Modified = `AND (IFNULL(nip2,"")<>"")`;
  }

  if (param22 === 'all') {
    var param22Modified = `%`;
  } else {
    var param22Modified = param22;
  }

  const setSqlTanggal = `SET @tanggalsp = CONCAT('${param3Modified}', ' 23:59:59')`;
  const setSqlTanggal2 = `SET @tanggalberlaku = CONCAT('${param5Modified}', ' 23:59:59')`;
  const setSqlTanggal3 = `SET @tanggalkirim = CONCAT('${param7Modified}', ' 23:59:59')`;
  const selectSql = `
  SELECT a.* FROM (
  SELECT IF(b.kelas = 'E', 'Non Persediaan','Persediaan') AS tipe_dokumen, b.kelas, a.*,
  CAST(a.keterangan AS CHAR(150)) ket,
  c.nama_relasi,
  d.nama_termin,
  b.kelas_barang,
  CAST(CASE a.approval
         WHEN 'Y' THEN 'Disetujui'
         WHEN 'N' THEN 'Ditolak'
         WHEN 'C' THEN 'Koreksi'
         ELSE 'Baru'
       END
    AS CHAR(10)) status_app,
IF(IFNULL(e.btl,0)>0 AND approval<>'N','Y','N') AS status_batal,
  CAST(CASE a.kena_pajak
         WHEN 'I' THEN 'Include'
         WHEN 'E' THEN 'Exclude'
         ELSE 'Tanpa Pajak'
       END
    AS CHAR(12)) AS pajak,
IF((IFNULL(a.fdo,'')<>'') OR (POSITION('No FPB :' IN a.keterangan)>0),'Y','N') AS auto,
h.nip2
FROM tb_m_sp a
LEFT OUTER JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
LEFT OUTER JOIN tb_m_termin d ON d.kode_termin = a.kode_termin
LEFT OUTER JOIN
 (SELECT kode_sp,SUM(qty_batal) btl FROM tb_d_sp GROUP BY kode_sp) e ON e.kode_sp=a.kode_sp
LEFT OUTER JOIN tb_cetakttd h ON h.kode_dokumen = a.kode_sp
WHERE 
status LIKE '${param10Modified}%' 
  AND no_sp LIKE '${param1Modified}%' 
  AND tgl_sp BETWEEN "${param2Modified}" 
  AND @tanggalsp 
  -- AND tgl_berlaku BETWEEN ${param4Modified} 
  AND @tanggalberlaku 
  AND tgl_kirim BETWEEN ${param6Modified} 
  AND @tanggalkirim
  AND nama_relasi LIKE '${param8Modified}%' 
  AND a.kode_sp IN (
    SELECT 
      DISTINCT im.kode_sp 
    FROM 
      tb_d_sp im 
      LEFT JOIN tb_m_item ii ON (ii.kode_item = im.kode_item) 
    WHERE 
      ii.nama_item LIKE '${param9Modified}%'
  ) 
  AND b.kelas_barang LIKE '${param12Modified}%'
  AND kontrak LIKE '${param13Modified}%'
  AND kontrak <> "${param14Modified}"
  AND produksi LIKE '${param15Modified}%'
  AND a.kena_pajak LIKE '${param16Modified}%'
  AND kirim_langsung LIKE '${param17Modified}%'
  ${param18Modified}${param19Modified}${param20Modified}
  AND
  CAST(CASE a.approval
    WHEN 'Y' THEN 'Disetujui'
    WHEN 'N' THEN 'Ditolak'
    WHEN 'C' THEN 'Koreksi'
    ELSE 'Baru'
  END
AS CHAR(10)) LIKE '${param11Modified}%'
)a
WHERE 
a.tipe_dokumen LIKE '${param22Modified}%'
ORDER BY 
  a.tgl_sp DESC
LIMIT 0,${param21}
           `;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt
    .query(setSqlTanggal)
    .then(() => dbEnt.query(setSqlTanggal2))
    .then(() => dbEnt.query(setSqlTanggal3))
    .then(() => dbEnt.query(selectSql));
};

const getListPOHeader = async (ent, param1) => {
  const selectSql = `
    SELECT *
    FROM tb_m_sp
    WHERE kode_sp = '${param1}'`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(selectSql);
};

const getListMTermin = async (ent) => {
  const selectSql = `
  select *  from tb_m_termin
  order by tempo,nama_termin`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(selectSql);
};

const getListMAreaBeli = async (ent) => {
  const selectSql = `
  select kode_beli,nama_beli
from tb_m_areabeli
where aktif='Y'
order by kode_beli`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(selectSql);
};

const getListMSupplier = async (ent) => {
  const selectSql = `
  select  
       a.kelas,
       a.kode_supp,
       a.kode_relasi,
       a.kode_mu,
       a.no_supp,
       a.kode_termin,
       a.diskon_def,
       a.kode_pajak,
       a.catatan,
       a.aktif,
       a.tipe,
       concat(no_supp, '-',nama_relasi) as subledger,
       b.nama_relasi,
       b.alamat,b.alamat2,b.kota,
       c.nama_termin,
       c.hari,
       c.persen,
       c.tempo,
       c.cod,
       d.kurs,
       d.kurs_pajak,
       e.nilai as nilai_pajak,
       a.kode_akun_hutang,
       f.no_akun no_hutang,
       f.nama_akun nama_hutang,
       f.tipe tipe_hutang,
       a.kode_akun_beban,
       g.no_akun no_beban,
       g.nama_akun nama_beban,
       g.tipe tipe_beban,
       a.beban_dikirim,
       a.beban_diambil,
       e.kode_akun_pajakbeli,
       h.no_akun no_pajakbeli,
       h.nama_akun nama_pajakbeli,
       h.tipe tipe_pajakbeli
from tb_m_supp a
     left outer join tb_m_relasi b on b.kode_relasi = a.kode_relasi
     left outer join tb_m_termin c on c.kode_termin = a.kode_termin
     left outer join tb_m_kurs d on d.kode_mu = a.kode_mu
     left outer join tb_m_pajak e on e.kode_pajak = a.kode_pajak
     left outer join tb_m_akun f on f.kode_akun = a.kode_akun_hutang
     left outer join tb_m_akun g on g.kode_akun = a.kode_akun_beban
     left outer join tb_m_akun h on h.kode_akun = e.kode_akun_pajakbeli
where IFNULL(a.kelas,'') <> "E" order by b.nama_relasi`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(selectSql);
};

const getListMSupplierFilter = async (ent, kelas) => {
  let vKelas;
  if (kelas === 'all') {
    vKelas = `IFNULL(a.kelas,'') <> "E"`;
  } else {
    vKelas = `IFNULL(a.kelas,'') = "E"`;
  }
  const selectSql = `
  select  
       a.kelas,
       a.kode_supp,
       a.kode_relasi,
       a.kode_mu,
       a.no_supp,
       a.kode_termin,
       a.diskon_def,
       a.kode_pajak,
       a.catatan,
       a.aktif,
       a.tipe,
       concat(no_supp, '-',nama_relasi) as subledger,
       b.nama_relasi,
       b.alamat,b.alamat2,b.kota,
       c.nama_termin,
       c.hari,
       c.persen,
       c.tempo,
       c.cod,
       d.kurs,
       d.kurs_pajak,
       e.nilai as nilai_pajak,
       a.kode_akun_hutang,
       f.no_akun no_hutang,
       f.nama_akun nama_hutang,
       f.tipe tipe_hutang,
       a.kode_akun_beban,
       g.no_akun no_beban,
       g.nama_akun nama_beban,
       g.tipe tipe_beban,
       a.beban_dikirim,
       a.beban_diambil,
       e.kode_akun_pajakbeli,
       h.no_akun no_pajakbeli,
       h.nama_akun nama_pajakbeli,
       h.tipe tipe_pajakbeli
from tb_m_supp a
     left outer join tb_m_relasi b on b.kode_relasi = a.kode_relasi
     left outer join tb_m_termin c on c.kode_termin = a.kode_termin
     left outer join tb_m_kurs d on d.kode_mu = a.kode_mu
     left outer join tb_m_pajak e on e.kode_pajak = a.kode_pajak
     left outer join tb_m_akun f on f.kode_akun = a.kode_akun_hutang
     left outer join tb_m_akun g on g.kode_akun = a.kode_akun_beban
     left outer join tb_m_akun h on h.kode_akun = e.kode_akun_pajakbeli
where ${vKelas} order by b.nama_relasi`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(selectSql);
};

const get_DlgDetailPO = async (ent, where) => {
  const SqlSelect = `
	SELECT
	a.*,
	udf_konversiqty(a.kode_item, a.sat_std, a.satuan,a.qty_sisa) AS sisa,
	b.no_sp,b.tgl_sp,b.keterangan,b.kode_termin,b.diskon_dok, b.kena_pajak, b.kirim_mu,
	c.catatan AS ket_pajak,
	d.nama_dept,
	e.nama_kerja,
	f.no_item, f.grp, f.tipe,
	udf_berat_item(a.kode_item,0) AS brt,
	f.kode_akun_persediaan,
	CAST(IFNULL((SELECT stok FROM tb_d_pp WHERE kode_pp=a.kode_pp AND id_pp=a.id_pp),'Y') AS CHAR(1)) persediaan,
	g.no_akun no_persediaan, g.nama_akun nama_persediaan, g.tipe tipe_persediaan,
	h.kode_entitas, ca.nama_cabang,
	t.nama_termin
  FROM tb_d_sp a
  LEFT JOIN tb_m_sp b ON b.kode_sp=a.kode_sp
  LEFT JOIN tb_m_pajak c ON c.kode_pajak=a.kode_pajak
  LEFT JOIN tb_m_dept d ON d.kode_dept=a.kode_dept
  LEFT JOIN tb_m_kerja e ON e.kode_kerja=a.kode_kerja
  LEFT JOIN tb_m_item f ON f.kode_item=a.kode_item
  LEFT JOIN tb_m_akun g ON g.kode_akun=f.kode_akun_persediaan
  LEFT JOIN tb_m_supp s ON s.kode_supp=b.kode_supp
  LEFT JOIN tb_m_fpb h ON h.kode_fpb=a.kode_fpb
  LEFT JOIN tb_cabang ca ON ca.kodecabang=a.kodecabang
  LEFT JOIN tb_m_termin t ON t.kode_termin=b.kode_termin
  
  
   WHERE ( s.aktif="Y" AND b.kode_supp LIKE "${where.kode_supp}" AND  a.qty_sisa > 0 AND b.approval="Y" AND  b.tgl_sp <= "${where.tgl_sp} 23:59:59" AND  b.kontrak = "${where.kontrak}") AND no_sp LIKE "${where.no_sp}"  AND id_sp LIKE "${where.id_sp}"
   HAVING persediaan = 'Y'
	  `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(SqlSelect);
};

const getMGrup = async (ent) => {
  const selectSql = `
  select kodegrup from tb_cabang_grup`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(selectSql);
};

const getMPpnAtasNama = async (ent) => {
  const selectSql = `
  select kodecabang,nama_cabang from tb_cabang`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(selectSql);
};

const getListDaftarPp = async (ent, where) => {
  const selectSql = `
  SELECT DISTINCT e.kode_pp, e.no_pp
FROM tb_d_pp a
     LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
     LEFT OUTER JOIN tb_m_pp e ON e.kode_pp = a.kode_pp
 WHERE  IFNULL(a.id,0) > 0 AND  a.qty_sisa > 0 AND  b.status<>"Non Aktif" AND  e.status <> "Tertutup" AND  e.approval="Y" AND e.produksi="${where.produksi}" AND e.tgl_pp <= "${where.tgl} 23:59:59" 
 ORDER BY tgl_pp DESC`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(selectSql);
};

const getListDaftarPpFilter = async (ent, produksi, tgl, tipe) => {
  const selectSql = `
  SELECT DISTINCT e.kode_pp, e.no_pp
FROM tb_d_pp a
     LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
     LEFT OUTER JOIN tb_m_pp e ON e.kode_pp = a.kode_pp
 WHERE  IFNULL(a.id,0) > 0 AND  a.qty_sisa > 0 AND  b.status<>"Non Aktif" AND  e.status <> "Tertutup" AND  e.approval="Y" AND e.produksi="${produksi}" AND e.tgl_pp <= "${tgl} 23:59:59" AND e.dokumen = "${tipe}" 
 ORDER BY tgl_pp DESC`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(selectSql);
};

const getDlgDetailPp = async (ent, where) => {
  const SqlSelect = `
  SELECT a.*,
       udf_konversiqty(a.kode_item, a.sat_std, a.satuan,a.qty_sisa) AS sisa,
       b.no_item,
       b.grp,
       b.kustom10,
       b.kustom9,
       udf_berat_item(a.kode_item,0) AS brt, 
       CAST(udf_berat_item(a.kode_item,0)*a.qty_std AS DECIMAL(18,4)) berat,
       e.kode_dept,
       e.no_pp,
       e.tgl_pp, b.status, e.keterangan
FROM tb_d_pp a
     LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
     LEFT OUTER JOIN tb_m_pp e ON e.kode_pp = a.kode_pp

 WHERE  IFNULL(a.id,0) > 0 AND  a.qty_sisa > 0 AND  b.status<>"Non Aktif" AND  e.status <> "Tertutup" AND  e.approval="Y" AND e.produksi="${where.produksi}" AND  e.tgl_pp <= "${where.tgl} 23:59:59" AND e.no_pp = "${where.no_pp}"
 ORDER BY tgl_pp DESC`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(SqlSelect);
};

const getDlgDetailPpItem = async (ent, where) => {
  const SqlSelect = `
	select a.*,
	udf_konversiqty(a.kode_item, a.sat_std, a.satuan,a.qty_sisa) as sisa,
	b.no_item,
	b.grp,
	b.kustom10,
	b.kustom9,
	udf_berat_item(a.kode_item,0) AS brt, 
	cast(udf_berat_item(a.kode_item,0)*a.qty_std as decimal(18,4)) berat,
	e.kode_dept,
	e.no_pp,
	e.tgl_pp, b.status, e.keterangan
from tb_d_pp a
  left outer join tb_m_item b on b.kode_item = a.kode_item
  left outer join tb_m_pp e on e.kode_pp = a.kode_pp

where a.qty_sisa > 0 and  ifnull(a.id,0) > 0 and  e.status <> "Tertutup" and  e.approval="Y" and e.produksi="${where.produksi}" and  e.tgl_pp <= "${where.tgl} 23:59:59" 
and b.grp like "%${where.kategori}%" and b.kustom10 like "%${where.kelompok}%" and b.kustom4 like "${where.merk}"
order by no_item`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(SqlSelect);
};

const getDlgDetailPpItemFilter = async (ent, produksi, tgl, kategori, kelompok, merk, tipe) => {
  const SqlSelect = `
	select a.*,
	udf_konversiqty(a.kode_item, a.sat_std, a.satuan,a.qty_sisa) as sisa,
	b.no_item,
	b.grp,
	b.kustom10,
	b.kustom9,
	udf_berat_item(a.kode_item,0) AS brt, 
	cast(udf_berat_item(a.kode_item,0)*a.qty_std as decimal(18,4)) berat,
	e.kode_dept,
	e.no_pp,
	e.tgl_pp, b.status, e.keterangan
from tb_d_pp a
  left outer join tb_m_item b on b.kode_item = a.kode_item
  left outer join tb_m_pp e on e.kode_pp = a.kode_pp

where a.qty_sisa > 0 and  ifnull(a.id,0) > 0 and  e.status <> "Tertutup" and  e.approval="Y" and e.produksi="${produksi}" and  e.tgl_pp <= "${tgl} 23:59:59" 
and b.grp like "%${kategori === 'all' ? '%' : kategori}%" and b.kustom10 like "%${
    kelompok === 'all' ? '%' : kelompok
  }%" and b.kustom4 like "${merk === 'all' ? '%' : merk}" and e.dokumen = "${tipe}"
order by no_item`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  console.log('SqlSelect = ', SqlSelect);
  return dbEnt.query(SqlSelect);
};

const postSimpanPo = async (body, dbEnt, dbPoolSales, pUcode) => {
  let connection;

  try {
    const tokenKey = `token:${body.token}`;
    const tokenStatus = await redisClient.get(tokenKey);
    if (!tokenStatus) {
      // throw new Error('Token tidak valid atau sudah digunakan.');
      return {
        result: 'Token tidak valid atau sudah digunakan.',
        token: body.token,
      };
    }
    await redisClient.del(tokenKey); // hapus token agar one-time

    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlQueryHeader = `
    INSERT INTO tb_m_sp
    (
      kode_sp, no_sp, tgl_sp, kode_supp, tgl_berlaku, tgl_kirim, alamat_kirim, via, fob, kode_termin,
      kode_mu, kurs, kurs_pajak, kena_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu,
      netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, keterangan, status,
      userid, tgl_update, approval, tgl_approval, kirim_langsung, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota, 
      kontrak, kode_beli, fdo, produksi
    )
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `;

    const headerValues = [
      pUcode,
      'no_sp',
      'tgl_sp',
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
      'status_kirim',
      'no_sjpabrik',
      'tgl_sjpabrik',
      'tgl_sjfax',
      'nota',

      'kontrak',
      'kode_beli',
      'fdo',
      'produksi',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      if (a === pUcode) {
        return pUcode;
      } else {
        return body[a] !== undefined && body[a] !== '' ? body[a] : null;
      }
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    // Memproses detail data jika query header berhasil dieksekusi
    for (const detail of body.detailPo) {
      const SqlQueryDetail = `
      INSERT INTO tb_d_sp
      (
        kode_sp, id_sp, kode_pp, id_pp, kode_so, id_so, kode_item, diskripsi, satuan, qty,
        sat_std, qty_std, qty_sisa, qty_batal, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu,
        potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, kode_fpb, 
        id_fpb, kode_fpac, id_fpac, kontrak, fpo_qty, fpo_diameter, fpo_kg, fpo_btg, fpo_harga_kg, fpo_harga_btg, 
        fpo_jarak, kodecabang, kodegrup, kodepemilik, harga_cabang, catatan_cabang, catatan_dashboard, tgl_selesai
      )
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `;

      // , , , , , , , , , , ,
      const detailValues = [
        pUcode,
        'id',
        'kode_pp',
        'id_pp',
        'kode_so',
        'id_so',
        'kode_item',
        'nama_barang',
        'satuan',
        'kuantitas',

        'sat_std',
        'qty_std',
        'qty_sisa',
        'qty_batal',
        'kode_mu',
        'kurs',
        'kurs_pajak',
        'harga',
        'diskon',
        'diskon_mu',

        'potongan',
        'kode_pajak',
        'pajak',
        'include',
        'pajak_mu',
        'jumlah',
        'jumlah',
        'kode_dept',
        'kode_kerja',
        'kode_fpb',

        'id_fpb',
        'kode_fpac',
        'id_fpac',
        'kontrak',
        'kuantitas_kg',
        'diameter',
        'kg_btg',
        'kuantitas_btg',
        'harga_kg',
        'harga_btg',

        'jarak_cm',
        'kodecabang',
        'po_grup',
        'kodepemilik',
        'harga_cabang',
        'catatan_cabang',
        'catatan_dashboard',
        'tgl_selesai',
      ];

      const detailValuesMapped = detailValues.map((a) => {
        if (a === pUcode) {
          return pUcode;
        } else {
          return detail[a] !== undefined && detail[a] !== '' ? detail[a] : null;
        }
      });

      // Eksekusi query detail di sini menggunakan connection
      const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

      // Handle hasil eksekusi detailResult sesuai kebutuhan
      if (!detailResult) {
        // Proses detail gagal, lakukan penanganan kesalahan jika diperlukan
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

const getHargaPembelianItemTerakhir = async (ent, kode_item) => {
  const SqlSelect = `
  SELECT DISTINCT
      a.kode_item, i.nama_item, b.no_sp AS no_dok, b.tgl_sp AS tgl, r.nama_relasi, a.harga_mu
      FROM tb_d_sp a
      LEFT JOIN tb_m_sp b ON b.kode_sp = a.kode_sp
      LEFT JOIN tb_m_supp c ON c.kode_supp=b.kode_supp
      LEFT JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi 
      LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
      WHERE a.kode_item = '${kode_item}'
      ORDER BY b.tgl_sp DESC, b.no_sp 
      LIMIT 20`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(SqlSelect);
};

const getHargaPembelianPerSupp = async (ent, kode_item, kode_relasi, jenis) => {
  const SqlSelect = `
  SELECT b.harga,b.diskon,b.potongan
                FROM (
                  SELECT kode_item,kode_relasi,MAX(tanggal) tanggal
                  FROM tb_m_harga 
                  WHERE jenis = "${jenis ? jenis : 'B'}" AND berlaku= "Y" 
                      AND kode_item = '${kode_item}' 
                      AND kode_relasi = '${kode_relasi}' 
                  GROUP BY kode_item,kode_relasi) a 
                LEFT JOIN tb_m_harga b 
                  ON b.kode_item=a.kode_item AND b.kode_relasi=a.kode_relasi AND b.tanggal=a.tanggal`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(SqlSelect);
};

const getHargaPembelianPoSupp = async (ent, kode_item, kode_supp) => {
  const SqlSelect = `
  SELECT d.harga_mu,d.diskon,d.diskon_mu,d.potongan_mu, d.pajak
                            FROM tb_d_sp d 
                            LEFT OUTER JOIN tb_m_sp m ON m.kode_sp = d.kode_sp 
                            WHERE d.kode_item = '${kode_item}' 
                      AND m.kode_supp = '${kode_supp}' 
                            ORDER BY m.tgl_sp DESC LIMIT 1`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(SqlSelect);
};

const getHargaPembelianPerItem = async (ent, kode_item) => {
  const SqlSelect = `
  SELECT harga4 AS harga_mu, kustom1 AS diskon, nama_cetak, nama_item, kode_item
                              FROM tb_m_item 
                              WHERE kode_item = '${kode_item}'`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(SqlSelect);
};

const getListEditPo = async (ent, kode_sp) => {
  const SqlSelect = `
  SELECT
	pp.no_pp AS no_pp,a.*,
	udf_konversiqty(a.kode_item, a.sat_std, a.satuan,a.qty_sisa) AS sisa,
	b.*, r.nama_relasi,
	c.catatan AS ket_pajak,
	d.nama_dept,
	e.nama_kerja,
	f.no_item, f.grp, f.tipe,
	udf_berat_item(a.kode_item,0) AS brt,
	f.kode_akun_persediaan,
	CAST(IFNULL((SELECT stok FROM tb_d_pp WHERE kode_pp=a.kode_pp AND id_pp=a.id_pp),'Y') AS CHAR(1)) persediaan,
	g.no_akun no_persediaan, g.nama_akun nama_persediaan, g.tipe tipe_persediaan,
	h.kode_entitas, ca.nama_cabang,
	t.nama_termin
  FROM tb_d_sp a
  LEFT JOIN tb_m_sp b ON b.kode_sp=a.kode_sp
  LEFT JOIN tb_m_pajak c ON c.kode_pajak=a.kode_pajak
  LEFT JOIN tb_m_dept d ON d.kode_dept=a.kode_dept
  LEFT JOIN tb_m_kerja e ON e.kode_kerja=a.kode_kerja
  LEFT JOIN tb_m_item f ON f.kode_item=a.kode_item
  LEFT JOIN tb_m_akun g ON g.kode_akun=f.kode_akun_persediaan
  LEFT JOIN tb_m_supp s ON s.kode_supp=b.kode_supp
  LEFT JOIN tb_m_fpb h ON h.kode_fpb=a.kode_fpb
  LEFT JOIN tb_cabang ca ON ca.kodecabang=a.kodecabang
  LEFT JOIN tb_m_termin t ON t.kode_termin=b.kode_termin
  LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
  LEFT JOIN tb_m_pp pp ON pp.kode_pp = a.kode_pp
  WHERE b.kode_sp  = '${kode_sp}'`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(SqlSelect);
};

const getListMasterEditPO = async (ent, kode_sp) => {
  const SqlSelect = `SELECT b.*, t.nama_termin, r.nama_relasi FROM
  tb_m_sp b
  LEFT JOIN tb_m_termin t ON t.kode_termin = b.kode_termin
  LEFT JOIN tb_m_supp s ON s.kode_supp = b.kode_supp
  LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
  WHERE b.kode_sp = '${kode_sp}'`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(SqlSelect);
}
const getListDetailEditPO = async (ent, kode_sp) => {
  const SqlSelect = `SELECT
	pp.no_pp AS no_pp,a.*,
	udf_konversiqty(a.kode_item, a.sat_std, a.satuan,a.qty_sisa) AS sisa,
	c.catatan AS ket_pajak,
	d.nama_dept,
	e.nama_kerja,
	f.no_item, f.grp, f.tipe,
	udf_berat_item(a.kode_item,0) AS brt,
	f.kode_akun_persediaan,
	CAST(IFNULL((SELECT stok FROM tb_d_pp WHERE kode_pp=a.kode_pp AND id_pp=a.id_pp),'Y') AS CHAR(1)) persediaan,
	g.no_akun no_persediaan, g.nama_akun nama_persediaan, g.tipe tipe_persediaan,
	h.kode_entitas, ca.nama_cabang
  FROM tb_d_sp a
  LEFT JOIN tb_m_pajak c ON c.kode_pajak=a.kode_pajak
  LEFT JOIN tb_m_dept d ON d.kode_dept=a.kode_dept
  LEFT JOIN tb_m_kerja e ON e.kode_kerja=a.kode_kerja
  LEFT JOIN tb_m_item f ON f.kode_item=a.kode_item
  LEFT JOIN tb_m_akun g ON g.kode_akun=f.kode_akun_persediaan
  LEFT JOIN tb_m_fpb h ON h.kode_fpb=a.kode_fpb
  LEFT JOIN tb_cabang ca ON ca.kodecabang=a.kodecabang
  LEFT JOIN tb_m_pp pp ON pp.kode_pp = a.kode_pp
  WHERE a.kode_sp  = '${kode_sp}'`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(SqlSelect);
}

const patchEditSimpanPo = async (body, dbEnt, dbPoolSales) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

      // Delete Asli
      const SqlDeleteDetail = `DELETE FROM tb_d_sp WHERE kode_sp = '${body.kode_sp}'`;
      const deleteResult = await connection.query(SqlDeleteDetail);
  
      if (!deleteResult) {
        throw new Error('Gagal menghapus detail');
      }
  
      const SqlQueryHeader = `
      UPDATE tb_m_sp SET
      no_sp = ?,
      tgl_sp = ?,
      kode_supp = ?,
      tgl_berlaku = ?,
      tgl_kirim = ?,
      alamat_kirim = ?,
      via = ?,
      fob = ?,
      kode_termin = ?,
  
      kode_mu = ?,
      kurs = ?,
      kurs_pajak = ?,
      kena_pajak = ?,
      total_mu = ?,
      diskon_dok = ?,
      diskon_dok_mu = ?,
      total_diskon_mu = ?,
      total_pajak_mu = ?,
      kirim_mu = ?,
  
      netto_mu = ?,
      total_rp = ?,
      diskon_dok_rp = ?,
      total_diskon_rp = ?,
      total_pajak_rp = ?,
      kirim_rp = ?,
      netto_rp = ?,
      total_berat = ?,
      keterangan = ?,
      status = ?,
  
      userid = ?,
      tgl_update = ?,
      approval = ?,
      tgl_approval = ?,
      kirim_langsung = ?,
      status_kirim = ?,
      no_sjpabrik = ?,
      tgl_sjpabrik = ?,
      tgl_sjfax = ?,
      nota = ?,
  
      kontrak = ?,
      kode_beli = ?,
      fdo = ?,
      produksi = ?
      WHERE kode_sp = ?
    `;
  
      const headerValues = [
        'no_sp',
        'tgl_sp',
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
        'status_kirim',
        'no_sjpabrik',
        'tgl_sjpabrik',
        'tgl_sjfax',
        'nota',
  
        'kontrak',
        'kode_beli',
        'fdo',
        'produksi',
        'kode_sp',
      ];
  
      const headerValuesMapped = headerValues.map((a) => {
        // return body[a] !== undefined ? body[a] : null;
        return body[a] !== undefined && body[a] !== '' ? body[a] : null;
      });
  
      const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
  
      for (const detail of body.detailPo) {
        const SqlQueryDetail = `
        INSERT INTO tb_d_sp
        (
          kode_sp, id_sp, kode_pp, id_pp, kode_so, id_so, kode_item, diskripsi, satuan, qty,
          sat_std, qty_std, qty_sisa, qty_batal, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu,
          potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, kode_fpb, 
          id_fpb, kode_fpac, id_fpac, kontrak, fpo_qty, fpo_diameter, fpo_kg, fpo_btg, fpo_harga_kg, fpo_harga_btg, 
          fpo_jarak, kodecabang, kodegrup, kodepemilik, harga_cabang, catatan_cabang, catatan_dashboard, tgl_selesai
        )
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        `;
  
        const detailValues = [
          'kode_sp',
          'id',
          'kode_pp',
          'id_pp',
          'kode_so',
          'id_so',
          'kode_item',
          'nama_barang',
          'satuan',
          'kuantitas',
  
          'sat_std',
          'qty_std',
          'qty_sisa',
          'qty_batal',
          'kode_mu',
          'kurs',
          'kurs_pajak',
          'harga',
          'diskon',
          'diskon_mu',
  
          'potongan',
          'kode_pajak',
          'pajak',
          'include',
          'pajak_mu',
          'jumlah',
          'jumlah',
          'kode_dept',
          'kode_kerja',
          'kode_fpb',
  
          'id_fpb',
          'kode_fpac',
          'id_fpac',
          'kontrak',
          'kuantitas_kg',
          'diameter',
          'kg_btg',
          'kuantitas_btg',
          'harga_kg',
          'harga_btg',
  
          'jarak_cm',
          'kodecabang',
          'po_grup',
          'kodepemilik',
          'harga_cabang',
          'catatan_cabang',
          'catatan_dashboard',
          'tgl_selesai',
        ];
  
        const detailValuesMapped = detailValues.map((a) => {
          return detail[a] !== undefined && detail[a] !== '' ? detail[a] : null;
        });
  
        const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);
  
        if (!detailResult) {
          throw new Error('Gagal menyimpan detail');
        }
      }
  
      const detailUpdate = `
      UPDATE tb_d_sp SET
      sat_std = satuan
      WHERE kode_sp = ?
      `;
  
      const detailUpdateValues = [body.kode_sp];
  
      const detailResultUpdate = await connection.query(detailUpdate, detailUpdateValues);
  
      await connection.commit();
      return [headerResult, detailResultUpdate];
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

const patchEditSimpanPoPembatalan = async (body, dbEnt, dbPoolSales) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    if(body.statusDok === 'Terbuka'){

      // Delete Asli
      // const SqlDeleteDetail = `DELETE FROM tb_d_sp WHERE kode_sp = '${body.kode_sp}'`;
      // const deleteResult = await connection.query(SqlDeleteDetail);
  
      // if (!deleteResult) {
      //   throw new Error('Gagal menghapus detail');
      // }
  
      const SqlQueryHeader = `
      UPDATE tb_m_sp SET
      no_sp = ?,
      tgl_sp = ?,
      kode_supp = ?,
      tgl_berlaku = ?,
      tgl_kirim = ?,
      alamat_kirim = ?,
      via = ?,
      fob = ?,
      kode_termin = ?,
  
      kode_mu = ?,
      kurs = ?,
      kurs_pajak = ?,
      kena_pajak = ?,
      total_mu = ?,
      diskon_dok = ?,
      diskon_dok_mu = ?,
      total_diskon_mu = ?,
      total_pajak_mu = ?,
      kirim_mu = ?,
  
      netto_mu = ?,
      total_rp = ?,
      diskon_dok_rp = ?,
      total_diskon_rp = ?,
      total_pajak_rp = ?,
      kirim_rp = ?,
      netto_rp = ?,
      total_berat = ?,
      keterangan = ?,
      status = ?,
  
      userid = ?,
      tgl_update = ?,
      approval = ?,
      tgl_approval = ?,
      kirim_langsung = ?,
      status_kirim = ?,
      no_sjpabrik = ?,
      tgl_sjpabrik = ?,
      tgl_sjfax = ?,
      nota = ?,
  
      kontrak = ?,
      kode_beli = ?,
      fdo = ?,
      produksi = ?
      WHERE kode_sp = ?
    `;
  
      const headerValues = [
        'no_sp',
        'tgl_sp',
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
        'status_kirim',
        'no_sjpabrik',
        'tgl_sjpabrik',
        'tgl_sjfax',
        'nota',
  
        'kontrak',
        'kode_beli',
        'fdo',
        'produksi',
        'kode_sp',
      ];
  
      const headerValuesMapped = headerValues.map((a) => {
        // return body[a] !== undefined ? body[a] : null;
        return body[a] !== undefined && body[a] !== '' ? body[a] : null;
      });
  
      const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
  
      // for (const detail of body.detailPo) {
      //   const SqlQueryDetail = `
      //   INSERT INTO tb_d_sp
      //   (
      //     kode_sp, id_sp, kode_pp, id_pp, kode_so, id_so, kode_item, diskripsi, satuan, qty,
      //     sat_std, qty_std, qty_sisa, qty_batal, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu,
      //     potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, kode_fpb, 
      //     id_fpb, kode_fpac, id_fpac, kontrak, fpo_qty, fpo_diameter, fpo_kg, fpo_btg, fpo_harga_kg, fpo_harga_btg, 
      //     fpo_jarak, kodecabang, kodegrup, kodepemilik, harga_cabang, catatan_cabang, catatan_dashboard, tgl_selesai
      //   )
      //   VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      //   `;
  
      //   const detailValues = [
      //     'kode_sp',
      //     'id',
      //     'kode_pp',
      //     'id_pp',
      //     'kode_so',
      //     'id_so',
      //     'kode_item',
      //     'nama_barang',
      //     'satuan',
      //     'kuantitas',
  
      //     'sat_std',
      //     'qty_std',
      //     'qty_sisa',
      //     'qty_batal',
      //     'kode_mu',
      //     'kurs',
      //     'kurs_pajak',
      //     'harga',
      //     'diskon',
      //     'diskon_mu',
  
      //     'potongan',
      //     'kode_pajak',
      //     'pajak',
      //     'include',
      //     'pajak_mu',
      //     'jumlah',
      //     'jumlah',
      //     'kode_dept',
      //     'kode_kerja',
      //     'kode_fpb',
  
      //     'id_fpb',
      //     'kode_fpac',
      //     'id_fpac',
      //     'kontrak',
      //     'kuantitas_kg',
      //     'diameter',
      //     'kg_btg',
      //     'kuantitas_btg',
      //     'harga_kg',
      //     'harga_btg',
  
      //     'jarak_cm',
      //     'kodecabang',
      //     'po_grup',
      //     'kodepemilik',
      //     'harga_cabang',
      //     'catatan_cabang',
      //     'catatan_dashboard',
      //     'tgl_selesai',
      //   ];
  
      //   const detailValuesMapped = detailValues.map((a) => {
      //     return detail[a] !== undefined && detail[a] !== '' ? detail[a] : null;
      //   });
  
      //   const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);
  
      //   if (!detailResult) {
      //     throw new Error('Gagal menyimpan detail');
      //   }
      // }
  
      const detailUpdate = `
      UPDATE tb_d_sp SET
      sat_std = satuan
      WHERE kode_sp = ?
      `;
  
      const detailUpdateValues = [body.kode_sp];
  
      const detailResultUpdate = await connection.query(detailUpdate, detailUpdateValues);
      
      await connection.commit();
      return [headerResult, detailResultUpdate];
    }else if(body.statusDok.toLowerCase() === 'proses'){
        
      // if (body.detailPo.length > 0) {
      //     await connection.query(
      //       'update tb_d_sp set qty_batal=?, qty_sisa = ? where kode_sp = ?',
      //       {
      //         replacements: [body.detailPo[0].qty_batal, body.detailPo[0].qty_sisa, body.kode_sp],
      //         transaction: t,
      //       },
      //     );
      // }
      const SqlQueryHeader = `UPDATE tb_m_sp SET status = ? WHERE kode_sp = ?`;

      const headerValues = ['status', 'kode_sp'];

      const headerValuesMapped = headerValues.map((a) => {
        return body[a] !== undefined && body[a] !== '' ? body[a] : null;
      });

      const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
      for (const detail of body.detailPo) {
        const SqlQueryDetail = `
      UPDATE tb_d_sp SET qty_batal = IFNULL(qty_sisa,0), qty_sisa = 0 WHERE kode_sp = ?`;
  
      const detailValues = ['qty_batal', 'qty_sisa', 'kode_sp'];
  
      // const detailValuesMapped = detailValues.map((a) => {
      //   return detail[a] !== undefined && detail[a] !== '' ? detail[a] : null;
      // });
  
      // const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);
      const detailResult = await connection.query(SqlQueryDetail, [detail.kode_sp]);
    }
    await connection.commit();
    // return detailResult;


    }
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

const getListCetakTtd = async (ent, kode_sp) => {
  const SqlSelect = `
	SELECT * FROM tb_cetakttd WHERE kode_dokumen = '${kode_sp}'`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(SqlSelect);
};

const postSimpanCetakTtd = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    const SqlQueryHeader = `
    INSERT INTO tb_cetakttd
    (
		kode_dokumen,nip1,nip2,nip3,nip4,nip5,nip6
    )
    VALUES (?,?,?,?,?,?,?)
  `;

    const headerValues = ['kode_dokumen', 'nip1', 'nip2', 'nip3', 'nip4', 'nip5', 'nip6'];

    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined && body[a] !== '' ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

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

const patchUpdateCetakTtd = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    const SqlQueryHeader = `
		UPDATE tb_cetakttd SET
		nip2 = ?
		WHERE kode_dokumen = ?
  `;

    const headerValues = ['nip2', 'kode_dokumen'];

    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined && body[a] !== '' ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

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

const getListDetailDok = async (ent, kode_sp) => {
  const SqlSelect = `
	SELECT a.*,
	b.no_item,
	a.qty_std-a.qty_sisa-a.qty_batal AS sisa,
	CONVERT(b.berat*a.qty_std,DECIMAL(18,4)) berat
FROM tb_d_sp a
  LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
  WHERE kode_sp = '${kode_sp}'`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(SqlSelect);
};

const getDetailPoPrint = async (ent, kode_sp) => {
  const SqlCall = `SET @line_num=0`;
  const selectSql = `
	SELECT @line_num:=@line_num+1 as line_num, 
  a.*,
  IFNULL(diskon_mu,0)+IFNULL(potongan_mu,0) AS pot_mu,
  a.harga_mu*b.kurs AS harga_rp,
  a.jumlah_mu/a.qty_std AS harga_std,
  b.userid AS peminta,b.no_sp,b.keterangan,b.alamat_kirim AS alamat,b.tgl_berlaku,b.fob,
  b.tgl_sp,b.tgl_berlaku AS tgl_blk,
  b.total_mu, b.total_pajak_mu, b.kirim_mu, b.diskon_dok_mu, b.netto_mu,b.tgl_kirim,
  c.no_pp, 
  d.kode_supp,a.qty_std*f.berat AS jml_berat,
  e.nama_relasi,e.alamat AS alamat_relasi,
  d.alias_nama AS nama_alias,d.alias_alamat AS alamat_alias,
  f.no_item,f.kustom5,f.kustom6,f.kustom7,f.kustom8,f.kustom9,
  IF(IFNULL(f.kustom3,'')='',f.nama_item,f.kustom3) AS nama_po,
  IF(LOCATE('Net',t.nama_termin)>1,CONCAT(t.nama_termin,' Hari'),
     IF(t.tempo=0,t.nama_termin,CONCAT(t.tempo,' Hari'))) AS nama_termin,
  IF(b.kena_pajak='I', b.netto_mu-IFNULL(b.kirim_mu,0)-b.total_pajak_mu,
    IF(b.kena_pajak='E', b.total_mu-IFNULL(b.diskon_dok_mu,0),0)) AS dpp_mu,
  ca.nama_cabang,ca.alamat_cabang,ca.alamat2_cabang,ca.alamat3_cabang,
  fpb.no_fpb,
  p.nama_divisi,p.nama_prsh,p.alamat1,p.alamat2,p.alamat3, d.alias_nama, d.alias_alamat      
FROM tb_d_sp a
LEFT JOIN tb_m_sp b ON b.kode_sp=a.kode_sp
LEFT JOIN tb_m_pp C ON C.kode_pp=a.kode_pp
LEFT JOIN tb_m_supp d ON d.kode_supp=b.kode_supp
LEFT JOIN tb_m_relasi e ON e.kode_relasi=d.kode_relasi
LEFT JOIN tb_m_item f ON f.kode_item=a.kode_item
LEFT JOIN tb_m_termin t ON t.kode_termin=b.kode_termin
LEFT JOIN tb_cabang ca ON ca.kodecabang=a.kodecabang
LEFT JOIN tb_m_fpb fpb ON fpb.kode_fpb=a.kode_fpb
LEFT JOIN tb_perusahaan p ON IFNULL(p.kode,"")<>""
WHERE b.kode_sp='${kode_sp}' 
GROUP BY a.kode_sp,a.id_sp`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(SqlCall).then(() => dbEnt.query(selectSql));

  // return dbEnt.query(selectSql);
};

const getDaftarPoPrint = async (ent, tgl_awal, tgl_akhir) => {
  const SqlCall = `SET @line_num=0`;
  const selectSql = `
	SELECT @line_num:=@line_num+1 as line_num, a.*
FROM
(
SELECT 
  a.*,CONCAT(a.no_sp," [",a.status,"]")AS nosp,
  b.no_supp, c.nama_relasi, b.tipe,
  CONCAT(b.no_supp, ' - ',c.nama_relasi) AS nama_supplier,
  t.nama_termin,
  e.no_pp, p.nama_divisi,p.nama_prsh as nama_entitas,p.alamat1,p.alamat2,p.alamat3
FROM tb_m_Sp a
LEFT OUTER JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
LEFT JOIN tb_d_sp d ON d.kode_sp=a.kode_sp
LEFT OUTER JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT JOIN tb_m_pp e ON e.kode_pp=d.kode_pp
LEFT JOIN tb_perusahaan p ON IFNULL(p.kode,"")<>""
GROUP BY a.kode_sp
) a
WHERE a.tgl_sp BETWEEN '${tgl_awal} 00:00:00' AND '${tgl_akhir} 23:59:59'`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(SqlCall).then(() => dbEnt.query(selectSql));

  // return dbEnt.query(selectSql);
};
const PembatalanPO = async (body, dbEnt, t) => {
  try {
    // const quDeleteDetail = `DELETE FROM tb_d_sp WHERE kode_sp = ?`;
    const quMaster = `UPDATE tb_m_sp SET no_sp = ?, tgl_sp = ?, kode_supp = ?, tgl_berlaku = ?, tgl_kirim = ?, alamat_kirim = ?, via = ?, fob = ?, kode_termin = ?, kode_mu = ?, kurs = ?, kurs_pajak = ?, kena_pajak = ?, total_mu = ?, diskon_dok = ?, diskon_dok_mu = ?, total_diskon_mu = ?, total_pajak_mu = ?, kirim_mu = ?, netto_mu = ?, total_rp = ?, diskon_dok_rp = ?, total_diskon_rp = ?, total_pajak_rp = ?, kirim_rp = ?, netto_rp = ?, total_berat = ?, keterangan = ?, status = ?, userid = ?, tgl_update = ?, approval = ?, tgl_approval = ?, kirim_langsung = ?, status_kirim = ?, no_sjpabrik = ?, tgl_sjpabrik = ?, tgl_sjfax = ?, nota = ?, kontrak = ?, kode_beli = ?, fdo = ?, produksi = ? WHERE kode_sp = ?`;
    // const quDetail = ` INSERT INTO tb_d_sp ( kode_sp, id_sp, kode_pp, id_pp, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, kode_fpb, id_fpb, kode_fpac, id_fpac, kontrak, fpo_qty, fpo_diameter, fpo_kg, fpo_btg, fpo_harga_kg, fpo_harga_btg, fpo_jarak, kodecabang, kodegrup, kodepemilik, harga_cabang, catatan_cabang, catatan_dashboard, tgl_selesai ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;
    const quUpdate = `UPDATE tb_d_sp SET kode_pp = ?, id_pp = ?, kode_so = ?, id_so = ?, diskripsi = ?, satuan = ?, qty = ?, sat_std = ?, qty_std = ?, qty_sisa = ?, qty_batal = ?, kode_mu = ?, kurs = ?, kurs_pajak = ?, harga_mu = ?, diskon = ?, diskon_mu = ?, potongan_mu = ?, kode_pajak = ?, pajak = ?, include = ?, pajak_mu = ?, jumlah_mu = ?, jumlah_rp = ?, kode_dept = ?, kode_kerja = ?, kode_fpb = ?, id_fpb = ?, kode_fpac = ?, id_fpac = ?, kontrak = ?, fpo_qty = ?, fpo_diameter = ?, fpo_kg = ?, fpo_btg = ?, fpo_harga_kg = ?, fpo_harga_btg = ?, fpo_jarak = ?, kodecabang = ?, kodegrup = ?, kodepemilik = ?, harga_cabang = ?, catatan_cabang = ?, catatan_dashboard = ?, tgl_selesai = ? WHERE kode_sp = ? AND id_sp = ? AND kode_item = ?`
    // await dbEnt.query(quDeleteDetail, {
    //   replacements: [body.kode_sp],
    //   transaction: t,
    // });
    const valuesMaster = [
      body.no_sp,
      body.tgl_sp,
      body.kode_supp,
      body.tgl_berlaku,
      body.tgl_kirim,
      body.alamat_kirim,
      body.via,
      body.fob,
      body.kode_termin,
      body.kode_mu,
      body.kurs,
      body.kurs_pajak,
      body.kena_pajak,
      body.total_mu,
      body.diskon_dok,
      body.diskon_dok_mu,
      body.total_diskon_mu,
      body.total_pajak_mu,
      body.kirim_mu,
      body.netto_mu,
      body.total_rp,
      body.diskon_dok_rp,
      body.total_diskon_rp,
      body.total_pajak_rp,
      body.kirim_rp,
      body.netto_rp,
      body.total_berat,
      body.keterangan,
      body.status,
      body.userid,
      body.tgl_update,
      body.approval,
      body.tgl_approval,
      body.kirim_langsung,
      body.status_kirim,
      body.no_sjpabrik,
      body.tgl_sjpabrik,
      body.tgl_sjfax,
      body.nota,
      body.kontrak,
      body.kode_beli,
      body.fdo,
      body.produksi,
      body.kode_sp,
    ];

    await dbEnt.query(quMaster, {
      replacements: valuesMaster,
      transaction: t,
    });
    for (const detail of body.detailPo) {
      const valuesDetail = [
        detail.kode_pp,
        detail.id_pp,
        detail.kode_so,
        detail.id_so,
        detail.nama_barang,
        detail.satuan,
        detail.kuantitas,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.qty_batal,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah,
        detail.jumlah,
        detail.kode_dept,
        detail.kode_kerja,
        detail.kode_fpb,
        detail.id_fpb,
        detail.kode_fpac,
        detail.id_fpac,
        detail.kontrak,
        detail.kuantitas_kg,
        detail.diameter,
        detail.kg_btg,
        detail.kuantitas_btg,
        detail.harga_kg,
        detail.harga_btg,
        detail.jarak_cm,
        detail.kodecabang,
        detail.po_grup,
        detail.kodepemilik,
        detail.harga_cabang,
        detail.catatan_cabang,
        detail.catatan_dashboard,
        detail.tgl_selesai,
        body.kode_sp,
        detail.id,
        detail.kode_item
      ];
      await dbEnt.query(quUpdate, {
        replacements: valuesDetail,
        transaction: t,
      });
    }
    if (body.detailPo.length > 0) {
      if ((body.kirim_langsung === 'Y' && body.entitas === '898') || body.entitas === '698') {
        await dbEnt.query(
          'update tb_d_so set qty_batal=ifnull(qty_batal,0)+ifnull(qty_sisa,0), qty_sisa =0 where kode_so = ?',
          {
            replacements: [body.detailPo[0].kode_so],
            transaction: t,
          },
        );
        await dbEnt.query('update tb_m_so set keterangan_batal = ? where kode_so = ?', {
          replacements: [`Pembatalan PO No: ${body.detailPo[0].kode_so}`, body.detailPo[0].kode_so],
          transaction: t,
        });
      }
    }

    if (body.entitas === '898' || body.entitas === '698') {
      // await dbEnt.query(
      //   `UPDATE tb_m_sp a
      //   LEFT JOIN tb_d_sp b ON b.kode_sp=a.kode_sp
      //   LEFT JOIN tb_d_fpb c ON c.kode_fpb=b.kode_fpb AND c.id_fpb=b.id_fpb
      //   SET c.kode_booking=a.kode_supp
      //   WHERE a.kode_sp= ?
      //           AND IFNULL(b.kode_fpb,"")<>""
      //           AND IFNULL(a.kode_supp,"")<>IFNULL(c.kode_booking,"")`,
      //   {
      //     replacements: [body.kode_sp],
      //     transaction: t,
      //   },
      // );
      for (const detail of body.detailPo) {
        if (detail.kode_pp) {
          const [tempData] = await dbEnt.query('select * from tb_d_pp WHERE kode_pp = ? AND id_pp = ?', {
            replacements: [detail.kode_pp, detail.id_pp],
            transaction: t,
          });

          if (tempData[0].kode_prapp != null) {
            await dbEnt.query('UPDATE tb_d_prapp SET app="N" WHERE kode_prapp= ? AND id_prapp= ?', {
              replacements: [tempData[0].kode_pp, tempData[0].id_pp],
              transaction: t,
            });
          }
          if (tempData[0].kode_prapp != null) {
            await dbEnt.query('UPDATE tb_d_pp SET kode_prapp=NULL,id_prapp=NULL WHERE kode_pp = ? AND id_pp= ?', {
              replacements: [tempData[0].kode_pp, tempData[0].id_pp],
              transaction: t,
            });
          }
        }
      }
      for (const detail of body.detailPo) {
        const dbPoolsCabang = await initializeBranchConnections();

        const dbEntCabang = dbPoolsCabang.pools[detail.kode_entitas];

        if (!dbEntCabang) {
          throw new Error(`Invalid 'ent cabang' value`);
        }
        await dbEntCabang.transaction(async (tCabang) => {
          console.log('MASUK SINI');
          await dbEnt.query(
            `UPDATE tb_d_sp SET qty_batal=IFNULL(qty_batal,0)+qty_sisa WHERE qty_sisa>0 AND kode_fpb = ? AND id_fpb = ?`,
            {
              replacements: [detail.kode_fpb, detail.id_fpb],
              transaction: tCabang,
            },
          );

          await dbEnt.query(`UPDATE tb_d_sp SET qty_sisa=0 WHERE qty_sisa>0 AND kode_fpb = ? AND id_fpb = ?`, {
            replacements: [detail.kode_fpb, detail.id_fpb],
            transaction: tCabang,
          });
          await dbEnt.query(
            `UPDATE tb_m_sp m LEFT JOIN tb_d_sp d ON d.kode_sp=m.kode_sp SET m.status="Tertutup" WHERE d.kode_fpb = ? AND d.id_fpb = ?`,
            {
              replacements: [detail.kode_fpb, detail.id_fpb],
              transaction: tCabang,
            },
          );
        });
        // throw new Error(`RRRR`);
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  getListPO,
  getListPOHeader,
  getListMTermin,
  getListMAreaBeli,
  getListMSupplier,
  get_DlgDetailPO,
  getMGrup,
  getMPpnAtasNama,
  getListDaftarPp,
  getDlgDetailPp,
  getDlgDetailPpItem,
  postSimpanPo,
  getHargaPembelianItemTerakhir,
  getHargaPembelianPerSupp,
  getHargaPembelianPoSupp,
  getHargaPembelianPerItem,
  getListEditPo,
  patchEditSimpanPo,
  getListCetakTtd,
  postSimpanCetakTtd,
  patchUpdateCetakTtd,
  getListDetailDok,
  getDetailPoPrint,
  getDaftarPoPrint,
  getListMSupplierFilter,
  getDlgDetailPpItemFilter,
  getListDaftarPpFilter,
  getListPOFilter,
  PembatalanPO,
  patchEditSimpanPoPembatalan,
  getListMasterEditPO,
  getListDetailEditPO
};
