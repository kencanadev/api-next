const { createBranchDBPools } = require('../../../../config/fasdbs');
const moment = require('moment');
const { getCekKoneksiCabang } = require('../../global');
const { isOverPlafond } = require('../../../../lib');
const { initializeBranchConnections } = require('../../../../config/orm');
const redisClient = require('../../../../redisClient');
const GetFPBList = async (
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
) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  let selectSql = `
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
        CAST(CASE a.approval2
                WHEN 'Y' THEN 'Disetujui'
                WHEN 'N' THEN 'Ditolak'
                WHEN 'C' THEN 'Koreksi'
                ELSE 'Baru'
                END
            AS CHAR(10)) status_app2,   
        IF(IFNULL(e.btl,0)>0 AND approval<>'N','Y','N') AS status_batal
            
    FROM tb_m_fpb a
        LEFT OUTER JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
        LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
        LEFT OUTER JOIN tb_m_termin d ON d.kode_termin = a.kode_termin
        LEFT OUTER JOIN
        (SELECT kode_fpb,SUM(qty_batal) btl FROM tb_d_fpb GROUP BY kode_fpb) e ON e.kode_fpb=a.kode_fpb
        
    WHERE kontrak = "${param13}" AND
   `;

  // Kondisi yang ditambahkan
  if (param1 !== 'all') {
    conditions.push(`no_fpb LIKE '${param1}%'`);
  }
  if (param2 !== 'all') {
    conditions.push(`tgl_fpb BETWEEN "${param2}"`);
    if (param3 !== 'all' && param2 !== 'all') {
      conditions.push(`"${param3} 23:59:59"`);
    } else {
      conditions.push(`"${moment().format('YYYY-MM-DD')} 23:59:59"`);
    }
  }
  if (param4 !== 'all') {
    conditions.push(`tgl_berlaku BETWEEN "${param4}"`);
    if (param5 !== 'all' && param4 !== 'all') {
      conditions.push(`"${param5} 23:59:59"`);
    } else {
      conditions.push(`"${moment().format('YYYY-MM-DD')} 23:59:59"`);
    }
  }
  if (param6 !== 'all') {
    conditions.push(`tgl_kirim BETWEEN "${param6}"`);
    if (param7 !== 'all' && param6 !== 'all') {
      conditions.push(`"${param7} 23:59:59"`);
    } else {
      conditions.push(`"${moment().format('YYYY-MM-DD')} 23:59:59"`);
    }
  }
  if (param8 !== 'all') {
    conditions.push(`nama_relasi LIKE '${param8}%'`);
  }
  if (param9 !== 'all') {
    conditions.push(`status LIKE '${param9}%'`);
  }
  if (param10 !== 'all') {
    conditions.push(`kode_entitas LIKE '${param10}%'`);
  }
  if (param12 !== 'N') {
    conditions.push(`(ifnull(e.btl,0)>0 and approval<>'N')`);
  }
  if (param11 !== 'all') {
    conditions.push(`HAVING status_app LIKE '${param11}'`);
  }

  // Gabungkan kondisi ke dalam query
  if (conditions.length > 0) {
    console.log(conditions.length);
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // Query untuk semua record jika semua parameter adalah 'all'
  }

  selectSql += ` ORDER BY no_fpb DESC `;
  return dbEnt.query(selectSql);
};

const getDetailDokFPB = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    select a.*,
        b.no_item,
        udf_konversiqty(a.kode_item,a.sat_std,a.satuan,a.qty_sisa) as sisa,
        convert(b.berat*a.qty_std,decimal(18,4)) berat
    from tb_d_fpb a
        left outer join tb_m_item b on b.kode_item = a.kode_item

    where a.kode_fpb = "${param1}"
    order by a.id_fpb
   `;
  return dbEnt.query(selectSql);
};

const getMasterFPB = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `
    SELECT 
  a.*,
  b.diskon_def, b.kode_pajak, b.tipe tipe_supp, b.beban_dikirim, b.beban_diambil,
  c.nama_relasi, c.alamat,
  d.nama_termin, d.hari, d.persen, d.tempo,
  e.nilai AS nilai_pajak,
  ca.nama_cabang,f.nama_termin AS nama_termin_pusat
FROM tb_m_fpb a
LEFT JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
LEFT JOIN tb_m_termin d ON d.kode_termin=a.kode_termin
LEFT JOIN tb_m_pajak e ON e.kode_pajak=b.kode_pajak
LEFT JOIN tb_cabang ca ON ca.kodecabang=a.kodecabang
LEFT JOIN tb_m_termin f ON f.kode_termin=a.kode_termin_pusat
WHERE a.kode_fpb='${param1}'
       `;

  return dbEnt.query(selectSql);
};

const getDetailFPB = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `
    SELECT a.*,a.qty AS qty_sebelum,
       c.harga5, c.no_item, 
       #c.berat brt, 
       #cast(c.berat*a.qty_std as decimal(18,4)) berat,
       udf_berat_item(a.kode_item,0) AS brt,
       CAST(udf_berat_item(a.kode_item,0)*a.qty_std AS DECIMAL(18,4)) AS berat,     
       IFNULL(h.qty_sisa,j.qty_std)+IFNULL(a.qty_std,0) sisa,
       CONVERT(udf_konversiqty(a.kode_item,a.sat_std,a.satuan,
       CONVERT(a.qty_sisa,DECIMAL(18,4))),DECIMAL(18,4)) outstanding,
       d.nama_dept,
       e.no_kerja,
       e.nama_kerja,
       IFNULL(f.no_pp,i.no_so) no_pp,
       f.tgl_pp,
       c.grp, c.kustom10, c.status,
       CAST(0 AS DECIMAL(18,2)) stokhi,
       CAST(0 AS DECIMAL(18,2)) dijual, 
       CAST(0 AS DECIMAL(18,2)) dibeli,
       CAST(CASE a.tipe_booking 
              WHEN 'PO' THEN k.no_supp
              WHEN 'OS' THEN o.no_sp
              ELSE n.kode_gudang
       END
       AS CHAR(35)) no_booking,  
       CAST(CASE a.tipe_booking 
              WHEN 'PO' THEN l.nama_relasi
              WHEN 'OS' THEN q.nama_relasi
              ELSE n.nama_gudang
       END
       AS CHAR(40)) nama_booking,
        l.nama_relasi,
       m.kode_entitas   
FROM tb_d_fpb a
     LEFT JOIN tb_m_item c ON c.kode_item = a.kode_item
     LEFT JOIN tb_m_dept d ON d.kode_dept = a.kode_dept
     LEFT JOIN tb_m_kerja e ON e.kode_kerja = a.kode_kerja
     LEFT JOIN tb_m_pp f ON f.kode_pp = a.kode_pp
     LEFT JOIN tb_d_pp h ON h.kode_pp = a.kode_pp AND h.id_pp = a.id_pp
     LEFT JOIN tb_m_so i ON i.kode_so = a.kode_so
     LEFT JOIN tb_d_so j ON j.kode_so = a.kode_so AND j.id_so = a.id_so
     LEFT JOIN tb_m_supp k ON k.kode_supp = a.kode_booking
     LEFT JOIN tb_m_relasi l ON l.kode_relasi = k.kode_relasi  
     LEFT JOIN tb_m_fpb m ON m.kode_fpb = a.base_kode_fpb
     LEFT JOIN tb_m_gudang n ON n.kode_gudang = a.kode_booking
     LEFT JOIN tb_m_sp o ON o.kode_sp = a.kode_booking
     LEFT JOIN tb_m_supp p ON p.kode_supp = o.kode_supp
     LEFT JOIN tb_m_relasi q ON q.kode_relasi = p.kode_relasi  
