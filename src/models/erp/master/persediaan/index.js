const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode } = require('../../global');

const getListPersediaan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        m.kode_item,
        m.no_item,
        m.nama_item,
        m.grp,
        m.kustom10,
        m.kustom8,
        m.kustom9,
        m.kustom4,
        m.satuan,
        m.tipe,
        m.STATUS,
        m.harga1,
        udf_berat_item ( m.kode_item, 0 ) AS berat,
        m.nama_cetak AS nama_lama,
        m.nama_cetak,
        m.nama_grp,
        m.userid,
        m.tgl_update,
        m.tebal,
        m.status_item 
        FROM
        tb_m_item m
    LEFT JOIN ( SELECT kode_item, count( kode_item ) AS paket FROM tb_m_itempak GROUP BY kode_item ) p ON p.kode_item = m.kode_item
    WHERE
    `;
  if (params.param1 !== 'all') {
    conditions.push(`no_item like '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`nama_item like '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`nama_grp like '${params.param3}%'`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`kustom2 like '${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`kustom3 like '${params.param5}%'`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`grp = '${params.param6}'`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`kustom10 = '${params.param7}'`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`kustom4 = '${params.param8}'`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`tipe = '${params.param9}'`);
  }
  if (params.param10 === 'all') {
    conditions.push(`status LIKE '%'`);
  } else {
    conditions.push(`status LIKE '${params.param10}'`);
  }
  if (params.param11 === 'all') {
    conditions.push(`status_item LIKE '%'`);
  } else {
    conditions.push(`status_item LIKE '${params.param11}'`);
  }
  if (params.param12 === 'all') {
    conditions.push(`ppn_kontrak LIKE '%'`);
  } else {
    conditions.push(`ppn_kontrak LIKE '${params.param12}'`);
  }
  if (params.param13 === 'Y') {
    conditions.push(`IFNULL (p.paket, 0)> 0`);
  } else if (params.param13 === 'N') {
    conditions.push(`IFNULL (p.paket, 0) = 0`);
  }
  if (params.param14 === 'Y') {
    conditions.push(`konsinyasi = 'Y'`);
  } else if (params.param14 === 'N') {
    conditions.push(`konsinyasi = 'N'`);
  }

  if (params.param15 === 'Y') {
    conditions.push(`LEFT (m.kode_item, 3) = 'ITM'`);
  } else if (params.param15 === 'N') {
    conditions.push(`LEFT (m.kode_item, 3) <> 'ITM'`);
  }

  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += `
    ORDER BY
        no_item`;

  return dbEnt.query(selectSql);
};
const getMaster = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT m.*, a1.no_akun AS no_akun_persediaan, a1.nama_akun AS nama_akun_persediaan, a2.no_akun AS no_akun_jual, a2.nama_akun AS nama_akun_jual, a3.no_akun AS no_akun_returjual, a3.nama_akun AS nama_akun_returjual, a4.no_akun AS no_akun_diskonitem, a4.nama_akun AS nama_akun_diskonitem, a5.no_akun AS no_akun_hpp, a5.nama_akun AS nama_akun_hpp, a6.no_akun AS no_akun_returbeli, a6.nama_akun AS nama_akun_returbeli, a7.no_akun AS no_akun_biaya, a7.nama_akun AS nama_akun_biaya, r.nama_relasi AS nama_supplier, ( SELECT awal + pb + ps - kb - mb - sj FROM tb_stok WHERE kode_item = "${params.param1}" AND periode = "${params.param2}" ) AS stok_aktual FROM tb_m_item m LEFT OUTER JOIN tb_m_akun a1 ON a1.kode_akun = m.kode_akun_persediaan LEFT OUTER JOIN tb_m_akun a2 ON a2.kode_akun = m.kode_akun_jual LEFT OUTER JOIN tb_m_akun a3 ON a3.kode_akun = m.kode_akun_returjual LEFT OUTER JOIN tb_m_akun a4 ON a4.kode_akun = m.kode_akun_diskonitem LEFT OUTER JOIN tb_m_akun a5 ON a5.kode_akun = m.kode_akun_hpp LEFT OUTER JOIN tb_m_akun a6 ON a6.kode_akun = m.kode_akun_returbeli LEFT OUTER JOIN tb_m_akun a7 ON a7.kode_akun = m.kode_akun_biaya LEFT OUTER JOIN tb_m_supp s ON s.kode_supp = m.kode_supp LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi WHERE m.kode_item = "${params.param1}" `;
  return dbEnt.query(selectSql);
};

