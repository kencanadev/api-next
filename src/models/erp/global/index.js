const { HttpStatusCode } = require('axios');
const { dbPoolFasdbs, createBranchDBPools } = require('../../../config/fasdbs');
const mysql = require('mysql2');
const ftp = require('ftp');
const moment = require('moment');
const { initializeBranchConnections, fasdbsConnection } = require('../../../config/orm');

const getNU_sp_generatedokumen = async (ent, last_num, id, period) => {
  const selectSql = `CALL sp_generatedokumen(${last_num}, '${id}', '${period}', @pNewnum);`;
  const upCodeku = `SELECT @pNewnum AS pNewnum`;
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  return dbEnt.query(selectSql).then(() => dbEnt.query(upCodeku));
};
const getNU_sp_generatedokumenSequlize = async (dbEnt, last_num, id, period, t) => {
  const selectSql = `CALL sp_generatedokumen(${last_num}, '${id}', '${period}', @pNewnum);`;
  const upCodeku = `SELECT @pNewnum AS pNewnum`;
  return dbEnt.query(selectSql, { transaction: t }).then(() => dbEnt.query(upCodeku, { transaction: t }));
};

const getInfo = async (ent) => {
  const selectSql = `
  SELECT *,CAST('' AS CHAR(15)) AS userid
FROM tb_perusahaan 
  `;

  const dbPoolss = await initializeBranchConnections();
  const dbEnt = await dbPoolss.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(selectSql);
};

const getDept = async (ent) => {
  const selectSql = `
  SELECT DISTINCT kode_dept,no_dept,nama_dept FROM tb_m_dept 
  WHERE aktif="Y" ORDER BY no_dept
  `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(selectSql);
};

const getListGudangForFilter = async (ent, param1) => {
  if (param1 === 'ADMIN') {
    var selectSql = `
    SELECT DISTINCT kode_gudang,nama_gudang FROM tb_m_gudang 
    ORDER BY nama_gudang 
    `;
  } else {
    var selectSql = `
  SELECT DISTINCT kode_gudang, nama_gudang 
  FROM tb_m_gudang 
  WHERE kode_gudang NOT IN (
      SELECT kode_gudang 
      FROM tb_users_gudang 
      WHERE kode_user = '${param1}' 
          AND aktif = 'Y'
  ) 
  ORDER BY nama_gudang
  `;
  }
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(selectSql);
};

const getListEkspedisi = async (ent) => {
  const selectSql = `
  SELECT DISTINCT ekspedisi FROM tb_m_ekspedisi 
  WHERE IFNULL(ekspedisi,"")<>"" ORDER BY ekspedisi
  `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(selectSql);
};

const get_ListBarang = async (ent, kode, nama, limit) => {
  //Setting parameter
  let pkode = kode;
  let pnama = nama;
  let plimit = limit;
  if (pkode === undefined || pkode.trim() === '' || pkode === 'all') {
    pkode = '%';
  } else {
    pkode = pkode + '%';
  }
  if (pnama === undefined || pnama.trim() === '' || pnama === 'all') {
    pnama = '%';
  } else {
    pnama = pnama + '%';
  }
  if (plimit === undefined || plimit.trim() === '') {
    plimit = '';
  } else {
    plimit = 'LIMIT ' + plimit;
  }

  const SqlSelect = `
		SELECT                                               
		  CAST("" AS CHAR(25)) diskon, 
		  CAST(0 AS DECIMAL) potongan_mu, 
		  CAST(0 AS DECIMAL) harga_akhir,               
		  a.kode_item,                                       
		  a.no_item,                                         
		  a.harga1,                                          
		  a.harga2,                                          
		  a.harga3,                                          
		  a.harga4,                                          
		  a.harga5,                                          
		  udf_berat_item(a.kode_item,0) AS berat,                                           
		  a.nama_item,                                       
		  a.satuan,                                          
		  a.satuan2,                                         
		  a.satuan3,                                         
		  a.std2,                                            
		  a.konversi2,                                       
		  a.std3,                                            
		  a.konversi3,                                       
		  a.tipe,
		  a.grp,
		  a.kustom10,
		  a.status,
		  a.margin,
		  a.ambil1,
		  a.ambil2,
		  a.min_qty,
		  a.pot_qty,
		  a.potkg_qty,
		  a.min_qty2,
		  a.pot_qty2,
		  a.potkg_qty2,
		  a.berlaku_ms,
		  a.bunga,
		  a.min_tunai,
		  a.min_kredit,
		  a.kustom2,
		  a.kustom3, a.franco, a.tempo_supp, a.marginonly,
		  CAST(CAST(a.tebal AS DECIMAL(10,1)) AS CHAR(10)) AS diameter, a.panjang, 
		  CAST(a.tebal*a.tebal*0.006165*a.panjang AS DECIMAL(10,2)) AS fpp_kg
		FROM tb_m_item a
		WHERE (a.status<>"Non Aktif" AND a.tipe = "Persediaan") 
		  AND nama_item LIKE "%${pnama}" AND no_item LIKE "%${pkode}" 
          ORDER BY 
        no_item
		${plimit}
	  `;
  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!dbPools) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  return db.query(SqlSelect);
};

const get_ListBarangFilter = async (ent, kode, nama, limit, tipe) => {
  //Setting parameter
  let pkode = kode;
  let pnama = nama;
  let plimit = limit;
  if (pkode === undefined || pkode.trim() === '' || pkode === 'all') {
    pkode = '%';
  } else {
    pkode = pkode + '%';
  }
  if (pnama === undefined || pnama.trim() === '' || pnama === 'all') {
    pnama = '%';
  } else {
    pnama = pnama + '%';
  }
  if (plimit === undefined || plimit.trim() === '') {
    plimit = '';
  } else {
    plimit = 'LIMIT ' + plimit;
  }

  const SqlSelect = `
		SELECT                                               
		  CAST("" AS CHAR(25)) diskon, 
		  CAST(0 AS DECIMAL) potongan_mu, 
		  CAST(0 AS DECIMAL) harga_akhir,               
		  a.kode_item,                                       
		  a.no_item,                                         
		  a.harga1,                                          
		  a.harga2,                                          
		  a.harga3,                                          
		  a.harga4,                                          
		  a.harga5,                                          
		  udf_berat_item(a.kode_item,0) AS berat,                                           
		  a.nama_item,                                       
		  a.satuan,                                          
		  a.satuan2,                                         
		  a.satuan3,                                         
		  a.std2,                                            
		  a.konversi2,                                       
		  a.std3,                                            
		  a.konversi3,                                       
		  a.tipe,
		  a.grp,
		  a.kustom10,
		  a.status,
		  a.margin,
		  a.ambil1,
		  a.ambil2,
		  a.min_qty,
		  a.pot_qty,
		  a.potkg_qty,
		  a.min_qty2,
		  a.pot_qty2,
		  a.potkg_qty2,
		  a.berlaku_ms,
		  a.bunga,
		  a.min_tunai,
		  a.min_kredit,
		  a.kustom2,
		  a.kustom3, a.franco, a.tempo_supp, a.marginonly,
		  CAST(CAST(a.tebal AS DECIMAL(10,1)) AS CHAR(10)) AS diameter, a.panjang, 
		  CAST(a.tebal*a.tebal*0.006165*a.panjang AS DECIMAL(10,2)) AS fpp_kg
		FROM tb_m_item a
		WHERE (a.status<>"Non Aktif" AND a.tipe = "${tipe}") 
		  AND nama_item LIKE "%${pnama}" AND no_item LIKE "%${pkode}" 
          ORDER BY 
        no_item
		${plimit}
	  `;
  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!dbPools) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  return db.query(SqlSelect);
};

const get_ListViaPengiriman = async (ent) => {
  const SqlSelect = `
      SELECT DISTINCT via                                             
      FROM tb_m_lpb
      WHERE IFNULL(via,"")<>"" 
      ORDER BY via
    `;
  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];

  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getSp_GenerateUcodePU = async (ent) => {
  const setPID = 'SET @pId = :id;';
  const pUcode = 'SET @pUcode = "";';
  const setPLast = 'SET @pLast = (SELECT COALESCE(last_number, 0) FROM tb_counter WHERE UPPER(id) = UPPER(@pId));';
  const query = `INSERT INTO tb_counter (id, last_number) VALUES (@pId, 1) ON DUPLICATE KEY UPDATE last_number = last_number + 1;`;
  const setPLast2 = 'SET @pLast = (SELECT last_number FROM tb_counter WHERE UPPER(id) = UPPER(@pId));';
  const pUcode2 = 'SET @pUcode = CONCAT(@pId, REPEAT("0", 10 - LENGTH(@pLast)), @pLast);';
  const select = 'SELECT @pUcode;';
  // const selectSql = `CALL sp_generateucode('${pid}', @pUcode);`;
  // const upCodeku = `SELECT @pUcode`;

  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    const uCode = await dbEnt
      .query(setPID, {
        replacements: {
          id: 'PU',
        },
      })
      .then(async () => await dbEnt.query(pUcode))
      .then(async () => await dbEnt.query(setPLast))
      .then(async () => await dbEnt.query(query))
      .then(async () => await dbEnt.query(setPLast2))
      .then(async () => await dbEnt.query(pUcode2))
      .then(async () => await dbEnt.query(select));
    const [data] = [uCode[0]];

    const modiefiedData = data.map((item) => {
      return {
        ...item,
        '@pUcode': Buffer.isBuffer(item['@pUcode'])
          ? item['@pUcode'].toString('utf8')
          : item['@pUcode'].toString('utf8'),
      };
    });

    return [modiefiedData];
  } catch (error) {
    console.error('Error get data:', error);
    throw new Error(`Error get data: ${error.original ?? error}`);
  }
};
const getSp_GenerateUcodeAU = async (ent) => {
  const setPID = 'SET @pId = :id;';
  const pUcode = 'SET @pUcode = "";';
  const setPLast = 'SET @pLast = (SELECT COALESCE(last_number, 0) FROM tb_counter WHERE UPPER(id) = UPPER(@pId));';
  const query = `INSERT INTO tb_counter (id, last_number) VALUES (@pId, 1) ON DUPLICATE KEY UPDATE last_number = last_number + 1;`;
  const setPLast2 = 'SET @pLast = (SELECT last_number FROM tb_counter WHERE UPPER(id) = UPPER(@pId));';
  const pUcode2 = 'SET @pUcode = CONCAT(@pId, REPEAT("0", 10 - LENGTH(@pLast)), @pLast);';
  const select = 'SELECT @pUcode;';
  // const selectSql = `CALL sp_generateucode('${pid}', @pUcode);`;
  // const upCodeku = `SELECT @pUcode`;

  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    const uCode = await dbEnt
      .query(setPID, {
        replacements: {
          id: 'AU',
        },
      })
      .then(async () => await dbEnt.query(pUcode))
      .then(async () => await dbEnt.query(setPLast))
      .then(async () => await dbEnt.query(query))
      .then(async () => await dbEnt.query(setPLast2))
      .then(async () => await dbEnt.query(pUcode2))
      .then(async () => await dbEnt.query(select));
    const [data] = [uCode[0]];

    const modiefiedData = data.map((item) => {
      return {
        ...item,
        '@pUcode': Buffer.isBuffer(item['@pUcode'])
          ? item['@pUcode'].toString('utf8')
          : item['@pUcode'].toString('utf8'),
      };
    });

    return [modiefiedData];
  } catch (error) {
    console.error('Error get data:', error);
    throw new Error(`Error get data: ${error.original ?? error}`);
  }
};

const getSp_GenerateUcodeBK = async (ent) => {
  const setPID = 'SET @pId = :id;';
  const pUcode = 'SET @pUcode = "";';
  const setPLast = 'SET @pLast = (SELECT COALESCE(last_number, 0) FROM tb_counter WHERE UPPER(id) = UPPER(@pId));';
  const query = `INSERT INTO tb_counter (id, last_number) VALUES (@pId, 1) ON DUPLICATE KEY UPDATE last_number = last_number + 1;`;
  const setPLast2 = 'SET @pLast = (SELECT last_number FROM tb_counter WHERE UPPER(id) = UPPER(@pId));';
  const pUcode2 = 'SET @pUcode = CONCAT(@pId, REPEAT("0", 10 - LENGTH(@pLast)), @pLast);';
  const select = 'SELECT @pUcode;';
  // const selectSql = `CALL sp_generateucode('${pid}', @pUcode);`;
  // const upCodeku = `SELECT @pUcode`;

  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    const uCode = await dbEnt
      .query(setPID, {
        replacements: {
          id: 'BK',
        },
      })
      .then(async () => await dbEnt.query(pUcode))
      .then(async () => await dbEnt.query(setPLast))
      .then(async () => await dbEnt.query(query))
      .then(async () => await dbEnt.query(setPLast2))
      .then(async () => await dbEnt.query(pUcode2))
      .then(async () => await dbEnt.query(select));
    const [data] = [uCode[0]];

    const modiefiedData = data.map((item) => {
      return {
        ...item,
        '@pUcode': Buffer.isBuffer(item['@pUcode'])
          ? item['@pUcode'].toString('utf8')
          : item['@pUcode'].toString('utf8'),
      };
    });

    return [modiefiedData];
  } catch (error) {
    console.error('Error get data:', error);
    throw new Error(`Error get data: ${error.original ?? error}`);
  }
};
const getSp_GenerateUcodeBM = async (ent) => {
  const setPID = 'SET @pId = :id;';
  const pUcode = 'SET @pUcode = "";';
  const setPLast = 'SET @pLast = (SELECT COALESCE(last_number, 0) FROM tb_counter WHERE UPPER(id) = UPPER(@pId));';
  const query = `INSERT INTO tb_counter (id, last_number) VALUES (@pId, 1) ON DUPLICATE KEY UPDATE last_number = last_number + 1;`;
  const setPLast2 = 'SET @pLast = (SELECT last_number FROM tb_counter WHERE UPPER(id) = UPPER(@pId));';
  const pUcode2 = 'SET @pUcode = CONCAT(@pId, REPEAT("0", 10 - LENGTH(@pLast)), @pLast);';
  const select = 'SELECT @pUcode;';
  // const selectSql = `CALL sp_generateucode('${pid}', @pUcode);`;
  // const upCodeku = `SELECT @pUcode`;

  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    const uCode = await dbEnt
      .query(setPID, {
        replacements: {
          id: 'BK',
        },
      })
      .then(async () => await dbEnt.query(pUcode))
      .then(async () => await dbEnt.query(setPLast))
      .then(async () => await dbEnt.query(query))
      .then(async () => await dbEnt.query(setPLast2))
      .then(async () => await dbEnt.query(pUcode2))
      .then(async () => await dbEnt.query(select));
    const [data] = [uCode[0]];

    const modiefiedData = data.map((item) => {
      return {
        ...item,
        '@pUcode': Buffer.isBuffer(item['@pUcode'])
          ? item['@pUcode'].toString('utf8')
          : item['@pUcode'].toString('utf8'),
      };
    });

    return [modiefiedData];
  } catch (error) {
    console.error('Error get data:', error);
    throw new Error(`Error get data: ${error.original ?? error}`);
  }
};

const getSp_GenerateUcode = async (ent, pid) => {
  const setPID = 'SET @pId = :id;';
  const pUcode = 'SET @pUcode = "";';
  const setPLast = 'SET @pLast = (SELECT COALESCE(last_number, 0) FROM tb_counter WHERE UPPER(id) = UPPER(@pId));';
  const query = `INSERT INTO tb_counter (id, last_number) VALUES (@pId, 1) ON DUPLICATE KEY UPDATE last_number = last_number + 1;`;
  const setPLast2 = 'SET @pLast = (SELECT last_number FROM tb_counter WHERE UPPER(id) = UPPER(@pId));';
  const pUcode2 = 'SET @pUcode = CONCAT(@pId, REPEAT("0", 10 - LENGTH(@pLast)), @pLast);';
  const select = 'SELECT @pUcode;';
  // const selectSql = `CALL sp_generateucode('${pid}', @pUcode);`;
  // const upCodeku = `SELECT @pUcode`;

  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    const uCode = await dbEnt
      .query(setPID, {
        replacements: {
          id: pid,
        },
      })
      .then(async () => await dbEnt.query(pUcode))
      .then(async () => await dbEnt.query(setPLast))
      .then(async () => await dbEnt.query(query))
      .then(async () => await dbEnt.query(setPLast2))
      .then(async () => await dbEnt.query(pUcode2))
      .then(async () => await dbEnt.query(select));
    const [data] = [uCode[0]];

    const modiefiedData = data.map((item) => {
      return {
        ...item,
        '@pUcode': Buffer.isBuffer(item['@pUcode'])
          ? item['@pUcode'].toString('utf8')
          : item['@pUcode'].toString('utf8'),
      };
    });

    return [modiefiedData];
  } catch (error) {
    console.error('Error get data:', error);
    throw new Error(`Error get data: ${error.original ?? error}`);
  }
};
const getSp_GenerateUcodeAudit = async (ent, pid) => {
  const selectSql = `CALL sp_generateucode('${pid}', @pUcode);`;
  const upCodeku = `SELECT @pUcode`;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  return dbEnt.query(selectSql).then(() => dbEnt.query(upCodeku));
};

