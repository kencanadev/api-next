const moment = require('moment');
const globalModels = require('../../../../models/erp/global/index');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const { getHppSJ } = require('../../persediaan/sj');
const { initializeBranchConnections } = require('../../../../config/orm');
const redisClient = require('../../../../redisClient');

const getListPraPB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  let conditions = [];
  let selectSql = `select a.*,
       r.nama_relasi,g.nama_gudang 
from tb_m_lpb_master a
     left outer join tb_m_supp s on s.kode_supp = a.kode_supp
     left outer join tb_m_relasi r on r.kode_relasi = s.kode_relasi
     left outer join tb_m_gudang g on g.kode_gudang = a.kode_gudang
     
WHERE `;
  if (params.param1 !== 'all') {
    conditions.push(`no_lpb LIKE '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`no_reff LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`tgl_lpb between "${params.param3}"`);
    if (params.param4 !== 'all') {
      conditions.push(`"${params.param4} 23:59:59"`);
    }
  }
  if (params.param5 !== 'all') {
    conditions.push(`tgl_sj between "${params.param5}"`);
    if (params.param6 !== 'all') {
      conditions.push(`"${params.param6} 23:59:59"`);
    }
  }
  if (params.param7 !== 'all') {
    conditions.push(`nama_relasi LIKE '${params.param7}%'`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`a.kode_gudang LIKE '${params.param8}%'`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`a.kode_lpb in 
    ( 
      select distinct 
        im.kode_lpb 
      from 
        tb_d_lpb im 
        left join tb_m_item ii on (ii.kode_item=im.kode_item) 
      where 
        ii.nama_item like '${params.param9}%' 
    )`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`a.status = '${params.param10}'`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`a.kontrak = '${params.param11}'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ' order by no_lpb';
  return dbEnt.query(selectSql);
};

const getListPraPBFilter = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  let conditions = [];
  let selectSql = `select a.*,
       r.nama_relasi,g.nama_gudang 
from tb_m_lpb_master a
     left outer join tb_m_supp s on s.kode_supp = a.kode_supp
     left outer join tb_m_relasi r on r.kode_relasi = s.kode_relasi
     left outer join tb_m_gudang g on g.kode_gudang = a.kode_gudang
     
WHERE `;
  if (params.param1 !== 'all') {
    conditions.push(`no_lpb LIKE '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`no_reff LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`tgl_lpb between "${params.param3}"`);
    if (params.param4 !== 'all') {
      conditions.push(`"${params.param4} 23:59:59"`);
    }
  }
  if (params.param5 !== 'all') {
    conditions.push(`tgl_sj between "${params.param5}"`);
    if (params.param6 !== 'all') {
      conditions.push(`"${params.param6} 23:59:59"`);
    }
  }
  if (params.param7 !== 'all') {
    conditions.push(`nama_relasi LIKE '${params.param7}%'`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`a.kode_gudang LIKE '${params.param8}%'`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`a.kode_lpb in 
    ( 
      select distinct 
        im.kode_lpb 
      from 
        tb_m_lpb_detail im 
        left join tb_m_item ii on (ii.kode_item=im.kode_item) 
      where 
        ii.nama_item like '${params.param9}%' 
    )`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`a.status = '${params.param10}'`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`a.kontrak = '${params.param11}'`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`a.persediaan = '${params.param12}'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ' order by no_lpb';
  return dbEnt.query(selectSql);
};

const getListPB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  let conditions = [];
  let selectSql = `select a.*,
       r.nama_relasi,g.nama_gudang 
from tb_m_lpb a
     left outer join tb_m_supp s on s.kode_supp = a.kode_supp
     left outer join tb_m_relasi r on r.kode_relasi = s.kode_relasi
     left outer join tb_m_gudang g on g.kode_gudang = a.kode_gudang     
WHERE `;
  if (params.param1 !== 'all') {
    conditions.push(`no_lpb LIKE '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`no_reff LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`tgl_lpb between "${params.param3}"`);
    if (params.param4 !== 'all') {
      conditions.push(`"${params.param4} 23:59:59"`);
    }
  }
  if (params.param5 !== 'all') {
    conditions.push(`tgl_sj between "${params.param5}"`);
    if (params.param6 !== 'all') {
      conditions.push(`"${params.param6} 23:59:59"`);
    }
  }
  if (params.param7 !== 'all') {
    conditions.push(`nama_relasi LIKE '${params.param7}%'`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`a.kode_gudang LIKE '${params.param8}%'`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`a.kode_lpb in 
    ( 
      select distinct 
        im.kode_lpb 
      from 
        tb_d_lpb im 
        left join tb_m_item ii on (ii.kode_item=im.kode_item) 
      where 
        ii.nama_item like '${params.param9}%' 
    )`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`a.status = '${params.param10}'`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`a.kontrak = '${params.param11}'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ' order by no_lpb';
  return dbEnt.query(selectSql);
};

const getListPBFilter = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  let conditions = [];
  let selectSql = `select a.*,
       r.nama_relasi,g.nama_gudang 
from tb_m_lpb a
     left outer join tb_m_supp s on s.kode_supp = a.kode_supp
     left outer join tb_m_relasi r on r.kode_relasi = s.kode_relasi
     left outer join tb_m_gudang g on g.kode_gudang = a.kode_gudang     
WHERE `;
  if (params.param1 !== 'all') {
    conditions.push(`no_lpb LIKE '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`no_reff LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`tgl_lpb between "${params.param3}"`);
    if (params.param4 !== 'all') {
      conditions.push(`"${params.param4} 23:59:59"`);
    }
  }
  if (params.param5 !== 'all') {
    conditions.push(`tgl_sj between "${params.param5}"`);
    if (params.param6 !== 'all') {
      conditions.push(`"${params.param6} 23:59:59"`);
    }
  }
  if (params.param7 !== 'all') {
    conditions.push(`nama_relasi LIKE '${params.param7}%'`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`a.kode_gudang LIKE '${params.param8}%'`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`a.kode_lpb in 
    ( 
      select distinct 
        im.kode_lpb 
      from 
        tb_d_lpb im 
        left join tb_m_item ii on (ii.kode_item=im.kode_item) 
      where 
        ii.nama_item like '${params.param9}%' 
    )`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`a.status = '${params.param10}'`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`a.kontrak = '${params.param11}'`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`a.persediaan = '${params.param12}'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ' order by no_lpb';
  return dbEnt.query(selectSql);
};

const get_DlgHeaderPB = async (ent, ucode, tanggal) => {
  const SqlSelect = `
    SELECT a.*,
      CAST(CASE a.kena_pajak
        WHEN "N" THEN "Tanpa Pajak"
        WHEN "E" THEN "Exclude(E)"
        WHEN "I" THEN "Include(I)"
        END AS CHAR(12)) pjk,
      t.nama_termin
    FROM tb_m_lpb a
    LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
    WHERE a.kode_supp = "${ucode}" AND
      a.status ="Approval" AND a.tgl_lpb <= "${tanggal} 23:59:59"
    ORDER BY a.no_lpb, a.tgl_lpb
    `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};

const get_DlgDetailPB = async (ent, ucode) => {
  const SqlSelect = `
    SELECT a.*,
      c.catatan AS ket_pajak,
      d.nama_dept,
      e.nama_kerja,
      f.no_item,
      udf_berat_item(a.kode_item,0) AS brt,
      udf_konversiqty(a.kode_item,a.sat_std,a.satuan,a.qty_retur) qty_mpb,
      a.qty - udf_konversiqty(a.kode_item,a.sat_std,a.satuan,a.qty_retur) qty_fb,
      a.qty_std - a.qty_retur qtystd_fb
    FROM tb_d_lpb a
    LEFT JOIN tb_m_pajak c ON c.kode_pajak = a.kode_pajak
    LEFT JOIN tb_m_dept d ON d.kode_dept = a.kode_dept
    LEFT JOIN tb_m_kerja e ON e.kode_kerja = a.kode_kerja
    LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item
    WHERE kode_lpb="${ucode}"
    ORDER BY no_item
    `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};

const get_SupplierPB = async (ent) => {
  const SqlSelect = `
  SELECT
  a.kelas,
  a.kode_supp,
  a.kode_mu,
  a.no_supp,
  a.kode_termin,
  a.diskon_def,
  a.kode_pajak,
  a.catatan,
  a.aktif,
  a.tipe,
  CONCAT(no_supp, '-',nama_relasi) AS subledger,
  b.nama_relasi,
  b.alamat,b.alamat2,b.kota,
  c.nama_termin,
  c.hari,
  c.persen,
  c.tempo,
  c.cod,
  d.kurs,
  d.kurs_pajak,
  e.nilai AS nilai_pajak,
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
FROM tb_m_supp a
LEFT OUTER JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
LEFT OUTER JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
LEFT OUTER JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
LEFT OUTER JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
LEFT OUTER JOIN tb_m_akun f ON f.kode_akun = a.kode_akun_hutang
LEFT OUTER JOIN tb_m_akun g ON g.kode_akun = a.kode_akun_beban
LEFT OUTER JOIN tb_m_akun h ON h.kode_akun = e.kode_akun_pajakbeli
WHERE a.aktif="Y" AND a.kode_supp IN   (SELECT DISTINCT kode_supp FROM tb_m_sp WHERE   status<>"Tertutup" AND approval="Y") ORDER BY b.nama_relasi
    `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};

const get_SupplierPBFilter = async (ent, tipe) => {
  let tipeFilter;
  if (tipe === 'all') {
    tipeFilter = `kelas <> 'E'`;
  } else {
    tipeFilter = `kelas = '${tipe}'`;
  }
  const SqlSelect = `
  SELECT
  a.kelas,
  a.kode_supp,
  a.kode_mu,
  a.no_supp,
  a.kode_termin,
  a.diskon_def,
  a.kode_pajak,
  a.catatan,
  a.aktif,
  a.tipe,
  CONCAT(no_supp, '-',nama_relasi) AS subledger,
  b.nama_relasi,
  b.alamat,b.alamat2,b.kota,
  c.nama_termin,
  c.hari,
  c.persen,
  c.tempo,
  c.cod,
  d.kurs,
  d.kurs_pajak,
  e.nilai AS nilai_pajak,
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
FROM tb_m_supp a
LEFT OUTER JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
LEFT OUTER JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
LEFT OUTER JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
LEFT OUTER JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
LEFT OUTER JOIN tb_m_akun f ON f.kode_akun = a.kode_akun_hutang
LEFT OUTER JOIN tb_m_akun g ON g.kode_akun = a.kode_akun_beban
LEFT OUTER JOIN tb_m_akun h ON h.kode_akun = e.kode_akun_pajakbeli
WHERE a.aktif="Y" AND a.kode_supp IN   (SELECT DISTINCT a.kode_supp 
	FROM tb_m_sp a
	LEFT JOIN tb_m_supp b ON b.kode_supp = a.kode_supp
	WHERE STATUS<>"Tertutup" AND approval="Y" AND ${tipeFilter}) ORDER BY b.nama_relasi
    `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};

const postSimpanPB = async (body, dbEnt, dbPoolSales, pUcode) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();
    const tokenKey = `token:${body.token}`;
    const tokenStatus = await redisClient.get(tokenKey);
    if (!tokenStatus) {
      return {
        result: 'Token tidak valid atau sudah digunakan.',
        token: body.token,
      };
    }
    await redisClient.del(tokenKey); // hapus token agar one-time
    await connection.beginTransaction();

    const SqlQueryHeader = `
    INSERT INTO tb_m_lpb_master
    (
      kode_lpb, no_lpb, tgl_lpb, tgl_sj, no_reff, dokumen, kode_gudang, kode_supp,
      fob, via, pengemudi, nopol, persediaan, total_rp, total_diskon_rp,
      total_pajak_rp, netto_rp, keterangan, total_berat, status, userid,
      tgl_update, kirim, kirim_mu, diskon_dok, diskon_dok_rp, kena_pajak,
      kode_termin, kontrak, status_export, fdo, tgl_trxlpb, status_dok,
      no_pralpb, tgl_pralpb
    )
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `;

    const headerValues = [
      pUcode,
      'no_lpb',
      'tgl_lpb',
      'tgl_sj',
      'no_reff',
      'dokumen',
      'kode_gudang',
      'kode_supp',
      'fob',
      'via',
      'pengemudi',
      'nopol',
      'persediaan',
      'total_rp',
      'total_diskon_rp',
      'total_pajak_rp',
      'netto_rp',
      'keterangan',
      'total_berat',
      'status',
      'userid',
      'tgl_update',
      'kirim',
      'kirim_mu',
      'diskon_dok',
      'diskon_dok_rp',
      'kena_pajak',
      'kode_termin',
      'kontrak',
      'status_export',
      'fdo',
      'tgl_trxlpb',
      'status_dok',
      'no_pralpb',
      'tgl_pralpb',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      if (a === pUcode) {
        return pUcode;
      } else {
        return body[a] !== undefined ? body[a] : null;
      }
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    // Memproses detail data jika query header berhasil dieksekusi
    for (const detail of body.detail) {
      const SqlQueryDetail = `
      INSERT INTO tb_m_lpb_detail
      (
        kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi,
        satuan, qty_po, sat_sj, qty_sj, qty, sat_std, qty_std, qty_sisa, qty_retur,
        qty_lkb, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu,
        kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept,
        kode_kerja, kode_fpb, id_fpb, kode_fpac, id_fpac
      )
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `;

      const detailValues = [
        pUcode,
        'id_lpb',
        'kode_sp',
        'id_sp',
        'kode_pp',
        'id_pp',
        'kode_item',
        'diskripsi',
        'satuan',
        'qty_po',
        'sat_sj',
        'qty_sj',
        'qty',
        'sat_std',
        'qty_std',
        'qty_sisa',
        'qty_retur',
        'qty_lkb',
        'kode_mu',
        'kurs',
        'kurs_pajak',
        'harga_mu',
        'diskon',
        'diskon_mu',
        'potongan_mu',
        'kode_pajak',
        'pajak',
        'include',
        'pajak_mu',
        'jumlah_mu',
        'jumlah_rp',
        'ket',
        'kode_dept',
        'kode_kerja',
        'kode_fpb',
        'id_fpb',
        'kode_fpac',
        'id_fpac',
      ];

      const detailValuesMapped = detailValues.map((a) => {
        if (a === pUcode) {
          return pUcode;
        } else {
          return detail[a] !== undefined ? detail[a] : null;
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

const get_AppHeaderPraPB = async (ent, param1) => {
  const SqlSelect = `
  SELECT	a.*,
	b.no_supp,
        b.tipe tipe_supp,
        b.kode_pajak,
	b.kode_mu,
        b.beban_dikirim,
        b.beban_diambil,
	d.nama_relasi,
	f.kurs,
	f.kurs_pajak,
	g.nilai AS pajak,
	g.kode_akun_pajakbeli,
	e.no_akun no_pajakbeli,
	e.nama_akun nama_pajakbeli,
	e.tipe tipe_pajakbeli,
        b.kode_akun_hutang,
        h.no_akun no_hutang,
        h.nama_akun nama_hutang,
        h.tipe tipe_hutang,
        b.kode_akun_beban,
        i.no_akun no_beban,
        i.nama_akun nama_beban,
        i.tipe tipe_beban,
        t.nama_termin
FROM tb_m_lpb_master a
	LEFT OUTER JOIN tb_m_supp b ON b.kode_supp = a.kode_supp
	LEFT OUTER JOIN tb_m_relasi d ON d.kode_relasi = b.kode_relasi
        LEFT OUTER JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
	LEFT OUTER JOIN tb_m_kurs f ON f.kode_mu = b.kode_mu
	LEFT OUTER JOIN tb_m_pajak g ON g.kode_pajak = b.kode_pajak
	LEFT OUTER JOIN tb_m_akun e ON e.kode_akun = g.kode_akun_pajakbeli
	LEFT OUTER JOIN tb_m_akun h ON h.kode_akun = b.kode_akun_hutang
	LEFT OUTER JOIN tb_m_akun i ON i.kode_akun = b.kode_akun_beban
WHERE a.kode_lpb = '${param1}'
    `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};

const get_AppDetailPraPB = async (ent, param1) => {
  const SqlSelect = `
  SELECT a.*,
  g.satuan sat_sp,
  g.sat_std sat_std_sp,
  g.qty_std qs_sp, g.qty_sisa + a.qty_std AS sisa,
  udf_qty2qtystd(a.kode_item, a.qty_sj, g.sat_std) qs_sj,
  b.catatan AS ket_pajak,
  e.no_sp,e.tgl_sp,
  f.no_item,
  udf_berat_item(a.kode_item,0) AS brt,
  CAST(a.qty_std*udf_berat_item(a.kode_item,0) AS DECIMAL(18,4)) AS berat,
  f.kode_akun_persediaan,
  h.nama_akun nama_persediaan, h.no_akun no_persediaan, h.tipe tipe_persediaan,
  CAST((SELECT stok FROM tb_d_pp WHERE kode_pp=a.kode_pp AND id_pp=a.id_pp) AS CHAR(1)) persediaan,
  g.kode_fpb,g.id_fpb,
  i.kode_entitas,g.kodegrup,g.kodecabang,ca.nama_cabang,IFNULL(k.cara_kirim,"") AS cara_kirim,k.kode_jual,
  g.kode_so,g.id_so
FROM tb_m_lpb_detail a
LEFT JOIN tb_m_pajak b ON b.kode_pajak = a.kode_pajak
LEFT JOIN tb_m_sp e ON e.kode_sp = a.kode_sp
LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item
LEFT JOIN tb_m_akun h ON h.kode_akun = f.kode_akun_persediaan
LEFT JOIN tb_d_sp g ON g.kode_sp = a.kode_sp AND g.id_sp = a.id_sp
LEFT JOIN tb_m_fpb i ON i.kode_fpb = g.kode_fpb
LEFT JOIN tb_cabang ca ON ca.kodecabang=g.kodecabang

LEFT OUTER JOIN tb_m_so k ON k.kode_so=g.kode_so
WHERE a.kode_lpb = '${param1}'
	  `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};

const get_AppHeaderPBApproved = async (ent, param1) => {
  const SqlSelect = `
  SELECT	a.*,
	b.no_supp,
        b.tipe tipe_supp,
        b.kode_pajak,
	b.kode_mu,
        b.beban_dikirim,
        b.beban_diambil,
	d.nama_relasi,
	f.kurs,
	f.kurs_pajak,
	g.nilai AS pajak,
	g.kode_akun_pajakbeli,
	e.no_akun no_pajakbeli,
	e.nama_akun nama_pajakbeli,
	e.tipe tipe_pajakbeli,
        b.kode_akun_hutang,
        h.no_akun no_hutang,
        h.nama_akun nama_hutang,
        h.tipe tipe_hutang,
        b.kode_akun_beban,
        i.no_akun no_beban,
        i.nama_akun nama_beban,
        i.tipe tipe_beban,
        t.nama_termin
FROM tb_m_lpb a
	LEFT OUTER JOIN tb_m_supp b ON b.kode_supp = a.kode_supp
	LEFT OUTER JOIN tb_m_relasi d ON d.kode_relasi = b.kode_relasi
        LEFT OUTER JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
	LEFT OUTER JOIN tb_m_kurs f ON f.kode_mu = b.kode_mu
	LEFT OUTER JOIN tb_m_pajak g ON g.kode_pajak = b.kode_pajak
	LEFT OUTER JOIN tb_m_akun e ON e.kode_akun = g.kode_akun_pajakbeli
	LEFT OUTER JOIN tb_m_akun h ON h.kode_akun = b.kode_akun_hutang
	LEFT OUTER JOIN tb_m_akun i ON i.kode_akun = b.kode_akun_beban
WHERE a.kode_lpb = '${param1}'
    `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};

const get_AppDetailPBApproved = async (ent, param1) => {
  const SqlSelect = `
  SELECT a.*,
  g.satuan sat_sp,
  g.sat_std sat_std_sp,
  g.qty_std qs_sp, g.qty_sisa + a.qty_std AS sisa,
  udf_qty2qtystd(a.kode_item, a.qty_sj, g.sat_std) qs_sj,
  b.catatan AS ket_pajak,
  e.no_sp,e.tgl_sp,
  f.no_item,
  udf_berat_item(a.kode_item,0) AS brt,
  CAST(a.qty_std*udf_berat_item(a.kode_item,0) AS DECIMAL(18,4)) AS berat,
  f.kode_akun_persediaan,
  h.nama_akun nama_persediaan, h.no_akun no_persediaan, h.tipe tipe_persediaan,
  CAST((SELECT stok FROM tb_d_pp WHERE kode_pp=a.kode_pp AND id_pp=a.id_pp) AS CHAR(1)) persediaan,
  g.kode_fpb,g.id_fpb,
  i.kode_entitas,g.kodegrup,g.kodecabang,ca.nama_cabang,IFNULL(k.cara_kirim,"") AS cara_kirim,k.kode_jual,
  g.kode_so,g.id_so
FROM tb_d_lpb a
LEFT JOIN tb_m_pajak b ON b.kode_pajak = a.kode_pajak
LEFT JOIN tb_m_sp e ON e.kode_sp = a.kode_sp
LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item
LEFT JOIN tb_m_akun h ON h.kode_akun = f.kode_akun_persediaan
LEFT JOIN tb_d_sp g ON g.kode_sp = a.kode_sp AND g.id_sp = a.id_sp
LEFT JOIN tb_m_fpb i ON i.kode_fpb = g.kode_fpb
LEFT JOIN tb_cabang ca ON ca.kodecabang=g.kodecabang

LEFT OUTER JOIN tb_m_so k ON k.kode_so=g.kode_so
WHERE a.kode_lpb = '${param1}'
	  `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};

const patchUpdateSimpanPBApproval = async (body, dbEnt, dbPoolSales, pUcode) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    // Delete Asli
    const SqlDeleteDetail = `DELETE FROM tb_m_lpb_detail WHERE kode_lpb = '${body.kode_lpb}'`;

    const deleteResult = await connection.query(SqlDeleteDetail);

    if (!deleteResult) {
      throw new Error('Gagal menghapus detail');
    }

    const SqlQueryHeader = `
    UPDATE tb_m_lpb_master SET
     no_lpb = ?,
     tgl_lpb = ?,
     tgl_sj = ?,
     no_reff = ?,
     dokumen = ?,
     kode_gudang = ?,
     kode_supp = ?,
     fob = ?,
     via = ?,
     pengemudi = ?,
     nopol = ?,
     persediaan = ?,
     total_rp = ?,
     total_diskon_rp = ?,
     total_pajak_rp = ?,
     netto_rp = ?,
     keterangan = ?,
     total_berat = ?,
     status = ?,
     userid = ?,
     tgl_update = ?,
     kirim = ?,
     kirim_mu = ?,
     diskon_dok = ?,
     diskon_dok_rp = ?,
     kena_pajak = ?,
     kode_termin = ?,
     kontrak = ?,
     status_export = ?,
     fdo = ?,
     tgl_trxlpb = ?,
     status_dok = ?,
     no_pralpb = ?,
     tgl_pralpb = ?
    WHERE kode_lpb = ?
  `;

    const headerValues = [
      'no_lpb',
      'tgl_lpb',
      'tgl_sj',
      'no_reff',
      'dokumen',
      'kode_gudang',
      'kode_supp',
      'fob',
      'via',
      'pengemudi',
      'nopol',
      'persediaan',
      'total_rp',
      'total_diskon_rp',
      'total_pajak_rp',
      'netto_rp',
      'keterangan',
      'total_berat',
      'status',
      'userid',
      'tgl_update',
      'kirim',
      'kirim_mu',
      'diskon_dok',
      'diskon_dok_rp',
      'kena_pajak',
      'kode_termin',
      'kontrak',
      'status_export',
      'fdo',
      'tgl_trxlpb',
      'status_dok',
      'no_pralpb',
      'tgl_pralpb',
      'kode_lpb',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    // Memproses detail data jika query header berhasil dieksekusi
    for (const detail of body.detail) {
      const SqlQueryDetail = `
      INSERT INTO tb_m_lpb_detail (id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty_po, sat_sj, qty_sj, qty, sat_std, qty_std, qty_sisa, qty_retur, qty_lkb, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, kode_fpb, id_fpb, kode_fpac, id_fpac, kode_lpb)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const detailValues = [
        'id_lpb',
        'kode_sp',
        'id_sp',
        'kode_pp',
        'id_pp',
        'kode_item',
        'diskripsi',
        'satuan',
        'qty_po',
        'sat_sj',
        'qty_sj',
        'qty',
        'sat_std',
        'qty_std',
        'qty_sisa',
        'qty_retur',
        'qty_lkb',
        'kode_mu',
        'kurs',
        'kurs_pajak',
        'harga_mu',
        'diskon',
        'diskon_mu',
        'potongan_mu',
        'kode_pajak',
        'pajak',
        'include',
        'pajak_mu',
        'jumlah_mu',
        'jumlah_rp',
        'ket',
        'kode_dept',
        'kode_kerja',
        'kode_fpb',
        'id_fpb',
        'kode_fpac',
        'id_fpac',
        'kode_lpb',
      ];

      const detailValuesMapped = detailValues.map((a) => {
        return detail[a] !== undefined ? detail[a] : null;
      });

      // Eksekusi query detail di sini menggunakan connection
      const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

      // Handle hasil eksekusi detailResult sesuai kebutuhan
      if (!detailResult) {
        // Proses detail gagal, lakukan penanganan kesalahan jika diperlukan
        throw new Error('Gagal menyimpan detail');
      }
    }

    for (const detail_jurnal of body.jurnal) {
      const SqlQueryDetailJurnal = `
      INSERT INTO tb_d_jurnal (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const detailJurnalValues = [
        'kode_dokumen',
        'id_dokumen',
        'dokumen',
        'tgl_dokumen',
        'kode_akun',
        'kode_subledger',
        'kurs',
        'debet_rp',
        'kredit_rp',
        'jumlah_rp',
        'jumlah_mu',
        'catatan',
        'no_warkat',
        'tgl_valuta',
        'persen',
        'kode_dept',
        'kode_kerja',
        'approval',
        'posting',
        'rekonsiliasi',
        'tgl_rekonsil',
        'userid',
        'tgl_update',
        'audit',
        'kode_kry',
        'kode_jual',
        'no_kontrak_um',
      ];

      const detailJurnalValuesMapped = detailJurnalValues.map((a) => {
        return detail_jurnal[a] !== undefined ? detail_jurnal[a] : null;
      });

      // Eksekusi query detail di sini menggunakan connection
      const detailJurnalResult = await connection.query(SqlQueryDetailJurnal, detailJurnalValuesMapped);

      // Handle hasil eksekusi detailResult sesuai kebutuhan
      if (!detailJurnalResult) {
        // Proses detail gagal, lakukan penanganan kesalahan jika diperlukan
        throw new Error('Gagal menyimpan detail jurnal');
      }
    }

    const SqlQueryHeaderMove = `INSERT INTO tb_m_lpb
    SELECT * FROM tb_m_lpb_master WHERE kode_lpb = ? `;

    const headerMoveValues = [body.kode_lpb];

    const headerResultMove = await connection.query(SqlQueryHeaderMove, headerMoveValues);

    const SqlQueryDetailMove = `INSERT INTO tb_d_lpb
    SELECT * FROM tb_m_lpb_detail WHERE kode_lpb = ? `;

    const detailMoveValues = [body.kode_lpb];

    const detailResultMove = await connection.query(SqlQueryDetailMove, detailMoveValues);

    // Delete Akhir Detail Pra
    const SqlDeleteDetailPra = `DELETE FROM tb_m_lpb_detail WHERE kode_lpb = '${body.kode_lpb}'`;

    const deleteResultDetailPra = await connection.query(SqlDeleteDetailPra);

    if (!deleteResultDetailPra) {
      throw new Error('Gagal menghapus detail pra pb');
    }
    // Delete Jurnal
    const SqlDeleteJurnalPra = `DELETE FROM tb_m_lpb_jurnal WHERE kode_dokumen = '${body.kode_lpb}'`;
    const deleteResultJurnalPra = await connection.query(SqlDeleteJurnalPra);

    // Delete Akhir Header Pra
    const SqlDeleteHeaderPra = `DELETE FROM tb_m_lpb_master WHERE kode_lpb = '${body.kode_lpb}'`;

    const deleteResultHeaderPra = await connection.query(SqlDeleteHeaderPra);

    if (!deleteResultHeaderPra) {
      throw new Error('Gagal menghapus header pra pb');
    }

    await connection.commit();
    return [headerResult, headerResultMove, detailResultMove];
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

const patchEditSimpanPB = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    // Delete Asli
    const SqlDeleteDetail = `DELETE FROM tb_m_lpb_detail WHERE kode_lpb = '${body.kode_lpb}'`;

    const deleteResult = await connection.query(SqlDeleteDetail);

    if (!deleteResult) {
      throw new Error('Gagal menghapus detail');
    }

    const SqlQueryHeader = `
    UPDATE tb_m_lpb_master
    SET
        no_lpb = ?,
        tgl_lpb = ?,
        tgl_sj = ?,
        no_reff = ?,
        dokumen = ?,
        kode_gudang = ?,
        kode_supp = ?,
        fob = ?,
        via = ?,
        pengemudi = ?,
        nopol = ?,
        persediaan = ?,
        total_rp = ?,
        total_diskon_rp = ?,
        total_pajak_rp = ?,
        netto_rp = ?,
        keterangan = ?,
        total_berat = ?,
        status = ?,
        userid = ?,
        tgl_update = ?,
        kirim = ?,
        kirim_mu = ?,
        diskon_dok = ?,
        diskon_dok_rp = ?,
        kena_pajak = ?,
        kode_termin = ?,
        kontrak = ?,
        status_export = ?,
        fdo = ?,
        tgl_trxlpb = ?,
        status_dok = ?,
        no_pralpb = ?,
        tgl_pralpb = ?
    WHERE kode_lpb = ?
`;

    const headerValues = [
      'no_lpb',
      'tgl_lpb',
      'tgl_sj',
      'no_reff',
      'dokumen',
      'kode_gudang',
      'kode_supp',
      'fob',
      'via',
      'pengemudi',
      'nopol',
      'persediaan',
      'total_rp',
      'total_diskon_rp',
      'total_pajak_rp',
      'netto_rp',
      'keterangan',
      'total_berat',
      'status',
      'userid',
      'tgl_update',
      'kirim',
      'kirim_mu',
      'diskon_dok',
      'diskon_dok_rp',
      'kena_pajak',
      'kode_termin',
      'kontrak',
      'status_export',
      'fdo',
      'tgl_trxlpb',
      'status_dok',
      'no_pralpb',
      'tgl_pralpb',
      'kode_lpb',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    for (const detail of body.detail) {
      const SqlQueryDetail = `
      INSERT INTO tb_m_lpb_detail (id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty_po, sat_sj, qty_sj, qty, sat_std, qty_std, qty_sisa, qty_retur, qty_lkb, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, kode_fpb, id_fpb, kode_fpac, id_fpac, kode_lpb)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const detailValues = [
        detail.id_lpb,
        detail.kode_sp,
        detail.id_sp,
        detail.kode_pp,
        detail.id_pp,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty_po,
        detail.sat_sj,
        detail.qty_sj,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.qty_retur,
        detail.qty_lkb,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.ket,
        detail.kode_dept,
        detail.kode_kerja,
        detail.kode_fpb,
        detail.id_fpb,
        detail.kode_fpac,
        detail.id_fpac,
        body.kode_lpb,
      ];

      const detailResult = await connection.query(SqlQueryDetail, detailValues);

      if (!detailResult) {
        throw new Error('Gagal menyimpan detail');
      }
    }

    await connection.commit();
    return [headerResult];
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

const postBatalApprovalPB = async (body, dbEnt, dbPoolSales, pUcode) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    //MOVE DETAIL
    const SqlQueryDetailMove = `INSERT INTO tb_m_lpb_detail
        SELECT * FROM tb_d_lpb WHERE kode_lpb = ? `;

    const detailMoveValues = [body.kode_lpb];

    const detailResultMove = await connection.query(SqlQueryDetailMove, detailMoveValues);
    //END

    //MOVE HEADER
    const SqlQueryHeaderMove = `INSERT INTO tb_m_lpb_master
    SELECT * FROM tb_m_lpb WHERE kode_lpb = ? `;

    const headerMoveValues = [body.kode_lpb];

    const headerResultMove = await connection.query(SqlQueryHeaderMove, headerMoveValues);
    //END
    // Select mpb
    const SqlQueryMPB = `SELECT kode_mpb mpb from tb_d_mpb WHERE kode_lpb=  '${body.kode_lpb}'`;
    const [resultMPB] = await connection.query(SqlQueryMPB);
    // Delete MPB
    if (resultMPB.length) {
      await connection.query(`delete from tb_d_jurnal where kode_dokumen= ?`, [resultMPB[0].mpb]);
      await connection.query(`delete from tb_d_mpb where kode_mpb = ?`, [resultMPB[0].mpb]);
      await connection.query(`delete from tb_m_mpb where kode_mpb= ?`, [resultMPB[0].mpb]);
    }
    //UPDATE HEADER
    const SqlQueryHeaderUpdate = `UPDATE tb_m_lpb_master SET status = 'Terbuka' WHERE kode_lpb = ?`;

    const headerUpdateValues = [body.kode_lpb];

    const headerResultUpdate = await connection.query(SqlQueryHeaderUpdate, headerUpdateValues);
    //END
    //DELETE DETAIL
    const SqlDeleteDetail = `DELETE FROM tb_d_lpb WHERE kode_lpb = '${body.kode_lpb}'`;

    const deleteResultDetail = await connection.query(SqlDeleteDetail);

    if (!deleteResultDetail) {
      throw new Error('Gagal menghapus detail pb');
    }

    //DELETE HEADER
    const SqlDeleteHeader = `DELETE FROM tb_m_lpb WHERE kode_lpb = '${body.kode_lpb}'`;

    const deleteResultHeader = await connection.query(SqlDeleteHeader);

    if (!deleteResultHeader) {
      throw new Error('Gagal menghapus header pb');
    }
    // Move Jurnal
    await connection.query(`INSERT INTO tb_m_lpb_jurnal SELECT * FROM tb_d_jurnal WHERE kode_dokumen= ?`, [
      body.kode_lpb,
    ]);

    //DELETE JURNAL
    const SqlDeleteJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = '${body.kode_lpb}'`;

    const deleteResultJurnal = await connection.query(SqlDeleteJurnal);

    if (!deleteResultJurnal) {
      throw new Error('Gagal menghapus jurnal pb');
    }

    await connection.commit();
    return [
      detailResultMove,
      headerResultMove,
      headerResultUpdate,
      deleteResultDetail,
      deleteResultHeader,
      deleteResultJurnal,
    ];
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

const getCekStok = async (ent, param1, param2, param3) => {
  const SqlSelect = `SELECT
  ifnull(udf_stokAwal('${param1}','${param2}',adddate('${param3}', interval 1 day)),0)+
  (SELECT ifnull(sum(d.qty_sj),0)
   FROM tb_m_lpb_detail d
   LEFT JOIN tb_m_lpb_master m on m.kode_lpb=d.kode_lpb
   WHERE m.kode_gudang='${param1}'
        AND d.kode_item='${param2}'
        AND d.kode_lpb LIKE '%%') AS stok`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};

const patchUpdateSimpanPBApprovalFlag = async (body, dbEnt, dbPoolSales, pUcode) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    // Delete Asli
    const SqlDeleteDetail = `DELETE FROM tb_d_lpb WHERE kode_lpb = '${body.kode_lpb}'`;

    const deleteResult = await connection.query(SqlDeleteDetail);

    if (!deleteResult) {
      throw new Error('Gagal menghapus detail');
    }

    // Delete Asli
    const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = '${body.kode_lpb}'`;

    const deleteResultJurnal = await connection.query(SqlDeleteDetailJurnal);

    if (!deleteResultJurnal) {
      throw new Error('Gagal menghapus detail jurnal');
    }

    const SqlQueryHeader = `
      UPDATE tb_m_lpb SET
       no_lpb = ?,
       tgl_lpb = ?,
       tgl_sj = ?,
       no_reff = ?,
       dokumen = ?,
       kode_gudang = ?,
       kode_supp = ?,
       fob = ?,
       via = ?,
       pengemudi = ?,
       nopol = ?,
       persediaan = ?,
       total_rp = ?,
       total_diskon_rp = ?,
       total_pajak_rp = ?,
       netto_rp = ?,
       keterangan = ?,
       total_berat = ?,
       status = ?,
       userid = ?,
       tgl_update = ?,
       kirim = ?,
       kirim_mu = ?,
       diskon_dok = ?,
       diskon_dok_rp = ?,
       kena_pajak = ?,
       kode_termin = ?,
       kontrak = ?,
       status_export = ?,
       fdo = ?,
       tgl_trxlpb = ?,
       status_dok = ?,
       no_pralpb = ?,
       tgl_pralpb = ?
      WHERE kode_lpb = ?
    `;

    const headerValues = [
      'no_lpb',
      'tgl_lpb',
      'tgl_sj',
      'no_reff',
      'dokumen',
      'kode_gudang',
      'kode_supp',
      'fob',
      'via',
      'pengemudi',
      'nopol',
      'persediaan',
      'total_rp',
      'total_diskon_rp',
      'total_pajak_rp',
      'netto_rp',
      'keterangan',
      'total_berat',
      'status',
      'userid',
      'tgl_update',
      'kirim',
      'kirim_mu',
      'diskon_dok',
      'diskon_dok_rp',
      'kena_pajak',
      'kode_termin',
      'kontrak',
      'status_export',
      'fdo',
      'tgl_trxlpb',
      'status_dok',
      'no_pralpb',
      'tgl_pralpb',
      'kode_lpb',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    // Memproses detail data jika query header berhasil dieksekusi
    for (const detail of body.detail) {
      const SqlQueryDetail = `
        INSERT INTO tb_d_lpb (id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty_po, sat_sj, qty_sj, qty, sat_std, qty_std, qty_sisa, qty_retur, qty_lkb, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, kode_fpb, id_fpb, kode_fpac, id_fpac, kode_lpb)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

      const detailValues = [
        'id_lpb',
        'kode_sp',
        'id_sp',
        'kode_pp',
        'id_pp',
        'kode_item',
        'diskripsi',
        'satuan',
        'qty_po',
        'sat_sj',
        'qty_sj',
        'qty',
        'sat_std',
        'qty_std',
        'qty_sisa',
        'qty_retur',
        'qty_lkb',
        'kode_mu',
        'kurs',
        'kurs_pajak',
        'harga_mu',
        'diskon',
        'diskon_mu',
        'potongan_mu',
        'kode_pajak',
        'pajak',
        'include',
        'pajak_mu',
        'jumlah_mu',
        'jumlah_rp',
        'ket',
        'kode_dept',
        'kode_kerja',
        'kode_fpb',
        'id_fpb',
        'kode_fpac',
        'id_fpac',
        'kode_lpb',
      ];

      const detailValuesMapped = detailValues.map((a) => {
        return detail[a] !== undefined ? detail[a] : null;
      });

      // Eksekusi query detail di sini menggunakan connection
      const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

      // Handle hasil eksekusi detailResult sesuai kebutuhan
      if (!detailResult) {
        // Proses detail gagal, lakukan penanganan kesalahan jika diperlukan
        throw new Error('Gagal menyimpan detail');
      }
    }

    for (const detail_jurnal of body.detail_jurnal) {
      const SqlQueryDetailJurnal = `
        INSERT INTO tb_d_jurnal (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

      const detailJurnalValues = [
        'kode_dokumen',
        'id_dokumen',
        'dokumen',
        'tgl_dokumen',
        'kode_akun',
        'kode_subledger',
        'kurs',
        'debet_rp',
        'kredit_rp',
        'jumlah_rp',
        'jumlah_mu',
        'catatan',
        'no_warkat',
        'tgl_valuta',
        'persen',
        'kode_dept',
        'kode_kerja',
        'approval',
        'posting',
        'rekonsiliasi',
        'tgl_rekonsil',
        'userid',
        'tgl_update',
        'audit',
        'kode_kry',
        'kode_jual',
        'no_kontrak_um',
      ];

      const detailJurnalValuesMapped = detailJurnalValues.map((a) => {
        return detail_jurnal[a] !== undefined ? detail_jurnal[a] : null;
      });

      // Eksekusi query detail di sini menggunakan connection
      const detailJurnalResult = await connection.query(SqlQueryDetailJurnal, detailJurnalValuesMapped);

      // Handle hasil eksekusi detailResult sesuai kebutuhan
      if (!detailJurnalResult) {
        // Proses detail gagal, lakukan penanganan kesalahan jika diperlukan
        throw new Error('Gagal menyimpan detail jurnal');
      }
    }

    //     const SqlQueryHeaderMove = `INSERT INTO tb_m_lpb
    // SELECT * FROM tb_m_lpb_master WHERE kode_lpb = ? `;

    //     const headerMoveValues = [body.kode_lpb];

    //     const headerResultMove = await connection.query(SqlQueryHeaderMove, headerMoveValues);

    //     const SqlQueryDetailMove = `INSERT INTO tb_d_lpb
    // SELECT * FROM tb_m_lpb_detail WHERE kode_lpb = ? `;

    //     const detailMoveValues = [body.kode_lpb];

    //     const detailResultMove = await connection.query(SqlQueryDetailMove, detailMoveValues);

    //     // Delete Akhir Detail Pra
    //     const SqlDeleteDetailPra = `DELETE FROM tb_m_lpb_detail WHERE kode_lpb = '${body.kode_lpb}'`;

    //     const deleteResultDetailPra = await connection.query(SqlDeleteDetailPra);

    //     if (!deleteResultDetailPra) {
    //         throw new Error("Gagal menghapus detail pra pb");
    //     }

    //     // Delete Akhir Header Pra
    //     const SqlDeleteHeaderPra = `DELETE FROM tb_m_lpb_master WHERE kode_lpb = '${body.kode_lpb}'`;

    //     const deleteResultHeaderPra = await connection.query(SqlDeleteHeaderPra);

    //     if (!deleteResultHeaderPra) {
    //         throw new Error("Gagal menghapus header pra pb");
    //     }

    await connection.commit();
    return [headerResult];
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

const postBatalApprovalPBFlag = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    // UPDATE
    const SqlQuery = 'UPDATE tb_m_lpb SET status = ? WHERE kode_lpb = ?';
    const values = ['Terbuka', body.kode_lpb];

    const [result] = await connection.query(SqlQuery, values);
    // END UPDATE

    await connection.commit();
    return result;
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

const getStatusNoReffPb = async (ent, param1) => {
  const SqlSelect = `SELECT * FROM tb_m_lpb WHERE no_reff = '${param1}'`;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(SqlSelect);
};
const getPoByKodeFpb = async (ent, param1) => {
  const SqlSelect = `SELECT a.*,b.* FROM tb_d_sp a 
                       LEFT JOIN tb_m_sp b ON b.kode_sp = a.kode_sp 
                       where a.kode_fpb = '${param1}' 
                       GROUP BY a.kode_fpb`;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  return dbEnt.query(SqlSelect);
};
const getDetailSoCabang = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  const selectSql = `SELECT a.*,b.kode_jual FROM tb_d_so a LEFT OUTER JOIN tb_m_so b ON b.kode_so=a.kode_so WHERE a.kode_so = '${param1}' AND a.id_so= '${param2}';`;

  return dbEnt.query(selectSql);
};

const getDetailFpbPusat = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  const selectSql = `SELECT a.*,b.kontrak, c.harga5, c.no_item, udf_berat_item(a.kode_item,0) AS brt, CAST(udf_berat_item(a.kode_item,0)*a.qty_std AS DECIMAL(18,4)) AS berat FROM tb_d_fpb a LEFT OUTER JOIN tb_m_fpb b ON b.kode_fpb = a.kode_fpb LEFT OUTER JOIN tb_m_item c ON c.kode_item = a.kode_item WHERE a.kode_fpb='${param1}' AND a.id_fpb = '${param2}' ;`;
  return dbEnt.query(selectSql);
};

const getSpPusat = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  let selectSql;
  if (param3 === 'OS') {
    selectSql = `SELECT a.*, b.no_sp,b.kode_supp,b.kode_termin, c.harga5, c.no_item, udf_berat_item(a.kode_item,0) AS brt, CAST(udf_berat_item(a.kode_item,0)*a.qty_std AS DECIMAL(18,4)) AS berat FROM tb_d_sp a LEFT OUTER JOIN tb_m_sp b ON b.kode_sp = a.kode_sp LEFT OUTER JOIN tb_m_item c ON c.kode_item = a.kode_item WHERE a.kode_sp='${param1}' AND a.id_sp = '${param2}';`;
  } else if (param3 === 'PO') {
    selectSql = `SELECT a.*, b.no_sp,b.kode_supp, b.kode_termin, c.harga5, c.no_item, udf_berat_item(a.kode_item,0) AS brt, CAST(udf_berat_item(a.kode_item,0)*a.qty_std AS DECIMAL(18,4)) AS berat FROM tb_d_sp a LEFT OUTER JOIN tb_m_sp b ON b.kode_sp = a.kode_sp LEFT OUTER JOIN tb_m_item c ON c.kode_item = a.kode_item WHERE a.kode_fpb='${param1}' AND a.id_fpb = '${param2}'; `;
  }
  return dbEnt.query(selectSql);
};

const getDetailSoPusat = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  const selectSql = `SELECT a.*,b.kode_jual FROM tb_d_so a LEFT OUTER JOIN tb_m_so b ON b.kode_so=a.kode_so WHERE a.kode_fpb = '${param1}' AND a.id_fpb= '${param2}';`;

  return dbEnt.query(selectSql);
};

const getKodePiutangByCust = async (ent, param1) => {
  const SqlSelect = `SELECT
  a.kode_Akun_piutang AS Kode_akun_piutang,
  b.No_akun AS No_piutang,
  b.Nama_akun AS Nama_Piutang, r.nama_relasi 
FROM
  Tb_m_Cust a
  LEFT OUTER JOIN Tb_m_akun b ON a.kode_akun_piutang = b.kode_akun
  LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = a.kode_relasi 
WHERE
  a.kode_cust = "${param1}";`;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  return dbEnt.query(SqlSelect);
};

const getJoinSoPusat = async (ent, param1) => {
  const dbPools = await createBranchDBPools();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  const selectSql = `
    SELECT 
          a.*, 
          -- e.kode_sales, e.kode_termin, 
          f.nama_termin, 
          f.tempo, 
          -- e.kena_pajak, 
          b.kode_pajak, 
          b.tipe, 
          b.kode_mu, 
          h.kurs, 
          h.kurs_pajak, 
          b.kode_akun_beban, 
          IF(IFNULL(a.kirim_mu,0)>0,b.beban_dikirim,0) beban_dikirim, 
          IF(IFNULL(a.kirim_mu,0)>0,b.beban_diambil,0) beban_diambil, 
          g.nama_sales, 
          c.nama_relasi 
        FROM tb_m_so a 
        LEFT JOIN tb_m_cust b ON b.kode_cust=a.kode_cust 
        LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi 
        -- left join tb_d_sj d on (d.kode_sj=a.kode_sj) 
      --  left join tb_m_so e on (e.kode_so=d.kode_so) 
        LEFT JOIN tb_m_termin f ON (f.kode_termin=a.kode_termin) 
        LEFT JOIN tb_m_sales g ON (g.kode_sales=a.kode_sales) 
        LEFT JOIN tb_m_kurs h ON (h.kode_mu = b.kode_mu) 
        WHERE a.kode_so="${param1}" 
        GROUP BY a.kode_so
`;
  return dbEnt.query(selectSql);
};

const auditOtomatis = async (body, connection, uCode, kodeDokumen) => {
  try {
    const auditQuery = `INSERT INTO tb_audit (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

    const auditValue = [
      uCode,
      body.dokumen,
      kodeDokumen,
      body.no_dokumen,
      body.tanggal,
      body.proses,
      body.diskripsi,
      body.userid,
      body.system_user,
      body.system_ip,
      body.system_mac,
    ];
    await connection.query(auditQuery, auditValue);
  } catch (error) {
    throw new Error(error.message);
  }
};
const jurnalOtomatis = async (body, connection, uCode) => {
  try {
    const SqlQueryJurnal = ` INSERT INTO tb_d_jurnal (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    for (const jurnal of body) {
      const jurnalValues = [
        uCode,
        jurnal.id_dokumen,
        jurnal.dokumen,
        jurnal.tgl_dokumen,
        jurnal.kode_akun,
        jurnal.kode_subledger,
        jurnal.kurs,
        jurnal.debet_rp,
        jurnal.kredit_rp,
        jurnal.jumlah_rp,
        jurnal.jumlah_mu,
        jurnal.catatan,
        jurnal.no_warkat,
        jurnal.tgl_valuta,
        jurnal.persen,
        jurnal.kode_dept,
        jurnal.kode_kerja,
        jurnal.approval,
        jurnal.posting,
        jurnal.rekonsiliasi,
        jurnal.tgl_rekonsil,
        jurnal.userid,
        jurnal.tgl_update,
        jurnal.audit,
        jurnal.kode_kry,
        jurnal.kode_jual,
        jurnal.no_kontrak_um,
      ];
      await connection.query(SqlQueryJurnal, jurnalValues);
    }
  } catch (error) {
    throw new Error(error.message);
  }
};

const exportNonKontrakCabang = async (body, connection) => {
  let kodeFB;
  let kodeSPM;
  let kodeSJ;
  let kodeFJ;

  try {
    if (Object.keys(body.pembeli).length > 0) {
      // FB
      if (body.pembeli.fb) {
        const fbQuery = `INSERT INTO tb_m_fb ( kode_fb, no_fb, tgl_fb, tgl_trxfb, tgl_buku, kode_supp, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, kode_lpb ) VALUES( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
        const [uCodeFB] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'FB');
        kodeFB = uCodeFB[0]['@pUcode'];

        const FBValue = [
          uCodeFB[0]['@pUcode'],
          body.pembeli.fb.no_fb,
          body.pembeli.fb.tgl_fb,
          body.pembeli.fb.tgl_trxfb,
          body.pembeli.fb.tgl_buku,
          body.pembeli.fb.kode_supp,
          body.pembeli.fb.kode_termin,
          body.pembeli.fb.kode_mu,
          body.pembeli.fb.kurs,
          body.pembeli.fb.kurs_pajak,
          body.pembeli.fb.kena_pajak,
          body.pembeli.fb.no_faktur_pajak,
          body.pembeli.fb.total_mu,
          body.pembeli.fb.diskon_dok,
          body.pembeli.fb.diskon_dok_mu,
          body.pembeli.fb.total_diskon_mu,
          body.pembeli.fb.total_pajak_mu,
          body.pembeli.fb.kirim_mu,
          body.pembeli.fb.netto_mu,
          body.pembeli.fb.memo_mu,
          body.pembeli.fb.lunas_mu,
          body.pembeli.fb.memo_pajak,
          body.pembeli.fb.lunas_pajak,
          body.pembeli.fb.total_rp,
          body.pembeli.fb.diskon_dok_rp,
          body.pembeli.fb.total_diskon_rp,
          body.pembeli.fb.total_pajak_rp,
          body.pembeli.fb.kirim_rp,
          body.pembeli.fb.netto_rp,
          body.pembeli.fb.total_berat,
          body.pembeli.fb.kode_akun_kirim,
          body.pembeli.fb.kode_akun_diskon_termin,
          body.pembeli.fb.kode_akun_diskon_dok,
          body.pembeli.fb.keterangan,
          body.pembeli.fb.status,
          body.pembeli.fb.userid,
          body.pembeli.fb.tgl_update,
          body.pembeli.fb.kode_lpb,
        ];
        await connection.query(fbQuery, FBValue);

        if (body.pembeli.fb.detail) {
          const fbDetailQuery = `INSERT INTO tb_d_fb ( kode_fb, id_fb, kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty, sat_std, qty_std, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, berat ) VALUES (?,?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?,?, ?,?,?);`;
          for (const detail of body.pembeli.fb.detail) {
            const fbDetailValue = [
              uCodeFB[0]['@pUcode'],
              detail.id_fb,
              detail.kode_lpb,
              detail.id_lpb,
              detail.kode_sp,
              detail.id_sp,
              detail.kode_pp,
              detail.id_pp,
              detail.kode_item,
              detail.diskripsi,
              detail.satuan,
              detail.qty,
              detail.sat_std,
              detail.qty_std,
              detail.kode_mu,
              detail.kurs,
              detail.kurs_pajak,
              detail.harga_mu,
              detail.diskon,
              detail.diskon_mu,
              detail.potongan_mu,
              detail.kode_pajak,
              detail.pajak,
              detail.include,
              detail.pajak_mu,
              detail.jumlah_mu,
              detail.jumlah_rp,
              detail.ket,
              detail.kode_dept,
              detail.kode_kerja,
              detail.berat,
            ];
            await connection.query(fbDetailQuery, fbDetailValue);
          }
        }
        if (body.pembeli.fb.audit) {
          const [uCodeFBAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'AU');
          await auditOtomatis(body.pembeli.fb.audit, connection, uCodeFBAudit[0]['@pUcode'], kodeFB);
        }
      }
      // SPM
      if (body.pembeli.spm) {
        const spmQuery = `INSERT INTO tb_m_do ( kode_do, no_do, tgl_do, tgl_kirim, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual ) VALUES (?,?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?);`;
        const [uCodeSpm] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'DO');
        kodeSPM = uCodeSpm[0]['@pUcode'];
        const SPMValue = [
          uCodeSpm[0]['@pUcode'],
          body.pembeli.spm.no_do,
          body.pembeli.spm.tgl_do,
          body.pembeli.spm.tgl_kirim,
          body.pembeli.spm.kode_cust,
          body.pembeli.spm.alamat_kirim,
          body.pembeli.spm.via,
          body.pembeli.spm.fob,
          body.pembeli.spm.pengemudi,
          body.pembeli.spm.nopol,
          body.pembeli.spm.total_berat,
          body.pembeli.spm.keterangan,
          body.pembeli.spm.status,
          body.pembeli.spm.userid,
          body.pembeli.spm.tgl_update,
          body.pembeli.spm.kode_gudang,
          body.pembeli.spm.kode_kirim,
          body.pembeli.spm.kode_jual,
        ];
        await connection.query(spmQuery, SPMValue);

        if (body.pembeli.spm.detail) {
          const spmDetailQuery = `INSERT INTO tb_d_do ( kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal ) VALUES (?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?,?, ?,?,?,?);`;
          for (const detail of body.pembeli.spm.detail) {
            const spmDetailValue = [
              uCodeSpm[0]['@pUcode'],
              detail.id_do,
              detail.kode_so,
              detail.id_so,
              detail.kode_item,
              detail.diskripsi,
              detail.satuan,
              detail.qty,
              detail.sat_std,
              detail.qty_std,
              detail.qty_sisa,
              detail.kode_mu,
              detail.kurs,
              detail.kurs_pajak,
              detail.harga_mu,
              detail.diskon,
              detail.diskon_mu,
              detail.potongan_mu,
              detail.kode_pajak,
              detail.pajak,
              detail.include,
              detail.pajak_mu,
              detail.jumlah_mu,
              detail.jumlah_rp,
              detail.berat,
              detail.kode_dept,
              detail.kode_kerja,
              detail.qty_batal,
            ];
            await connection.query(spmDetailQuery, spmDetailValue);
          }
        }

        if (body.pembeli.spm.audit) {
          const [uCodeSPMAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'AU');
          await auditOtomatis(body.pembeli.spm.audit, connection, uCodeSPMAudit[0]['@pUcode'], kodeSPM);
        }
      }
      // SJ
      if (body.pembeli.sj) {
        const sjQuery = `INSERT INTO tb_m_sj (kode_sj,no_sj,tgl_sj,tgl_trxsj,no_reff, kode_gudang,kode_cust,alamat_kirim,via, fob,pengemudi,nopol,total_rp,total_diskon_rp, total_pajak_rp,netto_rp,total_berat,keterangan, status,userid,tgl_update,dokumen,kode_jual,kirim) VALUES (?,?,?,?,?, ?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?,?,?) `;
        const [uCodeSJ] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'SJ');
        kodeSJ = uCodeSJ[0]['@pUcode'];
        const SJValue = [
          uCodeSJ[0]['@pUcode'],
          body.pembeli.sj.no_sj,
          body.pembeli.sj.tgl_sj,
          body.pembeli.sj.tgl_trxsj,
          body.pembeli.sj.no_reff,
          body.pembeli.sj.kode_gudang,
          body.pembeli.sj.kode_cust,
          body.pembeli.sj.alamat_kirim,
          body.pembeli.sj.via,
          body.pembeli.sj.fob,
          body.pembeli.sj.pengemudi,
          body.pembeli.sj.nopol,
          body.pembeli.sj.total_rp,
          body.pembeli.sj.total_diskon_rp,
          body.pembeli.sj.total_pajak_rp,
          body.pembeli.sj.netto_rp,
          body.pembeli.sj.total_berat,
          body.pembeli.sj.keterangan,
          body.pembeli.sj.status,
          body.pembeli.sj.userid,
          body.pembeli.sj.tgl_update,
          body.pembeli.sj.dokumen,
          body.pembeli.sj.kode_jual,
          body.pembeli.sj.kirim,
        ];
        await connection.query(sjQuery, SJValue);

        if (body.pembeli.sj.detail) {
          const sjDetailQuery = `INSERT INTO tb_d_sj (kode_sj,id_sj,kode_do,id_do,kode_so, id_so,kode_item,diskripsi,satuan,qty, sat_std,qty_std,qty_sisa,qty_retur,kode_mu, kurs,kurs_pajak,harga_mu,hpp,diskon,diskon_mu, potongan_mu,kode_pajak,pajak,include,pajak_mu, jumlah_mu,jumlah_rp,kode_dept,kode_kerja,diskon_dok_mu,kirim_mu, no_lpb) VALUES (?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?) ;`;
          for (const detail of body.pembeli.sj.detail) {
            const sjDetailValue = [
              uCodeSJ[0]['@pUcode'],
              detail.id_sj,
              kodeSPM,
              detail.id_do,
              detail.kode_so,
              detail.id_so,
              detail.kode_item,
              detail.diskripsi,
              detail.satuan,
              detail.qty,
              detail.sat_std,
              detail.qty_std,
              detail.qty_sisa,
              detail.qty_retur,
              detail.kode_mu,
              detail.kurs,
              detail.kurs_pajak,
              detail.harga_mu,
              detail.hpp,
              detail.diskon,
              detail.diskon_mu,
              detail.potongan_mu,
              detail.kode_pajak,
              detail.pajak,
              detail.include,
              detail.pajak_mu,
              detail.jumlah_mu,
              detail.jumlah_rp,
              detail.kode_dept,
              detail.kode_kerja,
              detail.diskon_dok_mu,
              detail.kirim_mu,
              detail.no_lpb,
            ];
            await connection.query(sjDetailQuery, sjDetailValue);
          }
        }
        if (body.pembeli.sj.jurnal) {
          await jurnalOtomatis(body.pembeli.sj.jurnal, connection, uCodeSJ[0]['@pUcode']);
        }
        if (body.pembeli.sj.audit) {
          const [uCodeSJAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'AU');
          await auditOtomatis(body.pembeli.sj.audit, connection, uCodeSJAudit[0]['@pUcode'], kodeSJ);
        }
      }
      // FJ;
      if (body.pembeli.fj) {
        const fjQuery = `INSERT INTO tb_m_fj (kode_fj,no_fj,tgl_fj,tgl_trxfj,tgl_buku,no_reff, kode_sales,kode_cust,kode_akun_piutang,tgl_kirim, alamat_kirim,via,fob,kode_termin,kode_mu,kurs, kurs_pajak,kena_pajak,no_faktur_pajak,diskon_dok, total_mu,diskon_dok_mu,total_diskon_mu,total_pajak_mu, kirim_mu,netto_mu,uang_Muka_mu,memo_mu,lunas_mu, memo_pajak,lunas_pajak,total_rp,diskon_dok_rp, total_diskon_rp,total_pajak_rp,kirim_rp,netto_rp, total_berat,kode_akun_kirim,kode_akun_diskon_termin, kode_akun_diskon_dok,keterangan,status,userid,tgl_update, dokumen,beban_antar_cabang,kode_tagih,kode_penjual,bd, bayar_mu,tunai,debet,debet_tunai,kredit,kredit_dp, kredit_diskon,kredit_bp,kredit_biaya,voucher,bulat, kode_mk,retur,tum,kode_tum,koreksi,referal, kode_jual,approval) VALUES (?,?,?,?,?,?, ?,?,?,?, ?,?,?,?,?,?, ?,?,?,?, ?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?, ?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?,?);`;
        const [uCodeFJ] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'FJ');
        kodeFJ = uCodeFJ[0]['@pUcode'];
        const FJValue = [
          uCodeFJ[0]['@pUcode'],
          body.pembeli.fj.no_fj,
          body.pembeli.fj.tgl_fj,
          body.pembeli.fj.tgl_trxfj,
          body.pembeli.fj.tgl_buku,
          body.pembeli.fj.no_reff,
          body.pembeli.fj.kode_sales,
          body.pembeli.fj.kode_cust,
          body.pembeli.fj.kode_akun_piutang,
          body.pembeli.fj.tgl_kirim,
          body.pembeli.fj.alamat_kirim,
          body.pembeli.fj.via,
          body.pembeli.fj.fob,
          body.pembeli.fj.kode_termin,
          body.pembeli.fj.kode_mu,
          body.pembeli.fj.kurs,
          body.pembeli.fj.kurs_pajak,
          body.pembeli.fj.kena_pajak,
          body.pembeli.fj.no_faktur_pajak,
          body.pembeli.fj.diskon_dok,
          body.pembeli.fj.total_mu,
          body.pembeli.fj.diskon_dok_mu,
          body.pembeli.fj.total_diskon_mu,
          body.pembeli.fj.total_pajak_mu,
          body.pembeli.fj.kirim_mu,
          body.pembeli.fj.netto_mu,
          body.pembeli.fj.uang_Muka_mu,
          body.pembeli.fj.memo_mu,
          body.pembeli.fj.lunas_mu,
          body.pembeli.fj.memo_pajak,
          body.pembeli.fj.lunas_pajak,
          body.pembeli.fj.total_rp,
          body.pembeli.fj.diskon_dok_rp,
          body.pembeli.fj.total_diskon_rp,
          body.pembeli.fj.total_pajak_rp,
          body.pembeli.fj.kirim_rp,
          body.pembeli.fj.netto_rp,
          body.pembeli.fj.total_berat,
          body.pembeli.fj.kode_akun_kirim,
          body.pembeli.fj.kode_akun_diskon_termin,
          body.pembeli.fj.kode_akun_diskon_dok,
          body.pembeli.fj.keterangan,
          body.pembeli.fj.status,
          body.pembeli.fj.userid,
          body.pembeli.fj.tgl_update,
          body.pembeli.fj.dokumen,
          body.pembeli.fj.beban_antar_cabang,
          body.pembeli.fj.kode_tagih,
          body.pembeli.fj.kode_penjual,
          body.pembeli.fj.bd,
          body.pembeli.fj.bayar_mu,
          body.pembeli.fj.tunai,
          body.pembeli.fj.debet,
          body.pembeli.fj.debet_tunai,
          body.pembeli.fj.kredit,
          body.pembeli.fj.kredit_dp,
          body.pembeli.fj.kredit_diskon,
          body.pembeli.fj.kredit_bp,
          body.pembeli.fj.kredit_biaya,
          body.pembeli.fj.voucher,
          body.pembeli.fj.bulat,
          body.pembeli.fj.kode_mk,
          body.pembeli.fj.retur,
          body.pembeli.fj.tum,
          body.pembeli.fj.kode_tum,
          body.pembeli.fj.koreksi,
          body.pembeli.fj.referal,
          body.pembeli.fj.kode_jual,
          body.pembeli.fj.approval,
        ];
        await connection.query(fjQuery, FJValue);

        if (body.pembeli.fj.detail) {
          const fjDetailQuery = `INSERT INTO tb_d_fj (kode_fj,id_fj,kode_sj,id_sj,kode_do,id_do, kode_so,id_so,kode_item,diskripsi,satuan, qty,sat_std,qty_std,qty_sisa,kode_mu,kurs, kurs_pajak,harga_mu,diskon,diskon_mu,potongan_mu, kode_pajak,pajak,include,pajak_mu,jumlah_mu,jumlah_rp, berat,kode_dept,kode_kerja,hpp,bonus,id_bonus) VALUES (?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?,?,?,?,?,?) ;`;
          for (const detail of body.pembeli.fj.detail) {
            const fjDetail = [
              uCodeFJ[0]['@pUcode'],
              detail.id_fj,
              kodeSJ,
              detail.id_sj,
              kodeSPM,
              detail.id_do,
              detail.kode_so,
              detail.id_so,
              detail.kode_item,
              detail.diskripsi,
              detail.satuan,
              detail.qty,
              detail.sat_std,
              detail.qty_std,
              detail.qty_sisa,
              detail.kode_mu,
              detail.kurs,
              detail.kurs_pajak,
              detail.harga_mu,
              detail.diskon,
              detail.diskon_mu,
              detail.potongan_mu,
              detail.kode_pajak,
              detail.pajak,
              detail.include,
              detail.pajak_mu,
              detail.jumlah_mu,
              detail.jumlah_rp,
              detail.berat,
              detail.kode_dept,
              detail.kode_kerja,
              detail.hpp,
              detail.bonus,
              detail.id_bonus,
            ];
            await connection.query(fjDetailQuery, fjDetail);
          }
        }
        if (body.pembeli.fj.jurnal) {
          await jurnalOtomatis(body.pembeli.fj.jurnal, connection, uCodeFJ[0]['@pUcode']);
        }
        if (body.pembeli.fj.audit) {
          const [uCodeFJAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pembeli, 'AU');
          await auditOtomatis(body.pembeli.fj.audit, connection, uCodeFJAudit[0]['@pUcode'], kodeFJ);
        }
      }

      const allKodeDokumen = {
        kodeFB: kodeFB,
        kodeSPM: kodeSPM,
        kodeSJ: kodeSJ,
        kodeFJ: kodeFJ,
      };
      return allKodeDokumen;
    }
  } catch (error) {
    throw new Error(error.message);
  }
};
const exportNonKontrakPusat = async (body, connection) => {
  let kodePB;
  let kodeFB;
  let kodeSPM;
  let kodeSJ;
  let kodeFJ;
  let kodeMB;

  try {
    // Header PB
    if (Object.keys(body.pusat).length > 0) {
      if (body?.pusat?.pb) {
        const pbQuery = `INSERT INTO tb_m_lpb (kode_lpb,no_lpb,tgl_lpb,tgl_trxlpb,tgl_sj,no_reff, dokumen,kode_gudang,kode_supp,fob,via, pengemudi,nopol,persediaan,total_rp,total_diskon_rp, total_pajak_rp,netto_rp,keterangan,total_berat, status,userid,tgl_update,kirim,kirim_mu,diskon_dok, diskon_dok_rp,kena_pajak,kode_termin,kontrak,status_export) VALUES (?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?,?,?, ?,?,?,?,?) ;`;
        const [uCodePB] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'PB');
        kodePB = uCodePB[0]['@pUcode'];
        const pbValue = [
          kodePB,
          body?.pusat?.pb.no_lpb,
          body?.pusat?.pb.tgl_lpb,
          body?.pusat?.pb.tgl_trxlpb,
          body?.pusat?.pb.tgl_sj,
          body?.pusat?.pb.no_reff,
          body?.pusat?.pb.dokumen,
          body?.pusat?.pb.kode_gudang,
          body?.pusat?.pb.kode_supp,
          body?.pusat?.pb.fob,
          body?.pusat?.pb.via,
          body?.pusat?.pb.pengemudi,
          body?.pusat?.pb.nopol,
          body?.pusat?.pb.persediaan,
          body?.pusat?.pb.total_rp,
          body?.pusat?.pb.total_diskon_rp,
          body?.pusat?.pb.total_pajak_rp,
          body?.pusat?.pb.netto_rp,
          body?.pusat?.pb.keterangan,
          body?.pusat?.pb.total_berat,
          body?.pusat?.pb.status,
          body?.pusat?.pb.userid,
          body?.pusat?.pb.tgl_update,
          body?.pusat?.pb.kirim,
          body?.pusat?.pb.kirim_mu,
          body?.pusat?.pb.diskon_dok,
          body?.pusat?.pb.diskon_dok_rp,
          body?.pusat?.pb.kena_pajak,
          body?.pusat?.pb.kode_termin,
          body?.pusat?.pb.kontrak,
          body?.pusat?.pb.status_export,
        ];
        await connection.query(pbQuery, pbValue);

        if (body?.pusat?.pb.audit) {
          const [uCodePBAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
          await auditOtomatis(body?.pusat?.pb.audit, connection, uCodePBAudit[0]['@pUcode'], kodePB);
        }
        if (body?.pusat?.pb.jurnal) {
          await jurnalOtomatis(body?.pusat?.pb.jurnal, connection, uCodePB[0]['@pUcode']);
        }
      }
      // FB
      if (body?.pusat?.fb) {
        const fbQuery = `INSERT INTO tb_m_fb ( kode_fb, no_fb, tgl_fb, tgl_trxfb, tgl_buku, kode_supp, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, kode_lpb ) VALUES( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
        const [uCodeFB] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'FB');
        kodeFB = uCodeFB[0]['@pUcode'];
        const FBValue = [
          uCodeFB[0]['@pUcode'],
          body?.pusat?.fb.no_fb,
          body?.pusat?.fb.tgl_fb,
          body?.pusat?.fb.tgl_trxfb,
          body?.pusat?.fb.tgl_buku,
          body?.pusat?.fb.kode_supp,
          body?.pusat?.fb.kode_termin,
          body?.pusat?.fb.kode_mu,
          body?.pusat?.fb.kurs,
          body?.pusat?.fb.kurs_pajak,
          body?.pusat?.fb.kena_pajak,
          body?.pusat?.fb.no_faktur_pajak,
          body?.pusat?.fb.total_mu,
          body?.pusat?.fb.diskon_dok,
          body?.pusat?.fb.diskon_dok_mu,
          body?.pusat?.fb.total_diskon_mu,
          body?.pusat?.fb.total_pajak_mu,
          body?.pusat?.fb.kirim_mu,
          body?.pusat?.fb.netto_mu,
          body?.pusat?.fb.memo_mu,
          body?.pusat?.fb.lunas_mu,
          body?.pusat?.fb.memo_pajak,
          body?.pusat?.fb.lunas_pajak,
          body?.pusat?.fb.total_rp,
          body?.pusat?.fb.diskon_dok_rp,
          body?.pusat?.fb.total_diskon_rp,
          body?.pusat?.fb.total_pajak_rp,
          body?.pusat?.fb.kirim_rp,
          body?.pusat?.fb.netto_rp,
          body?.pusat?.fb.total_berat,
          body?.pusat?.fb.kode_akun_kirim,
          body?.pusat?.fb.kode_akun_diskon_termin,
          body?.pusat?.fb.kode_akun_diskon_dok,
          body?.pusat?.fb.keterangan,
          body?.pusat?.fb.status,
          body?.pusat?.fb.userid,
          body?.pusat?.fb.tgl_update,
          kodePB,
        ];
        await connection.query(fbQuery, FBValue);

        if (body?.pusat?.fb.audit) {
          const [uCodeFBAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
          await auditOtomatis(body?.pusat?.fb.audit, connection, uCodeFBAudit[0]['@pUcode'], kodeFB);
        }
      }
      // Detail PB
      if (body?.pusat?.pb.detail) {
        const pbDetailQuery = `INSERT INTO tb_d_lpb (kode_lpb,id_lpb,kode_sp,id_sp, kode_pp,id_pp,kode_item,diskripsi,satuan, qty_po,sat_sj,qty_sj,qty,sat_std,qty_std, qty_sisa,qty_retur,qty_lkb,kode_mu,kurs, kurs_pajak,harga_mu,diskon,diskon_mu, potongan_mu,kode_pajak,pajak,include, pajak_mu,jumlah_mu,jumlah_rp,ket,kode_dept, kode_kerja,export,kode_fpb,id_fpb) VALUES (?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?, ?,?,?,?,?, ?,?,?,?);`;
        for (const detail of body?.pusat?.pb.detail) {
          const pbDetailValue = [
            kodePB,
            detail.id_lpb,
            detail.kode_sp,
            detail.id_sp,
            detail.kode_pp,
            detail.id_pp,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty_po,
            detail.sat_sj,
            detail.qty_sj,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.qty_sisa,
            detail.qty_retur,
            detail.qty_lkb,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.ket,
            detail.kode_dept,
            detail.kode_kerja,
            detail.export,
            detail.kode_fpb,
            // kodeFB,
            detail.id_fpb,
          ];
          await connection.query(pbDetailQuery, pbDetailValue);
        }
      }
      // // Detail FB
      if (body?.pusat?.fb.detail) {
        const fbDetailQuery = `INSERT INTO tb_d_fb ( kode_fb, id_fb, kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty, sat_std, qty_std, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, berat ) VALUES (?,?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?,?, ?,?,?);`;
        for (const detail of body?.pusat?.fb.detail) {
          const fbDetailValue = [
            kodeFB,
            detail.id_fb,
            kodePB,
            detail.id_lpb,
            detail.kode_sp,
            detail.id_sp,
            detail.kode_pp,
            detail.id_pp,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.ket,
            detail.kode_dept,
            detail.kode_kerja,
            detail.berat,
          ];
          await connection.query(fbDetailQuery, fbDetailValue);
        }
      }
      // // SPM
      if (body?.pusat?.spm) {
        const spmQuery = `INSERT INTO tb_m_do ( kode_do, no_do, tgl_do, tgl_kirim, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual ) VALUES (?,?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?);`;
        const [uCodeSpm] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'DO');
        kodeSPM = uCodeSpm[0]['@pUcode'];
        const SPMValue = [
          uCodeSpm[0]['@pUcode'],
          body?.pusat?.spm.no_do,
          body?.pusat?.spm.tgl_do,
          body?.pusat?.spm.tgl_kirim,
          body?.pusat?.spm.kode_cust,
          body?.pusat?.spm.alamat_kirim,
          body?.pusat?.spm.via,
          body?.pusat?.spm.fob,
          body?.pusat?.spm.pengemudi,
          body?.pusat?.spm.nopol,
          body?.pusat?.spm.total_berat,
          body?.pusat?.spm.keterangan,
          body?.pusat?.spm.status,
          body?.pusat?.spm.userid,
          body?.pusat?.spm.tgl_update,
          body?.pusat?.spm.kode_gudang,
          body?.pusat?.spm.kode_kirim,
          body?.pusat?.spm.kode_jual,
        ];
        await connection.query(spmQuery, SPMValue);

        if (body?.pusat?.spm.detail) {
          const spmDetailQuery = `INSERT INTO tb_d_do ( kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal ) VALUES (?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?,?, ?,?,?,?);`;
          for (const detail of body?.pusat?.spm.detail) {
            const spmDetailValue = [
              uCodeSpm[0]['@pUcode'],
              detail.id_do,
              detail.kode_so,
              detail.id_so,
              detail.kode_item,
              detail.diskripsi,
              detail.satuan,
              detail.qty,
              detail.sat_std,
              detail.qty_std,
              detail.qty_sisa,
              detail.kode_mu,
              detail.kurs,
              detail.kurs_pajak,
              detail.harga_mu,
              detail.diskon,
              detail.diskon_mu,
              detail.potongan_mu,
              detail.kode_pajak,
              detail.pajak,
              detail.include,
              detail.pajak_mu,
              detail.jumlah_mu,
              detail.jumlah_rp,
              detail.berat,
              detail.kode_dept,
              detail.kode_kerja,
              detail.qty_batal,
            ];
            await connection.query(spmDetailQuery, spmDetailValue);
          }
        }

        if (body?.pusat?.spm.audit) {
          const [uCodeSPMAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
          await auditOtomatis(body?.pusat?.spm.audit, connection, uCodeSPMAudit[0]['@pUcode'], kodeSPM);
        }
      }
      // // SJ
      if (body?.pusat?.sj) {
        const sjQuery = `INSERT INTO tb_m_sj (kode_sj,no_sj,tgl_sj,tgl_trxsj,no_reff, kode_gudang,kode_cust,alamat_kirim,via, fob,pengemudi,nopol,total_rp,total_diskon_rp, total_pajak_rp,netto_rp,total_berat,keterangan, status,userid,tgl_update,dokumen,kode_jual,kirim) VALUES (?,?,?,?,?, ?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?,?,?) `;
        const [uCodeSJ] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'SJ');
        kodeSJ = uCodeSJ[0]['@pUcode'];
        const SJValue = [
          uCodeSJ[0]['@pUcode'],
          body?.pusat?.sj.no_sj,
          body?.pusat?.sj.tgl_sj,
          body?.pusat?.sj.tgl_trxsj,
          body?.pusat?.sj.no_reff,
          body?.pusat?.sj.kode_gudang,
          body?.pusat?.sj.kode_cust,
          body?.pusat?.sj.alamat_kirim,
          body?.pusat?.sj.via,
          body?.pusat?.sj.fob,
          body?.pusat?.sj.pengemudi,
          body?.pusat?.sj.nopol,
          body?.pusat?.sj.total_rp,
          body?.pusat?.sj.total_diskon_rp,
          body?.pusat?.sj.total_pajak_rp,
          body?.pusat?.sj.netto_rp,
          body?.pusat?.sj.total_berat,
          body?.pusat?.sj.keterangan,
          body?.pusat?.sj.status,
          body?.pusat?.sj.userid,
          body?.pusat?.sj.tgl_update,
          body?.pusat?.sj.dokumen,
          body?.pusat?.sj.kode_jual,
          body?.pusat?.sj.kirim,
        ];
        await connection.query(sjQuery, SJValue);

        if (body?.pusat?.sj.detail) {
          const sjDetailQuery = `INSERT INTO tb_d_sj (kode_sj,id_sj,kode_do,id_do,kode_so, id_so,kode_item,diskripsi,satuan,qty, sat_std,qty_std,qty_sisa,qty_retur,kode_mu, kurs,kurs_pajak,harga_mu,hpp,diskon,diskon_mu, potongan_mu,kode_pajak,pajak,include,pajak_mu, jumlah_mu,jumlah_rp,kode_dept,kode_kerja,diskon_dok_mu,kirim_mu, no_lpb) VALUES (?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?) ;`;
          for (const detail of body?.pusat?.sj.detail) {
            const sjDetailValue = [
              uCodeSJ[0]['@pUcode'],
              detail.id_sj,
              kodeSPM,
              detail.id_do,
              detail.kode_so,
              detail.id_so,
              detail.kode_item,
              detail.diskripsi,
              detail.satuan,
              detail.qty,
              detail.sat_std,
              detail.qty_std,
              detail.qty_sisa,
              detail.qty_retur,
              detail.kode_mu,
              detail.kurs,
              detail.kurs_pajak,
              detail.harga_mu,
              detail.hpp,
              detail.diskon,
              detail.diskon_mu,
              detail.potongan_mu,
              detail.kode_pajak,
              detail.pajak,
              detail.include,
              detail.pajak_mu,
              detail.jumlah_mu,
              detail.jumlah_rp,
              detail.kode_dept,
              detail.kode_kerja,
              detail.diskon_dok_mu,
              detail.kirim_mu,
              detail.no_lpb,
            ];
            await connection.query(sjDetailQuery, sjDetailValue);
          }
        }
        if (body?.pusat?.sj.jurnal) {
          await jurnalOtomatis(body?.pusat?.sj.jurnal, connection, uCodeSJ[0]['@pUcode']);
        }
        if (body?.pusat?.sj.audit) {
          const [uCodeSJAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
          await auditOtomatis(body?.pusat?.sj.audit, connection, uCodeSJAudit[0]['@pUcode'], kodeSJ);
        }
      }
      // FJ
      if (body?.pusat?.fj) {
        const fjQuery = `INSERT INTO tb_m_fj (kode_fj,no_fj,tgl_fj,tgl_trxfj,tgl_buku,no_reff, kode_sales,kode_cust,kode_akun_piutang,tgl_kirim, alamat_kirim,via,fob,kode_termin,kode_mu,kurs, kurs_pajak,kena_pajak,no_faktur_pajak,diskon_dok, total_mu,diskon_dok_mu,total_diskon_mu,total_pajak_mu, kirim_mu,netto_mu,uang_Muka_mu,memo_mu,lunas_mu, memo_pajak,lunas_pajak,total_rp,diskon_dok_rp, total_diskon_rp,total_pajak_rp,kirim_rp,netto_rp, total_berat,kode_akun_kirim,kode_akun_diskon_termin, kode_akun_diskon_dok,keterangan,status,userid,tgl_update, dokumen,beban_antar_cabang,kode_tagih,kode_penjual,bd, bayar_mu,tunai,debet,debet_tunai,kredit,kredit_dp, kredit_diskon,kredit_bp,kredit_biaya,voucher,bulat, kode_mk,retur,tum,kode_tum,koreksi,referal, kode_jual,approval) VALUES (?,?,?,?,?,?, ?,?,?,?, ?,?,?,?,?,?, ?,?,?,?, ?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?, ?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?,?);`;
        const [uCodeFJ] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'FJ');
        kodeFJ = uCodeFJ[0]['@pUcode'];
        const FJValue = [
          uCodeFJ[0]['@pUcode'],
          body?.pusat?.fj.no_fj,
          body?.pusat?.fj.tgl_fj,
          body?.pusat?.fj.tgl_trxfj,
          body?.pusat?.fj.tgl_buku,
          body?.pusat?.fj.no_reff,
          body?.pusat?.fj.kode_sales,
          body?.pusat?.fj.kode_cust,
          body?.pusat?.fj.kode_akun_piutang,
          body?.pusat?.fj.tgl_kirim,
          body?.pusat?.fj.alamat_kirim,
          body?.pusat?.fj.via,
          body?.pusat?.fj.fob,
          body?.pusat?.fj.kode_termin,
          body?.pusat?.fj.kode_mu,
          body?.pusat?.fj.kurs,
          body?.pusat?.fj.kurs_pajak,
          body?.pusat?.fj.kena_pajak,
          body?.pusat?.fj.no_faktur_pajak,
          body?.pusat?.fj.diskon_dok,
          body?.pusat?.fj.total_mu,
          body?.pusat?.fj.diskon_dok_mu,
          body?.pusat?.fj.total_diskon_mu,
          body?.pusat?.fj.total_pajak_mu,
          body?.pusat?.fj.kirim_mu,
          body?.pusat?.fj.netto_mu,
          body?.pusat?.fj.uang_Muka_mu,
          body?.pusat?.fj.memo_mu,
          body?.pusat?.fj.lunas_mu,
          body?.pusat?.fj.memo_pajak,
          body?.pusat?.fj.lunas_pajak,
          body?.pusat?.fj.total_rp,
          body?.pusat?.fj.diskon_dok_rp,
          body?.pusat?.fj.total_diskon_rp,
          body?.pusat?.fj.total_pajak_rp,
          body?.pusat?.fj.kirim_rp,
          body?.pusat?.fj.netto_rp,
          body?.pusat?.fj.total_berat,
          body?.pusat?.fj.kode_akun_kirim,
          body?.pusat?.fj.kode_akun_diskon_termin,
          body?.pusat?.fj.kode_akun_diskon_dok,
          body?.pusat?.fj.keterangan,
          body?.pusat?.fj.status,
          body?.pusat?.fj.userid,
          body?.pusat?.fj.tgl_update,
          body?.pusat?.fj.dokumen,
          body?.pusat?.fj.beban_antar_cabang,
          body?.pusat?.fj.kode_tagih,
          body?.pusat?.fj.kode_penjual,
          body?.pusat?.fj.bd,
          body?.pusat?.fj.bayar_mu,
          body?.pusat?.fj.tunai,
          body?.pusat?.fj.debet,
          body?.pusat?.fj.debet_tunai,
          body?.pusat?.fj.kredit,
          body?.pusat?.fj.kredit_dp,
          body?.pusat?.fj.kredit_diskon,
          body?.pusat?.fj.kredit_bp,
          body?.pusat?.fj.kredit_biaya,
          body?.pusat?.fj.voucher,
          body?.pusat?.fj.bulat,
          body?.pusat?.fj.kode_mk,
          body?.pusat?.fj.retur,
          body?.pusat?.fj.tum,
          body?.pusat?.fj.kode_tum,
          body?.pusat?.fj.koreksi,
          body?.pusat?.fj.referal,
          body?.pusat?.fj.kode_jual,
          body?.pusat?.fj.approval,
        ];
        await connection.query(fjQuery, FJValue);

        if (body?.pusat?.fj.detail) {
          const fjDetailQuery = `INSERT INTO tb_d_fj (kode_fj,id_fj,kode_sj,id_sj,kode_do,id_do, kode_so,id_so,kode_item,diskripsi,satuan, qty,sat_std,qty_std,qty_sisa,kode_mu,kurs, kurs_pajak,harga_mu,diskon,diskon_mu,potongan_mu, kode_pajak,pajak,include,pajak_mu,jumlah_mu,jumlah_rp, berat,kode_dept,kode_kerja,hpp,bonus,id_bonus) VALUES (?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?, ?,?,?,?,?,?) ;`;
          for (const detail of body?.pusat?.fj.detail) {
            const fjDetail = [
              uCodeFJ[0]['@pUcode'],
              detail.id_fj,
              kodeSJ,
              detail.id_sj,
              kodeSPM,
              detail.id_do,
              detail.kode_so,
              detail.id_so,
              detail.kode_item,
              detail.diskripsi,
              detail.satuan,
              detail.qty,
              detail.sat_std,
              detail.qty_std,
              detail.qty_sisa,
              detail.kode_mu,
              detail.kurs,
              detail.kurs_pajak,
              detail.harga_mu,
              detail.diskon,
              detail.diskon_mu,
              detail.potongan_mu,
              detail.kode_pajak,
              detail.pajak,
              detail.include,
              detail.pajak_mu,
              detail.jumlah_mu,
              detail.jumlah_rp,
              detail.berat,
              detail.kode_dept,
              detail.kode_kerja,
              detail.hpp,
              detail.bonus,
              detail.id_bonus,
            ];
            await connection.query(fjDetailQuery, fjDetail);
          }
        }
        if (body?.pusat?.fj.jurnal) {
          await jurnalOtomatis(body?.pusat?.fj.jurnal, connection, uCodeFJ[0]['@pUcode']);
        }
        if (body?.pusat?.fj.audit) {
          const [uCodeFJAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
          await auditOtomatis(body?.pusat?.fj.audit, connection, uCodeFJAudit[0]['@pUcode'], kodeFJ);
        }
      }
      // MB
      if (body?.pusat?.mb) {
        const [uCodeMB] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'MB');
        kodeMB = uCodeMB[0]['@pUcode'];
        const MBQuery = `INSERT INTO tb_m_mb(kode_mb,no_mb,tgl_mb,tgl_valuta, kode_gudang,kode_tujuan,netto_rp, total_berat,keterangan,status, userid,tgl_update,persediaan, no_reff,kode_supp,kode_cust, nopol,via,alamat_kirim,kontrak,status_export) VALUES (?,?,?,?, ?,?,?, ?,?,?, ?,?,?, ?,?,?, ?,?,?,?,?);`;
        const MBValue = [
          kodeMB,
          body?.pusat?.mb.no_mb,
          body?.pusat?.mb.tgl_mb,
          body?.pusat?.mb.tgl_valuta,
          body?.pusat?.mb.kode_gudang,
          body?.pusat?.mb.kode_tujuan,
          body?.pusat?.mb.netto_rp,
          body?.pusat?.mb.total_berat,
          body?.pusat?.mb.keterangan,
          body?.pusat?.mb.status,
          body?.pusat?.mb.userid,
          body?.pusat?.mb.tgl_update,
          body?.pusat?.mb.persediaan,
          body?.pusat?.mb.no_reff,
          body?.pusat?.mb.kode_supp,
          body?.pusat?.mb.kode_cust,
          body?.pusat?.mb.nopol,
          body?.pusat?.mb.via,
          body?.pusat?.mb.alamat_kirim,
          body?.pusat?.mb.kontrak,
          body?.pusat?.mb.status_export,
        ];
        await connection.query(MBQuery, MBValue);

        if (body?.pusat?.mb.detail) {
          const MBDETAILQuery = `INSERT INTO tb_d_mb(kode_mb,id_mb,kode_pmb, id_pmb,kode_item,satuan,qty,sat_std, qty_std,harga_rp,jumlah_rp,berat, hpp,no_kontrak,kode_fpb,id_fpb) VALUES (?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?);`;
          for (const detail of body?.pusat?.mb.detail) {
            const MBDetail = [
              kodeMB,
              detail.id_mb,
              detail.kode_pmb,
              detail.id_pmb,
              detail.kode_item,
              detail.satuan,
              detail.qty,
              detail.sat_std,
              detail.qty_std,
              detail.harga_rp,
              detail.jumlah_rp,
              detail.berat,
              detail.hpp,
              detail.no_kontrak,
              detail.kode_fpb,
              detail.id_fpb,
            ];
            await connection.query(MBDETAILQuery, MBDetail);
          }
        }
        if (body?.pusat?.mb.jurnal) {
          await jurnalOtomatis(body?.pusat?.mb.jurnal, connection, kodeMB);
        }
        if (body?.pusat?.mb.audit) {
          const [uCodeMBAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
          await auditOtomatis(body?.pusat?.mb.audit, connection, uCodeMBAudit[0]['@pUcode'], kodeMB);
        }
      }
      const allKodeDokumen = {
        kodePB: kodePB,
        kodeFB: kodeFB,
        kodeSPM: kodeSPM,
        kodeSJ: kodeSJ,
        kodeFJ: kodeFJ,
        kodeMB: kodeMB,
      };
      return allKodeDokumen;
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const exportKontrakPusat = async (body, connection) => {
  let kodeFB;
  let kodeMB;

  try {
    // FB
    if (body?.pusat?.fb) {
      const fbQuery = `INSERT INTO tb_m_fb ( kode_fb, no_fb, tgl_fb, tgl_trxfb, tgl_buku, kode_supp, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, kode_lpb ) VALUES( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
      const [uCodeFB] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'FB');
      kodeFB = uCodeFB[0]['@pUcode'];

      const FBValue = [
        uCodeFB[0]['@pUcode'],
        body?.pusat?.fb.no_fb,
        body?.pusat?.fb.tgl_fb,
        body?.pusat?.fb.tgl_trxfb,
        body?.pusat?.fb.tgl_buku,
        body?.pusat?.fb.kode_supp,
        body?.pusat?.fb.kode_termin,
        body?.pusat?.fb.kode_mu,
        body?.pusat?.fb.kurs,
        body?.pusat?.fb.kurs_pajak,
        body?.pusat?.fb.kena_pajak,
        body?.pusat?.fb.no_faktur_pajak,
        body?.pusat?.fb.total_mu,
        body?.pusat?.fb.diskon_dok,
        body?.pusat?.fb.diskon_dok_mu,
        body?.pusat?.fb.total_diskon_mu,
        body?.pusat?.fb.total_pajak_mu,
        body?.pusat?.fb.kirim_mu,
        body?.pusat?.fb.netto_mu,
        body?.pusat?.fb.memo_mu,
        body?.pusat?.fb.lunas_mu,
        body?.pusat?.fb.memo_pajak,
        body?.pusat?.fb.lunas_pajak,
        body?.pusat?.fb.total_rp,
        body?.pusat?.fb.diskon_dok_rp,
        body?.pusat?.fb.total_diskon_rp,
        body?.pusat?.fb.total_pajak_rp,
        body?.pusat?.fb.kirim_rp,
        body?.pusat?.fb.netto_rp,
        body?.pusat?.fb.total_berat,
        body?.pusat?.fb.kode_akun_kirim,
        body?.pusat?.fb.kode_akun_diskon_termin,
        body?.pusat?.fb.kode_akun_diskon_dok,
        body?.pusat?.fb.keterangan,
        body?.pusat?.fb.status,
        body?.pusat?.fb.userid,
        body?.pusat?.fb.tgl_update,
        body?.pusat?.fb.kode_lpb,
      ];
      await connection.query(fbQuery, FBValue);

      if (body?.pusat?.fb.detail) {
        const fbDetailQuery = `INSERT INTO tb_d_fb ( kode_fb, id_fb, kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty, sat_std, qty_std, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, berat ) VALUES (?,?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?,?, ?,?,?);`;
        for (const detail of body?.pusat?.fb.detail) {
          const fbDetailValue = [
            uCodeFB[0]['@pUcode'],
            detail.id_fb,
            detail.kode_lpb,
            detail.id_lpb,
            detail.kode_sp,
            detail.id_sp,
            detail.kode_pp,
            detail.id_pp,
            detail.kode_item,
            detail.diskripsi,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.kode_mu,
            detail.kurs,
            detail.kurs_pajak,
            detail.harga_mu,
            detail.diskon,
            detail.diskon_mu,
            detail.potongan_mu,
            detail.kode_pajak,
            detail.pajak,
            detail.include,
            detail.pajak_mu,
            detail.jumlah_mu,
            detail.jumlah_rp,
            detail.ket,
            detail.kode_dept,
            detail.kode_kerja,
            detail.berat,
          ];
          await connection.query(fbDetailQuery, fbDetailValue);
        }
      }
      if (body?.pusat?.fb.audit) {
        const [uCodeFBAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
        await auditOtomatis(body?.pusat?.fb.audit, connection, uCodeFBAudit[0]['@pUcode'], kodeFB);
      }
    }
    // MB
    if (body?.pusat?.mb) {
      const [uCodeMB] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'MB');
      kodeMB = uCodeMB[0]['@pUcode'];
      const MBQuery = `INSERT INTO tb_m_mb(kode_mb,no_mb,tgl_mb,tgl_valuta, kode_gudang,kode_tujuan,netto_rp, total_berat,keterangan,status, userid,tgl_update,persediaan, no_reff,kode_supp,kode_cust, nopol,via,alamat_kirim,kontrak,status_export) VALUES (?,?,?,?, ?,?,?, ?,?,?, ?,?,?, ?,?,?, ?,?,?,?,?);`;
      const MBValue = [
        kodeMB,
        body?.pusat?.mb.no_mb,
        body?.pusat?.mb.tgl_mb,
        body?.pusat?.mb.tgl_valuta,
        body?.pusat?.mb.kode_gudang,
        body?.pusat?.mb.kode_tujuan,
        body?.pusat?.mb.netto_rp,
        body?.pusat?.mb.total_berat,
        body?.pusat?.mb.keterangan,
        body?.pusat?.mb.status,
        body?.pusat?.mb.userid,
        body?.pusat?.mb.tgl_update,
        body?.pusat?.mb.persediaan,
        body?.pusat?.mb.no_reff,
        body?.pusat?.mb.kode_supp,
        body?.pusat?.mb.kode_cust,
        body?.pusat?.mb.nopol,
        body?.pusat?.mb.via,
        body?.pusat?.mb.alamat_kirim,
        body?.pusat?.mb.kontrak,
        body?.pusat?.mb.status_export,
      ];
      await connection.query(MBQuery, MBValue);

      if (body?.pusat?.mb.detail) {
        const MBDETAILQuery = `INSERT INTO tb_d_mb(kode_mb,id_mb,kode_pmb, id_pmb,kode_item,satuan,qty,sat_std, qty_std,harga_rp,jumlah_rp,berat, hpp,no_kontrak,kode_fpb,id_fpb) VALUES (?,?,?, ?,?,?,?,?, ?,?,?,?, ?,?,?,?);`;
        for (const detail of body?.pusat?.mb.detail) {
          const MBDetail = [
            kodeMB,
            detail.id_mb,
            detail.kode_pmb,
            detail.id_pmb,
            detail.kode_item,
            detail.satuan,
            detail.qty,
            detail.sat_std,
            detail.qty_std,
            detail.harga_rp,
            detail.jumlah_rp,
            detail.berat,
            detail.hpp,
            detail.no_kontrak,
            detail.kode_fpb,
            detail.id_fpb,
          ];
          await connection.query(MBDETAILQuery, MBDetail);
        }
      }
      if (body?.pusat?.mb.jurnal) {
        await jurnalOtomatis(body?.pusat?.mb.jurnal, connection, kodeMB);
      }
      if (body?.pusat?.mb.audit) {
        const [uCodeMBAudit] = await globalModels.getSp_GenerateUcode(body.entitas_pusat, 'AU');
        await auditOtomatis(body?.pusat?.mb.audit, connection, uCodeMBAudit[0]['@pUcode'], kodeMB);
      }
    }
    const allKodeDokumen = {
      kodeFB: kodeFB,
      kodeMB: kodeMB,
    };
    return allKodeDokumen;
  } catch (error) {
    throw new Error(error.message);
  }
};

const updateStatusExportNonKontrak = async (uCode, connection, statusHeader, statusDetail) => {
  const headerQuery = `UPDATE tb_m_lpb SET status_export = ? WHERE kode_lpb = ?`;
  const detailQuery = `UPDATE tb_d_lpb SET export = ? WHERE kode_lpb = ?`;

  await connection.query(headerQuery, [statusHeader, uCode]);
  await connection.query(detailQuery, [statusDetail, uCode]);
};
const updateStatus = async (uCode, connection, statusHeader) => {
  const headerQuery = `UPDATE tb_m_lpb SET status = ? WHERE kode_lpb = ?`;

  await connection.query(headerQuery, [statusHeader, uCode]);
};

const updateHPPFJPusat = async (entitasPusat, entitasPembeli, connection, kodeFJ) => {
  const selectQuery = `SELECT * FROM tb_d_fj WHERE kode_fj = "${kodeFJ}"`;
  const [result] = await connection.query(selectQuery);

  try {
    const updateQueryFJ = `UPDATE tb_d_fj SET hpp = ? WHERE kode_fj = "${kodeFJ}"`;
    for (const detail of result) {
      const [mapping] = await globalModels.getCustomerMapping(entitasPusat, entitasPembeli);

      const [resultHpp] = await getHppSJ(
        entitasPusat,
        detail.kode_item,
        moment().format('YYYY-MM-DD HH:mm:ss'),
        mapping[0].kode_kode_gudang,
      );

      await connection.query(updateQueryFJ, [resultHpp[0].hpp]);
    }
  } catch (error) {
    throw new Error(error.message);
  }
};

const rollbackPBtoPraPB = async (uCode, connection) => {
  // Move Detail
  await connection.query(`INSERT INTO tb_m_lpb_detail SELECT * FROM tb_d_lpb WHERE kode_lpb = ?`, [uCode]);
  // Move Header
  await connection.query(`INSERT INTO tb_m_lpb_master SELECT * FROM tb_m_lpb WHERE kode_lpb = ?`, [uCode]);
  // Move Jurnal
  await connection.query(`INSERT INTO tb_m_lpb_jurnal SELECT * FROM tb_d_jurnal WHERE kode_dokumen = ?`, [uCode]);

  // Update Header
  await connection.query(`UPDATE tb_m_lpb_master SET status = 'Terbuka' WHERE kode_lpb = ?`, [uCode]);
  // Delete Detail
  await connection.query(`DELETE FROM tb_d_lpb WHERE kode_lpb = ?`, [uCode]);
  // Delete Header
  await connection.query(`DELETE FROM tb_m_lpb WHERE kode_lpb = ?`, [uCode]);
  // Delete Jurnal
  await connection.query(`DELETE FROM tb_d_jurnal WHERE kode_dokumen = ?`, [uCode]);

  const [selectMPB] = await connection.query(`select kode_mpb mpb from tb_d_mpb where kode_lpb = ?`, [uCode]);
  if (selectMPB.length) {
    await connection.query(`DELETE FROM tb_d_jurnal WHERE kode_dokumen = ?`, [selectMPB[0].kode_mpb]);
    await connection.query(`DELETE FROM tb_d_mpb WHERE kode_lpb = ?`, [selectMPB[0].kode_mpb]);
    await connection.query(`DELETE FROM tb_m_mpb WHERE kode_lpb = ?`, [selectMPB[0].kode_mpb]);
  }
};
module.exports = {
  getListPraPB,
  getListPB,
  get_DlgHeaderPB,
  get_DlgDetailPB,
  get_SupplierPB,
  postSimpanPB,
  get_AppHeaderPraPB,
  get_AppDetailPraPB,
  get_AppHeaderPBApproved,
  get_AppDetailPBApproved,
  patchUpdateSimpanPBApproval,
  patchEditSimpanPB,
  postBatalApprovalPB,
  getCekStok,
  patchUpdateSimpanPBApprovalFlag,
  postBatalApprovalPBFlag,
  getStatusNoReffPb,
  getPoByKodeFpb,
  getDetailSoCabang,
  getDetailFpbPusat,
  getSpPusat,
  getDetailSoPusat,
  getKodePiutangByCust,
  getJoinSoPusat,
  exportNonKontrakCabang,
  exportNonKontrakPusat,
  updateStatusExportNonKontrak,
  updateHPPFJPusat,
  rollbackPBtoPraPB,
  exportKontrakPusat,
  updateStatus,
  get_SupplierPBFilter,
  getListPBFilter,
  getListPraPBFilter,
};