const getCatatan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `select * from tb_d_catatan where kode_item= "${params.param1}" order by tgl desc `;
  return dbEnt.query(selectSql);
};
const getPaket = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = ` select a.*, b.no_item, b.nama_item from tb_m_itempak a left outer join tb_m_item b on b.kode_item=a.kode_itempak where a.kode_item = "${params.param1}" `;
  return dbEnt.query(selectSql);
};

const getAlternatif = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select a.*, b.no_item, b.nama_item from tb_m_itemalt a left outer join tb_m_item b on b.kode_item=a.kode_itemalt where a.kode_item ="${params.param1}"`;
  return dbEnt.query(selectSql);
};

const getDiskon = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select a.*,b.no_item,b.nama_item from tb_m_itemdiskon a left outer join tb_m_item b on b.kode_item=a.kode_item where a.kode_item=:kode_item`;
  return dbEnt.query(selectSql, { replacements: { kode_item: params.param1 } });
};

const postSimpanPersediaan = async (body, connection) => {
  let kodeDokumen;
  try {
    const quItem = `INSERT INTO tb_m_item ( kode_item, no_item, nama_item, tipe, satuan, satuan2, std2, konversi2, satuan3, std3, konversi3, harga1, harga2, harga3, harga4, harga5, diskon, potongan, kode_pajak, grp, tebal, lebar, panjang, berat, liter, kode_supp, minimal, maksimal, reorder, hpp, kode_akun_persediaan, kode_akun_jual, kode_akun_returjual, kode_akun_diskonitem, kode_akun_hpp, kode_akun_returbeli, kode_akun_biaya, kustom1, kustom2, kustom3, kustom4, kustom5, kustom6, kustom7, kustom8, kustom9, kustom10, keterangan, gambar, status, userid, tgl_update, margin, ambil1, ambil2, min_qty, pot_qty, potkg_qty, bunga, min_tunai, min_kredit, konsinyasi, rating, estimasipo, franco, tempo_supp, buffer_in, buffer_out, buffer_pab, minimal_out, minimal_pab, bufmax_in, bufmax_out, bufmax_pab, maksimal_out, maksimal_pab, min_qty2, pot_qty2, potkg_qty2, berlaku_ms, marginonly, nama_cetak, hari_kirim, stokstd_in, stokstd_pab, nama_grp, harga_kontrak, rumus_berat, minto1, mami1, minto2, mami2, minto3, mami3, tgl_hms, userid_hms, ppn_kontrak, berat_tabel, berat_kontrak, berat_01, berat_02, status_item, kali_harga ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quCatatan = `INSERT INTO tb_d_catatan (tgl, kode_item, catatan) VALUES (?, ?, ?)`;
    const quPaket = `INSERT INTO tb_m_itempak (kode_item, id_item, kode_itempak, satuan, qty) VALUES (?, ?, ?, ?, ?) `;
    const quAlternatif = `INSERT INTO tb_m_itemalt (kode_item, id_item, kode_itemalt) VALUES (?, ?, ?)`;
    const quDiskon = `INSERT INTO tb_m_itemdiskon (kode_item, id_item, prioritas, operator, jml1, jml2, tgl1, tgl2, jam1, jam2, jenis, nilai, diskon, jml_bonus, kode_bonus) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

    const [uCodeItem] = await getSp_GenerateUcode(body.entitas, 'IT');
    kodeDokumen = uCodeItem[0]['@pUcode'];
    const itemValue = [
      // UCODE
      uCodeItem[0]['@pUcode'],
      body.no_item,
      body.nama_item,
      body.tipe,
      body.satuan,
      body.satuan2,
      body.std2,
      body.konversi2,
      body.satuan3,
      body.std3,
      body.konversi3,
      body.harga1,
      body.harga2,
      body.harga3,
      body.harga4,
      body.harga5,
      body.diskon,
      body.potongan,
      body.kode_pajak,
      body.grp,
      body.tebal,
      body.lebar,
      body.panjang,
      body.berat,
      body.liter,
      body.kode_supp,
      body.minimal,
      body.maksimal,
      body.reorder,
      body.hpp,
      body.kode_akun_persediaan,
      body.kode_akun_jual,
      body.kode_akun_returjual,
      body.kode_akun_diskonitem,
      body.kode_akun_hpp,
      body.kode_akun_returbeli,
      body.kode_akun_biaya,
      body.kustom1,
      body.kustom2,
      body.kustom3,
      body.kustom4,
      body.kustom5,
      body.kustom6,
      body.kustom7,
      body.kustom8,
      body.kustom9,
      body.kustom10,
      body.keterangan,
      body.gambar,
      body.status,
      body.userid,
      body.tgl_update,
      body.margin,
      body.ambil1,
      body.ambil2,
      body.min_qty,
      body.pot_qty,
      body.potkg_qty,
      body.bunga,
      body.min_tunai,
      body.min_kredit,
      body.konsinyasi,
      body.rating,
      body.estimasipo,
      body.franco,
      body.tempo_supp,
      body.buffer_in,
      body.buffer_out,
      body.buffer_pab,
      body.minimal_out,
      body.minimal_pab,
      body.bufmax_in,
      body.bufmax_out,
      body.bufmax_pab,
      body.maksimal_out,
      body.maksimal_pab,
      body.min_qty2,
      body.pot_qty2,
      body.potkg_qty2,
      body.berlaku_ms,
      body.marginonly,
      body.nama_cetak,
      body.hari_kirim,
      body.stokstd_in,
      body.stokstd_pab,
      body.nama_grp,
      body.harga_kontrak,
      body.rumus_berat,
      body.minto1,
      body.mami1,
      body.minto2,
      body.mami2,
      body.minto3,
      body.mami3,
      body.tgl_hms,
      body.userid_hms,
      body.ppn_kontrak,
      body.berat_tabel,
      body.berat_kontrak,
      body.berat_01,
      body.berat_02,
      body.status_item,
      body.kali_harga,
    ];

    const resultItem = await connection.query(quItem, itemValue);
    if (!resultItem) console.error('Failed to insert item');

    if (body.catatan) {
      for (const vCatatan of body.catatan) {
        const catatanValue = [vCatatan.tgl, uCodeItem[0]['@pUcode'], vCatatan.catatan];
        const resultCatatan = await connection.query(quCatatan, catatanValue);
        if (!resultCatatan) console.error('Failed to insert catatan');
      }
    }
    if (body.paket) {
      for (const vPaket of body.paket) {
        const valuePaket = [uCodeItem[0]['@pUcode'], vPaket.id_item, vPaket.kode_itempak, vPaket.satuan, vPaket.qty];
        const resultPaket = await connection.query(quPaket, valuePaket);
        if (!resultPaket) console.error('Failed to insert paket');
      }
    }
    if (body.alternatif) {
      for (const vAlternatif of body.alternatif) {
        const valueAlternatif = [uCodeItem[0]['@pUcode'], vAlternatif.id_item, vAlternatif.kode_itemalt];
        const resultAlternatif = await connection.query(quAlternatif, valueAlternatif);
        if (!resultAlternatif) console.error('Failed to insert alternatif');
      }
    }
    if (body.diskonPos) {
      for (const vDiskon of body.diskonPos) {
        const valueDiskon = [
          uCodeItem[0]['@pUcode'],
          vDiskon.id_item,
          vDiskon.prioritas,
          vDiskon.operator,
          vDiskon.jml1,
          vDiskon.jml2,
          vDiskon.tgl1,
          vDiskon.tgl2,
          vDiskon.jam1,
          vDiskon.jam2,
          vDiskon.jenis,
          vDiskon.nilai,
          vDiskon.diskon,
          vDiskon.jml_bonus,
          vDiskon.kode_bonus,
        ];
        const resultDiskon = await connection.query(quDiskon, valueDiskon);
        if (!resultDiskon) console.error('Failed to insert diskon');
      }
    }
    return kodeDokumen;
  } catch (error) {
    throw error;
  }
};