const getPreferensi = async (ent) => {
  const selectSql = `
  SELECT a.*,
  b.no_akun no_hutang,
  b.nama_akun nama_hutang,
  b.tipe tipe_hutang,
  c.no_akun no_diskon_beli,
  c.nama_akun nama_diskon_beli,
  c.tipe tipe_diskon_beli,
  d.no_akun no_kirim,
  d.nama_akun nama_kirim,
  d.tipe tipe_kirim,
  e.no_akun no_beban,
  e.nama_akun nama_beban,
  e.tipe tipe_beban,
  f.no_akun no_retbeli,
  f.nama_akun nama_retbeli,
  f.tipe tipe_retbeli,
  g.no_akun no_piutang,
  g.nama_akun nama_piutang,
  g.tipe tipe_piutang,
  h.no_akun no_diskon_item,
  h.nama_akun nama_diskon_item,
  h.tipe tipe_diskon_item,
  i.no_akun no_persediaan,
  i.nama_akun nama_persediaan,
  i.tipe tipe_persediaan,
  j.no_akun no_uangmukabeli,
  j.nama_akun nama_uangmukabeli,
  j.tipe tipe_uangmukabeli,
  k.no_akun no_penjualan,
  k.nama_akun nama_penjualan,
  k.tipe tipe_penjualan,
  l.no_akun no_retjual,
  l.nama_akun nama_retjual,
  l.tipe tipe_retjual,
  m.no_akun no_diskon_jual,
  m.nama_akun nama_diskon_jual,
  m.tipe tipe_diskon_jual,
  n.no_akun no_hpp,
  n.nama_akun nama_hpp,
  n.tipe tipe_hpp,
  o.no_akun no_rl_berjalan,
  o.nama_akun nama_rl_berjalan,
  o.tipe tipe_rl_berjalan,
  p.no_akun no_rl_ditahan,
  p.nama_akun nama_rl_ditahan,
  p.tipe tipe_rl_ditahan,
  q.no_akun no_rl_kurs,
  q.nama_akun nama_rl_kurs,
  q.tipe tipe_rl_kurs,
  s.no_akun no_uangmukajual,
  s.nama_akun nama_uangmukajual,
  s.tipe tipe_uangmukajual,
  udf_issubledger(a.kode_akun_uangmukajual) as isledger_uangmukajual,
  t.no_akun no_termin_jual,
  t.nama_akun nama_termin_jual,
  t.tipe tipe_termin_jual,
  u.no_akun no_termin_beli,
  u.nama_akun nama_termin_beli,
  u.tipe tipe_termin_beli,
  v.no_akun no_kerusakan_barang,
  v.nama_akun nama_kerusakan_barang,
  v.tipe tipe_kerusakan_barang,
  w.no_akun no_kas,
  w.nama_akun nama_kas,
  w.tipe tipe_kas,
  z.no_akun no_kastunai,
  z.nama_akun nama_kastunai,
  z.tipe tipe_kastunai,
  x.no_akun no_hutang_bg,
  x.nama_akun nama_hutang_bg,
  x.tipe tipe_hutang_bg,
  y.no_akun no_piutang_bg,
  y.nama_akun nama_piutang_bg,
  y.tipe tipe_piutang_bg,
  g1.nama_gudang, 
  g1.alamat alamat_gudang,
  g1.alamat2 alamat_gudang2,
  r.no_akun no_rl_pembulatan,
  r.nama_akun nama_rl_pembulatan,
  r.tipe tipe_rl_pembulatan,
  pc.no_akun no_penjualan_cabang,
  pc.nama_akun nama_penjualan_cabang,
  mp.no_akun no_modal,
  mp.nama_akun nama_modal,
  md.no_akun no_debet,
  md.nama_akun nama_debet,
  mdt.no_akun no_dtunai,
  mdt.nama_akun nama_dtunai,
  mk.no_akun no_kredit,
  mk.nama_akun nama_kredit,
  mkd.no_akun no_kdiskon,
  mkd.nama_akun nama_kdiskon,
  mkb.no_akun no_kbiaya,
  mkb.nama_akun nama_kbiaya,
  mv.no_akun no_voucher,
  mv.nama_akun nama_voucher,      
  mbl.no_akun no_bulat,
  mbl.nama_akun nama_bulat,    
  fnp.no_akun no_fnp,
  fnp.nama_akun nama_fnp,
  bp.no_akun no_beban_bulat,
  bp.nama_akun nama_beban_bulat,
  bp.tipe tipe_beban_bulat,
  pp.no_akun no_pend_bulat,
  pp.nama_akun nama_pend_bulat,
  pp.tipe tipe_pend_bulat,
  da.no_akun no_debet_aset,
  da.nama_akun nama_debet_aset,
  da.tipe tipe_debet_aset,
  ka.no_akun no_kredit_aset,
  ka.nama_akun nama_kredit_aset,
  ka.tipe tipe_kredit_aset,
  de.no_akun no_debet_eks,
  de.nama_akun nama_debet_eks,
  de.tipe tipe_debet_eks,
  ke.no_akun no_kredit_eks,
  ke.nama_akun nama_kredit_eks,
  ke.tipe tipe_kredit_eks, 
  pk.no_akun no_akun_pika,
  pk.nama_akun nama_akun_pika,
  pk.tipe tipe_akun_pika,
  rp.no_akun no_kredit_rpe,
  rp.nama_akun nama_kredit_rpe,
  rp.tipe tipe_kredit_rpe,
  keh.no_akun no_kredit_eksho,
  keh.nama_akun nama_kredit_eksho,
  keh.tipe tipe_kredit_eksho,
  ps.no_akun no_piutang_sales,
  ps.nama_akun nama_piutang_sales,
  ps.tipe tipe_piutang_sales,
  dt.nama_termin, dt.hari, dt.persen, dt.tempo, dt.cod,
  CONCAT(sk.no_subledger,'-',sk.nama_subledger) AS sub_pika              
FROM tb_preferensi a
LEFT JOIN tb_m_akun b ON b.kode_akun = a.kode_akun_hutang
LEFT JOIN tb_m_akun c ON c.kode_akun = a.kode_akun_diskon_beli
LEFT JOIN tb_m_akun d ON d.kode_akun = a.kode_akun_pengiriman
LEFT JOIN tb_m_akun e ON e.kode_akun = a.kode_akun_biaya
LEFT JOIN tb_m_akun f ON f.kode_akun = a.kode_akun_retbeli
LEFT JOIN tb_m_akun g ON g.kode_akun = a.kode_akun_piutang
LEFT JOIN tb_m_akun h ON h.kode_akun = a.kode_akun_diskon_item
LEFT JOIN tb_m_akun i ON i.kode_akun = a.kode_akun_persediaan
LEFT JOIN tb_m_akun j ON j.kode_akun = a.kode_akun_uangmukabeli
LEFT JOIN tb_m_akun k ON k.kode_akun = a.kode_akun_jual
LEFT JOIN tb_m_akun l ON l.kode_akun = a.kode_akun_retjual
LEFT JOIN tb_m_akun m ON m.kode_akun = a.kode_akun_diskon_jual
LEFT JOIN tb_m_akun n ON n.kode_akun = a.kode_akun_hpp
LEFT JOIN tb_m_akun o ON o.kode_akun = a.kode_akun_rl_berjalan
LEFT JOIN tb_m_akun p ON p.kode_akun = a.kode_akun_rl_ditahan
LEFT JOIN tb_m_akun q ON q.kode_akun = a.kode_akun_rl_kurs
LEFT JOIN tb_m_akun s ON s.kode_akun = a.kode_akun_uangmukajual
LEFT JOIN tb_m_akun t ON t.kode_akun = a.kode_termin_jual
LEFT JOIN tb_m_akun u ON u.kode_akun = a.kode_termin_beli
LEFT JOIN tb_m_akun v ON v.kode_akun = a.kode_akun_kerusakan_barang
LEFT JOIN tb_m_akun w ON w.kode_akun = a.kode_akun_kas
LEFT JOIN tb_m_akun z ON z.kode_akun = a.kode_akun_kastunai
LEFT JOIN tb_m_akun x ON x.kode_akun = a.kode_akun_hutang_bg
LEFT JOIN tb_m_akun y ON y.kode_akun = a.kode_akun_piutang_bg
LEFT JOIN tb_m_akun r ON r.kode_akun = a.kode_akun_rl_pembulatan
LEFT JOIN tb_m_akun pc ON pc.kode_akun = a.kode_akun_penjualan_cabang
LEFT JOIN tb_m_akun mp ON mp.kode_akun = a.kode_akun_modal
LEFT JOIN tb_m_gudang g1 ON g1.kode_gudang = a.kode_gudang
LEFT JOIN tb_m_akun md ON md.kode_akun = a.kode_akun_debet
LEFT JOIN tb_m_akun mdt ON mdt.kode_akun = a.kode_akun_dtunai
LEFT JOIN tb_m_akun mk ON mk.kode_akun = a.kode_akun_kredit
LEFT JOIN tb_m_akun mkd ON mkd.kode_akun = a.kode_akun_kdiskon
LEFT JOIN tb_m_akun mkb ON mkb.kode_akun = a.kode_akun_kbiaya
LEFT JOIN tb_m_akun mv ON mv.kode_akun = a.kode_akun_voucher
LEFT JOIN tb_m_akun mbl ON mbl.kode_akun = a.kode_akun_bulat
LEFT JOIN tb_m_akun fnp ON fnp.kode_akun = a.kode_akun_fnp
LEFT JOIN tb_m_akun bp ON bp.kode_akun = a.kode_akun_bebbulat
LEFT JOIN tb_m_akun pp ON pp.kode_akun = a.kode_akun_pendbulat
LEFT JOIN tb_m_akun da ON da.kode_akun = a.kode_akun_dbaset
LEFT JOIN tb_m_akun ka ON ka.kode_akun = a.kode_akun_craset
LEFT JOIN tb_m_akun de ON de.kode_akun = a.kode_akun_dbeks
LEFT JOIN tb_m_akun ke ON ke.kode_akun = a.kode_akun_creks
LEFT JOIN tb_m_akun pk ON pk.kode_akun = a.kode_akun_pika
LEFT JOIN tb_m_subledger sk on sk.kode_subledger = a.kode_sub_pika
LEFT JOIN tb_m_akun rp ON rp.kode_akun = a.kode_akun_crrpe
LEFT JOIN tb_m_akun keh ON keh.kode_akun = a.kode_akun_creksho 
LEFT JOIN tb_m_akun ps ON ps.kode_akun = a.kode_akun_piutangsales 
LEFT JOIN tb_m_termin dt on dt.kode_termin = a.kode_termin

  `;

  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }

  return dbEnt.query(selectSql);
};