WHERE a.kode_fpb = '${param1}'`;

  return dbEnt.query(selectSql);
};
const getListBarangFPB = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        cast(
        '' AS CHAR ( 25 )) diskon,
        cast( 0 AS DECIMAL ) potongan_mu,
        cast( 0 AS DECIMAL ) harga_akhir,
        a.kode_item,
        a.no_item,
        a.harga1,
        a.harga2,
        a.harga3,
        a.harga4,
        a.harga5,
        udf_berat_item ( a.kode_item, 0 ) AS berat,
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
        a.STATUS,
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
        a.kustom3,
        a.franco,
        a.tempo_supp,
        a.marginonly 
    FROM
        tb_m_item a 
    WHERE
        a.STATUS <> "Non Aktif" 
   `;
  return dbEnt.query(selectSql);
};
const getDaftarSO = async (ent, param1, param2, param3, param4, param5, param6) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    SELECT
    a.kode_so kode_dok,
    a.no_so no_dok,
    a.cara_kirim,
    DATE ( a.tgl_so ) tgl_dok,
    c.nama_relasi,
    trim( a.alamat_kirim ) alamat,
    e.nama_sales,
    a.tgl_dikirim,
    IF
    ( ifnull( kota_kirim, "" )= "", c.kota, b.kota_kirim ) kota_kirim,
    ifnull( round( i.tonase, 2 ), 0 ) tonase 
    FROM
    tb_m_so a
    LEFT OUTER JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
    LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
    LEFT JOIN tb_m_termin d ON ( d.kode_termin = a.kode_termin )
    LEFT JOIN tb_m_sales e ON ( e.kode_sales = a.kode_sales )
    LEFT OUTER JOIN (
    SELECT
        dso.kode_so,
        sum( dso.qty_sisa ) sisa_so,
        sum(
        ifnull( dso.qty_sisa, 0 )* ifnull( ido.berat, 0 )) AS tonase 
    FROM
        tb_d_so dso
        LEFT OUTER JOIN tb_m_item ido ON ido.kode_item = dso.kode_item 
    WHERE
        dso.qty_sisa > 0 
    GROUP BY
        dso.kode_so 
    ) i ON i.kode_so = a.kode_so
    LEFT JOIN ( SELECT DISTINCT kode_so FROM tb_d_so WHERE qty_sisa_po <> qty_std ) sox ON ( sox.kode_so = a.kode_so ) 
    WHERE
    b.aktif = "Y" 
    AND a.STATUS <> "Tertutup" 
    AND YEAR ( a.tgl_so )= ${moment().format('YYYY')} 
    AND a.tgl_so <= "${moment().format('YYYY-MM-DD')} 23:59:59" AND i.sisa_so > 0 
    AND a.cara_kirim IN ( "AP", "KP" ) 
    AND a.approval = "1" 
    AND ifnull( a.kirim_langsung, "N" )= "Y" 
    AND sox.kode_so IS NULL 
    ORDER BY
    a.no_so,
    a.tgl_so`;

  return dbEnt.query(selectSql);
};
const getReffSO = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    select * from tb_m_fpb where kode_entitas = '${param1}' and kode_so_cabang = '${param2}'`;

  return dbEnt.query(selectSql);
};
const getDetailSoCabang = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
      SELECT 
        a.*, 
        b.no_item, 
        b.grp, 
        b.tipe, 
        b.status, 
        b.berat as berat_item, 
        (a.qty_sisa) AS jml_mak, 
        d.tgl_so, 
        d.tgl_jatuh_tempo, 
        d.no_so, 
        e.kode_preorder,e.id_preorder 
      FROM 
        tb_d_so a 
        LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item 
        LEFT OUTER JOIN tb_m_so d ON d.kode_so=a.kode_so 
        LEFT OUTER JOIN tb_d_preorder e ON e.kode_so=a.kode_so AND e.id_so=a.id_so 
      WHERE 
        a.qty_sisa > 0 AND a.qty_sisa_po > 0
        AND a.kode_so = '${param1}'
    `;

  return dbEnt.query(selectSql);
};
const getItemPusat = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    select * from tb_m_item where no_item = '${param1}'
    `;
  return dbEnt.query(selectSql);
};

const getPoGroup = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    select kodegrup  
    from tb_cabang_grup
    order by kodegrup
   `;
  return dbEnt.query(selectSql);
};
const getPpnAtasNama = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    select kodecabang,nama_cabang  
from tb_cabang
order by nama_cabang
   `;
  return dbEnt.query(selectSql);
};