const patchUpdatePersediaan = async (body, connection) => {
  const quUpdateItem = `UPDATE tb_m_item SET no_item = ?, nama_item = ?, tipe = ?, satuan = ?, satuan2 = ?, std2 = ?, konversi2 = ?, satuan3 = ?, std3 = ?, konversi3 = ?, harga1 = ?, harga2 = ?, harga3 = ?, harga4 = ?, harga5 = ?, diskon = ?, potongan = ?, kode_pajak = ?, grp = ?, tebal = ?, lebar = ?, panjang = ?, berat = ?, liter = ?, kode_supp = ?, minimal = ?, maksimal = ?, reorder = ?, hpp = ?, kode_akun_persediaan = ?, kode_akun_jual = ?, kode_akun_returjual = ?, kode_akun_diskonitem = ?, kode_akun_hpp = ?, kode_akun_returbeli = ?, kode_akun_biaya = ?, kustom1 = ?, kustom2 = ?, kustom3 = ?, kustom4 = ?, kustom5 = ?, kustom6 = ?, kustom7 = ?, kustom8 = ?, kustom9 = ?, kustom10 = ?, keterangan = ?, gambar = ?, status = ?, userid = ?, tgl_update = ?, margin = ?, ambil1 = ?, ambil2 = ?, min_qty = ?, pot_qty = ?, potkg_qty = ?, bunga = ?, min_tunai = ?, min_kredit = ?, konsinyasi = ?, rating = ?, estimasipo = ?, franco = ?, tempo_supp = ?, buffer_in = ?, buffer_out = ?, buffer_pab = ?, minimal_out = ?, minimal_pab = ?, bufmax_in = ?, bufmax_out = ?, bufmax_pab = ?, maksimal_out = ?, maksimal_pab = ?, min_qty2 = ?, pot_qty2 = ?, potkg_qty2 = ?, berlaku_ms = ?, marginonly = ?, nama_cetak = ?, hari_kirim = ?, stokstd_in = ?, stokstd_pab = ?, nama_grp = ?, harga_kontrak = ?, rumus_berat = ?, minto1 = ?, mami1 = ?, minto2 = ?, mami2 = ?, minto3 = ?, mami3 = ?, tgl_hms = ?, userid_hms = ?, ppn_kontrak = ?, berat_tabel = ?, berat_kontrak = ?, berat_01 = ?, berat_02 = ?, status_item = ?, kali_harga = ? WHERE kode_item = ? `;
  const quDeleteCatatan = `DELETE FROM tb_d_catatan WHERE kode_item = ?`;
  const quDeletePaket = `DELETE FROM tb_m_itempak WHERE kode_item = ?`;
  const quDeleteAlternatif = `DELETE FROM tb_m_itemalt WHERE kode_item = ?`;
  const quDeleteDiskonPos = `DELETE FROM tb_m_itemdiskon WHERE kode_item = ?`;
  const quCatatan = `INSERT INTO tb_d_catatan (tgl, kode_item, catatan) VALUES (?, ?, ?)`;
  const quPaket = `INSERT INTO tb_m_itempak (kode_item, id_item, kode_itempak, satuan, qty) VALUES (?, ?, ?, ?, ?) `;
  const quAlternatif = `INSERT INTO tb_m_itemalt (kode_item, id_item, kode_itemalt) VALUES (?, ?, ?)`;
  const quDiskon = `INSERT INTO tb_m_itemdiskon (kode_item, id_item, prioritas, operator, jml1, jml2, tgl1, tgl2, jam1, jam2, jenis, nilai, diskon, jml_bonus, kode_bonus) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

  try {
    // Delete All Except Master
    const resultDeleteCatatan = await connection.query(quDeleteCatatan, [body.kode_item]);
    const resultDeletePaket = await connection.query(quDeletePaket, [body.kode_item]);
    const resultDeleteAlternatif = await connection.query(quDeleteAlternatif, [body.kode_item]);
    const resultDeleteDiskonPos = await connection.query(quDeleteDiskonPos, [body.kode_item]);

    if (!resultDeleteCatatan || !resultDeletePaket || !resultDeleteAlternatif || !resultDeleteDiskonPos) {
      console.error('Somenting Wrong');
    }
    const itemValue = [
      body.no_item,
      body.nama_item,
      body.tipe,
      body.satuan,
      body.satuan2,
      body.std2,
      body.konversi2,
      body.satuan3,
      body.std3,
      body.konversi3,
      body.harga1,
      body.harga2,
      body.harga3,
      body.harga4,
      body.harga5,
      body.diskon,
      body.potongan,
      body.kode_pajak,
      body.grp,
      body.tebal,
      body.lebar,
      body.panjang,
      body.berat,
      body.liter,
      body.kode_supp,
      body.minimal,
      body.maksimal,
      body.reorder,
      body.hpp,
      body.kode_akun_persediaan,
      body.kode_akun_jual,
      body.kode_akun_returjual,
      body.kode_akun_diskonitem,
      body.kode_akun_hpp,
      body.kode_akun_returbeli,
      body.kode_akun_biaya,
      body.kustom1,
      body.kustom2,
      body.kustom3,
      body.kustom4,
      body.kustom5,
      body.kustom6,
      body.kustom7,
      body.kustom8,
      body.kustom9,
      body.kustom10,
      body.keterangan,
      body.gambar,
      body.status,
      body.userid,
      body.tgl_update,
      body.margin,
      body.ambil1,
      body.ambil2,
      body.min_qty,
      body.pot_qty,
      body.potkg_qty,
      body.bunga,
      body.min_tunai,
      body.min_kredit,
      body.konsinyasi,
      body.rating,
      body.estimasipo,
      body.franco,
      body.tempo_supp,
      body.buffer_in,
      body.buffer_out,
      body.buffer_pab,
      body.minimal_out,
      body.minimal_pab,
      body.bufmax_in,
      body.bufmax_out,
      body.bufmax_pab,
      body.maksimal_out,
      body.maksimal_pab,
      body.min_qty2,
      body.pot_qty2,
      body.potkg_qty2,
      body.berlaku_ms,
      body.marginonly,
      body.nama_cetak,
      body.hari_kirim,
      body.stokstd_in,
      body.stokstd_pab,
      body.nama_grp,
      body.harga_kontrak,
      body.rumus_berat,
      body.minto1,
      body.mami1,
      body.minto2,
      body.mami2,
      body.minto3,
      body.mami3,
      body.tgl_hms,
      body.userid_hms,
      body.ppn_kontrak,
      body.berat_tabel,
      body.berat_kontrak,
      body.berat_01,
      body.berat_02,
      body.status_item,
      body.kali_harga,
      body.kode_item,
    ];
    const result = await connection.query(quUpdateItem, itemValue);
    if (!result) {
      console.error('Somenting Wrong');
    }
    if (body.catatan) {
      for (const vCatatan of body.catatan) {
        const catatanValue = [vCatatan.tgl, body.kode_item, vCatatan.catatan];
        const resultCatatan = await connection.query(quCatatan, catatanValue);
        if (!resultCatatan) console.error('Failed to insert catatan');
      }
    }
    if (body.paket) {
      for (const vPaket of body.paket) {
        const valuePaket = [body.kode_item, vPaket.id_item, vPaket.kode_itempak, vPaket.satuan, vPaket.qty];
        const resultPaket = await connection.query(quPaket, valuePaket);
        if (!resultPaket) console.error('Failed to insert paket');
      }
    }
    if (body.alternatif) {
      for (const vAlternatif of body.alternatif) {
        const valueAlternatif = [body.kode_item, vAlternatif.id_item, vAlternatif.kode_itemalt];
        const resultAlternatif = await connection.query(quAlternatif, valueAlternatif);
        if (!resultAlternatif) console.error('Failed to insert alternatif');
      }
    }
    if (body.diskonPos) {
      for (const vDiskon of body.diskonPos) {
        const valueDiskon = [
          body.kode_item,
          vDiskon.id_item,
          vDiskon.prioritas,
          vDiskon.operator,
          vDiskon.jml1,
          vDiskon.jml2,
          vDiskon.tgl1,
          vDiskon.tgl2,
          vDiskon.jam1,
          vDiskon.jam2,
          vDiskon.jenis,
          vDiskon.nilai,
          vDiskon.diskon,
          vDiskon.jml_bonus,
          vDiskon.kode_bonus,
        ];
        const resultDiskon = await connection.query(quDiskon, valueDiskon);
        if (!resultDiskon) console.error('Failed to insert diskon');
      }
    }
    return result;
  } catch (error) {
    throw error;
  }
};

const getStokAwal = async (ent, param1, param2, param3, param4, param5) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setAwal = `set @awal="${param1}"; `;
  const selectSql = `
select i.no_item,"${param2}" as tglakhir,
       IF(IFNULL('${param3}','Y')='Y',IF(IFNULL(i.nama_cetak,"")="",i.nama_item,nama_cetak),i.nama_item) AS nama_item, 
       i.nama_item,
       concat("[",left(i.no_item,3),"] ",i.grp) as jenis,
       round(udf_stokawal_qty(i.kode_item,@awal),2) as awal,
       round(udf_stokawal('${param4 ? param4 : ''}',i.kode_item,@awal),2) as awalgd,
      (select nama_gudang from tb_m_gudang 
       where kode_gudang='${param4 ? param4 : ''}') as nama_gudang
from tb_m_item i
where i.kode_item="${param5}";
   `;

  return dbEnt.query(setAwal).then(() => dbEnt.query(selectSql));
};

const getReportKartuStok = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setAwal = `set @awal="${param1}"; `;
  const setAkhir = `set @akhir="${param2} 23:59:59"; `;
  const setKodeItem = `set @kodeitem="${param3}"; `;
  const selectSql = `

SELECT 
       a.kode_item,a.tgl,a.no_bukti,a.dokumen,a.keterangan,
       CAST(IFNULL(a.penerimaan,0) AS DECIMAL(18,2)) AS penerimaan,
       CAST(IFNULL(a.pengurangan,0) AS DECIMAL(18,2)) AS pengurangan
FROM
(
SELECT d.kode_item,m.tgl_lpb AS tgl,m.no_lpb AS no_bukti,
		d.kode_lpb AS kode,"LPB" AS dokumen,
        TRIM(CONCAT(r.nama_relasi,
          IF(IFNULL(m.nopol,'')='','','  No.Kend: '),IFNULL(m.nopol,''),
          IF(IFNULL(m.no_reff,'')='','','  No.SJ/Kontrak: '),IFNULL(m.no_reff,''),
          IF(IFNULL(m.keterangan,'')='','','  Ket: '), IFNULL(m.keterangan,''))) AS keterangan,
                d.qty_std AS penerimaan,NULL pengurangan                       
                FROM tb_d_lpb d
		LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb=d.kode_lpb
                LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=m.kode_supp
		LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
		WHERE  (m.tgl_lpb BETWEEN  @awal AND @akhir)
                        AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_lkb AS tgl,m.no_lkb AS no_bukti,
		d.kode_lkb AS kode,"LKB" AS dokumen,
                CONCAT(IF(r.nama_relasi IS NULL,r2.nama_relasi,r.nama_relasi),
                       IF(IFNULL(m.keterangan,'')='','',', '),
                       IFNULL(m.keterangan,''))AS keterangan,
                NULL penerimaan,d.qty_std AS pengurangan                       
                FROM tb_d_lkb d
		LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb=d.kode_lkb
		LEFT OUTER JOIN tb_m_lpb l ON l.kode_lpb=d.kode_lpb
                LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=l.kode_supp
		LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
		LEFT OUTER JOIN tb_m_ttb t ON t.kode_ttb=d.kode_ttb
                LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=t.kode_cust
		LEFT OUTER JOIN tb_m_relasi r2 ON r2.kode_relasi=c.kode_relasi
		WHERE  (m.tgl_lkb BETWEEN  @awal AND @akhir)
                       AND d.kode_item=@kodeitem
/*union all
select  d.kode_item,m.tgl_mb as tgl,m.no_mb as no_bukti,
		d.kode_mb as kode,"MB" as dokumen,m.keterangan,
                null penerimaan,d.qty_std as pengurangan                       
                from tb_d_mb d
		left outer join tb_m_mb m on m.kode_mb=d.kode_mb
		where  (m.tgl_mb BETWEEN  @awal and @akhir)
                        and d.kode_item=@kodeitem
*/
UNION ALL
SELECT  d.kode_item,m.tgl_lpsb AS tgl,m.no_lpsb AS no_bukti,
		d.kode_lpsb AS kode,"LPSB" AS dokumen,m.keterangan,
                d.qty_std AS penerimaan,NULL pengurangan                       
                FROM tb_d_lpsb d
		LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb=d.kode_lpsb
		WHERE  (m.tgl_lpsb BETWEEN  @awal AND @akhir)
                        AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,ADDDATE(m.tgl_sj,INTERVAL +1 SECOND) AS tgl,m.no_sj AS no_bukti,
 		d.kode_sj AS kode,"SJ" AS dokumen,
        TRIM(CONCAT(IF(r.nama_relasi='TUNAI',CONCAT(r.nama_relasi,'  ',IFNULL(m.alamat_kirim,'')),r.nama_relasi),
          IF(IFNULL(m.nopol,'')='','','  No.Kend: '),IFNULL(m.nopol,''),' ',IFNULL(m.pengemudi,''),
          IF(IFNULL(m.keterangan,'')='','',' Ket: '),IFNULL(m.keterangan,''))) AS keterangan,
                NULL penerimaan,d.qty_std AS pengurangan                       
                FROM tb_d_sj d
		LEFT OUTER JOIN tb_m_sj m ON m.kode_sj=d.kode_sj
                LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
		LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
		WHERE  (m.tgl_sj BETWEEN  @awal AND @akhir)
                        AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_mpb AS tgl,m.no_mpb AS no_bukti,
		d.kode_mpb AS kode,"MPB" AS dokumen,
                CONCAT(r.nama_relasi,IF(IFNULL(m.keterangan,'')='','',', '),
                       IFNULL(m.keterangan,''))AS keterangan,
                NULL penerimaan,d.qty_std AS pengurangan                    
                FROM tb_d_mpb d
		LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb=d.kode_mpb
                LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=m.kode_supp
		LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
		WHERE  (m.tgl_mpb BETWEEN  @awal AND @akhir)
                        AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_ttb AS tgl,m.no_ttb AS no_bukti,
		d.kode_ttb AS kode,"TTB" AS dokumen,
                CONCAT(IF(r.nama_relasi='TUNAI',CONCAT(r.nama_relasi,'  ',IFNULL(s.alamat_kirim,'')),r.nama_relasi),
                IF(IFNULL(m.keterangan,'')='','',', '),
                IFNULL(m.keterangan,''))AS keterangan,
                d.qty_std AS penerimaan,NULL pengurangan                       
                FROM tb_d_ttb d
		LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb=d.kode_ttb
		LEFT OUTER JOIN tb_m_sj s ON s.kode_sj=d.kode_sj
                LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
		LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
		WHERE  (m.tgl_ttb BETWEEN  @awal AND @akhir)
                        AND d.kode_item=@kodeitem
UNION ALL
SELECT  d.kode_item,m.tgl_ps AS tgl,m.no_ps AS no_bukti,
		d.kode_ps AS kode,"PS" AS dokumen,m.keterangan,
                IF(d.qty_std >= 0,d.qty_std,NULL) AS penerimaan,
                IF(d.qty_std <0,ABS(d.qty_std),NULL)AS pengurangan                       
                FROM tb_d_ps d
		LEFT OUTER JOIN tb_m_ps m ON m.kode_ps=d.kode_ps
		WHERE  (m.tgl_ps BETWEEN  @awal AND @akhir)
                        AND d.kode_item=@kodeitem
) a
ORDER BY a.tgl


   `;

  return dbEnt
    .query(setAwal)
    .then(() => dbEnt.query(setAkhir))
    .then(() => dbEnt.query(setKodeItem))
    .then(() => dbEnt.query(selectSql));
};
const generateNoBarang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `SELECT MAX(no_item) strnum FROM tb_m_item WHERE TRIM(grp)=TRIM("${params.param1}") AND TRIM(kustom10)=TRIM("${params.param2}");`;

  return dbEnt.query(selectSql);
};

const getHistoryPersediaan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;
  if (params.param1 === 'pembelian') {
    selectSql = `SELECT r.nama_relasi,m.no_lpb no_reff,m.tgl_lpb AS tgl_reff,m.no_reff AS no_kontrak,m.tgl_sj AS tgl_kontrak,
       d.sat_std,d.qty_std,d.harga_mu,d.diskon,d.diskon_mu,potongan_mu,d.jumlah_mu,
       IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*d.kurs_pajak),d.jumlah_rp),0)/d.qty_std AS pokok,
       d.kode_lpb,d.id_lpb,d.kode_item,m.kode_gudang,
       CONCAT(i.no_item,'  ',i.nama_item) AS nama_barang,
       g.nama_gudang