const getKategori = async (ent) => {
  const SqlSelect = `
  SELECT DISTINCT UPPER(kategori) grp FROM tb_m_kategori
  WHERE IFNULL(kategori,"")<>"" 
  ORDER BY kategori
    `;
  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getKelompok = async (ent) => {
  const SqlSelect = `
  SELECT DISTINCT UPPER(kelompok) kel FROM tb_m_kelompok
        WHERE IFNULL(kelompok,"")<>"" 
        ORDER BY kelompok
    `;
  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getMerk = async (ent) => {
  const SqlSelect = `
  SELECT DISTINCT UPPER(merek) merk FROM tb_m_merek
        WHERE IFNULL(merek,"")<>""
        ORDER BY merek
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getNilaiPajak = async (ent) => {
  const SqlSelect = `
  SELECT * FROM tb_m_pajak
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getLoadImages = async (ent, param1) => {
  const SqlSelect = `
  SELECT
  *, CAST('0' AS CHAR(1)) AS st
FROM
  tb_images
WHERE
  kode_dokumen='${param1}'
ORDER BY id_dokumen
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getAkunJurnal = async (ent) => {
  /* ORI
        //   SELECT kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
        //   k.kurs,k.kurs_pajak,k.kode_mu, 
        //   IF(IFNULL(tingkat,1)=1,no_akun,
        //     IF(grp='Y',(CASE tingkat
        //                 WHEN 2 THEN CONCAT(SPACE(2),no_akun)
        //                 WHEN 3 THEN CONCAT(SPACE(4),no_akun)
        //                 WHEN 4 THEN CONCAT(SPACE(6),no_akun)
        //                 ELSE CONCAT(SPACE(8),no_akun) END),
        //                (CASE tingkat
        //                 WHEN 2 THEN CONCAT(SPACE(4),no_akun)
        //                 WHEN 3 THEN CONCAT(SPACE(6),no_akun)
        //                 WHEN 4 THEN CONCAT(SPACE(8),no_akun)
        //                 ELSE CONCAT(SPACE(10),no_akun) END))) 
        //   AS noakun,
        //   IF(IFNULL(tingkat,1)=1,nama_akun,
        //     IF(grp='Y',(CASE tingkat
        //                 WHEN 2 THEN CONCAT(SPACE(2),nama_akun)
        //                 WHEN 3 THEN CONCAT(SPACE(4),nama_akun)
        //                 WHEN 4 THEN CONCAT(SPACE(6),nama_akun)
        //                 ELSE CONCAT(SPACE(8),nama_akun) END),
        //                (CASE tingkat
        //                 WHEN 2 THEN CONCAT(SPACE(4),nama_akun)
        //                 WHEN 3 THEN CONCAT(SPACE(6),nama_akun)
        //                 WHEN 4 THEN CONCAT(SPACE(8),nama_akun)
        //                 ELSE CONCAT(SPACE(10),nama_akun) END))) 
        //   AS namaakun,
        //   udf_issubledger(kode_akun) AS isledger,
        //   CAST(0 AS DECIMAL(18,4)) AS balance
        // FROM tb_m_akun
        // LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu=tb_m_akun.kode_mu
        // WHERE aktif='Y'
        // ORDER BY no_akun
    **/
  const SqlSelect = `
SELECT 
  a.kode_akun,
  a.no_akun,
  a.nama_akun,
  a.header,
  a.aktif,
  a.tipe,
  a.normal,
  k.kurs,
  k.kurs_pajak,
  k.kode_mu, 
  IF(IFNULL(a.tingkat, 1) = 1, a.no_akun,
    IF(a.grp = 'Y', 
      CASE a.tingkat
        WHEN 2 THEN CONCAT(SPACE(2), a.no_akun)
        WHEN 3 THEN CONCAT(SPACE(4), a.no_akun)
        WHEN 4 THEN CONCAT(SPACE(6), a.no_akun)
        ELSE CONCAT(SPACE(8), a.no_akun)
      END,
      CASE a.tingkat
        WHEN 2 THEN CONCAT(SPACE(4), a.no_akun)
        WHEN 3 THEN CONCAT(SPACE(6), a.no_akun)
        WHEN 4 THEN CONCAT(SPACE(8), a.no_akun)
        ELSE CONCAT(SPACE(10), a.no_akun)
      END
    )
  ) AS noakun,
  IF(IFNULL(a.tingkat, 1) = 1, a.nama_akun,
    IF(a.grp = 'Y', 
      CASE a.tingkat
        WHEN 2 THEN CONCAT(SPACE(2), a.nama_akun)
        WHEN 3 THEN CONCAT(SPACE(4), a.nama_akun)
        WHEN 4 THEN CONCAT(SPACE(6), a.nama_akun)
        ELSE CONCAT(SPACE(8), a.nama_akun)
      END,
      CASE a.tingkat
        WHEN 2 THEN CONCAT(SPACE(4), a.nama_akun)
        WHEN 3 THEN CONCAT(SPACE(6), a.nama_akun)
        WHEN 4 THEN CONCAT(SPACE(8), a.nama_akun)
        ELSE CONCAT(SPACE(10), a.nama_akun)
      END
    )
  ) AS namaakun,
  CASE 
    WHEN a.tipe = 'Piutang' OR a.tipe = 'Hutang' THEN 'Y'
    WHEN EXISTS (SELECT 1 FROM tb_m_subledger s WHERE s.kode_akun = a.kode_akun) THEN 'Y'
    ELSE udf_issubledger(a.kode_akun) 
  END AS isledger,
  CAST(0 AS DECIMAL(18,4)) AS balance
FROM tb_m_akun a
LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu = a.kode_mu
WHERE a.aktif = 'Y' 
ORDER BY a.no_akun;
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getAkunJurnalbyID = async (ent, param1, param2, param3) => {
  if (param1 === 'all') {
    var param1Modified = '%';
  } else {
    var param1Modified = param1;
  }

  if (param2 === 'all') {
    var param2Modified = '%';
  } else {
    var param2Modified = param2;
  }

  if (param3 === 'all') {
    var param3Modified = '%';
  } else {
    var param3Modified = param3;
  }

  const SqlSelect = `
  SELECT kode_akun,no_akun,nama_akun,tipe FROM tb_m_akun WHERE kode_akun LIKE '${param1Modified}%' AND no_akun LIKE '${param2Modified}%' AND nama_akun LIKE '${param3Modified}%'
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const postSimpanAudit = async (body, dbEnt, pUcode) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlQueryHeader = `
    INSERT INTO tb_audit
    (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac)
  VALUES
    (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

    const headerValues = [
      pUcode,
      'dokumen',
      'kode_dokumen',
      'no_dokumen',
      'tanggal',
      'proses',
      'diskripsi',
      'userid',
      'system_user',
      'system_ip',
      'system_mac',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      if (a === pUcode) {
        return pUcode;
      } else {
        return body[a] !== undefined ? body[a] : null;
      }
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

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

const postSimpanTBImages = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    const SqlQueryHeader = `
		INSERT INTO tb_images
		(kode_dokumen, id_dokumen, dokumen, filegambar, fileoriginal)
		VALUES (?, ?, ?, ?, ?)
		ON DUPLICATE KEY UPDATE
		kode_dokumen = VALUES(kode_dokumen),
		id_dokumen = VALUES(id_dokumen),
		dokumen = VALUES(dokumen),
		filegambar = VALUES(filegambar),
		fileoriginal = VALUES(fileoriginal)
    `;

    if (Array.isArray(body)) {
      // Jika body adalah array, lakukan loop untuk setiap elemen dan lakukan penyisipan
      for (let i = 0; i < body.length; i++) {
        const currentBody = body[i];
        console.log('currentBody', currentBody.id_dokumen);
        if (currentBody.fileoriginal) {
          // cek jika fileoriginal tidak null atau kosong
          const headerValues = [
            currentBody.kode_dokumen,
            currentBody.id_dokumen,
            currentBody.dokumen || null,
            currentBody.filegambar || null,
            currentBody.fileoriginal,
          ];
          await connection.query(SqlQueryHeader, headerValues);
        }
      }
    } else {
      // Jika body bukan array, lakukan penyisipan langsung jika fileoriginal tidak null atau kosong
      if (body.fileoriginal) {
        const headerValues = [
          body.kode_dokumen || null,
          body.id_dokumen || null,
          body.dokumen || null,
          body.filegambar || null,
          body.fileoriginal,
        ];
        await connection.query(SqlQueryHeader, headerValues);
      }
    }

    await connection.commit();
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

const getKodeJual = async (ent) => {
  const SqlSelect = `
  SELECT kode_jual,nama_jual
FROM tb_m_areajual
WHERE aktif='Y'
ORDER BY kode_jual
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getListCustSO = async (ent, param1, param2, param3) => {
  if (param1 === 'all') {
    var param1Modified = '%';
  } else {
    var param1Modified = param1;
  }
  if (param2 === 'all') {
    var param2Modified = '%';
  } else {
    var param2Modified = param2;
  }
  if (param3 === 'all') {
    var param3Modified = '%';
  } else {
    var param3Modified = param3;
  }

  const SqlSelect = `
  SELECT 
  IF(a.kelas = 'N','NOO',IF(a.kelas = 'G','BlackList-G',
  IF(a.kelas = 'M','Batal NOO',
  IF(a.kelas = 'L','Tidak Digarap',
  IF(a.aktif = 'Y','Aktif','Non Aktif'))))) AS status_warna,
        a.kode_cust,
        a.kode_relasi,  
        a.kode_mu,
        a.no_cust,
        a.kode_termin,
        a.harga_def,
        a.diskon_def,
        a.kode_pajak,
    CAST( 
    CONCAT(
    TRIM(IFNULL(a.alamat_kirim1,'')),
    IF(IFNULL(a.alamat_kirim1,'')='','',CHAR(13)),
    TRIM(IFNULL(a.alamat_kirim2,'')),
    IF(IFNULL(a.alamat_kirim2,'')='','',CHAR(13)),
    IF(IFNULL(a.kecamatan_kirim,'')='','',CONCAT('KEC.',TRIM(IFNULL(a.kecamatan_kirim,'')))), 
    IF(IFNULL(a.kelurahan_kirim,'')='','',CONCAT(IF(IFNULL(a.kecamatan_kirim,'')='','',' '),'KEL.',TRIM(IFNULL(a.kelurahan_kirim,'')))),
    IF(IFNULL(a.kecamatan_kirim,'')='' AND IFNULL(a.kelurahan_kirim,'')='','',CHAR(13)), 
    IF(IFNULL(a.kota_kirim,'')='','',TRIM(IFNULL(a.kota_kirim,''))), 
    IF(IFNULL(a.propinsi_kirim,'')='','',CONCAT(IF(IFNULL(a.kota_kirim,'')='','',', '),TRIM(IFNULL(a.propinsi_kirim,'')))), 
    IF(IFNULL(a.negara_kirim,'')='','',CONCAT(IF(IFNULL(a.propinsi_kirim,'')='','',', '),TRIM(IFNULL(a.negara_kirim,'')))),
    IF(IFNULL(a.kodepos_kirim,'')='' OR IFNULL(a.kodepos_kirim,'')='-','',CONCAT(CHAR(13),'KODEPOS ',TRIM(IFNULL(a.kodepos_kirim,''))))
    ) AS BINARY) AS alamat_kirim1,
        a.catatan,
        a.aktif,
        a.tipe, a.kelas,
        a.kode_akun_piutang,
        ak.nama_akun nama_akun_piutang,
        ak.no_akun no_akun_piutang,
        CONCAT(no_cust, '-', nama_relasi) AS subledger,
        b.nama_relasi,
        b.alamat,
        c.nama_termin,
        c.hari,
        c.persen,
        c.tempo,
        c.cod,
        d.kurs,
        d.kurs_pajak,
        e.nilai AS nilai_pajak,
        f.kode_sales,f.no_sales,f.nama_sales, f.hp2 AS wa_sales,
        a.tipe,a.kode_akun_beban,a.beban_dikirim,a.beban_diambil,
        s.kode_sales AS kode_salesman,s.no_sales AS no_salesman,s.nama_sales AS nama_salesman, s.hp2 AS wa_salesman,
        a.tgl_sales,a.kode_sales_lama, t.nama_sales AS nama_sales_lama
 FROM tb_m_cust a
      LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
      LEFT JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
      LEFT JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
      LEFT JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
      LEFT JOIN tb_m_area ar ON ar.kode_area = a.kode_area
      LEFT JOIN tb_m_sales f ON f.kode_sales = ar.kode_sales
      LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales
      LEFT JOIN tb_m_sales t ON t.kode_sales = a.kode_sales_lama
      LEFT JOIN tb_m_akun ak ON ak.kode_akun = a.kode_akun_piutang
  WHERE (c.nama_termin<>"C.O.D") AND nama_relasi LIKE '${param1Modified}%' AND a.no_cust LIKE '${param2Modified}%' AND s.nama_sales LIKE '${param3Modified}%' ORDER BY b.nama_relasi  LIMIT 25
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getQty2QtyStd = async (ent, param1) => {
  var selectSql = `
   SELECT LOWER(satuan) AS satuan, LOWER(satuan2) AS satuan2,
   std2, konversi2, LOWER(satuan3) AS satuan3, std3, konversi3
   FROM tb_m_item WHERE kode_item = '${param1}' 
  `;
  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(selectSql);
};

const getSalesman = async (ent, param1, param2, param3, param4, param5) => {
  if (param1 === undefined || param1.trim() === '') {
    var aktif = 'Y';
  } else if (param1 === 'all') {
    var aktif = '%';
  } else {
    var aktif = param1;
  }
  if (param2 === undefined || param2.trim() === '' || param2 === 'all') {
    var nama = '%';
  } else {
    var nama = param2;
  }
  let conditions = [];
  selectSql = `
    SELECT
        a.kode_sales,
        a.no_sales,
        a.nama_sales,
        a.aktif,
        a.nama_om,
        a.nama_spv,
        a.jabatan,
        CONCAT( '[', a.no_sales, ']  ', a.nama_sales ) AS salesman,
        a.hp2 AS wa_sales,
        a.hitungkpi,
        a.internal,
        a.target_jual,
        c.kode_sales AS kode_supervisor,
        c.nama_sales AS nama_supervisor 
    FROM
        tb_m_sales a
        LEFT JOIN tb_d_sales b ON b.kode_salesman = a.kode_sales
        LEFT JOIN tb_m_sales c ON c.kode_sales = b.kode_sales  
    WHERE a.jabatan = "Salesman" AND
  `;
  if (param1 !== 'all') {
    conditions.push(`a.aktif LIKE "${aktif}" `);
  }
  if (param2 !== 'all') {
    conditions.push(`a.nama_sales LIKE "${nama}"`);
  }
  if (param3) {
    conditions.push(`a.internal = "${param3}"`);
  }
  if (param4) {
    conditions.push(`a.hitungkpi = "${param4}"`);
  }
  if (param5) {
    conditions.push(`c.kode_sales = "${param5}"`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }
  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  return db.query(selectSql);
};
const getSupervisor = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        a.kode_sales,
        a.no_sales,
        a.nama_sales,
        a.aktif,
        a.nama_om,
        a.nama_spv,
        a.jabatan,
        CONCAT( '[', a.no_sales, ']  ', a.nama_sales ) AS salesman,
        a.hp2 AS wa_sales,
        a.hitungkpi,
        a.target_jual,
        c.kode_sales AS kode_supervisor,
        c.nama_sales AS nama_supervisor 
    FROM
        tb_m_sales a
        LEFT JOIN tb_d_sales b ON b.kode_salesman = a.kode_sales
        LEFT JOIN tb_m_sales c ON c.kode_sales = b.kode_sales 
    WHERE
        a.jabatan = "Sales Supervisor" AND
   `;
  if (param1 !== 'all') {
    conditions.push(`a.aktif = '${param1}'`);
  }
  if (param2 !== 'all') {
    conditions.push(`a.nama_sales LIKE "${param2}" `);
  }
  if (!conditions.length) {
    selectSql += ' 1 '; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }
  return dbEnt.query(selectSql);
};
const getCekSubledger = async (ent, param1) => {
  const SqlSelect = `
	SELECT IF(EXISTS(SELECT kode_akun FROM tb_m_subledger WHERE kode_akun = "${param1}"),"Y","N") subledger, LOWER((SELECT tipe FROM tb_m_akun WHERE kode_akun = "${param1}")) tipe
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getListSubledger = async (ent) => {
  const SqlSelect = `
	SELECT kode_subledger,no_subledger,nama_subledger,
	CONCAT(no_subledger,'-',nama_subledger) AS subledger, aktif
	FROM tb_m_subledger
	  `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getLoadFileGambar = async (ent, param1) => {
  const SqlSelect = `
    SELECT
    *, CAST('0' AS CHAR(1)) AS st
    FROM
    tb_images
    WHERE
    kode_dokumen='${param1}'
    ORDER BY id_dokumen
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getLoadGambarByName = async (ent, param1, param2) => {
  const SqlSelect = `
    SELECT * FROM tb_images WHERE kode_dokumen = '${param1}' AND filegambar = '${param2}'
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getWilayah = async (ent) => {
  const SqlSelect = `
  select *  
from tb_m_wilayah
where aktif='Y' and ifnull(kirim1,0)>0
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};
const getWilayahByKode = async (ent, params) => {
  const SqlSelect = `
  select *  
from tb_m_wilayah
where aktif='Y' and ifnull(kirim1,0)>0 and kode_wilayah='${params.param1}'
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getLoadFileGambarById = async (ent, param1, param2) => {
  const SqlSelect = `
  SELECT
  *, CAST('0' AS CHAR(1)) AS st
FROM
  tb_images
WHERE
  kode_dokumen='${param1}' AND id_dokumen = '${param2}'
ORDER BY id_dokumen
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getAreaKirim = async (ent, params) => {
  const SqlSelect = `
  select *  
from tb_m_areakirim
${params.param1 ? '' : `where aktif='Y'`}
    `;
  console.log(SqlSelect);
  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getTerbilang = async (ent, param1) => {
  const SetSQL = `SET @nilai = '${param1}';`;
  const SqlSelect = `SELECT udf_terbilang(@nilai) AS terbilang;`;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db
    .query(SetSQL)
    .then(() => db.query(SqlSelect))
    .then(([result]) => result);
};

const deleteFileFromFTP = (ent, fileName) => {
  const ftpConfig = {
    host: '10.10.1.115',
    user: 'fasdbs',
    password: 'password@1',
  };
  const folderPath = `/Images/${ent}`;
  const client = new ftp();

  return new Promise((resolve, reject) => {
    client.on('ready', () => {
      client.cwd(folderPath, (err) => {
        if (err) {
          client.end();
          reject(`Gagal mengubah direktori: ${err.message}`);
        } else {
          client.delete(fileName, (err) => {
            client.end();
            if (err) {
              reject(`Gagal menghapus file: ${err.message}`);
            } else {
              resolve();
            }
          });
        }
      });
    });

    client.on('error', (err) => {
      reject(`Gagal terhubung ke server FTP: ${err.message}`);
    });

    client.connect(ftpConfig);
  });
};

const delHapusFilePendukung = async (ent, param1, param2) => {
  const SqlSelect = `
  DELETE
FROM tb_images
WHERE kode_dokumen = '${param1}'
    AND FIND_IN_SET(id_dokumen,'${param2}')
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getCekPlafondDebet = async (ent, param1) => {
  const SqlSelect = `
  SELECT IFNULL((IFNULL(a.plafond,0) - IFNULL(a.hutang_supplier,0) -
                 IFNULL(a.hutang_bg,0)- IFNULL(a.sp_outstanding,0)),0) AS sisa FROM 
          (SELECT m.plafond,  
                  IF(m.tipe="Grup", udf_saldogl(m.kode_akun_hutang,CURDATE())*-1, 
                     udf_saldobalancesubledger(m.kode_akun_hutang,m.kode_supp,CURDATE())*-1
                    ) AS hutang_supplier, 
                  udf_saldobalancesubledger((SELECT kode_akun_hutang_bg FROM tb_preferensi), 
                                            m.kode_supp,CURDATE())*-1 AS hutang_Bg, 
          	(SELECT IFNULL(SUM(d.jumlah_mu /qty_std * qty_sisa),0) 
                  FROM tb_d_sp d 
          	 LEFT OUTER JOIN tb_m_sp m ON m.kode_sp=d.kode_sp 
          	 WHERE qty_sisa > 0 AND m.approval="Y" AND kode_supp='${param1}'
           AND d.kode_sp<>'${param1}')
          	 AS sp_outstanding 
          FROM tb_m_supp m WHERE kode_supp='${param1}') a
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getCekBatasPembelian = async (ent, param1, param2, param3) => {
  const setSqlGrp = `SET @grp = '${param1}'`;
  const setSqlKelompok = `SET @kelompok = '${param2}'`;
  const setSqlTgl = `SET @tgl = '${param3}'`;
  const setSqlB = `SET @b= (SELECT rata_bulan FROM tb_m_insentif
    WHERE grp_item=@grp AND kel_item=@kelompok AND tanggal<=@tgl
    ORDER BY tanggal DESC LIMIT 1)`;
  const setSqlK = `SET @k=(SELECT rata_kali FROM tb_m_insentif 
      WHERE grp_item=@grp AND kel_item=@kelompok AND tanggal<=@tgl 
      ORDER BY tanggal DESC LIMIT 1)`;

  const SqlSelect = `
  SELECT CAST(IFNULL(IFNULL(SUM(IFNULL(a.qty_std,0)* IFNULL(a.hpp,0))/@b,0)*@k,0) AS DECIMAL(18,2)) AS q
       FROM tb_d_fj a 
           LEFT JOIN tb_m_fj b ON b.kode_fj=a.kode_fj 
           LEFT JOIN tb_m_item c ON c.kode_item=a.kode_item
     WHERE c.grp=@grp AND c.kustom10=@kelompok AND b.tgl_fj BETWEEN DATE(ADDDATE(@tgl , INTERVAL IFNULL(@b,0)*-1 DAY)) AND @tgl
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  // return dbEnt.query(selectSql);
  return db
    .query(setSqlGrp)
    .then(() => db.query(setSqlKelompok))
    .then(() => db.query(setSqlTgl))
    .then(() => db.query(setSqlB))
    .then(() => db.query(setSqlK))
    .then(() => db.query(SqlSelect));
};

const cekGrpKelompok = async (ent, param1) => {
  const SqlSelect = `
  SELECT grp, kustom10 FROM tb_m_item WHERE kode_item = '${param1}'
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getQTYSTOCKALL = async (ent, param1, param2, param3, param4, param5) => {
  //param1 = kodeGudang, param2 = KodeItem, param3 = date, param4 = kodeDokumen
  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  if (param5 === 'mpb') {
    const SqlSelect = `SELECT
        IFNULL(udf_stokAwal('${param3}','${param1}',ADDDATE('${param2}', INTERVAL 1 DAY)),0)+
        (SELECT IFNULL(SUM(d.qty_std),0) 
         FROM tb_d_mpb d
         LEFT JOIN tb_m_mpb m ON m.kode_mpb=d.kode_mpb
         WHERE m.kode_gudang='${param3}'
              AND d.kode_item='${param1}'
              AND d.kode_mpb='${param4}') AS stok`;
    return db.query(SqlSelect);
  } else if (param5 === 'spm') {
    const SqlSelect = `
        SELECT
          udf_mutasi_stok_akhir("${param1}","${param2}","${param3}") -
          IFNULL((
           SELECT ifnull(sum(d.qty_sisa),0) 
           FROM tb_d_do d
           LEFT JOIN tb_m_do m on m.kode_do=d.kode_do
           WHERE m.kode_gudang="${param3}"
                AND d.kode_item="${param1}"
                AND d.kode_do<>"${param4}"
                AND d.qty_sisa > 0
                AND m.tgl_do<DATE(ADDDATE("${param2}", INTERVAL 1 DAY))
          ),0) AS stok`;
    return db.query(SqlSelect);
  } else if (param5 === 'sj') {
    const SqlSelect = `
        SELECT
        udf_mutasi_stok_akhir("${param1}","${param2}","${param3}") +
        IFNULL((
        SELECT ifnull(sum(d.qty_std),0) 
        FROM tb_d_sj d
        LEFT JOIN tb_m_sj m on m.kode_sj=d.kode_sj
        WHERE m.kode_gudang="${param3}"
                AND d.kode_item="${param1}"
                AND d.kode_sj="${param4}"
                #AND m.tgl_sj<DATE(ADDDATE("${param2}", INTERVAL 1 DAY))
        ),0) AS stok`;

    return db.query(SqlSelect);
  } else if (param5 === 'ps') {
    const selectSql = `
        SELECT
            udf_mutasi_stok_akhir("${param1}","${param2}","${param3}") +
            IFNULL((
            SELECT IFNULL(SUM(d.qty_std*-1),0)  
            FROM tb_d_ps d
            LEFT JOIN tb_m_ps m on m.kode_ps=d.kode_ps
            WHERE m.kode_gudang="${param3}"
                    AND d.kode_item="${param1}"
                    AND d.kode_ps="${param4}"
            ),0) AS stok`;
    return db.query(selectSql);
  } else if (param5 === 'mb') {
    const selectSql = `
        SELECT
        
        udf_mutasi_stok_akhir("${param1}","${param2}","${param3}") +
        IFNULL((
        SELECT ifnull(sum(d.qty_std),0) 
        FROM tb_d_mb d
        LEFT JOIN tb_m_mb m on m.kode_mb=d.kode_mb
        WHERE m.kode_gudang="${param3}"
                AND d.kode_item="${param1}"
                AND d.kode_mb="${param4}"
        ),0) AS stok`;
    return db.query(selectSql);
  } else if (param5 === 'fbm') {
    const SqlSelect = `SELECT
        IFNULL(udf_stokAwal('${param3}','${param1}',ADDDATE('${param2}', INTERVAL 1 DAY)),0)+
        (SELECT IFNULL(SUM(d.qty_std),0) 
         FROM tb_d_fbm d
         LEFT JOIN tb_m_fbm m ON m.kode_fbm=d.kode_fbm
         WHERE m.kode_gudang='${param3}'
              AND d.kode_item='${param1}'
              AND d.kode_fbm='${param4}') AS stok`;
    return db.query(SqlSelect);
  } else if (param5 === 'fbm2') {
    const SqlSelect = `
    SELECT
  #ifnull(udf_stokAwal(:kd_gudang,:kd_item,adddate(:ptgl, interval 1 day)),0)+
  udf_mutasi_stok_akhir('${param1}','${param2}','') +
  IFNULL((
   SELECT IFNULL(SUM(d.qty_sj),0) 
   FROM tb_d_fbm d
   LEFT JOIN tb_m_fbm m ON m.kode_fbm=d.kode_fbm
   WHERE m.kode_gudang=''
        AND d.kode_item='${param1}'
        AND d.kode_fbm='${param4}'
  ),0) AS stok
   `;
    return db.query(SqlSelect);
  } else if (param5 === 'fpac') {
    const SqlSelect = `SELECT udf_mutasi_stok_akhir("${param1}",udf_backdate("${param2}"),"${param3}") AS stok `;
    return db.query(SqlSelect);
  }
};

const getEntitasPajak = async (ent, param1) => {
  const dbFas = await dbPoolFasdbs.promise();
  const setSqlUserId = `SET @userid=IFNULL('${param1}',"%%")`;
  const SqlSelect = `
  SELECT 
  kodecabang,cabang,IF(IFNULL(alias,"")="",cabang,alias) AS alias,keterangan,
  -- mysqldatabase,mysqlserver,mysqlport,mysqluser,mysqlpassword,
  aktif,IF(aktif="N","Non Aktif","Aktif") ak,tampil,pajak,kpi,wilayah
FROM tb_cabang
WHERE aktif="Y"
  AND IF(EXISTS(SELECT kodecabang FROM tb_cabang_user WHERE userid=@userid), 
         kodecabang IN (SELECT kodecabang FROM tb_cabang_user WHERE userid LIKE @userid),TRUE)
ORDER BY kodecabang
    `;
  return dbFas.query(setSqlUserId).then(() => dbFas.query(SqlSelect));
};

const getUsersApp = async (ent, param1) => {
  //     const SqlSelect = `
  //   SELECT a.* FROM tb_users_app a
  // LEFT JOIN tb_users b ON b.kode_user = a.kode_user
  // 	WHERE userid = '${param1}'
  //     `;

  const SqlSelect = `
    SELECT
        a.*,
        e.no_sales,
        e.nama_sales,
        b.kode_entitas 
    FROM
        tb_users_app a
        LEFT JOIN tb_users b ON b.kode_user = a.kode_user 
        LEFT JOIN tb_m_sales e ON ( e.kode_sales = a.kode_sales ) 
    WHERE
        b.userid = '${param1}'`;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getUsersMenu = async (ent, param1, param2) => {
  const SqlSelect = `
  SELECT a.* FROM tb_users_menu a 
	LEFT JOIN tb_users b ON b.kode_user = a.kode_user
	WHERE b.userid = '${param1}' and a.kode_menu = '${param2}'
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getNonAktifCust = async (ent, param1) => {
  const SqlSelect = `
  SELECT a.*,b.kelas,b.kode_termin,c.kode_net1
FROM (
SELECT MAX(umur) AS od, MAX(umur_faktur) AS od_faktur, MAX(umur_warkat) AS od_warkat
FROM (
SELECT
   m.kode_fj, m.no_fj,m.tgl_fj, m.kode_cust,
  (IFNULL(m.netto_mu,0) - IFNULL(m.uang_muka_mu,0) - IFNULL(m.memo_mu,0) -
   IFNULL(m.lunas_mu,0)) * m.kurs AS sisa,
   TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(m.tgl_fj)) * -1 AS umur,
   TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(m.tgl_trxfj)) * -1 AS umur_faktur,
   0 AS umur_warkat
FROM tb_m_fj m
LEFT JOIN tb_m_cust s ON s.kode_cust = m.kode_cust
WHERE (s.kelas<>"H") AND (m.kode_cust = '${param1}') 
HAVING sisa > 0 AND (umur > 0 OR umur_faktur > 0 OR umur_warkat > 0)
UNION ALL
SELECT
   c.kode_fj, c.no_fj, c.tgl_trxfj AS tgl_fj, c.kode_cust, #a.tgl_valuta,
   IF(DATEDIFF(NOW(),c.tgl_trxfj) >= 0, IFNULL(b.bayar_mu,0), 0) AS sisa,
   0 AS umur, 0 AS umur_faktur,
   TIMESTAMPDIFF(DAY,DATE(a.tgl_valuta),DATE(c.tgl_trxfj)) * -1 AS umur_warkat
FROM tb_m_keuangan a
LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
LEFT JOIN tb_m_cust s ON s.kode_cust = c.kode_cust
WHERE (s.kelas<>"H") AND (a.dokumen="PU") AND (c.kode_cust = '${param1}') 
  AND (a.kosong="B"
       OR (a.kosong="T" AND tgl_pengakuan > NOW())
       OR (a.kosong="C" AND tgl_pengakuan > NOW()))
  AND a.tgl_dokumen <= NOW()
HAVING sisa > 0 AND (umur > 0 OR umur_faktur > 0 OR umur_warkat > 0)
) a
) a
LEFT JOIN 
 (SELECT kelas,kode_termin 
  FROM tb_m_cust 
  WHERE kode_cust = '${param1}' LIMIT 1) b ON TRUE
LEFT JOIN
  (SELECT kode_termin AS kode_net1
   FROM tb_m_termin WHERE tempo=1
   ORDER BY kode_termin LIMIT 1) c ON TRUE
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getTerminByNama = async (ent, param1) => {
  const SqlSelect = `
  SELECT * FROM tb_m_termin 
        WHERE nama_termin='${param1}' 
        ORDER BY kode_termin LIMIT 1
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getTerminByTempo = async (ent, param1) => {
  const SqlSelect = `
  SELECT * FROM tb_m_termin 
        WHERE tempo='${param1}' 
        ORDER BY kode_termin LIMIT 1
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getSaldoUangMukaJual = async (ent, param1, param2) => {
  const SqlSelect = `
  SELECT udf_saldo_uangmukajual('${param1}','${param2}') AS saldo
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getDefaultWilayah = async (ent, param1) => {
  const SqlSelect = `
  SELECT a.no_cust,a.nama_relasi,a.kota,IFNULL(a.kecamatan,'') AS kecamatan,IFNULL(b.kode_wilayah,'') AS kode_wilayah,IFNULL(b.biaya,0) AS biaya, 
  IFNULL(b.kirim1,0) AS kirim1,IFNULL(b.kirim2,0) AS kirim2,IFNULL(b.kirim3,0) AS kirim3,IFNULL(b.kirim4,0) AS kirim4,
  IFNULL(b.kirim5,0) AS kirim5,IFNULL(b.kirim6,0) AS kirim6,IFNULL(b.kirim7,0) AS kirim7,IFNULL(b.kirim8,0) AS kirim8,IFNULL(b.aktif,'') AS aktif 
    FROM ( SELECT a.no_cust,b.nama_relasi, IF(IFNULL(a.kota_kirim,"")="",b.kota,a.kota_kirim) AS kota, 
        IF(IFNULL(a.kecamatan_kirim,"")="",b.kecamatan,a.kecamatan_kirim) AS kecamatan FROM tb_m_cust a 
            LEFT JOIN tb_m_relasi b ON b.kode_relasi=a.kode_relasi 
      WHERE a.kode_cust='${param1}' 
    ) a 
    LEFT JOIN tb_m_wilayah b ON b.kota=a.kota AND b.kecamatan=a.kecamatan
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getCustTunai = async (ent, param1) => {
  const SqlSelect = `
  SELECT bayar_tunai FROM tb_m_cust 
              WHERE kode_cust='${param1}' LIMIT 1
    `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getJurnalByKodeDokumen = async (ent, param1) => {
  const SqlSelect = `
	  SELECT m.*,
		 a.no_akun AS no_akun,
		 a.nama_akun AS nama_akun,
		 a.tipe,
		 IF (a.tipe='Kas',a.kode_mu,(SELECT kode_mu FROM tb_perusahaan)) AS kode_mu,
		 k.no_kerja,
		 IF (a.tipe = 'Hutang', sd.no_supp, IF (a.tipe = 'Piutang', cd.no_cust, sl.no_subledger)) AS no_subledger,
		 IF (a.tipe = 'Hutang', rsd.nama_relasi, IF (a.tipe = 'Piutang', rcd.nama_relasi, sl.nama_subledger)) AS nama_subledger,
		 IF (a.tipe = 'Hutang', CONCAT(sd.no_supp, '-', rsd.nama_relasi), IF (a.tipe = 'Piutang',
			 CONCAT(cd.no_cust, '-', rcd.nama_relasi), CONCAT(sl.no_subledger, '-', sl.nama_subledger)))AS subledger,
		 udf_issubledger(m.kode_akun) AS isledger,
		 cc.nama_dept,
		 dd.nama_kerja,
         kr.nama_kry
  FROM tb_d_jurnal m
	   LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun
	   LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = m.kode_subledger
	   LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
	   LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = m.kode_subledger
	   LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
	   LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_subledger
	   LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja = m.kode_kerja
	   LEFT OUTER JOIN tb_m_dept cc ON cc.kode_dept = m.kode_dept
	   LEFT OUTER JOIN tb_m_kerja dd ON dd.kode_kerja = m.kode_kerja
       LEFT OUTER JOIN tb_m_kry kr ON kr.kode_kry = m.kode_kry
  WHERE m.kode_dokumen = '${param1}'
  #ORDER BY m.kredit_rp, m.debet_rp
	  `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getTerminByWhere = async (ent, param1) => {
  const SqlSelect = `
	SELECT * FROM tb_m_termin 
		  ${param1} 
	  `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getAlamatPengiriman = async (ent, param1) => {
  const SqlSelect = `
	SELECT a.utama,
 CAST( 
 CONCAT(
 TRIM(IFNULL(alamat_kirim1,'')),
 IF(IFNULL(alamat_kirim1,'')='','',CHAR(13)),
 TRIM(IFNULL(alamat_kirim2,'')),
 IF(IFNULL(alamat_kirim2,'')='','',CHAR(13)),
 IF(IFNULL(kecamatan_kirim,'')='','',CONCAT('KEC.',TRIM(IFNULL(kecamatan_kirim,'')))), 
 IF(IFNULL(kelurahan_kirim,'')='','',CONCAT(IF(IFNULL(kecamatan_kirim,'')='','',' '),'KEL.',TRIM(IFNULL(kelurahan_kirim,'')))),
 IF(IFNULL(kecamatan_kirim,'')='' AND IFNULL(kelurahan_kirim,'')='','',CHAR(13)), 
 IF(IFNULL(kota_kirim,'')='','',TRIM(IFNULL(kota_kirim,''))), 
 IF(IFNULL(propinsi_kirim,'')='','',CONCAT(IF(IFNULL(kota_kirim,'')='','',', '),TRIM(IFNULL(propinsi_kirim,'')))), 
 IF(IFNULL(negara_kirim,'')='','',CONCAT(IF(IFNULL(propinsi_kirim,'')='','',', '),TRIM(IFNULL(negara_kirim,'')))),
 IF(IFNULL(kodepos_kirim,'')='','',CONCAT(CHAR(13),'KODEPOS ',TRIM(IFNULL(kodepos_kirim,'')))) 
 ) AS BINARY) AS alamat_lengkap,
 kota_kirim AS kota,kecamatan_kirim AS kecamatan
FROM tb_d_alamatkirim a
WHERE a.kode_cust='${param1}' 
ORDER BY a.utama,a.id_cust 
	  `;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getMasterAlasan = async (ent) => {
  const SqlSelect = `
	SELECT * FROM tb_m_alasan`;

  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(SqlSelect);
};

const getCekHargaMinimal = async (ent, param1) => {
  selectSql = `
    SELECT
        kode_item 
    FROM
        tb_m_item 
    WHERE
        kode_item = "${param1}" 
        AND NOT (
            IFNULL( harga_kontrak, 0 )= 0 
            OR IFNULL( harga_kontrak2, 0 )= 0 
            OR IFNULL( harga5, 0 )= 0 
            OR IFNULL( margin, 0 )= 0 
            OR IFNULL( minto1, 0 )= 0 
            OR IFNULL( mami1, 0 )= 0 
            OR IFNULL( minto2, 0 )= 0 
            OR IFNULL( mami2, 0 )= 0 
            OR IFNULL( minto3, 0 )= 0 
            OR IFNULL( mami3, 0 )= 0 
            OR IFNULL( bunga, 0 )= 0 
            OR IFNULL( ambil1, 0 )= 0 
        OR IFNULL( ambil2, 0 )= 0 
        )
    `;
  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(selectSql);
};

const backTime = async (ent, param1) => {
  selectSql = `SELECT udf_backdate('${param1}') AS pDate`;
  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(selectSql);
};

const patchUpdateHPPStandar = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    const SqlQueryHeader = `
            UPDATE tb_m_item 
            SET hpp = IFNULL( udf_hppgudang ( ?, NOW(), ? ), 0 ),
            harga4 = IFNULL((
                    SELECT
                        IFNULL( d.harga_mu, 0 ) 
                    FROM
                        tb_d_lpb d
                        LEFT JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb 
                    WHERE
                        (
                        m.tgl_lpb <= NOW()) 
                        AND ( d.kode_item = ? ) 
                    ORDER BY
                        m.tgl_lpb DESC 
                        LIMIT 1 
                        ),
                    0 
                ) 
            WHERE
                kode_item = ?
        `;

    const headerValues = ['kode_item', 'kode_dokumen', 'kode_item', 'kode_item'];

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

const getGudangSuratJalan = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  let selectSql = `
    SELECT DISTINCT
        kode_gudang,
        nama_gudang 
    FROM
        tb_m_gudang 
    WHERE `;

  let conditions = [];

  if (param1 !== 'all') {
    conditions.push(`kode_gudang NOT IN ( SELECT kode_gudang FROM tb_users_gudang WHERE kode_user='${param1}')`);
  }
  if (param2 !== 'all') {
    conditions.push(`nama_gudang NOT LIKE "${param2}%"`);
  }
  if (param3 !== 'N') {
    conditions.push(`aktif="Y"`);
  } else if (param3 !== 'Y') conditions.push(`aktif="N"`);

  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }
  selectSql += `
    ORDER BY
    nama_gudang`;
  return dbEnt.query(selectSql);
};

const getPajak = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  let selectSql = `
    SELECT DISTINCT
        nilai,
        kode_pajak,
        catatan 
    FROM
        tb_m_pajak 
    ORDER BY
        kode_pajak;
    `;
  return dbEnt.query(selectSql);
};
const getKendaraanKirim = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  let selectSql = `
    SELECT DISTINCT
        nopol 
    FROM
        tb_m_kendaraan 
    WHERE `;
  let conditions = [];
  if (param1 !== 'N') {
    conditions.push(`armada_kirim = "Y" `);
  } else if (param1 !== 'Y') {
    conditions.push(`armada_kirim = "N" `);
  }
  if (param2 !== 'N') {
    conditions.push(`aktif = "Y" `);
  } else if (param2 !== 'Y') {
    conditions.push(`aktif = "N" `);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
        AND ifnull( nopol, "" )<> "" 
    ORDER BY
        nopol;
    `;
  return dbEnt.query(selectSql);
};
const getPengemudi = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  let selectSql = `
    SELECT DISTINCT
        pengemudi 
    FROM
        tb_m_pengemudi 
    WHERE
        ifnull( pengemudi, "" )<> "" 
    ORDER BY
        pengemudi;
    `;
  return dbEnt.query(selectSql);
};
const getHargaMinimalStandar = async (ent, param1, param2, param3, param4, param5, param6, param7, param8) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  const selectSql = `
    SELECT
	udf_harga_minimal_standar ( "${param1}", "${param2}",${param3},'${param4}',${param5}, "${param6}", "${param7}", "${param8}" ) AS minimal
   `;
  return dbEnt.query(selectSql);
};

const getUsersAkses = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  const selectSql = `
    SELECT
        a.*,
        e.no_sales,
        e.nama_sales,
        b.kode_entitas 
    FROM
        tb_users b
        LEFT JOIN tb_users_app a ON ( a.kode_user = b.kode_user )
        LEFT JOIN tb_m_sales e ON ( e.kode_sales = a.kode_sales ) 
    WHERE
        b.kode_user = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getCekFakturWarkatOD = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.*,
        b.kelas,
        b.kode_termin,
        c.kode_net1 
    FROM
        (
        SELECT
            MAX( umur ) AS od,
            MAX( umur_faktur ) AS od_faktur,
            MAX( umur_warkat ) AS od_warkat 
        FROM
            (
            SELECT
                m.kode_fj,
                m.no_fj,
                m.tgl_fj,
                m.kode_cust,
                (
                IFNULL( m.netto_mu, 0 ) - IFNULL( m.uang_muka_mu, 0 ) - IFNULL( m.memo_mu, 0 ) - IFNULL( m.lunas_mu, 0 )) * m.kurs AS sisa,
                TIMESTAMPDIFF(
                    DAY,
                    DATE (
                    NOW()),
                DATE ( m.tgl_fj )) * - 1 AS umur,
                TIMESTAMPDIFF(
                    DAY,
                    DATE (
                    NOW()),
                DATE ( m.tgl_trxfj )) * - 1 AS umur_faktur,
                0 AS umur_warkat 
            FROM
                tb_m_fj m
                LEFT JOIN tb_m_cust s ON s.kode_cust = m.kode_cust 
            WHERE
                ( s.kelas <> "H" ) 
                AND ( m.kode_cust = '${param1}' ) 
            HAVING
                sisa > 0 
                AND ( umur > 0 OR umur_faktur > 0 OR umur_warkat > 0 ) UNION ALL
            SELECT
                c.kode_fj,
                c.no_fj,
                c.tgl_trxfj AS tgl_fj,
                c.kode_cust,#a.tgl_valuta,
            IF
                ( DATEDIFF( NOW(), c.tgl_trxfj ) >= 0, IFNULL( b.bayar_mu, 0 ), 0 ) AS sisa,
                0 AS umur,
                0 AS umur_faktur,
                TIMESTAMPDIFF(
                    DAY,
                    DATE ( a.tgl_valuta ),
                DATE ( c.tgl_trxfj )) * - 1 AS umur_warkat 
            FROM
                tb_m_keuangan a
                LEFT JOIN tb_d_penerimaan b ON ( b.kode_dokumen = a.kode_dokumen )
                LEFT JOIN tb_m_fj c ON ( c.kode_fj = b.kode_fj )
                LEFT JOIN tb_m_cust s ON s.kode_cust = c.kode_cust 
            WHERE
                ( s.kelas <> "H" ) 
                AND ( a.dokumen = "PU" ) 
                AND ( c.kode_cust = '${param1}' ) 
                AND (
                    a.kosong = "B" 
                    OR (
                        a.kosong = "T" 
                    AND tgl_pengakuan > NOW()) 
                    OR (
                        a.kosong = "C" 
                    AND tgl_pengakuan > NOW())) 
                AND a.tgl_dokumen <= NOW() HAVING sisa > 0 
                AND ( umur > 0 OR umur_faktur > 0 OR umur_warkat > 0 ) 
            ) a 
        ) a
        LEFT JOIN ( SELECT kelas, kode_termin FROM tb_m_cust WHERE kode_cust = '${param1}' LIMIT 1 ) b
        ON TRUE LEFT JOIN ( SELECT kode_termin AS kode_net1 FROM tb_m_termin WHERE tempo = 1 ORDER BY kode_termin LIMIT 1 ) c ON TRUE
   `;
  return dbEnt.query(selectSql);
};

const getIsCetak = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
      SELECT cnt FROM tb_cetakprinter
      WHERE LOWER(kode_dokumen)="${param1}"
          AND LOWER(dokumen)= "${param2}"
     `;
  return dbEnt.query(selectSql);
};

const getDefaultWilayahBpb = (ent, param1, param2) => {
  const SqlSelect = `
  SELECT   a.no_cust,a.nama_relasi,a.kota,b.kecamatan,b.kode_wilayah,b.biaya,   
b.kirim1,b.kirim2,b.kirim3,b.kirim4,b.kirim5,b.kirim6,b.kirim7,b.kirim8,b.aktif 
FROM ( SELECT a.no_cust,b.nama_relasi,   IF(IFNULL(a.kota_kirim,"")="",b.kota,a.kota_kirim) AS kota,   
IF(IFNULL(a.kecamatan_kirim,"")="",b.kecamatan,a.kecamatan_kirim) AS kecamatan FROM tb_m_cust a
 LEFT JOIN tb_m_relasi b ON b.kode_relasi=a.kode_relasi WHERE a.kode_cust="${param1}" ) a 
 LEFT JOIN tb_m_wilayah b ON b.kode_wilayah="${param2}"
    `;

  if (!(ent in dbPools)) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  const db = dbPools[ent];

  return db.query(SqlSelect);
};
const patchUpdateCetakPrinter = async (ent, param1, param2, param3) => {
  const dbEnt = dbPools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
        CALL sp_cetakprinter('${param1}', '${param2}', ${param3});
   `;
  return dbEnt.query(selectSql);
};
const getMasterWilayah = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        select 
  a.*,s.nama_sales
from tb_m_area a
left join tb_m_sales s on s.kode_sales=a.kode_sales
   `;
  return dbEnt.query(selectSql);
};

const getCekPlafondCustomer = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT ifnull(( SELECT plafond FROM tb_m_cust WHERE kode_cust ="${param1}" ),
        0 
    ) AS plafond,
    udf_get_Sisa_plafond ("${param1}","${param2}" ) sisa_plafond
   `;

  return dbEnt.query(selectSql);
};
const getListSubledgerByKodeAkun = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        kode_subledger,
        no_subledger,
        nama_subledger,
        concat( no_subledger, '-', nama_subledger ) AS subledger,
        aktif 
    FROM
        tb_m_subledger 
    WHERE
        aktif = "Y" 
        AND 
    
   `;
  if (param1 !== 'all') {
    conditions.push(`kode_akun = "${param1}" `);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
    ORDER BY
        nama_subledger;
    `;
  return dbEnt.query(selectSql);
};

const getListGudangPabrik = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  if (param1 !== 'all') {
    const selectSql = `
       SELECT DISTINCT
            kode_gudang,
            nama_gudang 
        FROM
            tb_m_gudang 
        WHERE
            kode_gudang NOT IN ( SELECT kode_gudang FROM tb_users_gudang WHERE kode_user = '${param1}' ) 
            AND aktif = "Y" 
            AND jenis = "P" 
        ORDER BY
            nama_gudang `;
    return dbEnt.query(selectSql);
  }
  const selectSql = `
        SELECT DISTINCT
          kode_gudang,
          nama_gudang 
        FROM
          tb_m_gudang 
        WHERE
          jenis = "P" 
        ORDER BY
          nama_gudang;
        `;

  return dbEnt.query(selectSql);
};

const getKodeKerja = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        ( SELECT kode_dept FROM tb_m_dept WHERE aktif = "Y" LIMIT 1 ) dept,
        ( SELECT kode_kerja FROM tb_m_kerja WHERE aktif = "Y" LIMIT 1 ) kerja
   `;
  return dbEnt.query(selectSql);
};
const getRumusBerat = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        tebal,
        lebar,
        panjang,
        rumus_berat 
    FROM
        tb_m_item 
    WHERE
        kode_item = '${param1}' 
        LIMIT 1
   `;
  return dbEnt.query(selectSql);
};

const getScrappingHariLibur = async (cheerio, https, fs) => {
  const year = new Date().getFullYear();
  const url = `https://www.tanggalan.com/`;

  const scraper = (year) => {
    https
      .get(url + year, (response) => {
        let data = '';

        response.on('data', (chunk) => {
          data += chunk;
        });

        response.on('end', async () => {
          if (response.statusCode === 200) {
            const $ = cheerio.load(data);
            const resultData = [];

            $('article ul').each((i, ul) => {
              const $ul = $(ul);
              const Tahun = $ul.find('li b').eq(0).text();
              const strBulan = $ul.find('li a').eq(0).text();
              const cleanedStr = strBulan.replace(/\d+/g, '');

              const mapBulan = {
                januari: '01',
                februari: '02',
                maret: '03',
                april: '04',
                mei: '05',
                juni: '06',
                juli: '07',
                agustus: '08',
                september: '09',
                oktober: '10',
                november: '11',
                desember: '12',
              };

              const Bulan = cleanedStr.toLowerCase().trim();
              const kodeBulan = mapBulan[Bulan];

              $ul
                .find('li')
                .eq(3)
                .find('tbody tr')
                .each((i, tr) => {
                  const $tr = $(tr);
                  let namaHariLibur = $tr.find('td').eq(1).text().trim();
                  namaHariLibur = namaHariLibur.split(' ').slice(0, 4).join(' ');
                  const tanggal = $tr.find('td').eq(0).text();
                  if (tanggal.includes('-')) {
                    const date = tanggal.split('-');
                    const start = parseInt(date[0]);
                    const end = parseInt(date[1]);

                    for (let i = start; i <= end; i++) {
                      resultData.push({
                        tgl_libur: `${Tahun}-${kodeBulan}-${i.toString().padStart(2, '0')}`,
                        keterangan: namaHariLibur,
                        userid: 'ADMINISTRATOR',
                        tgl_update: null,
                      });
                    }
                  } else {
                    resultData.push({
                      tgl_libur: `${Tahun}-${kodeBulan}-${tanggal.padStart(2, '0')}`,
                      keterangan: namaHariLibur,
                      userid: 'ADMINISTRATOR',
                      tgl_update: null,
                    });
                  }
                });
            });

            const dataJson = JSON.stringify(resultData, null, 2);
            const filename = `${year}.json`;
            const foldername = './src/middleware/HariLibur';

            if (!fs.existsSync(foldername)) {
              fs.mkdirSync(foldername);
            }

            fs.writeFile(`${foldername}/${filename}`, dataJson, (err) => {
              if (err) {
                return err;
              }
              console.log(`File ${year}.json berhasil dibuat`);
            });
          } else {
            reject(new Error(`Error: ${response.statusCode}`));
          }
        });
      })
      .on('error', (err) => {
        reject(err);
      });
  };

  scraper(year);
};

const postSimpanHariLibur = async (result, ent) => {
  // console.log(result);
  let connection;
  const dbPools = await createBranchDBPools();
  const dbEnt = dbPools.pools[ent];
  const data = result;

  try {
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }

    // Membuat koneksi ke database
    connection = await dbEnt.getConnection();

    // Memulai transaksi
    await connection.beginTransaction();

    // Iterasi melalui data dan masukkan ke database
    for (const item of result) {
      // console.log(item[0]);
      const SqlQueryHeader = `
                INSERT INTO tb_m_libur (tgl_libur, keterangan, userid, tgl_update)
                VALUES (?, ?, ?, ?)
            `;

      const headerValues = [item.tgl_libur, item.keterangan, item.userid, item.tgl_update];

      // Menjalankan query insert
      const [headerResult] = await connection.query(SqlQueryHeader, headerValues);

      if (!headerResult) {
        throw new Error('Gagal menyimpan Hari Libur');
      }
    }

    // Commit transaksi
    await connection.commit();
    console.log('Semua data berhasil disimpan ke database.');
    return data;
  } catch (error) {
    // Rollback transaksi jika terjadi kesalahan
    if (connection) {
      await connection.rollback();
    }
    console.error('Error menyimpan data ke database:', error.message);
    throw error;
  } finally {
    // Melepas koneksi
    if (connection) {
      await connection.release();
    }
  }
};

const getHargaEkspedisi = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        *,
    CASE
            
            WHEN jenis_kirim = "KG" THEN
            "Kirim Gudang" 
            WHEN jenis_kirim = "KL" THEN
            "Kirim Langsung" 
        END AS kirim 
    FROM
        tb_m_harga_eks 
    WHERE
        
   `;
  if (param1 !== 'all') {
    conditions.push(`jenis_kirim = "${param1}" `);
  }
  if (param2 !== 'all') {
    conditions.push(`ekspedisi = "${param2}" `);
  }
  if (param3 !== 'all') {
    conditions.push(`jenis_mobil = "${param3}" `);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  return dbEnt.query(selectSql);
};
const getAppTime = async (ent, param1) => {
  selectSql = `SELECT CAST(CONCAT(DATE("${param1}")," ", TIME(NOW())) AS DATETIME) AS pDate;`;
  const dbPools = await initializeBranchConnections();
  const db = dbPools.pools[ent];
  if (!db) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }

  return db.query(selectSql);
};
const getTbImages = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_images 
    WHERE
        kode_dokumen = "${param1}" 
    ORDER BY
        id_dokumen;
   `;
  return dbEnt.query(selectSql);
};
const getKaryawan = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        m.*,
        s.nama_sales 
    FROM
        tb_m_kry m
        LEFT JOIN tb_m_sales s ON s.kode_sales = m.kode_sales 
    WHERE
        ( m.aktif = "Y" ) 
    ORDER BY
        nama_kry
   `;
  return dbEnt.query(selectSql);
};

const getCekSubledgerByAkunID = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        kode_subledger 
    FROM
        tb_m_subledger 
    WHERE kode_akun= "${param1}"`;
  return dbEnt.query(selectSql);
};
const getCekTipeSubledger = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        tipe 
    FROM
        Tb_m_akun 
    WHERE
        kode_akun = "${param1}" 
        AND ( tipe = "Piutang" OR tipe = "Hutang" )
   `;
  return dbEnt.query(selectSql);
};

const getMasterDivisi = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        ( SELECT '1' AS id, 'ALL' AS kode_jual, 'SEMUA DIVISI' AS nama_jual UNION ALL SELECT '2' AS id, kode_jual, nama_jual FROM tb_m_areajual ) a 
    ORDER BY
        id,
        kode_jual
   `;
  return dbEnt.query(selectSql);
};

const getSubledgerByKodeAkun = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        kode_subledger,
        no_subledger,
        nama_subledger,
        concat( no_subledger, '-', nama_subledger ) AS subledger,
        aktif 
    FROM
        tb_m_subledger 
    WHERE
        aktif = "Y" 
        AND kode_akun = "${param1}" 
    ORDER BY
        nama_subledger 
   `;
  return dbEnt.query(selectSql);
};

const SQLAkunKasHutang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,
       if(ifnull(tingkat,1)=1,no_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),no_akun)
                     when 3 then concat(space(4),no_akun)
                     when 4 then concat(space(6),no_akun)
                     else concat(space(8),no_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),no_akun)
                     when 3 then concat(space(6),no_akun)
                     when 4 then concat(space(8),no_akun)
                     else concat(space(10),no_akun) end)))
       as noakun,
       if(ifnull(tingkat,1)=1,nama_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),nama_akun)
                     when 3 then concat(space(4),nama_akun)
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),nama_akun)
                     when 3 then concat(space(6),nama_akun)
                     when 4 then concat(space(8),nama_akun)
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       udf_saldobalanceglmu(kode_akun,curdate()) as balance
    from tb_m_akun
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
    where (tipe="Kas" or tipe = "Hutang Lancar Lainnya")and aktif="Y"
    order by no_akun;`;
  return dbEnt.query(selectSql);
};
const SQLAkunKas = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,
       if(ifnull(tingkat,1)=1,no_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),no_akun)
                     when 3 then concat(space(4),no_akun)
                     when 4 then concat(space(6),no_akun)
                     else concat(space(8),no_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),no_akun)
                     when 3 then concat(space(6),no_akun)
                     when 4 then concat(space(8),no_akun)
                     else concat(space(10),no_akun) end)))
       as noakun,
       if(ifnull(tingkat,1)=1,nama_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),nama_akun)
                     when 3 then concat(space(4),nama_akun)
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),nama_akun)
                     when 3 then concat(space(6),nama_akun)
                     when 4 then concat(space(8),nama_akun)
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       udf_saldobalanceglmu(kode_akun,curdate()) as balance
    from tb_m_akun
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
    where (tipe="Kas" or kas="Y") and aktif="Y"
    order by no_akun;`;
  return dbEnt.query(selectSql);
};
const SQLAkunMPpiJabatan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    SELECT x.kode_akun,y.no_akun,y.nama_akun,y.header,y.aktif,y.tipe,y.normal,
         y.kurs,y.kurs_pajak,y.kode_mu,y.noakun,y.namaakun,
         y.isledger,y.balance
    FROM tb_users_m_ppi X
    LEFT OUTER JOIN 
    (SELECT kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
         k.kurs,k.kurs_pajak,k.kode_mu,
         IF(IFNULL(tingkat,1)=1,no_akun,
           IF(grp="Y",(CASE tingkat
                       WHEN 2 THEN CONCAT(SPACE(2),no_akun)
                       WHEN 3 THEN CONCAT(SPACE(4),no_akun)
                       WHEN 4 THEN CONCAT(SPACE(6),no_akun)
                       ELSE CONCAT(SPACE(8),no_akun) END), 
                      (CASE tingkat                        
                       WHEN 2 THEN CONCAT(SPACE(4),no_akun)
                       WHEN 3 THEN CONCAT(SPACE(6),no_akun)
                       WHEN 4 THEN CONCAT(SPACE(8),no_akun)
                       ELSE CONCAT(SPACE(10),no_akun) END)))
         AS noakun,
         IF(IFNULL(tingkat,1)=1,nama_akun,
           IF(grp="Y",(CASE tingkat 
                       WHEN 2 THEN CONCAT(SPACE(2),nama_akun)
                       WHEN 3 THEN CONCAT(SPACE(4),nama_akun)
                       WHEN 4 THEN CONCAT(SPACE(6),nama_akun)
                       ELSE CONCAT(SPACE(8),nama_akun) END), 
                      (CASE tingkat 
                       WHEN 2 THEN CONCAT(SPACE(4),nama_akun)
                       WHEN 3 THEN CONCAT(SPACE(6),nama_akun)
                       WHEN 4 THEN CONCAT(SPACE(8),nama_akun)
                       ELSE CONCAT(SPACE(10),nama_akun) END)))
         AS namaakun,  
         udf_issubledger(kode_akun) AS isledger,
         udf_saldobalanceglmu(kode_akun,CURDATE()) AS balance 
      FROM tb_m_akun 
      LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu=tb_m_akun.kode_mu
      WHERE aktif="Y"
      ORDER BY no_akun
      ) Y ON y.kode_akun=x.kode_akun ;`;
  return dbEnt.query(selectSql);
};
const SQLAkunMBkkJabatan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
SELECT x.kode_akun,y.no_akun,y.nama_akun,y.header,y.aktif,y.tipe,y.normal,
         y.kurs,y.kurs_pajak,y.kode_mu,y.noakun,y.namaakun,
         y.isledger,y.balance
    FROM tb_users_m_bkk X
    LEFT OUTER JOIN 
    (SELECT kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
         k.kurs,k.kurs_pajak,k.kode_mu,
         IF(IFNULL(tingkat,1)=1,no_akun,
           IF(grp="Y",(CASE tingkat
                       WHEN 2 THEN CONCAT(SPACE(2),no_akun)
                       WHEN 3 THEN CONCAT(SPACE(4),no_akun)
                       WHEN 4 THEN CONCAT(SPACE(6),no_akun)
                       ELSE CONCAT(SPACE(8),no_akun) END), 
                      (CASE tingkat                        
                       WHEN 2 THEN CONCAT(SPACE(4),no_akun)
                       WHEN 3 THEN CONCAT(SPACE(6),no_akun)
                       WHEN 4 THEN CONCAT(SPACE(8),no_akun)
                       ELSE CONCAT(SPACE(10),no_akun) END)))
         AS noakun,
         IF(IFNULL(tingkat,1)=1,nama_akun,
           IF(grp="Y",(CASE tingkat 
                       WHEN 2 THEN CONCAT(SPACE(2),nama_akun)
                       WHEN 3 THEN CONCAT(SPACE(4),nama_akun)
                       WHEN 4 THEN CONCAT(SPACE(6),nama_akun)
                       ELSE CONCAT(SPACE(8),nama_akun) END), 
                      (CASE tingkat 
                       WHEN 2 THEN CONCAT(SPACE(4),nama_akun)
                       WHEN 3 THEN CONCAT(SPACE(6),nama_akun)
                       WHEN 4 THEN CONCAT(SPACE(8),nama_akun)
                       ELSE CONCAT(SPACE(10),nama_akun) END)))
         AS namaakun,  
         udf_issubledger(kode_akun) AS isledger,
          -- udf_saldobalanceglmu(kode_akun,CURDATE()) AS balance
          0 AS balance 
      FROM tb_m_akun 
      LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu=tb_m_akun.kode_mu
      WHERE aktif="Y"
      ORDER BY no_akun
      ) Y ON y.kode_akun=x.kode_akun
    ${params.param2 ? params.param2 : ''};`;
  return dbEnt.query(selectSql);
};
const SQLAkunMBkmJabatan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
SELECT x.kode_akun,y.no_akun,y.nama_akun,y.header,y.aktif,y.tipe,y.normal,
         y.kurs,y.kurs_pajak,y.kode_mu,y.noakun,y.namaakun,
         y.isledger,y.balance
    FROM tb_users_m_bkm X
    LEFT OUTER JOIN 
    (SELECT kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
         k.kurs,k.kurs_pajak,k.kode_mu,
         IF(IFNULL(tingkat,1)=1,no_akun,
           IF(grp="Y",(CASE tingkat
                       WHEN 2 THEN CONCAT(SPACE(2),no_akun)
                       WHEN 3 THEN CONCAT(SPACE(4),no_akun)
                       WHEN 4 THEN CONCAT(SPACE(6),no_akun)
                       ELSE CONCAT(SPACE(8),no_akun) END), 
                      (CASE tingkat                        
                       WHEN 2 THEN CONCAT(SPACE(4),no_akun)
                       WHEN 3 THEN CONCAT(SPACE(6),no_akun)
                       WHEN 4 THEN CONCAT(SPACE(8),no_akun)
                       ELSE CONCAT(SPACE(10),no_akun) END)))
         AS noakun,
         IF(IFNULL(tingkat,1)=1,nama_akun,
           IF(grp="Y",(CASE tingkat 
                       WHEN 2 THEN CONCAT(SPACE(2),nama_akun)
                       WHEN 3 THEN CONCAT(SPACE(4),nama_akun)
                       WHEN 4 THEN CONCAT(SPACE(6),nama_akun)
                       ELSE CONCAT(SPACE(8),nama_akun) END), 
                      (CASE tingkat 
                       WHEN 2 THEN CONCAT(SPACE(4),nama_akun)
                       WHEN 3 THEN CONCAT(SPACE(6),nama_akun)
                       WHEN 4 THEN CONCAT(SPACE(8),nama_akun)
                       ELSE CONCAT(SPACE(10),nama_akun) END)))
         AS namaakun,  
         udf_issubledger(kode_akun) AS isledger,
         udf_saldobalanceglmu(kode_akun,CURDATE()) AS balance 
      FROM tb_m_akun 
      LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu=tb_m_akun.kode_mu
      WHERE aktif="Y"
      ORDER BY no_akun
      ) Y ON y.kode_akun=x.kode_akun ;`;
  return dbEnt.query(selectSql);
};
const SQLAkunKasBank = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,
       if(ifnull(tingkat,1)=1,no_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),no_akun)
                     when 3 then concat(space(4),no_akun)
                     when 4 then concat(space(6),no_akun)
                     else concat(space(8),no_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),no_akun)
                     when 3 then concat(space(6),no_akun)
                     when 4 then concat(space(8),no_akun)
                     else concat(space(10),no_akun) end)))
       as noakun,
       if(ifnull(tingkat,1)=1,nama_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),nama_akun)
                     when 3 then concat(space(4),nama_akun)
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),nama_akun)
                     when 3 then concat(space(6),nama_akun)
                     when 4 then concat(space(8),nama_akun)
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       udf_saldobalanceglmu(kode_akun,curdate()) as balance
    from tb_m_akun
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
    where tipe="Kas" and aktif="Y"
    order by no_akun;
    `;
  return dbEnt.query(selectSql);
};
const SQLAkunTransaksiKas = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,
       if(ifnull(tingkat,1)=1,no_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),no_akun)
                     when 3 then concat(space(4),no_akun)
                     when 4 then concat(space(6),no_akun)
                     else concat(space(8),no_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),no_akun)
                     when 3 then concat(space(6),no_akun)
                     when 4 then concat(space(8),no_akun)
                     else concat(space(10),no_akun) end)))
       as noakun,
       if(ifnull(tingkat,1)=1,nama_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),nama_akun)
                     when 3 then concat(space(4),nama_akun)
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),nama_akun)
                     when 3 then concat(space(6),nama_akun)
                     when 4 then concat(space(8),nama_akun)
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       cast(0 as decimal(18,4)) as balance
    from tb_m_akun
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
    where tipe<>"Kas" and tipe<>"Hutang" and tipe<>"Piutang" and aktif="Y"
    order by no_akun;
    `;
  return dbEnt.query(selectSql);
};
const SQLAkunSubledger = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
        select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,
       if(ifnull(tingkat,1)=1,no_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),no_akun)
                     when 3 then concat(space(4),no_akun)
                     when 4 then concat(space(6),no_akun)
                     else concat(space(8),no_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),no_akun)
                     when 3 then concat(space(6),no_akun)
                     when 4 then concat(space(8),no_akun)
                     else concat(space(10),no_akun) end)))
       as noakun,
       if(ifnull(tingkat,1)=1,nama_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),nama_akun)
                     when 3 then concat(space(4),nama_akun)
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),nama_akun)
                     when 3 then concat(space(6),nama_akun)
                     when 4 then concat(space(8),nama_akun)
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       cast(0 as decimal(18,4)) as balance
    from tb_m_akun
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu

    where aktif="Y"
    having isledger="Y" or tipe="hutang" or tipe="piutang"
    order by no_akun;
