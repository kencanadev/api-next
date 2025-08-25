const { initializeBranchConnections } = require('../../../../../config/orm');
const { ansiReplaceText } = require('../../../../../lib');

const DaftarHargaPerSupplier = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = ['a.jenis="B"'];
  selectSql = `
        SELECT 
   a.tanggal, a.kode_relasi, 
   b.no_supp, c.nama_relasi,
       CAST(
       CASE MONTH(a.tanggal)
         WHEN 1 THEN 'Januari'
         WHEN 2 THEN 'Februari'
         WHEN 3 THEN 'Maret'
         WHEN 4 THEN 'April'
         WHEN 5 THEN 'Mei'
         WHEN 6 THEN 'Juni'
         WHEN 7 THEN 'Juli'
         WHEN 8 THEN 'Agustus'
         WHEN 9 THEN 'September'
         WHEN 10 THEN 'Oktober'
         WHEN 11 THEN 'November'
         WHEN 12 THEN 'Desember'
       END AS CHAR(10) 
       ) bulan,
      YEAR(a.tanggal) tahun,
     (CASE berlaku
        WHEN 'N' THEN 'Baru'
        WHEN 'P' THEN 'Proses'
        WHEN 'Y' THEN 'Approval'
      END) status   
FROM
    tb_m_harga a
    LEFT JOIN tb_m_supp b ON b.kode_supp=a.kode_relasi
    LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
   `;
  if (params.param1 !== 'all') conditions.push(`b.no_supp like '${params.param1}%'`);
  if (params.param2 !== 'all') conditions.push(`c.nama_relasi like '${params.param2}%'`);
  if (params.param3 !== 'all') {
    conditions.push(`a.tanggal between '${params.param3}'`);
    if (params.param4 !== 'all') {
      conditions.push(`'${params.param4} 23:59:59'`);
    }
  }
  if (params.param5 !== 'all') conditions.push(`YEAR(a.tanggal) = '${params.param5}'`);
  if (params.param6 !== 'all') {
    const bulanParams = params.param6.split(';');
    conditions.push(`Month(a.tanggal) in (${bulanParams.join(',')})`);
  }
  if (params.param7 !== 'all') conditions.push(`berlaku LIKE '${params.param7}'`);
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` GROUP BY a.tanggal,a.kode_relasi `;
  selectSql += ` order by tanggal`;
  return dbEnt.query(selectSql);
};
const SimpanHargaPerSupplier = async (body, dbEnt, t) => {
  try {
    const quDetail = `INSERT INTO tb_m_harga (tanggal, kode_relasi, kode_item, jenis, harga, diskon, potongan, berlaku, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    for (const detail of body.detail) {
      const valueDetail = [
        detail.tanggal,
        detail.kode_relasi,
        detail.kode_item,
        detail.jenis,
        detail.harga,
        detail.diskon,
        detail.potongan,
        detail.berlaku,
        detail.userid,
        detail.tgl_update,
      ];
      await dbEnt.query(quDetail, {
        replacements: valueDetail,
        transaction: t,
      });
    }
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const MasterHargaPerSupplier = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select 
  a.tanggal, a.kode_relasi, c.nama_relasi 
from tb_m_harga a
left join tb_m_supp b on b.kode_supp=a.kode_relasi
left join tb_m_relasi c on c.kode_relasi=b.kode_relasi
where a.jenis="B" and
      a.tanggal=:tanggal and
      a.kode_relasi=:kode_supp
group by a.tanggal,a.kode_relasi
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      tanggal: params.param1,
      kode_supp: params.param2,
    },
  });
};
const DetailHargaPerSupplier = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select 
  a.*,b.no_item,b.nama_item 
from tb_m_harga a
left join tb_m_item b on b.kode_item=a.kode_item
where a.jenis="B" and
      a.tanggal=:tanggal and
      a.kode_relasi=:kode_supp
order by no_item
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      tanggal: params.param1,
      kode_supp: params.param2,
    },
  });
};

const UpdateHargaPerSupplier = async (body, dbEnt, t) => {
  try {
    const quDeleteDetail = `DELETE FROM tb_m_harga WHERE tanggal = :Old_tanggal AND kode_relasi = :Old_kode_relasi AND kode_item = :Old_kode_item AND jenis = :Old_jenis`;
    for (const detail of body.detail) {
      await dbEnt.query(quDeleteDetail, {
        replacements: {
          Old_tanggal: detail.Old_tanggal,
          Old_kode_relasi: detail.Old_kode_relasi,
          Old_kode_item: detail.Old_kode_item,
          Old_jenis: detail.Old_jenis,
        },
        transaction: t,
      });
    }
    await SimpanHargaPerSupplier(body, dbEnt, t);
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};

const CheckHargaPerSupplier = async (ent, params, Jenis) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select kode_relasi from tb_m_harga 
           where jenis=:jenis and 
             tanggal =:tanggal and 
             kode_relasi = :kode_relasi limit 1;
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      jenis: Jenis,
      tanggal: params.param1,
      kode_relasi: params.param2,
    },
  });
};
const DialogHargaBeliSupplier = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query('SET @kodegudang = "%"');
  let conditions = [];
  selectSql = `
        SELECT 
  i.kode_item,
  i.no_item,
  i.nama_item,
  i.satuan,
  IFNULL(i.harga4,0) harga,
  IFNULL(i.harga4,0) harga_awal,
  IFNULL(i.kustom1,'') diskon,
  IFNULL(i.kustom1,'') diskon_awal,
  IFNULL(( 
    SELECT 
      (a.jumlah_mu/a.qty_std) AS harga 
    FROM tb_d_lpb a
    LEFT JOIN tb_m_lpb b ON (b.kode_lpb=a.kode_lpb)
    WHERE a.kode_item=i.kode_item
    ORDER BY b.tgl_lpb DESC LIMIT 1
  ),0) AS harga_beli,
  udf_hppgudang(i.kode_item,NOW(),'%') AS hpp_hitung,
  i.hpp AS hpp,
  i.grp,
  i.kustom10,
  i.kustom8,
  i.kustom9,
  'N' simpan
FROM tb_m_item i
LEFT OUTER JOIN tb_m_supp msp ON msp.kode_supp=i.kode_supp
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=msp.kode_relasi
       
WHERE i.kode_item LIKE '%%' #PI#   
      #PII#
   `;
  if (params.param1 !== 'all') conditions.push(`i.no_item like '${params.param1}%'`);
  if (params.param2 !== 'all') conditions.push(`i.nama_item like '${params.param2}%'`);
  if (params.param3 !== 'all') conditions.push(`i.grp = '${params.param3}'`);
  if (params.param4 !== 'all') conditions.push(`i.kustom10 = '${params.param4}'`);
  if (params.param5 !== 'all') conditions.push(`i.kustom4 = '${params.param5}'`);
  if (params.param6 !== 'all') conditions.push(`ifnull(i.kustom9,"") = '${params.param6}'`);
  if (params.param7 !== 'all') conditions.push(`ifnull(i.kustom8,"") = '${params.param7}'`);
  if (conditions.length > 0) {
    let conditionsString = conditions.join(' AND ');
    selectSql = ansiReplaceText(selectSql, '#PI#', ' AND ' + conditionsString);
  }
  selectSql += ` order by no_item`;
  if (params.param8 !== 'all') {
    await dbEnt.query(`SET @ksupplier = "%${params.param8}%"`);
  } else {
    await dbEnt.query(`SET @ksupplier = "%%"`);
  }
  return dbEnt.query(selectSql);
};
module.exports = {
  DaftarHargaPerSupplier,
  SimpanHargaPerSupplier,
  UpdateHargaPerSupplier,
  MasterHargaPerSupplier,
  DetailHargaPerSupplier,
  CheckHargaPerSupplier,
  DialogHargaBeliSupplier,
};