const getPoSupplier = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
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
    WHERE a.kelas <> "E" ORDER BY b.nama_relasi
   `;
  return dbEnt.query(selectSql);
};
const postSimpanFPB = async (body, dbEnt, pUcode) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    const SqlQueryHeader = `INSERT INTO tb_m_fpb ( kode_fpb, no_fpb, tgl_fpb, kode_supp, tgl_berlaku, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, approval, tgl_approval, kirim_langsung, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota, kode_entitas, kontrak, approval2, tgl_approval2, kirim_langsung_cabang, kode_so_cabang, no_so_cabang, alamat_kirim_cabang, status_export, keterangan_pusat, kodecabang, kodegrup, tgl_trxfpb, kode_termin_pusat, cara_kirim ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const headerValues = [
      pUcode,
      'no_fpb',
      'tgl_fpb',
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
      'kode_entitas',
      'kontrak',
      'approval2',
      'tgl_approval2',
      'kirim_langsung_cabang',
      'kode_so_cabang',
      'no_so_cabang',
      'alamat_kirim_cabang',
      'status_export',
      'keterangan_pusat',
      'kodecabang',
      'kodegrup',
      'tgl_trxfpb',
      'kode_termin_pusat',
      'cara_kirim',
    ];

    const headerValuesMapped = headerValues.map((a) => {
      if (a === pUcode) {
        return pUcode;
      } else {
        return body[a] !== undefined ? body[a] : null;
      }
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    for (const detail of body.detail) {
      const SqlQueryDetail = `INSERT INTO tb_d_fpb ( kode_fpb, id_fpb, kode_pp, id_pp, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, harga_jual_mu, harga_beli_mu, base_kode_fpb, base_id_fpb, tipe_booking, kode_booking, id_booking, export, kodecabang, kodegrup, kode_preorder, id_preorder ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;

      const detailValues = [
        pUcode,
        'id_fpb',
        'kode_pp',
        'id_pp',
        'kode_so',
        'id_so',
        'kode_item',
        'diskripsi',
        'satuan',
        'qty',
        'sat_std',
        'qty_std',
        'qty_sisa',
        'qty_batal',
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
        'kode_dept',
        'kode_kerja',
        'harga_jual_mu',
        'harga_beli_mu',
        'base_kode_fpb',
        'base_id_fpb',
        'tipe_booking',
        'kode_booking',
        'id_booking',
        'export',
        'kodecabang',
        'kodegrup',
        'kode_preorder',
        'id_preorder',
      ];

      const detailValuesMapped = detailValues.map((a) => {
        if (a === pUcode) {
          return pUcode;
        } else {
          return detail[a] !== undefined ? detail[a] : null;
        }
      });

      const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

      if (!detailResult) {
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

const getCekQuantityMaksimum = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setCollation = `SET Collation_Connection = "latin1_general_ci";`;
  const setGRP = `SET @grp = "${param1}";`;
  const setKelompok = `SET @kelompok = "${param2}";`;
  const setTgl = `SET @tgl = "${param3}";`;
  const setB = `SET @b =(
    SELECT
        rata_bulan 
    FROM
        tb_m_insentif 
    WHERE
        grp_item = @grp 
        AND kel_item = @kelompok 
        AND tanggal <= @tgl 
    ORDER BY
        tanggal DESC 
        LIMIT 1 
    );`;
  const setK = `SET @k =(
    SELECT
        rata_kali 
    FROM
        tb_m_insentif 
    WHERE
        grp_item = @grp 
        AND kel_item = @kelompok 
        AND tanggal <= @tgl 
    ORDER BY
        tanggal DESC 
        LIMIT 1 
    );`;
  const selectSql = `
    SELECT
    CAST(
        IFNULL(
        IFNULL( SUM( IFNULL( a.qty_std, 0 )* IFNULL( a.hpp, 0 ))/ @b, 0 )* @k,
        0 
        ) AS DECIMAL ( 18, 2 )) AS q 
    FROM
    tb_d_fj a
    LEFT JOIN tb_m_fj b ON b.kode_fj = a.kode_fj
    LEFT JOIN tb_m_item c ON c.kode_item = a.kode_item 
    WHERE
    c.grp = @grp 
    AND c.kustom10 = @kelompok 
    AND b.tgl_fj BETWEEN DATE (
    ADDDATE( @tgl, INTERVAL IFNULL( @b, 0 )*- 1 DAY )) 
    AND @tgl  
   `;

  return dbEnt
    .query(setCollation)
    .then(() => dbEnt.query(setGRP))
    .then(() => dbEnt.query(setKelompok))
    .then(() => dbEnt.query(setTgl))
    .then(() => dbEnt.query(setB))
    .then(() => dbEnt.query(setK))
    .then(() => dbEnt.query(selectSql));
};

const patchUpdateFPB = async (body, dbEnt) => {
  let connection;
  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();
    // Delete from tb_item
    // Delete from tb_rekening
    const sqlDeleteDetail = `DELETE FROM tb_d_fpb WHERE kode_fpb = ?`;
    const deleteResultSqlQuDetail = await connection.query(sqlDeleteDetail, [body.kode_fpb]);
    if (!deleteResultSqlQuDetail) {
      throw new Error('Gagal menghapus detail');
    }

    // SQL Queries
    const sqlQuMFPB = `UPDATE tb_m_fpb SET no_fpb = ?, tgl_fpb = ?, kode_supp = ?, tgl_berlaku = ?, tgl_kirim = ?, alamat_kirim = ?, via = ?, fob = ?, kode_termin = ?, kode_mu = ?, kurs = ?, kurs_pajak = ?, kena_pajak = ?, total_mu = ?, diskon_dok = ?, diskon_dok_mu = ?, total_diskon_mu = ?, total_pajak_mu = ?, kirim_mu = ?, netto_mu = ?, total_rp = ?, diskon_dok_rp = ?, total_diskon_rp = ?, total_pajak_rp = ?, kirim_rp = ?, netto_rp = ?, total_berat = ?, keterangan = ?, status = ?, userid = ?, tgl_update = ?, approval = ?, tgl_approval = ?, kirim_langsung = ?, status_kirim = ?, no_sjpabrik = ?, tgl_sjpabrik = ?, tgl_sjfax = ?, nota = ?, kode_entitas = ?, kontrak = ?, approval2 = ?, tgl_approval2 = ?, kirim_langsung_cabang = ?, kode_so_cabang = ?, no_so_cabang = ?, alamat_kirim_cabang = ?, status_export = ?, keterangan_pusat = ?, kodecabang = ?, kodegrup = ?, tgl_trxfpb = ?, kode_termin_pusat = ?, cara_kirim = ? WHERE kode_fpb = ?`;

    const SqlQueryDetail = `INSERT INTO tb_d_fpb ( kode_fpb, id_fpb, kode_pp, id_pp, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, harga_jual_mu, harga_beli_mu, base_kode_fpb, base_id_fpb, tipe_booking, kode_booking, id_booking, export, kodecabang, kodegrup, kode_preorder, id_preorder ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    // Values
    const sqlQuMFPBValue = [
      body.no_fpb,
      body.tgl_fpb,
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
      body.kode_entitas,
      body.kontrak,
      body.approval2,
      body.tgl_approval2,
      body.kirim_langsung_cabang,
      body.kode_so_cabang,
      body.no_so_cabang,
      body.alamat_kirim_cabang,
      body.status_export,
      body.keterangan_pusat,
      body.kodecabang,
      body.kodegrup,
      body.tgl_trxfpb,
      body.kode_termin_pusat,
      body.cara_kirim,
      body.kode_fpb,
    ];
    // query queries
    const sqlQuSupResult = await connection.query(sqlQuMFPB, sqlQuMFPBValue);

    if (!sqlQuSupResult) throw new Error('Gagal menyimpan Detail Customer');
    for (const detail of body.detail) {
      const detailValues = [
        body.kode_fpb,
        detail.id_fpb,
        detail.kode_pp,
        detail.id_pp,
        detail.kode_so,
        detail.id_so,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.qty_batal,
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
        detail.kode_dept,
        detail.kode_kerja,
        detail.harga_jual_mu,
        detail.harga_beli_mu,
        detail.base_kode_fpb,
        detail.base_id_fpb,
        detail.tipe_booking,
        detail.kode_booking,
        detail.id_booking,
        detail.export,
        detail.kodecabang,
        detail.kodegrup,
        detail.kode_preorder,
        detail.id_preorder,
      ];

      const detailResult = await connection.query(SqlQueryDetail, detailValues);

      if (!detailResult) {
        throw new Error('Gagal menyimpan detail');
      }
    }
    // Commit transaction if all queries are successful
    await connection.commit();
    return sqlQuSupResult;
  } catch (error) {
    // Rollback transaction if any query fails
    if (connection) await connection.rollback();
    throw error;
  } finally {
    // Always release connection after transaction is complete
    if (connection) connection.release();
  }
};
const getPoOutstanding = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT m.no_sp, m.tgl_sp, r.nama_relasi, m.tgl_kirim, IFNULL( SUM( IFNULL( d.qty_sisa, 0 )), 0 )- IFNULL( a.qty_fpb_po, 0 )- IFNULL( b.qty_fpb_os, 0 ) AS stok, d.id_sp, d.kode_sp FROM tb_d_sp d LEFT JOIN tb_m_sp m ON m.kode_sp = d.kode_sp LEFT JOIN tb_m_supp s ON s.kode_supp = m.kode_supp LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi LEFT OUTER JOIN ( SELECT d.kode_item, d.export, d.tipe_booking, d.kode_booking, SUM( IF ( d.tipe_booking = 'po', IFNULL( d.qty_std, 0 ), 0 )) AS qty_fpb_po FROM tb_d_fpb d WHERE ( d.export = 'N' ) GROUP BY d.kode_item, d.kode_booking ) a ON a.kode_item = d.kode_item AND a.kode_booking = m.kode_supp LEFT OUTER JOIN ( SELECT d.kode_item, d.export, d.tipe_booking, d.kode_booking, SUM( IF ( d.tipe_booking = 'OS', IFNULL( d.qty_std, 0 ), 0 )) AS qty_fpb_os FROM tb_d_fpb d WHERE ( d.export = 'N' ) GROUP BY d.kode_item, d.kode_booking ) b ON b.kode_item = d.kode_item AND b.kode_booking = d.kode_sp WHERE d.qty_sisa > 0 AND m.approval = "Y" AND m.kirim_langsung <> "Y" AND m.tgl_sp <= NOW() AND d.kode_item ="${param1}" GROUP BY m.kode_sp, d.id_sp
   `;
  return dbEnt.query(selectSql);
};

const getListStokGudang = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setKodeItem = `SET @kodeitem="${param1}";`;
  const setTglAwal = `SET @awal=(SELECT ADDDATE(DATE(akhir), INTERVAL 1 DAY)
           FROM tb_periode WHERE periode=udf_getperiode(NOW()));`;
  const setTglAkhir = `SET @akhir=(SELECT NOW());`;
  const selectSql = `
    SELECT
    *,
    IF
    ( stok > 0, udf_umurstok ( kode_item, kode_gudang, stok ), 0 ) AS hari 
    FROM
    (
    SELECT
        j.kode_gudang,
        j.nama_gudang,
        i.kode_item,
        i.no_item,
        i.nama_item,
        IFNULL((
        SELECT
            IFNULL( SUM( a.awal ), 0 )+ IFNULL( SUM( a.pb ), 0 )+ IFNULL( SUM( a.psb ), 0 )+ IFNULL( SUM( a.kb ), 0 )+ IFNULL( SUM( a.mb ), 0 )+ IFNULL( SUM( a.tb ), 0 )+ IFNULL( SUM( a.sj ), 0 )+ IFNULL( SUM( a.rbb ), 0 )+ IFNULL( SUM( a.ps ), 0 ) 
        FROM
            tb_stok a 
        WHERE
            a.kode_item = i.kode_item 
            AND a.kode_gudang = j.kode_gudang 
            AND a.periode = udf_getperiode (
            NOW())),
        0 
        ) + IFNULL( pb.pb, 0 ) + IFNULL( psb.psb, 0 ) + IFNULL( tb.tb, 0 ) + IFNULL( ps.ps, 0 ) + IFNULL( mb.mb, 0 ) - IFNULL( kb.kb, 0 ) - IFNULL( mpb.mpb, 0 ) - IFNULL( mbn.mbn, 0 ) - IFNULL( sj.sj, 0 ) - IFNULL( x.qty_fpb_st, 0 ) AS stok 
    FROM
        tb_m_item i
        LEFT JOIN tb_m_gudang j ON j.aktif = 'Y'
        LEFT OUTER JOIN (
        SELECT
        m.kode_gudang,
        d.kode_item,
        SUM(
        IFNULL( d.qty_std, 0 )) AS pb 
        FROM
        tb_d_lpb d
        LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb 
        WHERE
        ( m.tgl_lpb BETWEEN @awal AND @akhir ) 
        GROUP BY
        m.kode_gudang,
        d.kode_item 
        ) pb ON pb.kode_gudang = j.kode_gudang 
        AND pb.kode_item = i.kode_item
        LEFT OUTER JOIN (
        SELECT
        m.kode_gudang,
        d.kode_item,
        SUM(
        IFNULL( d.qty_std, 0 )) AS psb 
        FROM
        tb_d_lpsb d
        LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb 
        WHERE
        ( m.tgl_lpsb BETWEEN @awal AND @akhir ) 
        GROUP BY
        m.kode_gudang,
        d.kode_item 
        ) psb ON psb.kode_gudang = j.kode_gudang 
        AND psb.kode_item = i.kode_item
        LEFT OUTER JOIN (
        SELECT
        m.kode_gudang,
        d.kode_item,
        SUM(
        IFNULL( d.qty_std, 0 )) AS kb 
        FROM
        tb_d_lkb d
        LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb 
        WHERE
        ( m.tgl_lkb BETWEEN @awal AND @akhir ) 
        GROUP BY
        m.kode_gudang,
        d.kode_item 
        ) kb ON kb.kode_gudang = j.kode_gudang 
        AND kb.kode_item = i.kode_item
        LEFT OUTER JOIN (
        SELECT
        m.kode_gudang,
        d.kode_item,
        SUM(
        IFNULL( d.qty_std, 0 )) AS tb 
        FROM
        tb_d_ttb d
        LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb 
        WHERE
        ( m.tgl_ttb BETWEEN @awal AND @akhir ) 
        GROUP BY
        m.kode_gudang,
        d.kode_item 
        ) tb ON tb.kode_gudang = j.kode_gudang 
        AND tb.kode_item = i.kode_item
        LEFT OUTER JOIN (
        SELECT
        m.kode_gudang,
        d.kode_item,
        SUM(
        IFNULL( d.qty_std, 0 )) AS ps 
        FROM
        tb_d_ps d
        LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps 
        WHERE
        ( m.tgl_ps BETWEEN @awal AND @akhir ) 
        GROUP BY
        m.kode_gudang,
        d.kode_item 
        ) ps ON ps.kode_gudang = j.kode_gudang 
        AND ps.kode_item = i.kode_item
        LEFT OUTER JOIN (
        SELECT
        m.kode_gudang,
        d.kode_item,
        SUM(
        IFNULL( d.qty_std, 0 )) AS mpb 
        FROM
        tb_d_mpb d
        LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb 
        WHERE
        ( m.tgl_mpb BETWEEN @awal AND @akhir ) 
        GROUP BY
        m.kode_gudang,
        d.kode_item 
        ) mpb ON mpb.kode_gudang = j.kode_gudang 
        AND mpb.kode_item = i.kode_item
        LEFT OUTER JOIN (
        SELECT
        m.kode_tujuan,
        d.kode_item,
        SUM(
        IFNULL( d.qty_std, 0 )) AS mb 
        FROM
        tb_d_mb d
        LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
        LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang = m.kode_tujuan 
        WHERE
        ( m.tgl_mb BETWEEN @awal AND @akhir ) 
        GROUP BY
        m.kode_tujuan,
        d.kode_item 
        ) mb ON mb.kode_tujuan = j.kode_gudang 
        AND mb.kode_item = i.kode_item
        LEFT OUTER JOIN (
        SELECT
        m.kode_gudang,
        d.kode_item,
        SUM(
        IFNULL( d.qty_std, 0 )) AS mbn 
        FROM
        tb_d_mb d
        LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb 
        WHERE
        ( m.tgl_mb BETWEEN @awal AND @akhir ) 
        GROUP BY
        m.kode_gudang,
        d.kode_item 
        ) mbn ON mbn.kode_gudang = j.kode_gudang 
        AND mbn.kode_item = i.kode_item
        LEFT OUTER JOIN (
        SELECT
        m.kode_gudang,
        d.kode_item,
        SUM(
        IFNULL( d.qty_std, 0 )) AS sj 
        FROM
        tb_d_sj d
        LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj 
        WHERE
        ( m.tgl_sj BETWEEN @awal AND @akhir ) 
        GROUP BY
        m.kode_gudang,
        d.kode_item 
        ) sj ON sj.kode_gudang = j.kode_gudang 
        AND sj.kode_item = i.kode_item
        LEFT OUTER JOIN (
        SELECT
        a.kode_item,
        a.export,
        a.tipe_booking,
        a.kode_booking,
        SUM(
        IF
        ( a.tipe_booking = 'ST', IFNULL( a.qty_std, 0 ), 0 )) AS qty_fpb_st 
        FROM
        tb_d_fpb a 
        WHERE
        ( a.export = 'N' ) 
        GROUP BY
        a.kode_item,
        a.kode_booking 
        ) X ON x.kode_item = i.kode_item 
        AND x.kode_booking = j.kode_gudang 
    WHERE
        i.kode_item = @kodeitem 
        AND j.jenis = 'i' 
    HAVING
    stok <> 0 
    ) a`;
  return dbEnt
    .query(setKodeItem)
    .then(() => dbEnt.query(setTglAwal))
    .then(() => dbEnt.query(setTglAkhir))
    .then(() => dbEnt.query(selectSql));
};

const getApprovalPusatFPB = async (body, dbEnt, connectionCabang, mergedUcode) => {
  let connection;
  let connectionEntCabang;
  try {
    connection = await dbEnt.getConnection();
    connectionEntCabang = await connectionCabang.getConnection();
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
    await connectionEntCabang.beginTransaction();
    // Proses Insert Pusat
    // Query SO
    const quInsertSOPusat = `INSERT INTO tb_m_so ( kode_so, no_so, tgl_so, no_reff, kode_sales, kode_cust, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, tutup, keterangan, status, approval, tgl_approval, userid, tgl_update, tgl_jatuh_tempo, tgl_BPB, tgl_dikirim, kirim_langsung, cara_kirim, kode_kirim, kode_jual, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const queryInsertDetailSOPusat = `INSERT INTO tb_d_so ( kode_so, id_so, kode_fpb, id_fpb, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, qty_sisa_po, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quInsertPO = `INSERT INTO tb_m_sp ( kode_sp, no_sp, tgl_sp, kode_supp, tgl_berlaku, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, approval, tgl_approval, kirim_langsung, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quInsertDetailPO = `INSERT INTO tb_d_sp ( kode_sp, id_sp, kode_pp, id_pp, kode_so, id_so, kode_fpb, id_fpb, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, kontrak, kodegrup, kodecabang, kodepemilik, harga_cabang ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quInsertMBPusat = `INSERT INTO tb_m_mb ( kode_mb, no_mb, tgl_mb, tgl_valuta, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, STATUS, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quInsertDetailMBPusat = `INSERT INTO tb_d_mb ( kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, berat, hpp, no_kontrak ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quInsertPP = `INSERT INTO tb_m_pp ( kode_pp, no_pp, tgl_pp, dokumen, peminta, kode_dept, keterangan, status, userid, tgl_update, approval, tgl_approval ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quInsertDetailPP = `INSERT INTO tb_d_PP ( kode_pp, id_pp, id, id_ket, stok, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, tgl_butuh ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
    const quInsertAudit = `INSERT INTO tb_audit (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quFPB = `UPDATE tb_m_fpb SET no_fpb = ?, tgl_fpb = ?, kode_supp = ?, tgl_berlaku = ?, tgl_kirim = ?, alamat_kirim = ?, via = ?, fob = ?, kode_termin = ?, kode_mu = ?, kurs = ?, kurs_pajak = ?, kena_pajak = ?, total_mu = ?, diskon_dok = ?, diskon_dok_mu = ?, total_diskon_mu = ?, total_pajak_mu = ?, kirim_mu = ?, netto_mu = ?, total_rp = ?, diskon_dok_rp = ?, total_diskon_rp = ?, total_pajak_rp = ?, kirim_rp = ?, netto_rp = ?, total_berat = ?, keterangan = ?, status = ?, userid = ?, tgl_update = ?, approval = ?, tgl_approval = ?, kirim_langsung = ?, status_kirim = ?, no_sjpabrik = ?, tgl_sjpabrik = ?, tgl_sjfax = ?, nota = ?, kode_entitas = ?, kontrak = ?, approval2 = ?, tgl_approval2 = ?, kirim_langsung_cabang = ?, kode_so_cabang = ?, no_so_cabang = ?, alamat_kirim_cabang = ?, status_export = ?, keterangan_pusat = ?, kodecabang = ?, kodegrup = ?, tgl_trxfpb = ?, kode_termin_pusat = ?, cara_kirim = ? WHERE kode_fpb = ?`;
    const quDeleteDetailFPB = `DELETE FROM tb_d_fpb WHERE kode_fpb = ?`;
    const quUpdateDetailFPB = `INSERT INTO tb_d_fpb ( kode_fpb, id_fpb, kode_pp, id_pp, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, harga_jual_mu, harga_beli_mu, base_kode_fpb, base_id_fpb, tipe_booking, kode_booking, id_booking, export, kodecabang, kodegrup, kode_preorder, id_preorder ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Y', ?, ?, ?, ? )`;
    const querySelectMasterFPB = `SELECT netto_mu FROM tb_m_fpb WHERE kode_fpb = ?`;

    const [masterFPB] = await connection.query(querySelectMasterFPB, [body.kode_fpb]);
    const isPlafondOver = await isOverPlafond(
      body.entitas,
      body.pusat.so.kode_cust,
      mergedUcode['pUcodeAuditSOPusat'],
      masterFPB[0].netto_mu,
    );
    if (isPlafondOver.status) {
      throw new Error(isPlafondOver.message);
    }
    const quInsertSOPusatValue = [
      mergedUcode['pUcodeSOPusat'],
      body.pusat.so.no_so,
      body.pusat.so.tgl_so,
      body.pusat.so.no_reff,
      body.pusat.so.kode_sales,
      body.pusat.so.kode_cust,
      body.pusat.so.alamat_kirim,
      body.pusat.so.via,
      body.pusat.so.fob,
      body.pusat.so.kode_termin,
      body.pusat.so.kode_mu,
      body.pusat.so.kurs,
      body.pusat.so.kurs_pajak,
      body.pusat.so.kena_pajak,
      body.pusat.so.diskon_dok,
      body.pusat.so.total_mu,
      body.pusat.so.diskon_dok_mu,
      body.pusat.so.total_diskon_mu,
      body.pusat.so.total_pajak_mu,
      body.pusat.so.kirim_mu,
      body.pusat.so.netto_mu,
      body.pusat.so.total_rp,
      body.pusat.so.diskon_dok_rp,
      body.pusat.so.total_diskon_rp,
      body.pusat.so.total_pajak_rp,
      body.pusat.so.kirim_rp,
      body.pusat.so.netto_rp,
      body.pusat.so.total_berat,
      body.pusat.so.tutup,
      body.pusat.so.keterangan,
      body.pusat.so.status,
      body.pusat.so.approval,
      body.pusat.so.tgl_approval,
      body.pusat.so.userid,
      body.pusat.so.tgl_update,
      body.pusat.so.tgl_jatuh_tempo,
      body.pusat.so.tgl_bpb,
      body.pusat.so.tgl_dikirim,
      body.pusat.so.kirim_langsung,
      body.pusat.so.cara_kirim,
      body.pusat.so.kode_kirim,
      body.pusat.so.kode_jual,
      body.pusat.so.status_kirim,
      body.pusat.so.no_sjpabrik,
      body.pusat.so.tgl_sjpabrik,
      body.pusat.so.tgl_sjfax,
      body.pusat.so.nota,
    ];

    const quInsertSOPusatResult = await connection.query(quInsertSOPusat, quInsertSOPusatValue);
    if (!quInsertSOPusatResult) throw new Error('Gagal menyimpan SO Pusat');
    const quInsertAuditSOPusatValue = [
      mergedUcode['pUcodeAuditSOPusat'],
      body.pusat.so.audit.dokumen,
      mergedUcode['pUcodeSOPusat'],
      body.pusat.so.audit.no_dokumen,
      body.pusat.so.audit.tanggal,
      body.pusat.so.audit.proses,
      body.pusat.so.audit.diskripsi,
      body.pusat.so.audit.userid,
      body.pusat.so.audit.system_user,
      body.pusat.so.audit.system_ip,
      body.pusat.so.audit.system_mac,
    ];
    const quInsertAuditSOPusatResult = await connection.query(quInsertAudit, quInsertAuditSOPusatValue);
    if (!quInsertAuditSOPusatResult) throw new Error('Gagal menyimpan Audit SO Pusat');
    for (detail of body.pusat.so.detail) {
      const quInsertDetailSOPusatValue = [
        mergedUcode['pUcodeSOPusat'],
        detail.id_so,
        detail.kode_fpb,
        detail.id_fpb,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.qty_batal,
        detail.qty_sisa_po,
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
      ];
      // TODO: uncomment this code when you want to insert data to database
      const quInsertDetailSOPusatResult = await connection.query(queryInsertDetailSOPusat, quInsertDetailSOPusatValue);
      if (!quInsertDetailSOPusatResult) throw new Error('Gagal menyimpan Detail SO Pusat');
    }
    if (body.pusat.pp) {
      const quInsertPPPembeliValue = [
        mergedUcode['pUcodePPPusat'],
        body.pembeli.pp.no_pp,
        body.pembeli.pp.tgl_pp,
        body.pembeli.pp.dokumen,
        body.pembeli.pp.peminta,
        body.pembeli.pp.kode_dept,
        body.pembeli.pp.keterangan,
        body.pembeli.pp.status,
        body.pembeli.pp.userid,
        body.pembeli.pp.tgl_update,
        body.pembeli.pp.approval,
        body.pembeli.pp.tgl_approval,
      ];
      // TODO: uncomment this code when you want to insert data to database
      const quInsertPPPembeliResult = await connection.query(quInsertPP, quInsertPPPembeliValue);
      if (!quInsertPPPembeliResult) throw new Error('Gagal menyimpan PP Pembeli');
      // Insert Audit PP Pusat
      const quInsertAuditPPPusatValue = [
        mergedUcode['pUcodeAuditPPPusat'],
        body.pusat.so.audit.dokumen,
        mergedUcode['pUcodePPPusat'],
        body.pusat.so.audit.no_dokumen,
        body.pusat.so.audit.tanggal,
        body.pusat.so.audit.proses,
        body.pusat.so.audit.diskripsi,
        body.pusat.so.audit.userid,
        body.pusat.so.audit.system_user,
        body.pusat.so.audit.system_ip,
        body.pusat.so.audit.system_mac,
      ];
      // TODO:
      const quInsertAuditPPPusatResult = await connection.query(quInsertAudit, quInsertAuditPPPusatValue);
      if (!quInsertAuditPPPusatResult) throw new Error('Gagal menyimpan Audit PP Pusat');
      for (detail of body.pembeli.pp.detail) {
        const quInsertDetailPPPembeliValue = [
          mergedUcode['pUcodePPPusat'],
          detail.id_pp,
          detail.id,
          detail.id_ket,
          detail.stok,
          detail.kode_item,
          detail.diskripsi,
          detail.satuan,
          detail.qty,
          detail.sat_std,
          detail.qty_std,
          detail.qty_sisa,
          detail.qty_batal,
          detail.tgl_butuh,
        ];
        // TODO: uncomment this code when you want to insert data to database
        const quInsertDetailPPPembeliResult = await connectionEntCabang.query(
          quInsertDetailPP,
          quInsertDetailPPPembeliValue,
        );
        if (!quInsertDetailPPPembeliResult) throw new Error('Gagal menyimpan Detail PP Pusat');
      }
    }
    if (body.pusat.po) {
      const quInsertPOPusatValue = [
        mergedUcode['pUcodePOPusat'],
        body.pusat.po.no_sp,
        body.pusat.po.tgl_sp,
        body.pusat.po.kode_supp,
        body.pusat.po.tgl_berlaku,
        body.pusat.po.tgl_kirim,
        body.pusat.po.alamat_kirim,
        body.pusat.po.via,
        body.pusat.po.fob,
        body.pusat.po.kode_termin,
        body.pusat.po.kode_mu,
        body.pusat.po.kurs,
        body.pusat.po.kurs_pajak,
        body.pusat.po.kena_pajak,
        body.pusat.po.total_mu,
        body.pusat.po.diskon_dok,
        body.pusat.po.diskon_dok_mu,
        body.pusat.po.total_diskon_mu,
        body.pusat.po.total_pajak_mu,
        body.pusat.po.kirim_mu,
        body.pusat.po.netto_mu,
        body.pusat.po.total_rp,
        body.pusat.po.diskon_dok_rp,
        body.pusat.po.total_diskon_rp,
        body.pusat.po.total_pajak_rp,
        body.pusat.po.kirim_rp,
        body.pusat.po.netto_rp,
        body.pusat.po.total_berat,
        body.pusat.po.keterangan,
        body.pusat.po.status,
        body.pusat.po.userid,
        body.pusat.po.tgl_update,
        body.pusat.po.approval,
        body.pusat.po.tgl_approval,
        body.pusat.po.kirim_langsung,
        body.pusat.po.status_kirim,
        body.pusat.po.no_sjpabrik,
        body.pusat.po.tgl_sjpabrik,
        body.pusat.po.tgl_sjfax,
        body.pusat.po.nota,
      ];
      // TODO: uncomment this code when you want to insert data to database
      const quInsertPOPusatResult = await connection.query(quInsertPO, quInsertPOPusatValue);
      if (!quInsertPOPusatResult) throw new Error('Gagal menyimpan PO Pusat');
      // Insert Audit PO Pusat
      const quInsertAuditPOPusatValue = [
        mergedUcode['pUcodeAuditPOPusat'],
        body.pusat.so.audit.dokumen,
        mergedUcode['pUcodePOPusat'],
        body.pusat.so.audit.no_dokumen,
        body.pusat.so.audit.tanggal,
        body.pusat.so.audit.proses,
        body.pusat.so.audit.diskripsi,
        body.pusat.so.audit.userid,
        body.pusat.so.audit.system_user,
        body.pusat.so.audit.system_ip,
        body.pusat.so.audit.system_mac,
      ];
      // TODO:
      const quInsertAuditPOPusatResult = await connection.query(quInsertAudit, quInsertAuditPOPusatValue);
      if (!quInsertAuditPOPusatResult) throw new Error('Gagal menyimpan Audit PO Pusat');
      let idDetailPPPusat = 0;
      for (detail of body.pusat.po.detail) {
        const quInsertDetailPOPusatValue = [
          mergedUcode['pUcodePOPusat'],
          detail.id_sp,
          body.pusat.pp ? mergedUcode['pUcodePPPusat'] : null,
          body.pusat.pp ? idDetailPPPusat++ : idDetailPPPusat,
          mergedUcode['pUcodeSOPusat'],
          detail.id_so,
          detail.kode_fpb,
          detail.id_fpb,
          detail.kode_item,
          detail.diskripsi,
          detail.satuan,
          detail.qty,
          detail.sat_std,
          detail.qty_std,
          detail.qty_sisa,
          detail.qty_batal,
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
          detail.kode_dept,
          detail.kode_kerja,
          detail.kontrak,
          detail.kodegrup,
          detail.kodecabang,
          detail.kodepemilik,
          detail.harga_cabang,
        ];
        // TODO: uncomment this code when you want to insert data to database
        const quInsertDetailPOPusatResult = await connection.query(quInsertDetailPO, quInsertDetailPOPusatValue);
        if (!quInsertDetailPOPusatResult) throw new Error('Gagal menyimpan Detail SO Pusat');
      }
    }
    if (body.pusat.mb) {
      const quInsertMBPusatValue = [
        mergedUcode['pUcodeMBPusat'],
        body.pusat.mb.no_mb,
        body.pusat.mb.tgl_mb,
        body.pusat.mb.tgl_valuta,
        body.pusat.mb.kode_gudang,
        body.pusat.mb.kode_tujuan,
        body.pusat.mb.netto_rp,
        body.pusat.mb.total_berat,
        body.pusat.mb.keterangan,
        body.pusat.mb.status,
        body.pusat.mb.userid,
        body.pusat.mb.tgl_update,
        body.pusat.mb.persediaan,
        body.pusat.mb.no_reff,
        body.pusat.mb.kode_supp,
        body.pusat.mb.kode_cust,
        body.pusat.mb.nopol,
        body.pusat.mb.via,
        body.pusat.mb.alamat_kirim,
        body.pusat.mb.kontrak,
      ];
      // Insert Audit MB Pusat
      const quInsertAuditMBPusatValue = [
        mergedUcode['pUcodeAuditMBPusat'],
        body.pusat.so.audit.dokumen,
        mergedUcode['pUcodeMBPusat'],
        body.pusat.so.audit.no_dokumen,
        body.pusat.so.audit.tanggal,
        body.pusat.so.audit.proses,
        body.pusat.so.audit.diskripsi,
        body.pusat.so.audit.userid,
        body.pusat.so.audit.system_user,
        body.pusat.so.audit.system_ip,
        body.pusat.so.audit.system_mac,
      ];
      const quInsertAuditMBPusatResult = await connection.query(quInsertAudit, quInsertAuditMBPusatValue);
      if (!quInsertAuditMBPusatResult) throw new Error('Gagal menyimpan Audit MB Pusat');
      // TODO: uncomment this code when you want to insert data to database
      const quInsertMBPusatResult = await connection.query(quInsertMBPusat, quInsertMBPusatValue);
      if (!quInsertMBPusatResult) throw new Error('Gagal menyimpan MB Pusat');
      for (detail of body.pusat.mb.detail) {
        const quInsertDetailMBPusatValue = [
          mergedUcode['pUcodeMBPusat'],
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
        ];
        // TODO: uncomment this code when you want to insert data to database
        const quInsertDetailMBPusatResult = await connection.query(quInsertDetailMBPusat, quInsertDetailMBPusatValue);
        if (!quInsertDetailMBPusatResult) throw new Error('Gagal menyimpan Detail MB Pusat');
      }
    }

    // Export Cabang
    if (body.pembeli.pp) {
      const quInsertPPPembeliValue = [
        mergedUcode['pUcodePPCabang'],
        body.pembeli.pp.no_pp,
        body.pembeli.pp.tgl_pp,
        body.pembeli.pp.dokumen,
        body.pembeli.pp.peminta,
        body.pembeli.pp.kode_dept,
        body.pembeli.pp.keterangan,
        body.pembeli.pp.status,
        body.pembeli.pp.userid,
        body.pembeli.pp.tgl_update,
        body.pembeli.pp.approval,
        body.pembeli.pp.tgl_approval,
      ];
      // TODO: uncomment this code when you want to insert data to database
      const quInsertPPPembeliResult = await connectionEntCabang.query(quInsertPP, quInsertPPPembeliValue);
      if (!quInsertPPPembeliResult) throw new Error('Gagal menyimpan PP Pembeli');
      // Insert Audit PP Pembeli
      const quInsertAuditPPPembeliValue = [
        mergedUcode['pUcodeAuditPPCabang'],
        body.pembeli.pp.audit.dokumen,
        mergedUcode['pUcodePPCabang'],
        body.pembeli.pp.audit.no_dokumen,
        body.pembeli.pp.audit.tanggal,
        body.pembeli.pp.audit.proses,
        body.pembeli.pp.audit.diskripsi,
        body.pembeli.pp.audit.userid,
        body.pembeli.pp.audit.system_user,
        body.pembeli.pp.audit.system_ip,
        body.pembeli.pp.audit.system_mac,
      ];
      // TODO:
      const quInsertAuditPPPembeliResult = await connectionEntCabang.query(quInsertAudit, quInsertAuditPPPembeliValue);
      if (!quInsertAuditPPPembeliResult) throw new Error('Gagal menyimpan Audit PP Cabang');
      for (detail of body.pembeli.pp.detail) {
        const quInsertDetailPPPembeliValue = [
          mergedUcode['pUcodePPCabang'],
          detail.id_pp,
          detail.id,
          detail.id_ket,
          detail.stok,
          detail.kode_item,
          detail.diskripsi,
          detail.satuan,
          detail.qty,
          detail.sat_std,
          detail.qty_std,
          detail.qty_sisa,
          detail.qty_batal,
          detail.tgl_butuh,
        ];
        // TODO: uncomment this code when you want to insert data to database
        const quInsertDetailPPPembeliResult = await connectionEntCabang.query(
          quInsertDetailPP,
          quInsertDetailPPPembeliValue,
        );
        if (!quInsertDetailPPPembeliResult) throw new Error('Gagal menyimpan Detail PP Pembeli');
      }
    }
    if (body.pembeli.po) {
      const quInsertPOPembeliValue = [
        mergedUcode['pUcodePOCabang'],
        body.pembeli.po.no_sp,
        body.pembeli.po.tgl_sp,
        body.pembeli.po.kode_supp,
        body.pembeli.po.tgl_berlaku,
        body.pembeli.po.tgl_kirim,
        body.pembeli.po.alamat_kirim,
        body.pembeli.po.via,
        body.pembeli.po.fob,
        body.pembeli.po.kode_termin,
        body.pembeli.po.kode_mu,
        body.pembeli.po.kurs,
        body.pembeli.po.kurs_pajak,
        body.pembeli.po.kena_pajak,
        body.pembeli.po.total_mu,
        body.pembeli.po.diskon_dok,
        body.pembeli.po.diskon_dok_mu,
        body.pembeli.po.total_diskon_mu,
        body.pembeli.po.total_pajak_mu,
        body.pembeli.po.kirim_mu,
        body.pembeli.po.netto_mu,
        body.pembeli.po.total_rp,
        body.pembeli.po.diskon_dok_rp,
        body.pembeli.po.total_diskon_rp,
        body.pembeli.po.total_pajak_rp,
        body.pembeli.po.kirim_rp,
        body.pembeli.po.netto_rp,
        body.pembeli.po.total_berat,
        body.pembeli.po.keterangan,
        body.pembeli.po.status,
        body.pembeli.po.userid,
        body.pembeli.po.tgl_update,
        body.pembeli.po.approval,
        body.pembeli.po.tgl_approval,
        body.pembeli.po.kirim_langsung,
        body.pembeli.po.status_kirim,
        body.pembeli.po.no_sjpabrik,
        body.pembeli.po.tgl_sjpabrik,
        body.pembeli.po.tgl_sjfax,
        body.pembeli.po.nota,
      ];
      // TODO: uncomment this code when you want to insert data to database
      const quInsertPOPembeliResult = await connectionEntCabang.query(quInsertPO, quInsertPOPembeliValue);
      if (!quInsertPOPembeliResult) throw new Error('Gagal menyimpan PO Pembeli');
      // Insert Audit PO Pembeli
      const quInsertAuditPOPembeliValue = [
        mergedUcode['pUcodeAuditPOCabang'],
        body.pembeli.po.audit.dokumen,
        mergedUcode['pUcodePOCabang'],
        body.pembeli.po.audit.no_dokumen,
        body.pembeli.po.audit.tanggal,
        body.pembeli.po.audit.proses,
        body.pembeli.po.audit.diskripsi,
        body.pembeli.po.audit.userid,
        body.pembeli.po.audit.system_user,
        body.pembeli.po.audit.system_ip,
        body.pembeli.po.audit.system_mac,
      ];

      // TODO:
      const quInsertAuditPOPembeliResult = await connectionEntCabang.query(quInsertAudit, quInsertAuditPOPembeliValue);
      if (!quInsertAuditPOPembeliResult) throw new Error('Gagal menyimpan Audit PO Cabang');
      let idDetailPPPembeli = 0;
      for (detail of body.pembeli.po.detail) {
        const quInsertDetailPOPembeliValue = [
          mergedUcode['pUcodePOCabang'],
          detail.id_sp,
          body.pembeli.pp ? mergedUcode['pUcodePPCabang'] : null,
          detail.id_pp,
          detail.kode_so,
          detail.id_so,
          detail.kode_fpb,
          detail.id_fpb,
          detail.kode_item,
          detail.diskripsi,
          detail.satuan,
          detail.qty,
          detail.sat_std,
          detail.qty_std,
          detail.qty_sisa,
          detail.qty_batal,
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
          detail.kode_dept,
          detail.kode_kerja,
          detail.kontrak,
          detail.kodegrup,
          detail.kodecabang,
          detail.kodepemilik,
          detail.harga_cabang,
        ];
        // TODO: uncomment this code when you want to insert data to database
        const quInsertDetailPOPembeliResult = await connectionEntCabang.query(
          quInsertDetailPO,
          quInsertDetailPOPembeliValue,
        );
        if (!quInsertDetailPOPembeliResult) throw new Error('Gagal menyimpan Detail PO Pembeli');
      }
    }
    // URUSAN FPB
    if (body.pusat.fpb) {
      const valueFPB = [
        body.pusat.fpb.no_fpb,
        body.pusat.fpb.tgl_fpb,
        body.pusat.fpb.kode_supp,
        body.pusat.fpb.tgl_berlaku,
        body.pusat.fpb.tgl_kirim,
        body.pusat.fpb.alamat_kirim,
        body.pusat.fpb.via,
        body.pusat.fpb.fob,
        body.pusat.fpb.kode_termin,
        body.pusat.fpb.kode_mu,
        body.pusat.fpb.kurs,
        body.pusat.fpb.kurs_pajak,
        body.pusat.fpb.kena_pajak,
        body.pusat.fpb.total_mu,
        body.pusat.fpb.diskon_dok,
        body.pusat.fpb.diskon_dok_mu,
        body.pusat.fpb.total_diskon_mu,
        body.pusat.fpb.total_pajak_mu,
        body.pusat.fpb.kirim_mu,
        body.pusat.fpb.netto_mu,
        body.pusat.fpb.total_rp,
        body.pusat.fpb.diskon_dok_rp,
        body.pusat.fpb.total_diskon_rp,
        body.pusat.fpb.total_pajak_rp,
        body.pusat.fpb.kirim_rp,
        body.pusat.fpb.netto_rp,
        body.pusat.fpb.total_berat,
        body.pusat.fpb.keterangan,
        'Tertutup',
        body.pusat.fpb.userid,
        moment().format('YYYY-MM-DD HH:mm:ss'),
        'Y',
        moment().format('YYYY-MM-DD HH:mm:ss'),
        body.pusat.fpb.kirim_langsung,
        body.pusat.fpb.status_kirim,
        body.pusat.fpb.no_sjpabrik,
        body.pusat.fpb.tgl_sjpabrik,
        body.pusat.fpb.tgl_sjfax,
        body.pusat.fpb.nota,
        body.pusat.fpb.kode_entitas,
        body.pusat.fpb.kontrak,
        body.pusat.fpb.approval2,
        body.pusat.fpb.tgl_approval2,
        body.pusat.fpb.kirim_langsung_cabang,
        body.pusat.fpb.kode_so_cabang,
        body.pusat.fpb.no_so_cabang,
        body.pusat.fpb.alamat_kirim_cabang,
        body.pusat.fpb.status_export,
        body.pusat.fpb.keterangan_pusat,
        body.pusat.fpb.kodecabang,
        body.pusat.fpb.kodegrup,
        body.pusat.fpb.tgl_trxfpb,
        body.pusat.fpb.kode_termin_pusat,
        body.pusat.fpb.cara_kirim,
        body.kode_fpb,
      ];
      const quInsertFPBPusatResult = await connection.query(quFPB, valueFPB);
      if (!quInsertFPBPusatResult) throw new Error('Gagal menyimpan Audit SO Pusat');

      const quInsertAuditFPBPusatValue = [
        mergedUcode['pUcodeAuditFPBPusat'],
        body.pusat.fpb.audit.dokumen,
        body.kode_fpb,
        body.pusat.fpb.audit.no_dokumen,
        body.pusat.fpb.audit.tanggal,
        body.pusat.fpb.audit.proses,
        body.pusat.fpb.audit.diskripsi,
        body.pusat.fpb.audit.userid,
        body.pusat.fpb.audit.system_user,
        body.pusat.fpb.audit.system_ip,
        body.pusat.fpb.audit.system_mac,
      ];
      // TODO:
      const quInsertFPBPusatResultAudit = await connectionEntCabang.query(quInsertAudit, quInsertAuditFPBPusatValue);
      if (!quInsertFPBPusatResultAudit) throw new Error('Gagal menyimpan Audit SO Pusat');

      await connection.query(quDeleteDetailFPB, [body.kode_fpb]);
      for (const detailFPB of body.pusat.fpb.detail) {
        const valueDetailFPB = [
          detailFPB.kode_fpb,
          detailFPB.id_fpb,
          detailFPB.kode_pp,
          detailFPB.id_pp,
          detailFPB.kode_so,
          detailFPB.id_so,
          detailFPB.kode_item,
          detailFPB.diskripsi,
          detailFPB.satuan,
          detailFPB.qty,
          detailFPB.sat_std,
          detailFPB.qty_std,
          detailFPB.qty_sisa,
          detailFPB.qty_batal,
          detailFPB.kode_mu,
          detailFPB.kurs,
          detailFPB.kurs_pajak,
          detailFPB.harga_mu,
          detailFPB.diskon,
          detailFPB.diskon_mu,
          detailFPB.potongan_mu,
          detailFPB.kode_pajak,
          detailFPB.pajak,
          detailFPB.include,
          detailFPB.pajak_mu,
          detailFPB.jumlah_mu,
          detailFPB.jumlah_rp,
          detailFPB.kode_dept,
          detailFPB.kode_kerja,
          detailFPB.harga_jual_mu,
          detailFPB.harga_beli_mu,
          detailFPB.base_kode_fpb,
          detailFPB.base_id_fpb,
          detailFPB.tipe_booking,
          detailFPB.kode_booking,
          detailFPB.id_booking,
          detailFPB.kodecabang,
          detailFPB.kodegrup,
          detailFPB.kode_preorder,
          detailFPB.id_preorder,
        ];
        const updateDetailFPBResult = await connection.query(quUpdateDetailFPB, valueDetailFPB);
        if (!updateDetailFPBResult) throw new Error('Gagal Update Detail FPB Pusat');
      }
    }
    await connection.commit();
    await connectionEntCabang.commit();
    // return quInsertSOPusatResult;
  } catch (error) {
    await connection.rollback();
    await connectionEntCabang.rollback();
    throw error;
  } finally {
    connection.release();
    connectionEntCabang.release();
  }
};

const getSuppByKode = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = ` SELECT a.kode_mu, a.no_supp, a.kode_termin, a.diskon_def, a.kode_pajak, a.catatan, a.aktif, a.tipe, CONCAT(no_supp, "-",nama_relasi) AS subledger, b.nama_relasi, b.alamat,b.alamat2,b.kota, c.nama_termin, c.hari, c.persen, c.tempo, c.cod, d.kurs, d.kurs_pajak, e.nilai AS nilai_pajak, a.kode_akun_hutang, f.no_akun no_hutang, f.nama_akun nama_hutang, f.tipe tipe_hutang, a.kode_akun_beban, g.no_akun no_beban, g.nama_akun nama_beban, g.tipe tipe_beban, a.beban_dikirim, a.beban_diambil, e.kode_akun_pajakbeli, h.no_akun no_pajakbeli, h.nama_akun nama_pajakbeli, h.tipe tipe_pajakbeli FROM tb_m_supp a LEFT OUTER JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi LEFT OUTER JOIN tb_m_termin c ON c.kode_termin = a.kode_termin LEFT OUTER JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu LEFT OUTER JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak LEFT OUTER JOIN tb_m_akun f ON f.kode_akun = a.kode_akun_hutang LEFT OUTER JOIN tb_m_akun g ON g.kode_akun = a.kode_akun_beban LEFT OUTER JOIN tb_m_akun h ON h.kode_akun = e.kode_akun_pajakbeli WHERE a.kode_supp='${param1}';
    `;
  return dbEnt.query(selectSql);
};

const postFlaggingApprovalFPB = async (body, connection) => {
  let result;
  try {
    if (body.proses === 'buUnApproval') {
      const quPrepare = 'UPDATE tb_m_fpb SET approval = "N" where kode_fpb = ?';
      result = await connection.query(quPrepare, [body.kode_fpb]);
    } else if (body.proses === 'buCorrection') {
      const quPrepare = 'UPDATE tb_m_fpb SET approval = "C" where kode_fpb = ?';
      result = await connection.query(quPrepare, [body.kode_fpb]);
    } else if (body.proses === 'buCancelFpb') {
      const [detailFPB] = await getDetailFPB(body.entitas, body.kode_fpb);
      const quUpdate = 'UPDATE tb_d_fpb SET qty_batal = ?, qty_sisa = 0 WHERE kode_fpb = ? and id_fpb = ?';
      for (const detail of detailFPB) {
        result = await connection.query(quUpdate, [detail.qty_sisa, detail.kode_fpb, detail.id_fpb]);
      }
    } else if (body.proses === 'buUnApproval2') {
      const quPrepare = 'UPDATE tb_m_fpb SET approval2 = "N", tgl_approval2 = NOW() where kode_fpb = ?';
      result = await connection.query(quPrepare, [body.kode_fpb]);
    } else if (body.proses === 'buCorrection2') {
      const quPrepare = 'UPDATE tb_m_fpb SET approval2 = "C", tgl_approval2 = NOW() where kode_fpb = ?';
      result = await connection.query(quPrepare, [body.kode_fpb]);
    }
    return result;
  } catch (error) {
    console.log(error);
    throw error.message;
  }
};
module.exports = {
  GetFPBList,
  getDetailDokFPB,
  getMasterFPB,
  getDetailFPB,
  getListBarangFPB,
  getDaftarSO,
  getReffSO,
  getDetailSoCabang,
  getItemPusat,
  getPoGroup,
  getPpnAtasNama,
  getPoSupplier,
  postSimpanFPB,
  getCekQuantityMaksimum,
  patchUpdateFPB,
  getPoOutstanding,
  getListStokGudang,
  getApprovalPusatFPB,
  getSuppByKode,
  postFlaggingApprovalFPB,
};