`;
  return dbEnt.query(selectSql);
};
const SQLAkunBiaya = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,
       if(ifnull(tingkat,1)=1,no_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),no_akun)
                     when 3 then concat(space(4),no_akun)
                     when 4 then concat(space(6),no_akun)
                     else concat(space(8),no_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),no_akun)
                     when 3 then concat(space(6),no_akun)
                     when 4 then concat(space(8),no_akun)
                     else concat(space(10),no_akun) end)))
       as noakun,
       if(ifnull(tingkat,1)=1,nama_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),nama_akun)
                     when 3 then concat(space(4),nama_akun)
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),nama_akun)
                     when 3 then concat(space(6),nama_akun)
                     when 4 then concat(space(8),nama_akun)
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       udf_saldobalanceglmu(kode_akun,curdate()) as balance
    from tb_m_akun
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
    where (tipe="HPP" or tipe="Beban" or tipe="Beban Lain-Lain"
     or tipe="Pendapatan" or tipe="Pendapatan Lain-Lain"
     or tipe="Aktiva Tetap") and aktif="Y"
    order by no_akun;
    `;
  return dbEnt.query(selectSql);
};
const SQLAkunInvestasi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,
       if(ifnull(tingkat,1)=1,no_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),no_akun)
                     when 3 then concat(space(4),no_akun)
                     when 4 then concat(space(6),no_akun)
                     else concat(space(8),no_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),no_akun)
                     when 3 then concat(space(6),no_akun)
                     when 4 then concat(space(8),no_akun)
                     else concat(space(10),no_akun) end)))
       as noakun,
       if(ifnull(tingkat,1)=1,nama_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),nama_akun)
                     when 3 then concat(space(4),nama_akun)
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),nama_akun)
                     when 3 then concat(space(6),nama_akun)
                     when 4 then concat(space(8),nama_akun)
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       udf_saldobalanceglmu(kode_akun,curdate()) as balance
    from tb_m_akun
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
    where tipe="Aktiva Tetap" and aktif="Y"
    order by no_akun;
    `;
  return dbEnt.query(selectSql);
};
const SqlAkunPreferensi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
           k.kurs,k.kurs_pajak,k.kode_mu,
           if(ifnull(tingkat, 1) = 1,
              no_akun,
              if(grp = "Y",
                 (case tingkat
                    when 2 then concat(space(2),no_akun)
                    when 3 then concat(space(4),no_akun)
                    when 4 then concat(space(6),no_akun)
                    else concat(space(8),no_akun)
                  end),
                (case tingkat
                    when 2 then concat(space(4),no_akun)
                    when 3 then concat(space(6),no_akun)
                    when 4 then concat(space(8),no_akun)
                   else concat(space(10),no_akun)
                  end))) as noakun,
           if(ifnull(tingkat, 1) = 1,
              nama_akun,
              if(grp = "Y",
                 (case tingkat
                    when 2 then concat(space(2),nama_akun)
                    when 3 then concat(space(4),nama_akun)
                    when 4 then concat(space(6),nama_akun)
                    else concat(space(8),nama_akun)
                  end),
                 (case tingkat
                    when 2 then concat(space(4),nama_akun)
                    when 3 then concat(space(6),nama_akun)
                    when 4 then concat(space(8),nama_akun)
                    else concat(space(10),nama_akun)
                  end))) as namaakun,
       udf_issubledger(kode_akun) as isledger,
          convert(0,decimal(18,4)) as balance
    from tb_m_akun
         left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu WHERE
`;
  if (params.param2) {
    conditions.push(`tipe='${params.param2}'`);
  }
  if (params.param3) {
    conditions.push(`aktif='${params.param3}'`);
  }
  if (params.param4) {
    conditions.push(`nama_akun LIKE '${params.param4}%'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  return dbEnt.query(selectSql);
};
const SQLAkunPPI = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,
       if(ifnull(tingkat,1)=1,no_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),no_akun)
                     when 3 then concat(space(4),no_akun)
                     when 4 then concat(space(6),no_akun)
                     else concat(space(8),no_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),no_akun)
                     when 3 then concat(space(6),no_akun)
                     when 4 then concat(space(8),no_akun)
                     else concat(space(10),no_akun) end)))
       as noakun,
       if(ifnull(tingkat,1)=1,nama_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),nama_akun)
                     when 3 then concat(space(4),nama_akun)
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),nama_akun)
                     when 3 then concat(space(6),nama_akun)
                     when 4 then concat(space(8),nama_akun)
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       udf_saldobalanceglmu(kode_akun,curdate()) as balance
    from tb_m_akun
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
    where (tipe="Piutang" or tipe="Hutang Lancar Lainnya"
    or tipe="Pendapatan" or tipe="Beban")
    and aktif="Y"
    order by no_akun;`;
  return dbEnt.query(selectSql);
};
const SQLAkunTransaksiBkk = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,
       if(ifnull(tingkat,1)=1,no_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),no_akun)
                     when 3 then concat(space(4),no_akun)
                     when 4 then concat(space(6),no_akun)
                     else concat(space(8),no_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),no_akun)
                     when 3 then concat(space(6),no_akun)
                     when 4 then concat(space(8),no_akun)
                     else concat(space(10),no_akun) end)))
       as noakun,
       if(ifnull(tingkat,1)=1,nama_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),nama_akun)
                     when 3 then concat(space(4),nama_akun)
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),nama_akun)
                     when 3 then concat(space(6),nama_akun)
                     when 4 then concat(space(8),nama_akun)
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       cast(0 as decimal(18,4)) as balance
    from tb_m_akun
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
    where aktif="Y" 
    order by no_akun;`;
  return dbEnt.query(selectSql);
};
const SQLAkunDBkkJabatan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT x.kode_akun_db as kode_akun,y.no_akun,y.nama_akun,y.header,y.aktif,y.tipe,y.normal,
         y.kurs,y.kurs_pajak,y.kode_mu,y.noakun,y.namaakun,
         y.isledger,y.balance
    FROM tb_users_d_bkk X
    LEFT OUTER JOIN 
    (select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,
       if(ifnull(tingkat,1)=1,no_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),no_akun)
                     when 3 then concat(space(4),no_akun)
                     when 4 then concat(space(6),no_akun)
                     else concat(space(8),no_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),no_akun)
                     when 3 then concat(space(6),no_akun)
                     when 4 then concat(space(8),no_akun)
                     else concat(space(10),no_akun) end)))
       as noakun,
       if(ifnull(tingkat,1)=1,nama_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),nama_akun)
                     when 3 then concat(space(4),nama_akun)
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),nama_akun)
                     when 3 then concat(space(6),nama_akun)
                     when 4 then concat(space(8),nama_akun)
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       cast(0 as decimal(18,4)) as balance
    from tb_m_akun
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
    where aktif="Y" 
    order by no_akun
      ) Y ON y.kode_akun=x.kode_akun_db ;`;
  return dbEnt.query(selectSql);
};
const SQLAkunDBkmJabatan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT x.kode_akun_cr as kode_akun,y.no_akun,y.nama_akun,y.header,y.aktif,y.tipe,y.normal,
         y.kurs,y.kurs_pajak,y.kode_mu,y.noakun,y.namaakun,
         y.isledger,y.balance
    FROM tb_users_d_bkm X
    LEFT OUTER JOIN 
    (select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,                     
       if(ifnull(tingkat,1)=1,no_akun,                    
         if(grp="Y",(case tingkat                         
                     when 2 then concat(space(2),no_akun) 
                     when 3 then concat(space(4),no_akun) 
                     when 4 then concat(space(6),no_akun) 
                     else concat(space(8),no_akun) end),  
                    (case tingkat                         
                     when 2 then concat(space(4),no_akun) 
                     when 3 then concat(space(6),no_akun) 
                     when 4 then concat(space(8),no_akun) 
                     else concat(space(10),no_akun) end)))
       as noakun, 
       if(ifnull(tingkat,1)=1,nama_akun, 
         if(grp="Y",(case tingkat 
                     when 2 then concat(space(2),nama_akun) 
                     when 3 then concat(space(4),nama_akun) 
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),  
                    (case tingkat                           
                     when 2 then concat(space(4),nama_akun) 
                     when 3 then concat(space(6),nama_akun) 
                     when 4 then concat(space(8),nama_akun) 
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       cast(0 as decimal(18,4)) as balance 
    from tb_m_akun 
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
    where aktif="Y" 
    order by no_akun
      ) Y ON y.kode_akun=x.kode_akun_cr ;`;
  return dbEnt.query(selectSql);
};
const SQLAkunDBkmDefault = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
         k.kurs,k.kurs_pajak,k.kode_mu,
         if(ifnull(tingkat,1)=1,no_akun,
           if(grp="Y",(case tingkat 
                       when 2 then concat(space(2),no_akun)
                       when 3 then concat(space(4),no_akun)
                       when 4 then concat(space(6),no_akun)
                       else concat(space(8),no_akun) end), 
                      (case tingkat                        
                       when 2 then concat(space(4),no_akun)
                       when 3 then concat(space(6),no_akun)
                       when 4 then concat(space(8),no_akun)
                       else concat(space(10),no_akun) end)))
         as noakun,                                         
         if(ifnull(tingkat,1)=1,nama_akun,                  
           if(grp="Y",(case tingkat                         
                       when 2 then concat(space(2),nama_akun)
                       when 3 then concat(space(4),nama_akun)
                       when 4 then concat(space(6),nama_akun)
                       else concat(space(8),nama_akun) end), 
                      (case tingkat                          
                       when 2 then concat(space(4),nama_akun)
                       when 3 then concat(space(6),nama_akun)
                       when 4 then concat(space(8),nama_akun) 
                       else concat(space(10),nama_akun) end))) 
         as namaakun,                                 
         udf_issubledger(kode_akun) as isledger,
         cast(0 as decimal(18,4)) as balance  
      from tb_m_akun                           
      left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
      where aktif="Y"  
      order by no_akun   ;`;
  return dbEnt.query(selectSql);
};
const SQLAkunDPPIJabatan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT x.kode_akun_cr as kode_akun,y.no_akun,y.nama_akun,y.header,y.aktif,y.tipe,y.normal,
         y.kurs,y.kurs_pajak,y.kode_mu,y.noakun,y.namaakun,
         y.isledger,y.balance
    FROM tb_users_d_ppi X
    LEFT OUTER JOIN 
    (select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,                     
       if(ifnull(tingkat,1)=1,no_akun,                    
         if(grp="Y",(case tingkat                         
                     when 2 then concat(space(2),no_akun) 
                     when 3 then concat(space(4),no_akun) 
                     when 4 then concat(space(6),no_akun) 
                     else concat(space(8),no_akun) end),  
                    (case tingkat                         
                     when 2 then concat(space(4),no_akun) 
                     when 3 then concat(space(6),no_akun) 
                     when 4 then concat(space(8),no_akun) 
                     else concat(space(10),no_akun) end)))
       as noakun, 
       if(ifnull(tingkat,1)=1,nama_akun, 
         if(grp="Y",(case tingkat 
                     when 2 then concat(space(2),nama_akun) 
                     when 3 then concat(space(4),nama_akun) 
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),  
                    (case tingkat                           
                     when 2 then concat(space(4),nama_akun) 
                     when 3 then concat(space(6),nama_akun) 
                     when 4 then concat(space(8),nama_akun) 
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       cast(0 as decimal(18,4)) as balance 
    from tb_m_akun 
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
    where aktif="Y" 
    order by no_akun
      ) Y ON y.kode_akun=x.kode_akun_cr 
       ${params.param2 ? params.param2 : ''};`;
  return dbEnt.query(selectSql);
};
const SQLAkunBebanAnggaranAkun = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal, 
                   k.kurs,k.kurs_pajak,k.kode_mu, 
                   if(ifnull(tingkat,1)=1,no_akun, 
                     if(grp="Y",(case tingkat 
                                 when 2 then concat(space(2),no_akun) 
                                 when 3 then concat(space(4),no_akun) 
                                 when 4 then concat(space(6),no_akun) 
                                 else concat(space(8),no_akun) end), 
                                (case tingkat 
                                 when 2 then concat(space(4),no_akun) 
                                 when 3 then concat(space(6),no_akun) 
                                 when 4 then concat(space(8),no_akun) 
                                 else concat(space(10),no_akun) end))) 
                   as noakun, 
                   if(ifnull(tingkat,1)=1,nama_akun, 
                     if(grp="Y",(case tingkat 
                                 when 2 then concat(space(2),nama_akun) 
                                 when 3 then concat(space(4),nama_akun) 
                                 when 4 then concat(space(6),nama_akun) 
                                 else concat(space(8),nama_akun) end), 
                                (case tingkat 
                                 when 2 then concat(space(4),nama_akun) 
                                 when 3 then concat(space(6),nama_akun) 
                                 when 4 then concat(space(8),nama_akun) 
                                 else concat(space(10),nama_akun) end))) 
                   as namaakun, 
                   udf_issubledger(kode_akun) as isledger, 
                   udf_saldobalanceglmu(kode_akun,curdate()) as balance 
                from tb_m_akun 
                left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu 
                where tipe="Beban" 
                and aktif="Y" 
                order by no_akun`;
  return dbEnt.query(selectSql);
};
const SQLAkunPendapatan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,
       k.kurs,k.kurs_pajak,k.kode_mu,
       if(ifnull(tingkat,1)=1,no_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),no_akun)
                     when 3 then concat(space(4),no_akun)
                     when 4 then concat(space(6),no_akun)
                     else concat(space(8),no_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),no_akun)
                     when 3 then concat(space(6),no_akun)
                     when 4 then concat(space(8),no_akun)
                     else concat(space(10),no_akun) end)))
       as noakun,
       if(ifnull(tingkat,1)=1,nama_akun,
         if(grp="Y",(case tingkat
                     when 2 then concat(space(2),nama_akun)
                     when 3 then concat(space(4),nama_akun)
                     when 4 then concat(space(6),nama_akun)
                     else concat(space(8),nama_akun) end),
                    (case tingkat
                     when 2 then concat(space(4),nama_akun)
                     when 3 then concat(space(6),nama_akun)
                     when 4 then concat(space(8),nama_akun)
                     else concat(space(10),nama_akun) end)))
       as namaakun,
       udf_issubledger(kode_akun) as isledger,
       udf_saldobalanceglmu(kode_akun,curdate()) as balance
    from tb_m_akun
    left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
    where (tipe="Pendapatan" or tipe="Pendapatan Lain-Lain") and aktif="Y"
    order by no_akun;
   `;
  return dbEnt.query(selectSql);
};

const getMU = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT DISTINCT
        kode_mu 
    FROM
        tb_m_kurs
    ORDER BY
        kode_mu
   `;
  return dbEnt.query(selectSql);
};