FROM tb_d_lpb d
LEFT JOIN tb_m_lpb m ON m.kode_lpb=d.kode_lpb
LEFT JOIN tb_m_supp s ON s.kode_supp=m.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
WHERE d.kode_item = "${params.param2}"
ORDER BY m.tgl_lpb DESC`;
  } else if (params.param1 === 'penjualan') {
    selectSql = `SELECT r.nama_relasi,m.no_fj no_reff,m.tgl_fj AS tgl_reff,
  d.sat_std,d.qty_std,d.harga_mu,IFNULL(d.diskon,'') AS diskon,d.diskon_mu,d.potongan_mu,d.jumlah_mu,
  IFNULL(sj.hpp,0) AS pokok
FROM tb_d_fj d
LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj
LEFT JOIN tb_m_cust s ON s.kode_cust=m.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT join tb_d_sj sj on sj.kode_sj=d.kode_sj and sj.id_sj=d.id_sj
WHERE d.kode_item = "${params.param2}"
ORDER BY m.tgl_fj DESC`;
  }
  return dbEnt.query(selectSql);
};
module.exports = {
  getListPersediaan,
  getMaster,
  getCatatan,
  getPaket,
  getAlternatif,
  getDiskon,
  postSimpanPersediaan,
  patchUpdatePersediaan,
  getStokAwal,
  getReportKartuStok,
  generateNoBarang,
  getHistoryPersediaan,
};
