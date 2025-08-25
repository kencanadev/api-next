const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');
const { getSp_GenerateUcode } = require('../../global');
const { QueryTypes } = require('sequelize');
const ListFPP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
  SELECT * FROM (
SELECT 
a.no_fpp, a.tgl_fpp,a.kode_entitas,  a.tgl_harus_bayar, a.jenis_bayar,
a.nama_bank, a.no_rekening, a.nama_rekening, a.netto_rp, a.keterangan, a.status, a.approval,
a.user_input, a.userid, a.kode_fpp, a.diskon_dok, a.diskon_dok_mu, a.total_rp, a.diskon_dok_rp,
a.total_diskon_rp, a.kirim_rp, a.tgl_update, a.tgl_approval, a.status_export, a.tgl_bayar, a.lunas_rp, a.no_reff,
a.cek_nota_asli, a.tgl_cek_nota_asli, IFNULL(a.user_cek_nota_asli,'') AS user_cek_nota_asli,
a.cek_nota_coret, a.tgl_cek_nota_coret, IFNULL(a.user_cek_nota_coret,'') AS user_cek_nota_coret,
a.tgl_scan, a.user_scan,
IFNULL(a.filegambar,'') AS filegambar,
IF(IFNULL(a.filegambar,'')='','N','Y')AS tombol
FROM tb_m_fpp a
)a WHERE
   `;
  if (params.param2 !== 'all') {
    conditions.push(`a.no_fpp LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`a.tgl_fpp between '${params.param3}'`);
    if (params.param4 !== 'all') {
      conditions.push(`'${params.param4} 23:59:59'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD')} 23:59:59'`);
    }
  }
  if (params.param5 !== 'all') {
    conditions.push(`a.tgl_harus_bayar between '${params.param5}'`);
    if (params.param6 !== 'all') {
      conditions.push(`'${params.param6} 23:59:59'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD')} 23:59:59'`);
    }
  }
  if (params.param7 !== 'all') {
    conditions.push(`a.tgl_bayar between '${params.param7}'`);
    if (params.param8 !== 'all') {
      conditions.push(`'${params.param8} 23:59:59'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD')} 23:59:59'`);
    }
  }

  if (params.param9 !== 'all') {
    conditions.push(`a.keterangan LIKE '${params.param9}%'`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`a.nama_rekening LIKE '${params.param10}%'`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`a.no_rekening LIKE '${params.param11}'`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`a.kode_entitas = '${params.param12}'`);
  }
  if (params.param13 !== 'all') {
    conditions.push(`a.jenis_bayar  LIKE '${params.param13}%'`);
  }
  if (params.param14 === 'N') {
    conditions.push(`(a.cek_nota_asli IS NULL OR a.cek_nota_asli  LIKE '${params.param14}%')`);
  } else if (params.param14 !== 'all') {
    conditions.push(`a.cek_nota_asli  LIKE '${params.param14}%'`);
  }
  if (params.param15 === 'N') {
    conditions.push(`(a.cek_nota_coret IS NULL OR a.cek_nota_coret LIKE '${params.param15}%')`);
  } else if (params.param15 !== 'all') {
    conditions.push(`a.cek_nota_coret  LIKE '${params.param15}%'`);
  }
  if (params.param16 !== 'all') {
    conditions.push(`a.tombol  LIKE '${params.param16}%'`);
  }
  if (params.param17 === 'Y') {
    conditions.push(`a.status  LIKE 'Batal'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
    ORDER BY
        a.jenis_bayar desc;
    `;

  return dbEnt.query(selectSql);
};

const SimpanFPP = async (body, dbEnt, t) => {
  let kodeFPP;
  try {
    const [resultKodeFPP] = await getSp_GenerateUcode(body.entitas, 'FP');
    kodeFPP = resultKodeFPP[0]['@pUcode'];
    const quMaster = `INSERT INTO tb_m_fpp ( kode_fpp, no_fpp, tgl_fpp, kode_entitas, tgl_harus_bayar, nama_bank, no_rekening, nama_rekening, diskon_dok, diskon_dok_mu, keterangan, total_rp, diskon_dok_rp, total_diskon_rp, kirim_rp, netto_rp, status, userid, tgl_update, approval, tgl_approval, status_export, tgl_bayar, lunas_rp, no_reff, user_input, jenis_bayar, kode_supp, no_supp, nama_supp ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDetail = `INSERT INTO tb_d_fpp ( kode_fpp, id_fpp, diskripsi, satuan, qty, qty_std, sat_std, qty_batal, harga_mu, harga_baru_mu, selisih_harga_mu, diskon, diskon_mu, potongan_mu, jumlah_rp, export, catatan, nopol, noranka, ukuran, merk, kode_supp, id_supp, kode_jenis, nama_jenis_supp ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const valueMaster = [
      kodeFPP,
      body.no_fpp,
      body.tgl_fpp,
      body.kode_entitas,
      body.tgl_harus_bayar,
      body.nama_bank,
      body.no_rekening,
      body.nama_rekening,
      body.diskon_dok,
      body.diskon_dok_mu,
      body.keterangan,
      body.total_rp,
      body.diskon_dok_rp,
      body.total_diskon_rp,
      body.kirim_rp,
      body.netto_rp,
      body.status,
      body.userid,
      body.tgl_update,
      body.approval,
      body.tgl_approval,
      body.status_export,
      body.tgl_bayar,
      body.lunas_rp,
      body.no_reff,
      body.user_input,
      body.jenis_bayar,
      body.kode_supp,
      body.no_supp,
      body.nama_supp,
    ];

    await dbEnt.query(quMaster, {
      replacements: valueMaster,
      transaction: t,
    });

    for (const detail of body.detail) {
      const valueDetail = [
        kodeFPP,
        detail.id_fpp,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.qty_std,
        detail.sat_std,
        detail.qty_batal,
        detail.harga_mu,
        detail.harga_baru_mu,
        detail.selisih_harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.jumlah_rp,
        detail.export,
        detail.catatan,
        detail.nopol,
        detail.noranka,
        detail.ukuran,
        detail.merk,
        detail.kode_supp,
        detail.id_supp,
        detail.kode_jenis,
        detail.nama_jenis_supp,
      ];
      await dbEnt.query(quDetail, {
        replacements: valueDetail,
        transaction: t,
      });
    }
    return {
      kodeFPP: kodeFPP,
    };
  } catch (error) {
    console.error('Error saving data:', error.original);
    throw new Error(error.original ?? error.message);
  }
};
const UpdateFPP = async (body, dbEnt, t) => {
  try {
    const quMaster = `UPDATE tb_m_fpp SET no_fpp = ?, tgl_fpp = ?, kode_entitas = ?, tgl_harus_bayar = ?, nama_bank = ?, no_rekening = ?, nama_rekening = ?, diskon_dok = ?, diskon_dok_mu = ?, keterangan = ?, total_rp = ?, diskon_dok_rp = ?, total_diskon_rp = ?, kirim_rp = ?, netto_rp = ?, status = ?, userid = ?, tgl_update = ?, approval = ?, tgl_approval = ?, status_export = ?, tgl_bayar = ?, lunas_rp = ?, no_reff = ?, user_input = ?, jenis_bayar = ?, kode_supp = ?, no_supp = ?, nama_supp = ?, cek_nota_asli = ?, tgl_cek_nota_asli = ?, user_cek_nota_asli = ?, cek_nota_coret = ?, tgl_cek_nota_coret = ?, user_cek_nota_coret = ?, filegambar = ?, tgl_scan = ?, user_scan = ? WHERE kode_fpp = ?`;
    const quDetail = `INSERT INTO tb_d_fpp ( kode_fpp, id_fpp, diskripsi, satuan, qty, qty_std, sat_std, qty_batal, harga_mu, harga_baru_mu, selisih_harga_mu, diskon, diskon_mu, potongan_mu, jumlah_rp, export, catatan, nopol, noranka, ukuran, merk, kode_supp, id_supp, kode_jenis, nama_jenis_supp ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDeleteFPPDetail = `DELETE FROM tb_d_fpp WHERE kode_fpp = ?`;
    await dbEnt.query(quDeleteFPPDetail, {
      replacements: [body.kode_fpp],
      transaction: t,
    });
    const valueMaster = [
      body.no_fpp,
      body.tgl_fpp,
      body.kode_entitas,
      body.tgl_harus_bayar,
      body.nama_bank,
      body.no_rekening,
      body.nama_rekening,
      body.diskon_dok,
      body.diskon_dok_mu,
      body.keterangan,
      body.total_rp,
      body.diskon_dok_rp,
      body.total_diskon_rp,
      body.kirim_rp,
      body.netto_rp,
      body.status,
      body.userid,
      body.tgl_update,
      body.approval,
      body.tgl_approval,
      body.status_export,
      body.tgl_bayar,
      body.lunas_rp,
      body.no_reff,
      body.user_input,
      body.jenis_bayar,
      body.kode_supp,
      body.no_supp,
      body.nama_supp,
      body.cek_nota_asli,
      body.tgl_cek_nota_asli,
      body.user_cek_nota_asli,
      body.cek_nota_coret,
      body.tgl_cek_nota_coret,
      body.user_cek_nota_coret,
      body.filegambar,
      body.tgl_scan,
      body.user_scan,
      body.kode_fpp,
    ];
    await dbEnt.query(quMaster, {
      replacements: valueMaster,
      transaction: t,
    });

    for (const detail of body.detail) {
      const valueDetail = [
        body.kode_fpp,
        detail.id_fpp,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.qty_std,
        detail.sat_std,
        detail.qty_batal,
        detail.harga_mu,
        detail.harga_baru_mu,
        detail.selisih_harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.jumlah_rp,
        detail.export,
        detail.catatan,
        detail.nopol,
        detail.noranka,
        detail.ukuran,
        detail.merk,
        detail.kode_supp,
        detail.id_supp,
        detail.kode_jenis,
        detail.nama_jenis_supp,
      ];

      await dbEnt.query(quDetail, {
        replacements: valueDetail,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error('Error saving data:', error.message);
  }
};
const ListSupplierFPP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSQL;

  if (params.param1 && params.param1 === 'UM') {
    selectSQL = `SELECT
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
  concat( no_supp, '-', nama_relasi ) AS subledger,
  b.nama_relasi,
  b.alamat,
  b.alamat2,
  b.kota,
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
FROM
  tb_m_supp a
  LEFT OUTER JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
  LEFT OUTER JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
  LEFT OUTER JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
  LEFT OUTER JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
  LEFT OUTER JOIN tb_m_akun f ON f.kode_akun = a.kode_akun_hutang
  LEFT OUTER JOIN tb_m_akun g ON g.kode_akun = a.kode_akun_beban
  LEFT OUTER JOIN tb_m_akun h ON h.kode_akun = e.kode_akun_pajakbeli 
ORDER BY
  b.nama_relasi`;
  } else {
    selectSQL = `
    SELECT i.kode_jenis, i.nama_jenis_supp, i.nama_item, i.ukuran, i.merk, i.harga, 
         j.nama_bank, j.no_rekening, j.nama_rekening, 
         a.kelas, 
         a.kode_supp, 
         a.no_supp, 
         a.kode_mu, 
         a.no_supp, 
         a.kode_termin, 
         a.diskon_def, 
         a.kode_pajak, 
         a.catatan, 
         a.aktif, 
         a.tipe, 
         CONCAT(no_supp, "-",nama_relasi) AS subledger, 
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
  LEFT JOIN tb_item_supp i ON i.kode_supp = a.kode_supp 
  LEFT JOIN tb_d_supp_bank j ON j.kode_supp = a.kode_supp
  WHERE a.kelas = "E"
  GROUP BY b.nama_relasi
`;
  }
  return dbEnt.query(selectSQL);
};

const MasterDetailFPP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const kode_fpp = params.param1;

  const selectSql = `
   select 
  a.*,a.netto_rp-a.lunas_rp AS sisa_rp,0 as bayar_rp

from tb_m_fpp a
where a.kode_fpp= :kode_fpp
  `;

  return dbEnt.query(selectSql, {
    replacements: { kode_fpp },
  });
};
const DetailDokFPP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const kode_fpp = params.param1;

  const selectSql = `
    SELECT
      a.*
    FROM
      tb_d_fpp a
    WHERE
      a.kode_fpp = :kode_fpp
  `;

  return dbEnt.query(selectSql, {
    replacements: { kode_fpp },
  });
};
const ListItemFPP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const no_supp = params.param1;

  const selectSql = `
    SELECT * FROM tb_item_supp i 
                LEFT JOIN tb_m_supp s ON s.kode_supp = i.kode_supp 
                WHERE s.no_supp = :no_supp;
  `;

  return dbEnt.query(selectSql, {
    replacements: { no_supp },
  });
};

module.exports = {
  ListFPP,
  SimpanFPP,
  ListSupplierFPP,
  MasterDetailFPP,
  DetailDokFPP,
  ListItemFPP,
  UpdateFPP,
};