const cekSaldoBukuBesar = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT a.kode_akun, IF (( b.tipe = "Hutang" ) 
        OR ( b.tipe = "Piutang" ) 
        OR ( udf_issubledger ( a.kode_akun )= "Y" ),
        "Y",
        "N" 
    ) AS isledger 
    FROM
        tb_m_akun_rules a
        LEFT JOIN tb_m_akun b ON b.kode_akun = a.kode_akun 
    WHERE
        a.kode_akun = "${param1}" 
        LIMIT 1;
   `;
  return dbEnt.query(selectSql);
};

const getCekKodeAkun = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        kode_akun 
    FROM
        tb_users_akun 
    WHERE
        kode_user = "${param1}" 
        AND kode_akun = "${param2}" 
    LIMIT 1;
   `;
  return dbEnt.query(selectSql);
};

const getListPPH = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT DISTINCT
      nilai,
      kode_pajak,
      catatan 
    FROM
      tb_m_pph 
    ORDER BY
      kode_pajak
   `;
  return dbEnt.query(selectSql);
};

const getSetting = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.*,
        b.no_akun no_hutang,
        b.nama_akun nama_hutang,
        b.tipe tipe_hutang,
        c.no_akun no_diskon_beli,
        c.nama_akun nama_diskon_beli,
        c.tipe tipe_diskon_beli,
        d.no_akun no_kirim,
        d.nama_akun nama_kirim,
        d.tipe tipe_kirim,
        e.no_akun no_beban,
        e.nama_akun nama_beban,
        e.tipe tipe_beban,
        f.no_akun no_retbeli,
        f.nama_akun nama_retbeli,
        f.tipe tipe_retbeli,
        g.no_akun no_piutang,
        g.nama_akun nama_piutang,
        g.tipe tipe_piutang,
        h.no_akun no_diskon_item,
        h.nama_akun nama_diskon_item,
        h.tipe tipe_diskon_item,
        i.no_akun no_persediaan,
        i.nama_akun nama_persediaan,
        i.tipe tipe_persediaan,
        j.no_akun no_uangmukabeli,
        j.nama_akun nama_uangmukabeli,
        j.tipe tipe_uangmukabeli,
        k.no_akun no_penjualan,
        k.nama_akun nama_penjualan,
        k.tipe tipe_penjualan,
        l.no_akun no_retjual,
        l.nama_akun nama_retjual,
        l.tipe tipe_retjual,
        m.no_akun no_diskon_jual,
        m.nama_akun nama_diskon_jual,
        m.tipe tipe_diskon_jual,
        n.no_akun no_hpp,
        n.nama_akun nama_hpp,
        n.tipe tipe_hpp,
        o.no_akun no_rl_berjalan,
        o.nama_akun nama_rl_berjalan,
        o.tipe tipe_rl_berjalan,
        p.no_akun no_rl_ditahan,
        p.nama_akun nama_rl_ditahan,
        p.tipe tipe_rl_ditahan,
        q.no_akun no_rl_kurs,
        q.nama_akun nama_rl_kurs,
        q.tipe tipe_rl_kurs,
        s.no_akun no_uangmukajual,
        s.nama_akun nama_uangmukajual,
        s.tipe tipe_uangmukajual,
        udf_issubledger ( a.kode_akun_uangmukajual ) AS isledger_uangmukajual,
        t.no_akun no_termin_jual,
        t.nama_akun nama_termin_jual,
        t.tipe tipe_termin_jual,
        u.no_akun no_termin_beli,
        u.nama_akun nama_termin_beli,
        u.tipe tipe_termin_beli,
        v.no_akun no_kerusakan_barang,
        v.nama_akun nama_kerusakan_barang,
        v.tipe tipe_kerusakan_barang,
        w.no_akun no_kas,
        w.nama_akun nama_kas,
        w.tipe tipe_kas,
        z.no_akun no_kastunai,
        z.nama_akun nama_kastunai,
        z.tipe tipe_kastunai,
        x.no_akun no_hutang_bg,
        x.nama_akun nama_hutang_bg,
        x.tipe tipe_hutang_bg,
        y.no_akun no_piutang_bg,
        y.nama_akun nama_piutang_bg,
        y.tipe tipe_piutang_bg,
        g1.nama_gudang,
        g1.alamat alamat_gudang,
        g1.alamat2 alamat_gudang2,
        r.no_akun no_rl_pembulatan,
        r.nama_akun nama_rl_pembulatan,
        r.tipe tipe_rl_pembulatan,
        pc.no_akun no_penjualan_cabang,
        pc.nama_akun nama_penjualan_cabang,
        mp.no_akun no_modal,
        mp.nama_akun nama_modal,
        mt.no_akun no_transfer,
        mt.nama_akun nama_transfer,
        md.no_akun no_debet,
        md.nama_akun nama_debet,
        mdt.no_akun no_dtunai,
        mdt.nama_akun nama_dtunai,
        mk.no_akun no_kredit,
        mk.nama_akun nama_kredit,
        mkd.no_akun no_kdiskon,
        mkd.nama_akun nama_kdiskon,
        mkb.no_akun no_kbiaya,
        mkb.nama_akun nama_kbiaya,
        mv.no_akun no_voucher,
        mv.nama_akun nama_voucher,
        mbl.no_akun no_bulat,
        mbl.nama_akun nama_bulat,
        fnp.no_akun no_fnp,
        fnp.nama_akun nama_fnp,
        bp.no_akun no_beban_bulat,
        bp.nama_akun nama_beban_bulat,
        bp.tipe tipe_beban_bulat,
        pp.no_akun no_pend_bulat,
        pp.nama_akun nama_pend_bulat,
        pp.tipe tipe_pend_bulat,
        da.no_akun no_debet_aset,
        da.nama_akun nama_debet_aset,
        da.tipe tipe_debet_aset,
        ka.no_akun no_kredit_aset,
        ka.nama_akun nama_kredit_aset,
        ka.tipe tipe_kredit_aset,
        de.no_akun no_debet_eks,
        de.nama_akun nama_debet_eks,
        de.tipe tipe_debet_eks,
        ke.no_akun no_kredit_eks,
        ke.nama_akun nama_kredit_eks,
        ke.tipe tipe_kredit_eks,
        pk.no_akun no_akun_pika,
        pk.nama_akun nama_akun_pika,
        pk.tipe tipe_akun_pika,
        rp.no_akun no_kredit_rpe,
        rp.nama_akun nama_kredit_rpe,
        rp.tipe tipe_kredit_rpe,
        keh.no_akun no_kredit_eksho,
        keh.nama_akun nama_kredit_eksho,
        keh.tipe tipe_kredit_eksho,
        ps.no_akun no_piutang_sales,
        ps.nama_akun nama_piutang_sales,
        ps.tipe tipe_piutang_sales,
        dt.nama_termin,
        dt.hari,
        dt.persen,
        dt.tempo,
        dt.cod,
        CONCAT( sk.no_subledger, '-', sk.nama_subledger ) AS sub_pika 
    FROM
        tb_preferensi a
        LEFT JOIN tb_m_akun b ON b.kode_akun = a.kode_akun_hutang
        LEFT JOIN tb_m_akun c ON c.kode_akun = a.kode_akun_diskon_beli
        LEFT JOIN tb_m_akun d ON d.kode_akun = a.kode_akun_pengiriman
        LEFT JOIN tb_m_akun e ON e.kode_akun = a.kode_akun_biaya
        LEFT JOIN tb_m_akun f ON f.kode_akun = a.kode_akun_retbeli
        LEFT JOIN tb_m_akun g ON g.kode_akun = a.kode_akun_piutang
        LEFT JOIN tb_m_akun h ON h.kode_akun = a.kode_akun_diskon_item
        LEFT JOIN tb_m_akun i ON i.kode_akun = a.kode_akun_persediaan
        LEFT JOIN tb_m_akun j ON j.kode_akun = a.kode_akun_uangmukabeli
        LEFT JOIN tb_m_akun k ON k.kode_akun = a.kode_akun_jual
        LEFT JOIN tb_m_akun l ON l.kode_akun = a.kode_akun_retjual
        LEFT JOIN tb_m_akun m ON m.kode_akun = a.kode_akun_diskon_jual
        LEFT JOIN tb_m_akun n ON n.kode_akun = a.kode_akun_hpp
        LEFT JOIN tb_m_akun o ON o.kode_akun = a.kode_akun_rl_berjalan
        LEFT JOIN tb_m_akun p ON p.kode_akun = a.kode_akun_rl_ditahan
        LEFT JOIN tb_m_akun q ON q.kode_akun = a.kode_akun_rl_kurs
        LEFT JOIN tb_m_akun s ON s.kode_akun = a.kode_akun_uangmukajual
        LEFT JOIN tb_m_akun t ON t.kode_akun = a.kode_termin_jual
        LEFT JOIN tb_m_akun u ON u.kode_akun = a.kode_termin_beli
        LEFT JOIN tb_m_akun v ON v.kode_akun = a.kode_akun_kerusakan_barang
        LEFT JOIN tb_m_akun w ON w.kode_akun = a.kode_akun_kas
        LEFT JOIN tb_m_akun z ON z.kode_akun = a.kode_akun_kastunai
        LEFT JOIN tb_m_akun X ON x.kode_akun = a.kode_akun_hutang_bg
        LEFT JOIN tb_m_akun Y ON y.kode_akun = a.kode_akun_piutang_bg
        LEFT JOIN tb_m_akun r ON r.kode_akun = a.kode_akun_rl_pembulatan
        LEFT JOIN tb_m_akun pc ON pc.kode_akun = a.kode_akun_penjualan_cabang
        LEFT JOIN tb_m_akun mp ON mp.kode_akun = a.kode_akun_modal
        LEFT JOIN tb_m_gudang g1 ON g1.kode_gudang = a.kode_gudang
        LEFT JOIN tb_m_akun mt ON mt.kode_akun = a.kode_akun_transfer
        LEFT JOIN tb_m_akun md ON md.kode_akun = a.kode_akun_debet
        LEFT JOIN tb_m_akun mdt ON mdt.kode_akun = a.kode_akun_dtunai
        LEFT JOIN tb_m_akun mk ON mk.kode_akun = a.kode_akun_kredit
        LEFT JOIN tb_m_akun mkd ON mkd.kode_akun = a.kode_akun_kdiskon
        LEFT JOIN tb_m_akun mkb ON mkb.kode_akun = a.kode_akun_kbiaya
        LEFT JOIN tb_m_akun mv ON mv.kode_akun = a.kode_akun_voucher
        LEFT JOIN tb_m_akun mbl ON mbl.kode_akun = a.kode_akun_bulat
        LEFT JOIN tb_m_akun fnp ON fnp.kode_akun = a.kode_akun_fnp
        LEFT JOIN tb_m_akun bp ON bp.kode_akun = a.kode_akun_bebbulat
        LEFT JOIN tb_m_akun pp ON pp.kode_akun = a.kode_akun_pendbulat
        LEFT JOIN tb_m_akun da ON da.kode_akun = a.kode_akun_dbaset
        LEFT JOIN tb_m_akun ka ON ka.kode_akun = a.kode_akun_craset
        LEFT JOIN tb_m_akun de ON de.kode_akun = a.kode_akun_dbeks
        LEFT JOIN tb_m_akun ke ON ke.kode_akun = a.kode_akun_creks
        LEFT JOIN tb_m_akun pk ON pk.kode_akun = a.kode_akun_pika
        LEFT JOIN tb_m_subledger sk ON sk.kode_subledger = a.kode_sub_pika
        LEFT JOIN tb_m_akun rp ON rp.kode_akun = a.kode_akun_crrpe
        LEFT JOIN tb_m_akun keh ON keh.kode_akun = a.kode_akun_creksho
        LEFT JOIN tb_m_akun ps ON ps.kode_akun = a.kode_akun_piutangsales
        LEFT JOIN tb_m_termin dt ON dt.kode_termin = a.kode_termin
   `;
  return dbEnt.query(selectSql);
};

const getSuppMapping = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT x.kode_supp,x.bisnis,x.kode_dept_pembelian_cabang,  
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
    FROM tb_m_cust_maping X
    LEFT OUTER JOIN tb_m_supp a ON a.kode_supp = x.kode_supp
    LEFT OUTER JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi 
    LEFT OUTER JOIN tb_m_termin c ON c.kode_termin = a.kode_termin 
    LEFT OUTER JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu  
    LEFT OUTER JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak 
    LEFT OUTER JOIN tb_m_akun f ON f.kode_akun = a.kode_akun_hutang 
    LEFT OUTER JOIN tb_m_akun g ON g.kode_akun = a.kode_akun_beban 
    LEFT OUTER JOIN tb_m_akun h ON h.kode_akun = e.kode_akun_pajakbeli 
    WHERE x.kode_entitas='${param1}'
   `;
  return dbEnt.query(selectSql);
};

const getEntitasUser = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT * FROM tb_users WHERE userid = '${param1}'
     `;
  return dbEnt.query(selectSql);
};

const getEntitasPusat = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT * FROM tb_m_cust_maping WHERE bisnis = '${param1}'
       `;
  return dbEnt.query(selectSql);
};
const getSatuan = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT DISTINCT satuan AS satuan FROM tb_m_item 
    WHERE IFNULL(satuan,"") <> "" AND kode_item = "${param1}" 
    UNION 
    SELECT DISTINCT satuan2 AS satuan FROM tb_m_item 
    WHERE IFNULL(satuan2,"") <> "" AND kode_item = "${param1}" 
    UNION 
    SELECT 
    DISTINCT satuan3 AS satuan 
    FROM tb_m_item 
    WHERE IFNULL(satuan3,"") <> "" AND kode_item = "${param1}" 
    ORDER BY satuan
   `;
  return dbEnt.query(selectSql);
};

const getAllEntitas = async () => {
  return dbPoolFasdbs
    .promise()
    .query(`select kodecabang as Kode, cabang as Cabang from tb_cabang where aktif="Y" order by kodecabang `);
};

const getDetailCabang = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    SELECT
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
    WHERE
    x.kode_entitas = "${param1}"
   `;

  return dbEnt.query(selectSql);
};

const getCustomerMapping = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT x.kode_cust,   x.kode_cust_pusat_cabang,
  x.kode_gudang_pusat_cabang,
  x.kode_dept_pembelian_cabang,
  x.kode_supp_cabang,
  x.kode_jual_cabang,
  x.kode_jual_antar_cabang,
  x.kode_kirim_pusat_cabang,
  a.kode_mu,x.kode_supp_cabang,x.kode_dept_pembelian_cabang, x.kode_kirim, x.kode_gudang, a.kode_mu, a.no_cust, a.kode_termin, a.harga_def, a.diskon_def, a.kode_pajak, concat( ifnull( a.alamat_kirim1, "" ), IF ( ifnull( a.alamat_kirim1, "" )= "", "", CHAR ( 13 )), ifnull( a.alamat_kirim2, "" ), IF ( ifnull( a.alamat_kirim2, "" )= "", "", CHAR ( 13 )), upper( ifnull( a.kota_kirim, "" )), IF ( ifnull( a.kota_kirim, "" )= "", "", CHAR ( 13 )), upper( ifnull( a.propinsi_kirim, "" )), IF ( ifnull( a.propinsi_kirim, "" )= "", "", CHAR ( 13 )), upper( ifnull( a.negara_kirim, "" )) ) AS alamat_kirim1, a.catatan, a.aktif, a.tipe, a.kelas, a.kode_akun_piutang, ak.nama_akun nama_akun_piutang, ak.no_akun no_akun_piutang, b.nama_relasi, b.alamat, concat( a.no_cust, "-", b.nama_relasi ) AS subledger, c.nama_termin, c.hari, c.persen, c.tempo, c.cod, d.kurs, d.kurs_pajak, e.nilai AS nilai_pajak, f.kode_sales, f.nama_sales, a.tipe, a.kode_akun_beban, a.beban_dikirim, a.beban_diambil FROM tb_m_cust_maping x LEFT OUTER JOIN tb_m_cust a ON a.kode_cust = x.kode_cust LEFT OUTER JOIN tb_m_akun ak ON ak.kode_akun = a.kode_akun_piutang LEFT OUTER JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi LEFT OUTER JOIN tb_m_termin c ON c.kode_termin = a.kode_termin LEFT OUTER JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu LEFT OUTER JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak LEFT JOIN tb_m_area ar ON ( ar.kode_area = a.kode_area ) LEFT OUTER JOIN tb_m_sales f ON f.kode_sales = ar.kode_sales WHERE x.kode_entitas = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getCekKoneksiCabang = async (ent) => {
  let status = false;
  const [results] = await dbPoolFasdbs
    .promise()
    .query(
      `SELECT kodecabang, cabang, keterangan, mysqldatabase, mysqlserver, mysqlport, mysqluser, mysqlpassword, mysqldatabase2, mysqlserver2, mysqlport2, mysqluser2, mysqlpassword2, aktif2, wagw_database, wagw_server, wagw_port, wagw_user, wagw_password, wagw_aktif, wagw_database2, wagw_server2, wagw_port2, wagw_user2, wagw_password2, wagw_aktif2, walog_database, walog_server, walog_port, walog_user, walog_password, walog_aktif, api_database, api_server, api_port, api_user, api_password FROM tb_cabang WHERE aktif = "Y" AND kodecabang = "${ent}"`,
    );

  if (results.length === 0) {
    throw new Error("Invalid 'ent' Cabang Value");
  }
  const dbCabang = mysql.createConnection({
    host: results[0].mysqlserver,
    port: results[0].mysqlport,
    user: results[0].mysqluser,
    password: results[0].mysqlpassword,
    database: results[0].mysqldatabase,
  });

  return new Promise((resolve, reject) => {
    dbCabang.connect((err) => {
      if (err) {
        console.error('Error connecting to the database:', err.message);
        resolve(false); // Return false jika terjadi error
      } else {
        console.log('Successfully connected to the database.');
        resolve(true); // Return true jika berhasil terhubung
      }
    });
  });
};
const sumFunction = (data, key) => {
  return data.reduce((sum, item) => {
    // Menghilangkan koma dari string dan mengubahnya menjadi angka
    const number = parseFloat(item[key].replace(/,/g, ''));
    return sum + number;
  }, 0);
};

const execCMD = async (connection, query, notes) => {
  const [result] = await connection.query(query);

  return result;
};
const getAllSatuan = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `select distinct satuan as satuan from tb_m_item where ifnull(satuan,"")<>"" union select distinct satuan2 as satuan from tb_m_item where ifnull(satuan2,"")<>"" union select distinct satuan3 as satuan from tb_m_item where ifnull(satuan3,"")<>"" order by satuan `;
  return dbEnt.query(selectSql);
};
const getListDaftarBank = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `select * from tb_m_bank order by nama_bank `;
  return dbEnt.query(selectSql);
};
const getListRekeningBank = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
  SELECT a.*,b.no_akun,b.nama_akun 
FROM tb_m_akun_bank a
LEFT JOIN tb_m_akun b ON b.kode_akun=a.kode_akun
WHERE a.aktif='Y' AND a.nama_bank='${param1}'
ORDER BY a.nama_bank,a.no_rekening
   `;
  return dbEnt.query(selectSql);
};
const getSettingAC = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
      SELECT m.*, 
       #================= Sales Order ====================
       a.no_cust, b.nama_relasi, a.harga_def,
       a.diskon_def, a.kode_pajak,
       CONCAT(IFNULL(a.alamat_kirim1,''),IF(IFNULL(a.alamat_kirim1,'')='','',CHAR(13)),
              IFNULL(a.alamat_kirim2,''),IF(IFNULL(a.alamat_kirim2,'')='','',CHAR(13)),
              UPPER(IFNULL(a.kota_kirim,'')),IF(IFNULL(a.kota_kirim,'')='','',CHAR(13)),
              UPPER(IFNULL(a.propinsi_kirim,'')),IF(IFNULL(a.propinsi_kirim,'')='','',CHAR(13)),
              UPPER(IFNULL(a.negara_kirim,''))
       ) AS alamat_kirim,
       a.aktif, a.tipe, a.kelas, 
       a.kode_relasi, a.kode_akun_piutang, a.kode_pajak,  
       a.kode_termin,c.nama_termin, c.hari, c.persen, c.tempo, c.cod,
       a.kode_mu, d.kurs, d.kurs_pajak, a.beban_dikirim, a.beban_diambil, 
       e.kode_akun_pajakjual, e.nilai AS nilai_pajak, 
       f.kode_sales,f.nama_sales,
       k.nama_kirim, k.kirim1, k.kirim2, k.kirim3, k.kirim4, k.biaya
FROM tb_setting_ac m
LEFT JOIN tb_m_cust a ON a.kode_cust=m.fdo_kode_cust       
LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
LEFT JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
LEFT JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
LEFT JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
LEFT JOIN tb_m_area ar ON ar.kode_area=a.kode_area
LEFT JOIN tb_m_sales f ON f.kode_sales = ar.kode_sales 
LEFT JOIN tb_m_areakirim k ON k.kode_kirim=m.fdo_kode_kirim  

WHERE m.kodecabang = "${ent}"
ORDER BY m.kodecabang
LIMIT 1

   `;
  return dbEnt.query(selectSql);
};
const getHargaKontrak = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setCollation = "SET collation_connection='latin1_general_ci'";
  const selectSql = `
SELECT IFNULL(a.harga_mu,0) AS harga_kontrak FROM tb_d_lpb a
LEFT OUTER JOIN tb_m_lpb b ON b.kode_lpb=a.kode_lpb
WHERE kode_item="${param1}" AND b.no_reff="${param2}" LIMIT 1
   `;
  return dbEnt.query(selectSql);
};
const getMasterGrupBarang = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
      SELECT nama_grp 
FROM tb_m_itemgrup
  WHERE 
   `;
  if (param1 !== 'all') {
    conditions.push(`nama_grp LIKE '%${param1}%'`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += `
    order by nama_grp limit 25`;
  return dbEnt.query(selectSql);
};
const getWA_Akunting = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `SELECT * FROM tb_wa_akunting WHERE kode IS NOT NULL LIMIT 1 `;
  return dbEnt.query(selectSql);
};

const getWA_GW_Server = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  const dbFas = await dbPoolFasdbs.promise();

  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        select 
  kodecabang,
  cabang,
  keterangan,
  wagw_database,
  wagw_server,
  wagw_server as wagw_serverwa,
  wagw_port,
  wagw_aktif,
  wagw_database2,
  wagw_server2,
  wagw_aktif2
from tb_cabang
where aktif="Y"
  and kodecabang= ${ent}
   `;
  return dbFas.query(selectSql);
};
const getHP2Cust = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        SELECT DISTINCT hp2 FROM (  
        SELECT r.hp2 FROM tb_m_cust m  
        LEFT JOIN tb_m_relasi r ON r.kode_relasi=m.kode_relasi  
        WHERE LENGTH(IFNULL(r.hp2,""))>9 AND m.kode_cust="${param1}"  
        UNION ALL  
        SELECT r.hp2 FROM tb_m_cust m  
        LEFT JOIN tb_d_relasi r ON r.kode_relasi=m.kode_relasi  
        WHERE LENGTH(IFNULL(r.hp2,""))>9 AND m.kode_cust="${param1}"  
        ) a;
   `;
  return dbEnt.query(selectSql);
};
const getCheckGVCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `SELECT kode_gudang, nama_gudang, aktif FROM tb_m_gudang WHERE nama_gudang LIKE "%langsung%" AND aktif = "Y" `;
  return dbEnt.query(selectSql);
};

const auditOtomatisSequelize = async (body, connection, uCode, kodeDokumen, transaction) => {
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
    await connection.query(auditQuery, {
      replacements: auditValue,
      transaction: transaction,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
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
const jurnalOtomatis = async (body, connection, uCode, jenis_DOKUMEN) => {
  try {
    const SqlQueryJurnal = `INSERT INTO tb_d_jurnal (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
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
      console.log('TEST');
      await connection.query(SqlQueryJurnal, jurnalValues);
      console.log('TEST');
    }
  } catch (error) {
    throw new Error(error);
  }
};
const jurnalOtomatisSequlize = async (body, connection, uCode, transaction) => {
  try {
    const SqlQueryJurnal = `INSERT INTO tb_d_jurnal (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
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

      await connection.query(SqlQueryJurnal, {
        replacements: jurnalValues,
        transaction: transaction,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const getSettingTele = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `select * from tb_setting_tele`;
  return dbEnt.query(selectSql);
};

const validasiJurnal = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setKodeAkun = `SET @kode_akun = "${params.param1}";`;
  const setKodeSubledger = `SET @kode_subledger = "${params.param2}";`;
  const setTanggal = `SET @tanggal = "${params.param3}";`;
  const setJumlahRp = `SET @jumlah_rp = ${params.param4};`;
  const selectSql = `SELECT *,
   saldo+@jumlah_rp AS saldo_akhir,
   IF(normal='Debet' AND saldo+@jumlah_rp>=0, 'Y',
   IF(normal='Debet' AND saldo+@jumlah_rp<0, 'N',
   IF(normal='Kredit' AND saldo+@jumlah_rp<=0, 'Y',
   IF(normal='Kredit' AND saldo+@jumlah_rp>0, 'N', 'N')))) AS valid
FROM (
SELECT kode_akun,no_akun,nama_akun,
       IF(normal='D','Debet','Kredit') AS normal,
       IF(@kode_subledger = '%%',
       udf_saldogl(kode_akun,@tanggal), 
       udf_saldosubledger(kode_akun,@kode_subledger,@tanggal)) AS saldo
FROM tb_m_akun
WHERE kode_akun=@kode_akun
LIMIT 1
) a;`;
  return dbEnt
    .query(setKodeAkun)
    .then(() => dbEnt.query(setKodeSubledger))
    .then(() => dbEnt.query(setTanggal))
    .then(() => dbEnt.query(setJumlahRp))
    .then(() => dbEnt.query(selectSql));
};

const getNamaRek = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = ` SELECT * FROM tb_d_cust_bank WHERE kode_cust = "${params.param1}" and aktif="Y" `;

  return dbEnt.query(selectSql);
};

const postPembatalanBKBM = async (body, connection) => {
  try {
    const query = `UPDATE tb_m_keuangan_master SET batal = 'Y', tgl_update = NOW(), userid = ? WHERE kode_dokumen = ?`;
    const values = [body.userid, body.kode_dokumen];
    const [result] = await connection.query(query, values);
    return result;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error('Error saving data:', error);
  }
};

const getCekNoDokumen = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const tableName = params.param1;
  const columnName = params.param2;
  const value = params.param3;

  const selectSql = `
        SELECT * FROM ${tableName} 
        WHERE ${columnName} = :value
  `;
  return dbEnt.query(selectSql, {
    replacements: { value },
  });
};

const UDFSaldoBalanceGLMU = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `select round(udf_saldobalanceglmu("${params.param1}","${params.param2} 23:59:59"),0) as balance `;
  const nappselect = `SELECT
    IFNULL( SUM( IF ( dokumen = "BK", jumlah_mu *- 1, jumlah_mu )), 0 ) AS napp 
  FROM
    tb_m_keuangan_master 
  WHERE
    ifnull( batal, "N" )= "N" 
    AND ( kode_akun_kredit = "${params.param1}" OR kode_akun_debet = "${params.param1}" ) 
    AND DATE ( tgl_dokumen )= "${params.param2}";`;

  const [balance] = await dbEnt.query(selectSql);
  const [napp] = await dbEnt.query(nappselect);
  return {
    balance: balance[0].balance,
    napp: napp[0].napp,
  };
};
const UDFSaldoBalanceGLMU2 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `select round(udf_saldoawalglmu("${params.param1}","${params.param2} 23:59:59"),0) as balance `;

  const [balance] = await dbEnt.query(selectSql);

  return {
    balance: balance[0].balance,
  };
};

const getCekLastNum = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  if (params.param3 == 0) {
    selectSql = `
        SELECT (a.no_dokumen) AS strnum FROM (SELECT kode_dokumen, no_dokumen, MAX(kode_dokumen) strnum FROM ${
          params.param1
        }  
        WHERE NOT LEFT(no_dokumen,1) REGEXP "^[a-z A-Z.]+$" ${params.param2 ? `AND dokumen = "${params.param2}"` : ''}
        GROUP BY 1 ) a 
        ORDER BY a.strnum DESC LIMIT 1 ;`;
  } else if (params.param3 == 1) {
    selectSql = `SELECT (a.no_${params.param2}) AS strnum FROM (SELECT kode_${params.param2}, no_${params.param2}, MAX(kode_${params.param2}) strnum FROM ${params.param1}  
WHERE  LEFT(no_${params.param2},2) = '${params.param4}' -- KODE_JUAL 
GROUP BY 1 ) a 
ORDER BY a.strnum DESC LIMIT 1
;`;
  }

  return dbEnt.query(selectSql);
};

const getBankeks = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setP = `SET @pph = "${params.param1}"`;
  const selectSql = `
  SELECT 
  CASE 
      WHEN :pph = "P" THEN bank_ppn 
      ELSE bank  
  END AS bank, 
  CASE 
      WHEN :pph = "P" THEN norek_ppn 
      ELSE norek  
  END AS no_rek, 
  CASE 
      WHEN :pph = "P" THEN nama_rek_ppn 
      ELSE nama_rek 
  END AS nama_rek 
  FROM tb_m_ekspedisi WHERE ekspedisi= :pVia  ;
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      pph: params.param1,
      pVia: params.param2,
    },
  });
};

const CekTglTransaksi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
        SELECT  tgl_transaksi FROM 
( SELECT DISTINCT CAST(tgl_transaksi AS DATE ) AS tgl_transaksi FROM tb_m_transaksi_bank
 WHERE  DATE_FORMAT(tgl_transaksi,'%Y-%m-%d' ) BETWEEN '${params.param1}' AND "${params.param2}"   
) AS tgl_transaksi ;
   `;
  return dbEnt.query(selectSql);
};

const ListNoRekCabang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select m.kodecabang,m.bank,m.norek,m.nama_rek from tb_cabang_rekening m 
                 where m.aktif="Y" 
                order by m.kodecabang,m.bank 
   `;
  return dbEnt.query(selectSql);
};

const ItemKustom = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select distinct upper(kustom${params.param1}) str from tb_m_item 
        where ifnull(kustom${params.param1},"")<>"" order by kustom${params.param1}
   `;
  return dbEnt.query(selectSql);
};

const quAksesPrint = async (ent, params) => {
  const selectSql = `Select * from tb_setting_printer WHERE kode_entitas = :entitas and kode_user = :kode_user and nama_form = :nama_form and nama_komponen = :nama_komponen ;`;

  return fasdbsConnection.query(selectSql, {
    replacements: {
      entitas: ent,
      kode_user: params.param1,
      nama_form: params.param2,
      nama_komponen: params.param3,
    },
  });
};

const quMemberHMS = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT * FROM tb_hms_member`;

  return dbEnt.query(selectSql);
};
const getPeminta = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select DISTINCT peminta from tb_m_pp order by peminta`;

  return dbEnt.query(selectSql);
};

const FilterLaporan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;
  if (params.param1 === 'PEMINTA') {
    selectSql = `select DISTINCT peminta from tb_m_pp order by peminta `;
  } else if (params.param1 === 'GRP') {
    selectSql = `select DISTINCT grp from tb_m_item order by grp; `;
  } else if (params.param1 === 'KELOMPOK') {
    selectSql = `select DISTINCT kustom10 from tb_m_item order by kustom10;`;
  } else if (params.param1 === 'ITEM') {
    selectSql = `select no_item,nama_item from tb_m_item order by nama_item; `;
  }
  return dbEnt.query(selectSql);
};
const getCheckOpname = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql = `#CEK OPNAME
SELECT a.*,
  i.no_item,i.nama_item,
  IF(IFNULL(i.kustom7,"")="" OR IFNULL(i.kustom7,"")<>"BESI","NON BESI","BESI") AS klasifikasi,
  LEFT(a.kode_opname,2) AS dok_opname,
  IF(a.applevel="9","Koreksi",
   IF(a.applevel="4","Disetujui",
    IF(a.applevel="0","Baru",CONCAT("Level ",a.applevel))
  )) AS status_app,
  IF(EXISTS(SELECT kode_dokumen FROM tb_timbang WHERE hitung="Y" AND kode_dokumen=a.kode_opname),"Y","N") AS timbang
FROM tb_opname a
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
WHERE a.jenis LIKE '%P%'
AND a.hasil = "Y"
AND a.jam_mulai BETWEEN (NOW() - INTERVAL 14 DAY) AND NOW()
AND a.kode_item = :kodeItem

ORDER BY a.tgl_opname
;`;
  return dbEnt.query(selectSql, {
    replacements: {
      kodeItem: params.param1,
    },
  });
};
const getPemilikBarang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select kodepemilik,nama_pemilik  
from tb_cabang_pemilik order by nama_pemilik
   `;
  return dbEnt.query(selectSql);
};
const Akun = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
  
        select distinct kode_akun,no_akun,nama_akun,header,aktif,tipe from tb_m_akun where aktif="Y" and header="N" 
order by nama_akun
   `;
  return dbEnt.query(selectSql);
};
const ListSupplierPabrik = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `SELECT DISTINCT r.nama_relasi FROM tb_m_mb b LEFT JOIN tb_m_supp s ON s.kode_supp=b.kode_supp LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi WHERE IFNULL(r.nama_relasi,"") <> "" ORDER BY r.nama_relasi`;
  return dbEnt.query(selectSql);
};
const getListAreaMembershipCustomer = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select distinct kode_area,area,lokasi from tb_m_area
        order by area 
   `;
  return dbEnt.query(selectSql);
};
const getSubArea = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select distinct kode_sub_area,subarea,sublokasi from tb_m_area_sub 
        where kode_area like :kode_area 
        order by subarea ;
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_area: params.param1 + '%',
    },
  });
};
const SettingModel8 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT *,
  IFNULL((SELECT shari_overdue FROM tb_setting_insentif
   WHERE tahun=YEAR(d) AND bulan=MONTH(d)),'65') AS shari_overdue2 
FROM (
SELECT *,ADDDATE(STR_TO_DATE(CONCAT(tahun,'-',bulan,'-1'), "%Y-%c-%e"), INTERVAL 2 MONTH) AS d
FROM tb_setting_insentif  
WHERE tahun = :tahun AND bulan = :bulan
) a`;

  return dbEnt.query(selectSql, {
    replacements: {
      tahun: params.param1,
      bulan: params.param2,
    },
  });
};

const getUserJabatan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT a.*,
      e.no_sales,e.nama_sales,b.kode_entitas 
    FROM tb_users b 
    LEFT JOIN tb_users_app a ON (a.kode_user=b.kode_user)
    LEFT JOIN tb_m_sales e ON (e.kode_sales=a.kode_sales)
    WHERE b.kode_user=:kode_jabatan`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_jabatan: params.param1,
    },
  });
}
module.exports = {
  getLoadGambarByName,
  getNU_sp_generatedokumen,
  getInfo,
  getDept,
  getListGudangForFilter,
  getListEkspedisi,
  get_ListBarang,
  get_ListViaPengiriman,
  getSp_GenerateUcode,
  getPreferensi,
  getKategori,
  getKelompok,
  getMerk,
  getNilaiPajak,
  getLoadImages,
  getAkunJurnal,
  getAkunJurnalbyID,
  postSimpanAudit,
  postSimpanTBImages,
  getKodeJual,
  getListCustSO,
  getQty2QtyStd,
  getSalesman,
  getCekSubledger,
  getListSubledger,
  getLoadFileGambar,
  getWilayah,
  getLoadFileGambarById,
  getAreaKirim,
  getTerbilang,
  delHapusFilePendukung,
  deleteFileFromFTP,
  getCekPlafondDebet,
  getCekBatasPembelian,
  cekGrpKelompok,
  getQTYSTOCKALL,
  getEntitasPajak,
  getUsersApp,
  getUsersMenu,
  getNonAktifCust,
  getTerminByNama,
  getTerminByTempo,
  getSaldoUangMukaJual,
  getDefaultWilayah,
  getCustTunai,
  getJurnalByKodeDokumen,
  getTerminByWhere,
  getAlamatPengiriman,
  getMasterAlasan,
  getCekHargaMinimal,
  backTime,
  patchUpdateHPPStandar,
  getGudangSuratJalan,
  getPajak,
  getKendaraanKirim,
  getPengemudi,
  getHargaMinimalStandar,
  getUsersAkses,
  getCekFakturWarkatOD,
  getIsCetak,
  getDefaultWilayahBpb,
  patchUpdateCetakPrinter,
  getMasterWilayah,
  getCekPlafondCustomer,
  getListSubledgerByKodeAkun,
  getListGudangPabrik,
  getKodeKerja,
  getRumusBerat,
  getScrappingHariLibur,
  postSimpanHariLibur,
  getHargaEkspedisi,
  getAppTime,
  getTbImages,
  getKaryawan,
  getCekSubledgerByAkunID,
  getCekTipeSubledger,
  getMasterDivisi,
  getSubledgerByKodeAkun,
  SQLAkunKasHutang,
  SQLAkunKas,
  SQLAkunMPpiJabatan,
  SQLAkunKasBank,
  SQLAkunTransaksiKas,
  SQLAkunSubledger,
  SQLAkunBiaya,
  SQLAkunInvestasi,
  SqlAkunPreferensi,
  SQLAkunPPI,
  SQLAkunTransaksiBkk,
  SQLAkunDBkkJabatan,
  SQLAkunDBkmJabatan,
  SQLAkunDBkmDefault,
  SQLAkunDPPIJabatan,
  SQLAkunPendapatan,
  SQLAkunBebanAnggaranAkun,
  SQLAkunMBkkJabatan,
  SQLAkunMBkmJabatan,
  getMU,
  cekSaldoBukuBesar,
  getCekKodeAkun,
  getListPPH,
  getSetting,
  getSupervisor,
  getSuppMapping,
  getEntitasUser,
  getEntitasPusat,
  getSatuan,
  getAllEntitas,
  getDetailCabang,
  getCustomerMapping,
  getCekKoneksiCabang,
  sumFunction,
  execCMD,
  getAllSatuan,
  getListDaftarBank,
  getListRekeningBank,
  getSettingAC,
  getHargaKontrak,
  getMasterGrupBarang,
  getWA_Akunting,
  getWA_GW_Server,
  getHP2Cust,
  getCheckGVCustomer,
  auditOtomatis,
  jurnalOtomatis,
  jurnalOtomatisSequlize,
  getSettingTele,
  validasiJurnal,
  getNamaRek,
  postPembatalanBKBM,
  getCekNoDokumen,
  UDFSaldoBalanceGLMU,
  UDFSaldoBalanceGLMU2,
  getCekLastNum,
  getSp_GenerateUcodeAudit,
  getBankeks,
  CekTglTransaksi,
  ListNoRekCabang,
  ItemKustom,
  quAksesPrint,
  quMemberHMS,
  getWilayahByKode,
  getPeminta,
  FilterLaporan,
  getCheckOpname,
  auditOtomatisSequelize,
  getNU_sp_generatedokumenSequlize,
  get_ListBarangFilter,
  getPemilikBarang,
  Akun,
  ListSupplierPabrik,
  getListAreaMembershipCustomer,
  getSubArea,
  SettingModel8,
  getSp_GenerateUcodePU,
  getSp_GenerateUcodeBK,
  getSp_GenerateUcodeAU,
  getSp_GenerateUcodeBM,
  getUserJabatan
};
