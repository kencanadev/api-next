const { createBranchDBPools, dbPoolFasdbs } = require('../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../config/orm');
const globalModels = require('../../../models/erp/global/index');
const moment = require('moment');
// const { dbPoolFasdbs, createBranchDBPools } = require('../../../config/fasdbs');

const get_ReportFormPP = async (ent, whr) => {
  const SqlWhere = '';

  // Where condition
  let string = whr;
  if (string.trim() != '') {
    if (string.trim().substring(0, 5).toLowerCase() != 'where') {
      string = `where ${whr} `;
    }
  } else {
    string = 'where true ';
  }
  if (SqlWhere.trim() != '') {
    string = string + ' and ' + SqlWhere;
  }

  const SqlCall = `SET @line_num=0`;
  const SqlSelect = `
        SELECT 
          #Detail=====
          @line_num:=@line_num+1 as line_num,
          a.id,a.diskripsi,a.qty,a.satuan,i.berat,i.no_item,(a.qty_std*udf_berat_item(i.kode_item,0)) AS berat,
          #Master=====
          b.no_pp,b.tgl_pp,b.dokumen,b.keterangan,b.peminta,
          p.nama_divisi,p.nama_prsh,p.alamat1,p.alamat2,p.alamat3       
        FROM tb_d_pp a
        LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item
        LEFT JOIN tb_m_pp b ON b.kode_pp = a.kode_pp
        LEFT JOIN tb_perusahaan p ON IFNULL(p.kode,"")<>""
        ${string}
        GROUP BY a.kode_pp,a.id_pp
        ORDER BY a.id
        `;
  const dbPools = await initializeBranchConnections();
  const db = await dbPools.pools[ent];
  if (!dbPools) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  return db.query(SqlCall).then(() => db.query(SqlSelect));
};

const get_ReportFormFB = async (ent, whr) => {
  const SqlWhere = '';

  // Where condition
  let string = whr;
  if (string.trim() != '') {
    if (string.trim().substring(0, 5).toLowerCase() != 'where') {
      string = `where ${whr} `;
    }
  } else {
    string = 'where true ';
  }
  if (SqlWhere.trim() != '') {
    string = string + ' and ' + SqlWhere;
  }

  const SqlCall = `SET @line_num=0`;
  const SqlSelect = `
        SELECT 
          # Detail ================
          @line_num:=@line_num+1 as line_num,
          i.no_item,i.nama_item,d.qty,d.satuan,d.berat,
          d.harga_mu,d.diskon,d.potongan_mu,d.jumlah_mu,
          # Master =================
          m.no_fb,m.tgl_fb,m.tgl_trxfb,ADDDATE(m.tgl_trxfb,t.tempo) AS tgl_tempo,  
          m.total_mu,m.diskon_dok_mu, 
          IF(m.kena_pajak="I", m.netto_mu-m.kirim_mu-m.total_pajak_mu,
            IF(m.kena_pajak="E", m.total_mu-m.diskon_dok_mu,0)) AS dpp_mu, 
          m.total_pajak_mu,m.kirim_mu,m.netto_mu,
          m.keterangan,r.nama_relasi, t.nama_termin,t.tempo,l.no_lpb,  
          udf_terbilang(IFNULL(m.netto_mu,0)) AS terbilang,
          p.nama_divisi,p.nama_prsh,p.alamat1,p.alamat2,p.alamat3    
        FROM tb_d_fb d
        LEFT JOIN tb_m_fb m ON m.kode_fb = d.kode_fb
        LEFT JOIN tb_m_supp s ON s.kode_supp = m.kode_supp
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
        LEFT JOIN tb_m_termin t ON t.kode_termin = m.kode_termin
        LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
        LEFT JOIN tb_m_lpb l ON l.kode_lpb = d.kode_lpb
        LEFT JOIN tb_perusahaan p ON IFNULL(p.kode,"")<>""
        ${string}
        GROUP BY d.kode_fb,d.id_fb
        ORDER BY d.id_fb
        `;
  const dbPools = await initializeBranchConnections();
  if (!dbPools) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  const db = dbPools.pools[ent];

  return db.query(SqlCall).then(() => db.query(SqlSelect));
};

const get_ReportFormPB_Master = async (ent, param1) => {
  const SqlSelectHeader = `
  SELECT a.* FROM (
    SELECT 
      a.*,CONCAT(a.no_lpb," [",a.status,"]")AS nolpb,
      a.no_reff AS NoSj,
      b.no_supp, c.nama_relasi, b.tipe,
      CONCAT(b.no_supp, ' - ', c.nama_relasi) AS nama_relasi_no, 
      e.no_sp,
      i.no_item,i.kustom10,
      LEFT(i.no_item,3)AS kode,
      i.nama_item,i.grp AS grp,
      CONCAT("[",LEFT(i.no_item,3),"] - ",i.grp)AS grup,
      IF(a.kena_pajak="E", a.total_rp-a.diskon_dok_rp, 0) AS dpp_mu,
      udf_terbilang(IFNULL(a.netto_rp,0)) AS terbilang
    FROM tb_m_lpb a
    LEFT OUTER JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
    LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
    LEFT JOIN tb_d_lpb d ON d.kode_lpb=a.kode_lpb
    LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
    LEFT JOIN tb_m_sp e ON e.kode_sp=d.kode_sp
    GROUP BY a.kode_lpb ) a
    WHERE a.kode_lpb = '${param1}'
    `;

  const dbPools = await initializeBranchConnections();
  if (!dbPools) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  const db = dbPools.pools[ent];

  return db.query(SqlSelectHeader);
};

const get_ReportFormPB_Detail = async (ent, param1) => {
  const SqlSelectDetail = `
    SELECT 
    a.*,
    b.no_sp AS no_po,
    d.satuan AS satuan_Po,
    c.no_lpb,c.tgl_sj,c.no_reff,c.dokumen AS asal,c.via,c.pengemudi,c.nopol,c.keterangan,
    c.tgl_lpb, 
    r.nama_relasi,r.alamat,r.alamat2,r.kota,
    i.no_item,i.berat*a.qty_std AS berat,g.nama_gudang,
    c.total_rp,c.diskon_dok_rp,c.total_pajak_rp,(c.kirim_mu * f.kurs) AS kirim_rp, c.netto_rp,
    IF(c.kena_pajak='E', c.total_rp,
      IF(c.kena_pajak='I', c.netto_rp-(c.kirim_mu * f.kurs)-c.total_pajak_rp, 0)) AS dpp_rp
  FROM tb_d_lpb a
  LEFT OUTER JOIN tb_m_sp b ON b.kode_sp=a.kode_sp
  LEFT OUTER JOIN tb_d_sp d ON d.kode_sp=a.kode_sp AND d.id_sp=a.id_sp
  LEFT OUTER JOIN tb_m_lpb c ON c.kode_lpb=a.kode_lpb
  LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=c.kode_supp
  LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
  LEFT OUTER JOIN tb_m_kurs f ON f.kode_mu = s.kode_mu
  LEFT OUTER JOIN tb_m_item i ON i.kode_item=a.kode_item
  LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=c.kode_gudang
  WHERE c.kode_lpb = '${param1}'
      `;

  const dbPools = await initializeBranchConnections();
  if (!dbPools) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  const db = dbPools.pools[ent];

  return db.query(SqlSelectDetail);
};

const get_ReportFormPraPB_Master = async (ent, param1) => {
  const SqlSelectHeader = `
  SELECT a.* FROM (
    SELECT 
      a.*,CONCAT(a.no_lpb," [",a.status,"]")AS nolpb,
      a.no_reff AS NoSj,
      b.no_supp, c.nama_relasi, b.tipe,
      CONCAT(b.no_supp, ' - ', c.nama_relasi) AS nama_relasi_no, 
      e.no_sp,
      i.no_item,i.kustom10,
      LEFT(i.no_item,3)AS kode,
      i.nama_item,i.grp AS grp,
      CONCAT("[",LEFT(i.no_item,3),"] - ",i.grp)AS grup,
      IF(a.kena_pajak="E", a.total_rp-a.diskon_dok_rp, 0) AS dpp_mu,
      udf_terbilang(IFNULL(a.netto_rp,0)) AS terbilang
    FROM tb_m_lpb_master a
    LEFT OUTER JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
    LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
    LEFT JOIN tb_m_lpb_detail d ON d.kode_lpb=a.kode_lpb
    LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
    LEFT JOIN tb_m_sp e ON e.kode_sp=d.kode_sp
    GROUP BY a.kode_lpb ) a
    WHERE a.kode_lpb = '${param1}'
    `;

  const dbPools = await initializeBranchConnections();
  if (!dbPools) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  const db = dbPools.pools[ent];

  return db.query(SqlSelectHeader);
};

const get_ReportFormPraPB_Detail = async (ent, param1) => {
  const SqlSelectDetail = `
    SELECT 
    a.*,
    b.no_sp AS no_po,
    d.satuan AS satuan_Po,
    c.no_lpb,c.tgl_sj,c.no_reff,c.dokumen AS asal,c.via,c.pengemudi,c.nopol,c.keterangan,
    c.tgl_lpb, 
    r.nama_relasi,r.alamat,r.alamat2,r.kota,
    i.no_item,i.berat*a.qty_std AS berat,g.nama_gudang,
    c.total_rp,c.diskon_dok_rp,c.total_pajak_rp,(c.kirim_mu * f.kurs) AS kirim_rp, c.netto_rp,
    IF(c.kena_pajak='E', c.total_rp,
      IF(c.kena_pajak='I', c.netto_rp-(c.kirim_mu * f.kurs)-c.total_pajak_rp, 0)) AS dpp_rp
  FROM tb_m_lpb_detail a
  LEFT OUTER JOIN tb_m_sp b ON b.kode_sp=a.kode_sp
  LEFT OUTER JOIN tb_d_sp d ON d.kode_sp=a.kode_sp AND d.id_sp=a.id_sp
  LEFT OUTER JOIN tb_m_lpb_master c ON c.kode_lpb=a.kode_lpb
  LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=c.kode_supp
  LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
  LEFT OUTER JOIN tb_m_kurs f ON f.kode_mu = s.kode_mu
  LEFT OUTER JOIN tb_m_item i ON i.kode_item=a.kode_item
  LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=c.kode_gudang
  WHERE c.kode_lpb = '${param1}'
      `;

  const dbPools = await initializeBranchConnections();
  if (!dbPools) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  const db = dbPools.pools[ent];

  return db.query(SqlSelectDetail);
};

const get_ReportFormMPB = async (ent, param1) => {
  const SqlSelectHeader = `
  SELECT 
  a.*,
  b.*,
  c.no_lpb,c.tgl_lpb,
  d.no_sp,
  e.no_pp,
  r.nama_relasi,r.alamat,r.alamat2,r.kota,
  g.nama_gudang,
  i.no_item,
  IF(b.total_pajak_rp>0,
  IF(b.total_rp=b.netto_rp,b.netto_rp-b.total_pajak_rp,b.total_rp)
     ,0) AS dpp_rp
FROM tb_d_mpb a
LEFT OUTER JOIN tb_m_mpb b ON b.kode_mpb=a.kode_mpb
LEFT OUTER JOIN tb_m_lpb c ON c.kode_lpb=a.kode_lpb
LEFT OUTER JOIN tb_m_sp d ON d.kode_sp=a.kode_sp
LEFT OUTER JOIN tb_m_pp e ON e.kode_pp=a.kode_pp
LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=b.kode_supp
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang= b.kode_gudang
LEFT OUTER JOIN tb_m_item i ON i.kode_item=a.kode_item
WHERE b.kode_mpb='${param1}'
    `;

  const dbPools = await initializeBranchConnections();
  if (!dbPools) {
    throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
  }
  const db = dbPools.pools[ent];

  return db.query(SqlSelectHeader);
};
const getListReportSPMDO = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = await dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        b.nopol,
        b.pengemudi,
        b.tgl_kirim,
        b.no_do,
        tgl_do,
        r.nama_relasi,
        i.no_item,
        i.nama_item,
        i.satuan,
    IF
        (
            LEFT ( b.kode_do, 2 )= "DT",
            b.alamat_kirim,
            concat( r.nama_relasi, CHAR ( 13 ), b.alamat_kirim ) 
        ) AS relasi,
        b.Total_berat,
        a.qty_std,
        a.qty_std * i.berat AS jmlBerat,
        g.nama_gudang 
    FROM
        tb_d_do a
        LEFT OUTER JOIN tb_m_do b ON b.kode_do = a.kode_do
        LEFT OUTER JOIN tb_m_item i ON i.kode_item = a.kode_item
        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = b.kode_cust
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
        LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang = b.kode_gudang 
    WHERE
        b.status = "Terbuka"
 `;
  return dbEnt.query(selectSql);
};

const get_ReportFormSPMDO = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = await dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.*,
        e.diskon AS diskon_so,
        b.tgl_do,
        b.no_do,
        b.alamat_kirim,
        b.keterangan,
        b.via,
        b.fob,
        b.total_berat,
    CASE
            
            WHEN f.kode_fj IS NULL THEN
            c.no_so ELSE f.no_fj 
        END AS no_so,
        IFNULL( t.brutto_mu, 0 ) AS brutto,
        IFNULL( t.diskon_dok_mu, 0 ) AS diskon_dok_mu,
        IFNULL( t.dpp_mu, 0 )- IFNULL( t.diskon_dok_mu, 0 ) AS dpp_mu,
        IFNULL( t.total_pajak_mu, 0 ) AS pajak_dok_mu,
    CASE
            
            WHEN f.kode_fj IS NULL THEN
            IFNULL( c.kirim_mu, 0 ) ELSE f.kirim_mu 
        END AS kirim_mu,
        IFNULL( t.brutto_mu, 0 ) - IFNULL( t.diskon_dok_mu, 0 ) + IFNULL( t.pajak_mu, 0 ) + IFNULL(( CASE WHEN f.kode_fj IS NULL THEN IFNULL( c.kirim_mu, 0 ) ELSE f.kirim_mu END ), 0 ) AS netto_mu,
        d.no_cust,
        CONCAT( "Sales : ", sl.nama_sales ) nama_sales,
        CONCAT(
            r.nama_relasi,
            CHAR ( 13 ),
            IFNULL( r.alamat, '' ),
        IF
            (
                IFNULL( r.alamat, '' )= '',
                '',
            CHAR ( 13 )),
            IFNULL( r.alamat2, '' ),
        IF
            (
                IFNULL( r.alamat2, '' )= '',
                '',
            CHAR ( 13 )),
            UPPER(
            IFNULL( r.kota, '' )),
        IF
            (
                IFNULL( r.kota, '' )= '',
                '',
            CHAR ( 13 )),
            UPPER(
            IFNULL( r.propinsi, '' )),
        IF
            (
                IFNULL( r.propinsi, '' )= '',
                '',
            CHAR ( 13 )),
            UPPER(
            IFNULL( r.negara, '' )) 
        ) AS relasi,
        r.nama_relasi,
        r.telp,
        i.no_item,
        i.nama_item,
        tr.tempo,
    IF
        (
            LOCATE( 'Net', tr.nama_termin )> 1,
            CONCAT( tr.nama_termin, ' Hari' ),
        IF
            (
                tr.tempo = 0,
                tr.nama_termin,
            CONCAT( tr.tempo, ' Hari' ))) AS nama_termin,
        LEFT ( a.kode_so, 2 ) AS cst,
        udf_berat_item ( a.kode_item, 0 ) AS berat1,
        c.no_reff AS bpb,
        ( udf_berat_item ( a.kode_item, 0 ) * a.qty_std ) AS berat2,
        g.nama_gudang,
        b.nopol,
        b.pengemudi,
        a.harga_mu *
    IF
        ( a.satuan = a.sat_std, 1, a.qty * a.qty_std ) AS harga_jual,
        a.potongan_mu *
    IF
        ( a.satuan = a.sat_std, 1, a.qty * a.qty_std ) AS pot_jual 
    FROM
        tb_d_do a
        LEFT OUTER JOIN tb_m_do b ON b.kode_do = a.kode_do
        LEFT OUTER JOIN tb_m_so c ON c.kode_so = a.kode_so
        LEFT OUTER JOIN tb_m_termin tr ON tr.kode_termin = c.kode_termin
        LEFT OUTER JOIN tb_m_fj f ON f.kode_fj = a.kode_so
        LEFT OUTER JOIN (
        SELECT
            kode_do,
            SUM( a.jumlah_mu ) brutto_mu,
            SUM( a.pajak_mu ) total_pajak_mu,
            SUM( IF ( a.include = 'I', 0, IF ( a.include = 'E', a.pajak_mu, 0 )) ) AS pajak_mu,
            SUM(
            IF
                (
                    a.include = 'I',
                    a.jumlah_mu - a.pajak_mu,
                IF
                ( a.include = 'E', a.jumlah_mu, 0 )) 
            ) AS dpp_mu,
            SUM( IFNULL( b.diskon_dok_mu, c.diskon_dok_mu ) * ( a.jumlah_mu / IFNULL( b.total_mu, c.total_mu )) ) AS diskon_dok_mu 
        FROM
            tb_d_do a
            LEFT JOIN tb_m_so b ON b.kode_so = a.kode_so
            LEFT JOIN tb_m_fj c ON c.kode_fj = a.kode_so 
        GROUP BY
            kode_do 
        ) t ON t.kode_do = a.kode_do
        LEFT OUTER JOIN tb_d_so e ON e.kode_so = a.kode_so 
        AND e.id_so = a.id_so
        LEFT OUTER JOIN tb_m_cust d ON d.kode_cust = b.kode_cust
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = d.kode_relasi
        LEFT OUTER JOIN tb_m_item i ON i.kode_item = a.kode_item
        LEFT OUTER JOIN tb_m_sales sl ON ( sl.kode_sales = c.kode_sales )
        LEFT OUTER JOIN tb_m_gudang g ON ( g.kode_gudang = b.kode_gudang ) 
    WHERE
        a.kode_do = '${param1}'
   `;
  return dbEnt.query(selectSql);
};

const getReportDetailFJ = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = await dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.*,
        b.tgl_fj,
        b.tgl_trxfj,
        b.no_reff,
        b.no_fj,
        s.no_sj,#b.alamat_kirim,
        CAST(
        IF
            (
                b.cetak_tunai = 'Y',
                '',
                CONCAT(
                    TRIM(
                    IFNULL( r.alamat, '' )),
                IF
                    (
                        IFNULL( r.alamat, '' )= '',
                        '',
                    CHAR ( 13 )),
                    TRIM(
                    IFNULL( r.alamat2, '' )),
                IF
                    (
                        IFNULL( r.alamat2, '' )= '',
                        '',
                    CHAR ( 13 )),
                IF
                    (
                        IFNULL( r.kecamatan, '' )= '',
                        '',
                        CONCAT(
                            'KEC.',
                            TRIM(
                            IFNULL( r.kecamatan, '' )))),
                IF
                    (
                        IFNULL( r.kelurahan, '' )= '',
                        '',
                        CONCAT(
                        IF
                            ( IFNULL( r.kecamatan, '' )= '', '', ' ' ),
                            'KEL.',
                            TRIM(
                            IFNULL( r.kelurahan, '' )))),
                IF
                    (
                        IFNULL( r.kecamatan, '' )= '' 
                        AND IFNULL( r.kelurahan, '' )= '',
                        '',
                    CHAR ( 13 )),
                IF
                    (
                        IFNULL( r.kota, '' )= '',
                        '',
                        TRIM(
                        IFNULL( r.kota, '' ))),
                IF
                    (
                        IFNULL( r.propinsi, '' )= '',
                        '',
                        CONCAT(
                        IF
                            ( IFNULL( r.kota, '' )= '', '', ', ' ),
                            TRIM(
                            IFNULL( r.propinsi, '' )))),
                IF
                    (
                        IFNULL( r.negara, '' )= '',
                        '',
                        CONCAT(
                        IF
                            ( IFNULL( r.propinsi, '' )= '', '', ', ' ),
                            TRIM(
                            IFNULL( r.negara, '' )))),
                IF
                    (
                        IFNULL( r.kodepos, '' )= '' 
                        OR IFNULL( r.kodepos, '' )= '-',
                        '',
                        CONCAT(
                            CHAR ( 13 ),
                            'KODEPOS ',
                            TRIM(
                            IFNULL( r.kodepos, '' )))) 
                )) AS BINARY 
        ) AS alamat_kirim,
        b.keterangan,
        b.via,
        b.fob,
        b.kode_mu,
        b.total_mu AS brutto,
        b.kirim_rp,
        b.kirim_mu,
        b.diskon_dok_rp,
        b.diskon_dok_mu,
        b.total_pajak_rp,
        b.total_pajak_mu,
        b.netto_rp,
        b.netto_mu,
        b.total_rp,
        b.total_mu,
        b.uang_muka_mu,
        b.kode_cust,
        b.kode_termin,
        b.kode_termin_cetak_fj,
        CONCAT( "[ ", c.no_sales, " ] - ", c.nama_sales ) AS salesman,
        c.no_sales,
        c.nama_sales,
        d.no_cust,
        d.tipe,#r.nama_relasi,
    IF
        ( b.cetak_tunai = 'Y', CONCAT( 'T U N A I' ), r.nama_relasi ) AS nama_relasi,
        t.nama_termin,
        t.tempo,
        i.no_item,#ADDDATE(b.tgl_fj,t.tempo) AS jatuh_tempo,
        ADDDATE( b.tgl_trxfj, t.tempo ) AS jatuh_tempo,
        a.harga_mu *
    IF
        ( a.satuan = a.sat_std, 1, a.qty * a.qty_std ) AS harga_jual,
        a.potongan_mu *
    IF
        ( a.satuan = a.sat_std, 1, a.qty * a.qty_std ) AS pot_jual,
    IF
        (
            b.kena_pajak = 'I',
            b.netto_mu - IFNULL( b.kirim_mu, 0 )- b.total_pajak_mu,
        IF
        ( b.kena_pajak = 'E', b.total_mu - IFNULL( b.diskon_dok_mu, 0 ), 0 )) AS dpp_mu,
        b.kena_pajak,
    IF
        ( i.nama_cetak = '' OR IFNULL( i.nama_cetak, '-' ) = '-', i.nama_item, i.nama_cetak ) AS nama_cetak,
        udf_terbilang(IFNULL(b.netto_rp,0)) AS terbilang 
    FROM
        tb_d_fj a
        LEFT JOIN tb_m_fj b ON b.kode_fj = a.kode_fj
        LEFT JOIN tb_m_sj s ON s.kode_sj = a.kode_sj
        LEFT JOIN tb_m_sales c ON c.kode_sales = b.kode_sales
        LEFT JOIN tb_m_cust d ON d.kode_cust = b.kode_cust
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = d.kode_relasi
        LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin2
        LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item 
    WHERE
        a.kode_fj = '${param1}'
   `;
  return dbEnt.query(selectSql);
};

const getReportGroupingFJ = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = await dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        kode_fj,
        no_item,
        nama_cetak AS diskripsi,
        SUM( qty ) AS qty,
        satuan,
        AVG( harga_jual ) AS harga_jual,
        diskon,
        AVG( pot_jual ) AS pot_jual,
        SUM( jumlah_mu ) AS jumlah_mu,
        tgl_fj,
        tgl_trxfj,
        no_reff,
        no_fj,
        no_sj,
        alamat_kirim,
        keterangan,
        via,
        fob,
        kode_mu,
        brutto,
        kirim_rp,
        kirim_mu,
        diskon_dok_rp,
        diskon_dok_mu,
        total_pajak_rp,
        total_pajak_mu,
        netto_rp,
        netto_mu,
        total_rp,
        total_mu,
        uang_muka_mu,
        kode_cust,
        kode_termin,
        kode_termin_cetak_fj,
        salesman,
        no_sales,
        nama_sales,
        no_cust,
        tipe,
        nama_relasi,
        nama_termin,
        tempo,
        jatuh_tempo,
        harga_jual,
        pot_jual,
        dpp_mu,
        kena_pajak,
        nama_cetak,
        udf_terbilang (
            IFNULL( netto_rp, 0 )) AS terbilang  
    FROM
        (
        SELECT
            a.*,
            b.tgl_fj,
            b.tgl_trxfj,
            b.no_reff,
            b.no_fj,
            s.no_sj,#b.alamat_kirim,
            CAST(
            IF
                (
                    b.cetak_tunai = 'Y',
                    '',
                    CONCAT(
                        TRIM(
                        IFNULL( r.alamat, '' )),
                    IF
                        (
                            IFNULL( r.alamat, '' )= '',
                            '',
                        CHAR ( 13 )),
                        TRIM(
                        IFNULL( r.alamat2, '' )),
                    IF
                        (
                            IFNULL( r.alamat2, '' )= '',
                            '',
                        CHAR ( 13 )),
                    IF
                        (
                            IFNULL( r.kecamatan, '' )= '',
                            '',
                            CONCAT(
                                'KEC.',
                                TRIM(
                                IFNULL( r.kecamatan, '' )))),
                    IF
                        (
                            IFNULL( r.kelurahan, '' )= '',
                            '',
                            CONCAT(
                            IF
                                ( IFNULL( r.kecamatan, '' )= '', '', ' ' ),
                                'KEL.',
                                TRIM(
                                IFNULL( r.kelurahan, '' )))),
                    IF
                        (
                            IFNULL( r.kecamatan, '' )= '' 
                            AND IFNULL( r.kelurahan, '' )= '',
                            '',
                        CHAR ( 13 )),
                    IF
                        (
                            IFNULL( r.kota, '' )= '',
                            '',
                            TRIM(
                            IFNULL( r.kota, '' ))),
                    IF
                        (
                            IFNULL( r.propinsi, '' )= '',
                            '',
                            CONCAT(
                            IF
                                ( IFNULL( r.kota, '' )= '', '', ', ' ),
                                TRIM(
                                IFNULL( r.propinsi, '' )))),
                    IF
                        (
                            IFNULL( r.negara, '' )= '',
                            '',
                            CONCAT(
                            IF
                                ( IFNULL( r.propinsi, '' )= '', '', ', ' ),
                                TRIM(
                                IFNULL( r.negara, '' )))),
                    IF
                        (
                            IFNULL( r.kodepos, '' )= '' 
                            OR IFNULL( r.kodepos, '' )= '-',
                            '',
                            CONCAT(
                                CHAR ( 13 ),
                                'KODEPOS ',
                                TRIM(
                                IFNULL( r.kodepos, '' )))) 
                    )) AS BINARY 
            ) AS alamat_kirim,
            b.keterangan,
            b.via,
            b.fob,#b.kode_mu,
            b.total_mu AS brutto,
            b.kirim_rp,
            b.kirim_mu,
            b.diskon_dok_rp,
            b.diskon_dok_mu,
            b.total_pajak_rp,
            b.total_pajak_mu,
            b.netto_rp,
            b.netto_mu,
            b.total_rp,
            b.total_mu,
            b.uang_muka_mu,
            b.kode_cust,
            b.kode_termin,
            b.kode_termin_cetak_fj,
            CONCAT( "[ ", c.no_sales, " ] - ", c.nama_sales ) AS salesman,
            c.no_sales,
            c.nama_sales,
            d.no_cust,
            d.tipe,#r.nama_relasi, 
            udf_terbilang(IFNULL(b.netto_rp,0)) AS terbilang,
        IF
            ( b.cetak_tunai = 'Y', CONCAT( 'T U N A I' ), r.nama_relasi ) AS nama_relasi,
            t.nama_termin,
            t.tempo,
            i.no_item,#ADDDATE(b.tgl_fj,t.tempo) AS jatuh_tempo,
            ADDDATE( b.tgl_trxfj, t.tempo ) AS jatuh_tempo,
            a.harga_mu *
        IF
            ( a.satuan = a.sat_std, 1, a.qty * a.qty_std ) AS harga_jual,
            a.potongan_mu *
        IF
            ( a.satuan = a.sat_std, 1, a.qty * a.qty_std ) AS pot_jual,
        IF
            (
                b.kena_pajak = 'I',
                b.netto_mu - IFNULL( b.kirim_mu, 0 )- b.total_pajak_mu,
            IF
            ( b.kena_pajak = 'E', b.total_mu - IFNULL( b.diskon_dok_mu, 0 ), 0 )) AS dpp_mu,
            b.kena_pajak,
        IF
            ( IFNULL( i.nama_cetak, '' )= '', i.nama_item, i.nama_cetak ) AS nama_cetak 
        FROM
            tb_d_fj a
            LEFT JOIN tb_m_fj b ON b.kode_fj = a.kode_fj
            LEFT JOIN tb_m_sj s ON s.kode_sj = a.kode_sj
            LEFT JOIN tb_m_sales c ON c.kode_sales = b.kode_sales
            LEFT JOIN tb_m_cust d ON d.kode_cust = b.kode_cust
            LEFT JOIN tb_m_relasi r ON r.kode_relasi = d.kode_relasi
            LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin2
            LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item 
        WHERE
            a.kode_fj = '${param1}'
        ) a 
    GROUP BY
        kode_fj,
        nama_cetak
   `;
  return dbEnt.query(selectSql);
};

const getReportDaftarSJ = async (
  ent,
  param1, // jenis
  param2, // cetak
  param3, // no_sj
  param4, // tgl_sjStart
  param5, // tgl_sjEnd
  param6, // tgl_trxsjStart
  param7, // tgl_trxsjEnd
  param8, // nama_relasi
  param9, // alamat_kirim
  param10, // pengemudi
  param11, // nopol
  param12, // kode_gudang
  param13, // status
  param14, // grp
  param15, // kustom10
  param16, // no_do
  param17, // pilihan_grp
  param18, // kelas
  paramLimit, // Limit
) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = await dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' value");
  }
  if (param1 === 'all') {
    var param1Modified = '%';
  } else {
    var param1Modified = param1;
  }
  if (param2 === 'all') {
    var param2Modified = '';
  } else if (param2 === 'Y') {
    var param2Modified = `AND IFNULL(t.cnt,0)=1`;
  } else if (param2 === 'N') {
    var param2Modified = `AND IFNULL(t.cnt,0)=0`;
  }
  if (param3 === 'all') {
    var param3Modified = '%';
  } else {
    var param3Modified = param3;
  }
  if (param4 === 'all') {
    var param4Modified = '2000-01-01';
  } else {
    var param4Modified = param4;
  }
  if (param5 === 'all') {
    var param5Modified = moment().endOf('month').format('YYYY-MM-DD');
  } else {
    var param5Modified = param5;
  }
  if (param6 === 'all') {
    var param6Modified = '2000-01-01';
  } else {
    var param6Modified = param6;
  }
  if (param7 === 'all') {
    var param7Modified = moment().endOf('month').format('YYYY-MM-DD');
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
  if (param14 === 'all') {
    var param14Modified = '%';
  } else {
    var param14Modified = param14;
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
    var param17Modified = '';
  } else if (param17 === 'Y') {
    var param17Modified = `AND k.grp LIKE '${param14Modified}%'`;
  } else if (param17 === 'N') {
    var param17Modified = `AND k.grp NOT LIKE '${param14Modified}%'`;
  }
  if (param18 === 'all') {
    var param18Modified = '';
  } else if (param18 === 'A') {
    var param18Modified = `AND (b.kelas BETWEEN "A" AND "F")`;
  } else if (param18 === 'G') {
    var param18Modified = `AND b.kelas="G"`;
  } else if (param18 === 'H') {
    var param18Modified = `AND b.kelas="H"`;
  }
  const selectSql = `
    SELECT 
    a.no_sj,
    a.tgl_sj,
    a.via,
    a.pengemudi,
    a.total_berat,
    a.status,
    a.nopol,
    CONVERT(a.alamat_kirim,CHAR(255)) tujuan_kirim,
    c.nama_relasi, g.nama_gudang
  FROM tb_m_sj a
  LEFT OUTER JOIN tb_m_cust b ON b.kode_cust=a.kode_cust
  LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
  LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
  LEFT OUTER JOIN tb_cetakprinter t ON t.kode_dokumen=a.kode_sj AND t.dokumen='T'
  LEFT OUTER JOIN tb_cetakprinter h ON h.kode_dokumen=a.kode_sj AND h.dokumen='H'
  LEFT JOIN (
    SELECT d.kode_sj,i.grp,i.kustom10
    FROM tb_d_sj d
    LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
    GROUP BY d.kode_sj
    ) k ON (k.kode_sj=a.kode_sj)
  
   WHERE LEFT(a.kode_sj,2)='${param1Modified}' 
   ${param2Modified}
   AND IFNULL(h.cnt,0)=0 
   AND  no_sj LIKE '${param3Modified}%' 
   AND   tgl_sj BETWEEN '${param4Modified}' AND '${param5Modified} 23:59:59'
   AND   tgl_trxsj BETWEEN '${param6Modified}' AND '${param7Modified} 23:59:59'
   AND   nama_relasi LIKE '${param8Modified}%'
   AND   a.alamat_kirim LIKE '${param9Modified}%' 
   AND   pengemudi LIKE '${param10Modified}%' 
   AND   nopol LIKE '${param11Modified}%' 
   AND   a.kode_gudang LIKE '${param12Modified}%' 
   AND   a.status LIKE '${param13Modified}%' 
   ${param17Modified} 
   AND   k.kustom10 LIKE '${param15Modified}%' 
   AND   a.kode_sj IN ( SELECT DISTINCT a.kode_sj FROM tb_d_sj a LEFT JOIN tb_m_do b ON (b.kode_do=a.kode_do) 
   WHERE b.no_do LIKE '${param16Modified}%' )
   ${param18Modified}
   ORDER BY no_sj DESC
  LIMIT ${paramLimit}`;

  return dbEnt.query(selectSql);
};

const getReportJadwalKirim = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = await dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  const currentDateTime = moment().format('YYYY-MM-DD');
  selectSql = `
    SELECT
        DATE_FORMAT( b.tgl_trxsj, '%d-%m-%Y' ) AS tgl_kirim,
        a.kode_sj,
        b.no_sj,
        b.tgl_sj,
        b.tgl_trxsj,
        b.alamat_kirim,
        d.nama_relasi,
        b.nopol,
        b.pengemudi,
        b.kode_jual,
        CONVERT (
            b.alamat_kirim,
        CHAR ( 255 )) tujuan_kirim,
        e.nama_gudang,
        f.kode_item,
        a.diskripsi,
        a.qty,
        a.jumlah_rp,
        f.no_item,
        f.berat,
        a.qty_std * f.berat AS totberat,
        g.merek,
        n.nama_kirim 
    FROM
        tb_d_sj a
        LEFT OUTER JOIN tb_m_sj b ON b.kode_sj = a.kode_sj
        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = b.kode_cust
        LEFT OUTER JOIN tb_m_relasi d ON d.kode_relasi = c.kode_relasi
        LEFT OUTER JOIN tb_m_gudang e ON e.kode_gudang = b.kode_gudang
        LEFT OUTER JOIN tb_m_item f ON f.kode_item = a.kode_item
        LEFT OUTER JOIN tb_m_kendaraan g ON g.nopol = b.nopol
        LEFT OUTER JOIN tb_d_do l ON l.kode_do = a.kode_do 
        AND l.id_do = a.id_do
        LEFT OUTER JOIN tb_m_do m ON m.kode_do = l.kode_do
        LEFT OUTER JOIN tb_m_areakirim n ON n.kode_kirim = m.kode_kirim 
    WHERE
        b.pengemudi <> 'LOCCO' 
        AND b.pengemudi <> 'CUSTOMER' 
        AND b.kode_jual <> 'KW' 
        AND b.kode_jual <> 'AC' 
        AND 
   
   `;
  if (param1 !== 'all') {
    conditions.push(`b.tgl_trxsj BETWEEN '${param1}'`);
  } else {
    conditions.push(`b.tgl_trxsj BETWEEN "2000-01-01"`);
  }
  if (param2 !== 'all') {
    conditions.push(`"${param2} 23:59:59"`);
  } else {
    conditions.push(`"${currentDateTime} 23:59:59"`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += `
    ORDER BY
    b.tgl_trxsj,
    b.nopol`;
  return dbEnt.query(selectSql);
};

const getReportUangMukaCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setAkhir = `SET @akhir = NOW();`;
  const setAwal = `SET @awal = DATE_SUB( @akhir, INTERVAL DAYOFMONTH( @akhir )- 1 DAY );`;
  const setAwalPeriode = ` SET @awalperiode = (
        SELECT DATE
            (
            ADDDATE( akhir, INTERVAL 1 DAY )) 
        FROM
            tb_periode 
        WHERE
        periode = udf_getperiode ( @awal ));`;
  const setAkhirPeriode = ` SET @akhirperiode = (
        ADDDATE(
            ADDDATE( ADDDATE( ADDDATE( DATE ( @awal ), INTERVAL - 1 DAY ), INTERVAL 23 HOUR ), INTERVAL 59 MINUTE ),
            INTERVAL 59 SECOND 
        ));`;
  const setKodeAkun = `SET @kode_akun = ( SELECT kode_akun_uangmukajual FROM tb_preferensi WHERE kode IS NOT NULL LIMIT 1 );`;
  const selectSql = `
    SELECT
        a.kode_akun,
        a.no_akun,
        a.nama_akun,
        a.normal,
        m.kode_subledger,
    IF
        (
            a.tipe = 'Hutang',
            CONCAT( sd.no_supp, '-', rsd.nama_relasi ),
        IF
            (
                a.tipe = 'Piutang',
                CONCAT( cd.no_cust, '-', rcd.nama_relasi ),
            CONCAT( sl.no_subledger, '-', sl.nama_subledger ))) AS subledger,
        x.saldo AS balance,
        CAST( @awal AS DATE ) AS awal,
        CAST( @akhir AS DATETIME ) AS akhir 
    FROM
        tb_d_jurnal m
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun
        LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
        LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
        LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_subledger
        LEFT OUTER JOIN (
        SELECT
            s.kode_akun,
            s.kode_subledger,
            IFNULL( g.saldo_rp, 0 )+ IFNULL( g.debet_rp, 0 )- IFNULL( g.kredit_rp, 0 ) + IFNULL( SUM( j.debet_rp ), 0 ) - IFNULL( SUM( j.kredit_rp ), 0 ) AS saldo 
        FROM
            ( SELECT kode_akun, kode_subledger FROM tb_d_jurnal WHERE tgl_dokumen BETWEEN @awal AND @akhir GROUP BY kode_akun, kode_subledger ) s
            LEFT OUTER JOIN tb_saldo_subgl g ON g.kode_akun = s.kode_akun 
            AND g.kode_subledger = s.kode_subledger 
            AND g.periode = udf_getperiode ( @awal )
            LEFT OUTER JOIN tb_d_jurnal j ON j.kode_akun = s.kode_akun 
            AND j.kode_subledger = s.kode_subledger 
            AND j.tgl_dokumen BETWEEN @awalperiode 
            AND @akhirperiode 
        GROUP BY
            s.kode_akun,
            s.kode_subledger 
        ) X ON x.kode_akun = m.kode_akun 
        AND x.kode_subledger = m.kode_subledger 
    WHERE
        IFNULL( m.kode_subledger, '' )<> '' 
        AND m.kode_akun = @kode_akun 
        AND m.tgl_dokumen BETWEEN @awal 
        AND @akhir #GROUP BY m.kode_akun,m.kode_subledger
    #ORDER BY a.no_akun,subledger
        
        AND sl.kode_relasi = "${param1}" 
    GROUP BY
        m.kode_akun,
        m.kode_subledger 
    ORDER BY
        a.no_akun,
        subledger
   `;
  return dbEnt
    .query(setAkhir)
    .then(() => dbEnt.query(setAwal))
    .then(() => dbEnt.query(setAwalPeriode))
    .then(() => dbEnt.query(setAkhirPeriode))
    .then(() => dbEnt.query(setKodeAkun))
    .then(() => dbEnt.query(selectSql));
};
const getReportUangMukaCustomerDetail = async (ent, param1, param2, param3, param4) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        d.kode_akun,
        d.kode_subledger,
        a.no_akun,
        d.kode_dokumen,
        d.dokumen,
        d.tgl_dokumen,
        m.no_dokumen,
        m.STATUS,
        cast(
        IF
            (
                ifnull( d.catatan, "" )<> "",
                d.catatan,
            IF
                (
                    ifnull( m.catatan, "" )<> "",
                    m.catatan,
                udf_catatan ( d.dokumen ))) AS CHAR ( 160 )) AS catatan,
        d.debet_rp AS debet,
        d.kredit_rp AS kredit,
    IF
        (
            a.tipe = 'Hutang',
            concat( sd.no_supp, '-', rsd.nama_relasi ),
        IF
            (
                a.tipe = 'Piutang',
                concat( cd.no_cust, '-', rcd.nama_relasi ),
            concat( sl.no_subledger, '-', sl.nama_subledger ))) AS subledger 
    FROM
        tb_d_jurnal d
        LEFT OUTER JOIN tb_m_keuangan m ON m.kode_dokumen = d.kode_dokumen
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = d.kode_akun
        LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = d.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
        LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = d.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
        LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = d.kode_subledger 
    WHERE
        ifnull( d.kode_subledger, '' )<> '' 
        AND d.tgl_dokumen BETWEEN "${param1}" 
        AND "${param2}" 
        AND d.kode_akun = "${param3}" 
        AND d.kode_subledger = "${param4}" 
    ORDER BY
        a.no_akun,
        subledger,
        d.tgl_dokumen,
        m.no_dokumen    
   `;
  return dbEnt.query(selectSql);
};
const getReportDetailSO = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.*,
        a.harga_mu * b.kurs AS harga_rp,
        b.tgl_so,
        b.no_reff,
        b.tgl_bpb,
        b.no_so,
        b.alamat_kirim,
        b.keterangan,
        b.via,
        b.fob,
        b.kode_mu,
        b.total_mu AS brutto,
        b.kirim_mu,
        b.diskon_dok_mu * b.kurs AS diskon_dok_rp,
        b.diskon_dok_mu,
        b.total_pajak_mu,
        b.total_pajak_rp,
        b.netto_rp,
        b.netto_mu,
        b.total_rp,
        b.diskon_dok_rp,
        b.kirim_rp,
        b.total_berat,
        c.nama_sales,
        d.no_cust,
        r.nama_relasi,
        r.alamat AS alamat_relasi,
        t.nama_termin,
        t.tempo,
        i.no_item,
        ( udf_berat_item ( a.kode_item, 0 ) * a.qty_std ) AS berat2,
        a.harga_mu *
    IF
        ( a.satuan = a.sat_std, 1, a.qty * a.qty_std ) AS harga_jual,
        a.potongan_mu *
    IF
        ( a.satuan = a.sat_std, 1, a.qty * a.qty_std ) AS pot_jual,
    IF
        (
            b.kena_pajak = 'I',
            b.netto_mu - IFNULL( b.kirim_mu, 0 )- b.total_pajak_mu,
        IF
        ( b.kena_pajak = 'E', b.total_mu - IFNULL( b.diskon_dok_mu, 0 ), 0 )) AS dpp_mu 
    FROM
        tb_d_so a
        LEFT OUTER JOIN tb_m_so b ON b.kode_so = a.kode_so
        LEFT OUTER JOIN tb_m_sales c ON c.kode_sales = b.kode_sales
        LEFT OUTER JOIN tb_m_cust d ON d.kode_cust = b.kode_cust
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = d.kode_relasi
        LEFT OUTER JOIN tb_m_termin t ON t.kode_termin = b.kode_termin
        LEFT OUTER JOIN tb_m_item i ON i.kode_item = a.kode_item 
    WHERE
        a.kode_so = "${param1}"  
   `;
  return dbEnt.query(selectSql);
};
const getReportFormSO = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.kode_so AS kode_fj,
        a.id_so AS id_fj,
        a.kode_so AS kode_sj,
        a.id_so AS id_sj,
        a.kode_so AS kode_do,
        a.id_so AS id_do,
        a.kode_so,
        a.id_so,
        a.kode_item,
        a.diskripsi,
        a.satuan,
        a.qty,
        a.sat_std,
        a.qty_std,
        a.qty_sisa,
        a.kode_mu,
        a.kurs,
        a.kurs_pajak,
        a.harga_mu,
        a.diskon,
        a.diskon_mu,
        a.potongan_mu,
        a.kode_pajak,
        a.pajak,
        a.include,
        a.pajak_mu,
        a.jumlah_mu,
        a.jumlah_rp,
        a.berat,
        a.kode_dept,
        a.kode_kerja,
        0.00 AS hpp,
        'N' AS bonus,
        0 AS id_bonus,
        0 AS id_fbm,
        b.tgl_so AS tgl_fj,
        b.tgl_dikirim AS tgl_trxfj,
        b.no_reff,
        b.no_so AS no_fj,
        NULL AS no_sj,
        b.alamat_kirim,
        b.keterangan,
        b.via,
        b.fob,
        b.kode_mu,
        b.total_mu AS brutto,
        b.kirim_rp,
        b.kirim_mu,
        b.diskon_dok_rp,
        b.diskon_dok_mu,
        b.total_pajak_rp,
        b.total_pajak_mu,
        b.netto_rp,
        b.netto_mu,
        b.total_rp,
        b.total_mu,
        0 AS uang_muka_mu,
        b.kode_cust,
        b.kode_termin,
        b.kode_termin AS kode_termin_cetak_fj,
        CONCAT( "[ ", c.no_sales, " ] - ", c.nama_sales ) AS salesman,
        c.no_sales,
        c.nama_sales,
        d.no_cust,
        d.tipe,
        r.nama_relasi,
        t.nama_termin,
        t.tempo,
        i.no_item,
        ADDDATE( b.tgl_dikirim, t.tempo ) AS jatuh_tempo,
        a.harga_mu *
    IF
        ( a.satuan = a.sat_std, 1, a.qty * a.qty_std ) AS harga_jual,
        a.potongan_mu *
    IF
        ( a.satuan = a.sat_std, 1, a.qty * a.qty_std ) AS pot_jual,
    IF
        (
            b.kena_pajak = 'I',
            b.netto_mu - IFNULL( b.kirim_mu, 0 )- b.total_pajak_mu,
        IF
        ( b.kena_pajak = 'E', b.total_mu - IFNULL( b.diskon_dok_mu, 0 ), 0 )) AS dpp_mu,
        b.kena_pajak,
    IF
        ( i.nama_cetak = '' OR IFNULL( i.nama_cetak, '-' ) = '-', i.nama_item, i.nama_cetak ) AS nama_cetak 
    FROM
        tb_d_so a
        LEFT JOIN tb_m_so b ON b.kode_so = a.kode_so
        LEFT JOIN tb_m_sales c ON c.kode_sales = b.kode_sales
        LEFT JOIN tb_m_cust d ON d.kode_cust = b.kode_cust
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = d.kode_relasi
        LEFT JOIN tb_m_termin t ON t.kode_termin = b.kode_termin
        LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item 
    WHERE
        a.kode_so = "${param1}"
   `;
  return dbEnt.query(selectSql);
};
const getReportOutStanding = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        SELECT
        * 
    FROM
        (
        SELECT
            'Sales Order' AS jenis,
            m.no_so AS dokumen,
            m.tgl_so AS tanggal,
            i.no_item,
            i.nama_item,
            d.qty_sisa AS qty,
            ( d.jumlah_mu / d.qty_std )* d.qty_sisa AS jumlah 
        FROM
            tb_d_so d
            LEFT OUTER JOIN tb_m_so m ON m.kode_so = d.kode_so
            LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
        WHERE
            qty_sisa > 0 
            AND m.approval = 1 
            AND kode_cust = "${param1}" UNION ALL
        SELECT
            'Surat Perintah Muat' AS jenis,
            m.no_do AS dokumen,
            m.tgl_do AS tanggal,
            i.no_item,
            i.nama_item,
            d.qty_sisa AS qty,
            ( d.jumlah_mu / d.qty_std )* d.qty_sisa AS jumlah 
        FROM
            tb_d_do d
            LEFT OUTER JOIN tb_m_do m ON m.kode_do = d.kode_do
            LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
        WHERE
            qty_sisa > 0 
            AND kode_cust = "${param1}" UNION ALL
        SELECT
            'Surat Jalan' AS jenis,
            m.no_sj AS dokumen,
            m.tgl_sj AS tanggal,
            i.no_item,
            i.nama_item,
            ( d.qty_sisa - d.qty_retur ) AS qty,
            ( d.jumlah_mu / d.qty_std )*(
                qty_sisa - qty_retur 
            ) AS jumlah 
        FROM
            tb_d_sj d
            LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
            LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
        WHERE
            ( qty_sisa - qty_retur ) > 0 
            AND kode_cust = "${param1}" 
        ) a 
    ORDER BY
        jenis,
        dokumen,
        tanggal
   `;
  return dbEnt.query(selectSql);
};

const getReportFormPenyesuaianStok = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        m.tgl_ps,
        m.no_ps,
        m.keterangan,
        g.nama_gudang,
        i.no_item,
        i.nama_item,
        d.sat_std,
        d.qty_std,
        d.jumlah_rp,
        m.netto_rp 
    FROM
        tb_d_ps d
        LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
        LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang = m.kode_gudang
        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
    WHERE
        m.kode_ps = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getReportFormMK = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        d.kode_mk,
        m.no_mk,
        m.tgl_mk,
        fj.no_fj,
        fj.tgl_fj,
        tb.no_ttb,
        r.nama_relasi,
        r.alamat,
        d.diskripsi,
        d.qty,
        d.satuan,
        d.harga_mu,
        d.jumlah_rp,
        ( d.harga_mu - d.potongan_mu - d.diskon_mu )/ IFNULL( d.kurs, 1 ) AS harga_jual,
        (
        IF
        ( IFNULL( d.qty_std, 0 )= 0, 1, d.qty_std )* ( d.harga_mu - d.potongan_mu - d.diskon_mu ))/ IFNULL( d.kurs, 1 ) AS jumlah_jual,
    IF
        ((
                IFNULL( fj.netto_mu, 0 )- IFNULL( fj.uang_muka_mu, 0 )- IFNULL( fj.memo_mu, 0 )- IFNULL( fj.lunas_mu, 0 ))< 0,
            0,
            (
            IFNULL( fj.netto_mu, 0 )- IFNULL( fj.uang_muka_mu, 0 )- IFNULL( fj.memo_mu, 0 )- IFNULL( fj.lunas_mu, 0 ))) AS sisa_faktur,
        dfj.qty_std fqty,
        dfj.harga_mu fharga,
        dfj.diskon fdiskon,
        dfj.jumlah_mu fjumlah,
        m.keterangan,
        m.total_mu,
        m.diskon_dok_mu,
    IF
        (
            m.kena_pajak = 'I',
            m.netto_mu - m.total_pajak_mu,
        IF
        ( m.kena_pajak = 'E', m.total_mu - m.diskon_dok_mu, 0 )) AS dpp_mu,
        m.total_pajak_mu,
        m.netto_mu 
    FROM
        tb_d_mk d
        LEFT OUTER JOIN tb_m_mk m ON m.kode_mk = d.kode_mk
        LEFT OUTER JOIN tb_m_fj fj ON fj.kode_fj = m.kode_fj
        LEFT OUTER JOIN tb_d_fj dfj ON dfj.kode_fj = d.kode_fj 
        AND dfj.id_fj = d.id_fj 
        AND dfj.kode_item = d.kode_item -- left outer join tb_m_sj sj on sj.kode_sj=d.kode_sj
        LEFT OUTER JOIN tb_m_ttb tb ON tb.kode_ttb = d.kode_ttb -- left outer join tb_m_mpb mpb on mpb.kode_mpb=d.kode_mpb
        LEFT OUTER JOIN tb_m_cust cs ON cs.kode_cust = m.kode_cust
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = cs.kode_relasi 
    WHERE
        d.kode_mk = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getReportFormMBAntarGudang = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        m.tgl_mb,
        m.no_mb,
        m.keterangan,
        g.nama_gudang,
        h.nama_gudang nama_tujuan,
        i.no_item,
        i.nama_item,
        d.sat_std,
        d.qty_std,
        d.jumlah_rp,
        m.netto_rp,
        ( i.berat * d.qty_std ) AS berat2 
    FROM
        tb_d_mb d
        LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
        LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang = m.kode_gudang
        LEFT OUTER JOIN tb_m_gudang h ON h.kode_gudang = m.kode_tujuan
        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
    WHERE
        m.no_mb = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getReportFormMBPengambilanNonPKP = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.kode_mb,
        b.no_mb AS no_mutasi,
        b.tgl_mb AS tgl_mutasi,
        IFNULL( b.tgl_valuta, b.tgl_mb ) AS tgl_valuta,
        b.no_reff,
        a.no_kontrak,
        b.via,
        b.nopol,
        t.nip1 as nip_ttd,
        rs.nama_relasi AS supplier,
        CAST(
            CONCAT(
                IFNULL( rs.alamat, '' ),
            IF
                (
                    IFNULL( rs.alamat, '' )= '',
                    '',
                CHAR ( 13 )),
                IFNULL( rs.alamat2, '' ),
            IF
                (
                    IFNULL( rs.alamat2, '' )= '',
                    '',
                CHAR ( 13 )),
            IFNULL( rs.kota, '' )) AS CHAR ( 255 )) AS alamat_supplier,
        s.alias_nama AS nama_alias,
        CAST(
            CONCAT(
                IFNULL( s.alias_alamat, '' ),
            IF
                (
                    IFNULL( s.alias_alamat, '' )= '',
                    '',
                CHAR ( 13 )),
            IFNULL( s.alias_alamat2, '' )) AS CHAR ( 255 )) AS alamat_alias,
        rc.nama_relasi AS customer,
        CAST(
        IF
            (
                IFNULL( b.alamat_kirim, '' )= '',
                CONCAT(
                    IFNULL( c.alamat_kirim1, '' ),
                IF
                    (
                        IFNULL( c.alamat_kirim1, '' )= '',
                        '',
                    CHAR ( 13 )),
                    IFNULL( c.alamat_kirim2, '' ),
                IF
                    (
                        IFNULL( c.alamat_kirim2, '' )= '',
                        '',
                    CHAR ( 13 )),
                IFNULL( c.kota_kirim, '' )),
                b.alamat_kirim 
            ) AS CHAR ( 255 )) AS alamat_customer,
        b.keterangan,
        a.kode_item,
        f.no_item,#f.nama_item,
    IF
        ( TRIM( IFNULL( f.kustom3, '' ))<> '', f.kustom3, f.nama_item ) AS nama_item,
        a.satuan,
        a.qty,
        a.qty_std,#CAST(a.qty_std*f.berat AS DECIMAL(18,4)) berat,
        CAST(
            a.qty_std * CAST((
                    IFNULL( f.tebal, 0 )- 0.2 
                    )*(
                    IFNULL( f.tebal, 0 )- 0.2 
                )* 0.006165 * IFNULL( f.panjang, 0 ) AS DECIMAL ( 10, 2 )) AS DECIMAL ( 10, 2 )) AS berat 
    FROM
        tb_d_mb a
        LEFT JOIN tb_m_mb b ON b.kode_mb = a.kode_mb
        LEFT JOIN tb_m_supp s ON s.kode_supp = b.kode_supp
        LEFT JOIN tb_m_relasi rs ON rs.kode_relasi = s.kode_relasi
        LEFT JOIN tb_m_cust c ON c.kode_cust = b.kode_cust
        LEFT JOIN tb_m_relasi rc ON rc.kode_relasi = c.kode_relasi
        LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item 
        LEFT OUTER JOIN tb_cetakttd t ON t.kode_dokumen = a.kode_mb
    WHERE
        a.kode_mb = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getReportFormMBPengambilanNonPKPFix = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.kode_mb,
        b.no_mb AS no_mutasi,
        b.tgl_mb AS tgl_mutasi,
        IFNULL( b.tgl_valuta, b.tgl_mb ) AS tgl_valuta,
        b.no_reff,
        a.no_kontrak,
        b.via,
        b.nopol,
        t.nip1 as nip_ttd,
        rs.nama_relasi AS supplier,
        CAST(
            CONCAT(
                IFNULL( rs.alamat, '' ),
            IF
                (
                    IFNULL( rs.alamat, '' )= '',
                    '',
                CHAR ( 13 )),
                IFNULL( rs.alamat2, '' ),
            IF
                (
                    IFNULL( rs.alamat2, '' )= '',
                    '',
                CHAR ( 13 )),
            IFNULL( rs.kota, '' )) AS CHAR ( 255 )) AS alamat_supplier,
        s.alias_nama AS nama_alias,
        CAST(
            CONCAT(
                IFNULL( s.alias_alamat, '' ),
            IF
                (
                    IFNULL( s.alias_alamat, '' )= '',
                    '',
                CHAR ( 13 )),
            IFNULL( s.alias_alamat2, '' )) AS CHAR ( 255 )) AS alamat_alias,
        rc.nama_relasi AS customer,
        CAST(
        IF
            (
                IFNULL( b.alamat_kirim, '' )= '',
                CONCAT(
                    IFNULL( c.alamat_kirim1, '' ),
                IF
                    (
                        IFNULL( c.alamat_kirim1, '' )= '',
                        '',
                    CHAR ( 13 )),
                    IFNULL( c.alamat_kirim2, '' ),
                IF
                    (
                        IFNULL( c.alamat_kirim2, '' )= '',
                        '',
                    CHAR ( 13 )),
                IFNULL( c.kota_kirim, '' )),
                b.alamat_kirim 
            ) AS CHAR ( 255 )) AS alamat_customer,
        b.keterangan,
        a.kode_item,
        f.no_item,#f.nama_item,
    IF
        ( TRIM( IFNULL( f.kustom3, '' ))<> '', f.kustom3, f.nama_item ) AS nama_item,
        a.satuan,
        a.qty,
        a.qty_std,#CAST(a.qty_std*f.berat AS DECIMAL(18,4)) berat,
        CAST(
            a.qty_std * CAST((
                    IFNULL( f.tebal, 0 )- 0.2 
                    )*(
                    IFNULL( f.tebal, 0 )- 0.2 
                )* 0.006165 * IFNULL( f.panjang, 0 ) AS DECIMAL ( 10, 2 )) AS DECIMAL ( 10, 2 )) AS berat 
    FROM
        tb_d_mb a
        LEFT JOIN tb_m_mb b ON b.kode_mb = a.kode_mb
        LEFT JOIN tb_m_supp s ON s.kode_supp = b.kode_supp
        LEFT JOIN tb_m_relasi rs ON rs.kode_relasi = s.kode_relasi
        LEFT JOIN tb_m_cust c ON c.kode_cust = b.kode_cust
        LEFT JOIN tb_m_relasi rc ON rc.kode_relasi = c.kode_relasi
        LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item 
        LEFT OUTER JOIN tb_cetakttd t ON t.kode_dokumen = a.kode_mb
    WHERE
        a.kode_mb = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getReportFormMBPengambilanPKP = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.kode_mb,
        b.no_mb AS no_mutasi,
        b.tgl_mb AS tgl_mutasi,
        IFNULL( b.tgl_valuta, b.tgl_mb ) AS tgl_valuta,
        b.no_reff,
        a.no_kontrak,
        b.via,
        b.nopol,
        rs.nama_relasi AS supplier,
        CAST(
            CONCAT(
                IFNULL( rs.alamat, '' ),
            IF
                (
                    IFNULL( rs.alamat, '' )= '',
                    '',
                CHAR ( 13 )),
                IFNULL( rs.alamat2, '' ),
            IF
                (
                    IFNULL( rs.alamat2, '' )= '',
                    '',
                CHAR ( 13 )),
            IFNULL( rs.kota, '' )) AS CHAR ( 255 )) AS alamat_supplier,
        s.alias_nama AS nama_alias,
        CAST(
            CONCAT(
                IFNULL( s.alias_alamat, '' ),
            IF
                (
                    IFNULL( s.alias_alamat, '' )= '',
                    '',
                CHAR ( 13 )),
            IFNULL( s.alias_alamat2, '' )) AS CHAR ( 255 )) AS alamat_alias,
        rc.nama_relasi AS customer,
        CAST(
        IF
            (
                IFNULL( b.alamat_kirim, '' )= '',
                CONCAT(
                    IFNULL( c.alamat_kirim1, '' ),
                IF
                    (
                        IFNULL( c.alamat_kirim1, '' )= '',
                        '',
                    CHAR ( 13 )),
                    IFNULL( c.alamat_kirim2, '' ),
                IF
                    (
                        IFNULL( c.alamat_kirim2, '' )= '',
                        '',
                    CHAR ( 13 )),
                IFNULL( c.kota_kirim, '' )),
                b.alamat_kirim 
            ) AS CHAR ( 255 )) AS alamat_customer,
        b.keterangan,
        a.kode_item,
        f.no_item,#f.nama_item,
    IF
        ( TRIM( IFNULL( f.kustom3, '' ))<> '', f.kustom3, f.nama_item ) AS nama_item,
        a.satuan,
        a.qty,
        a.qty_std,#CAST(a.qty_std*f.berat AS DECIMAL(18,4)) berat,
        CAST(
            a.qty_std * CAST((
                    IFNULL( f.tebal, 0 )- 0.2 
                    )*(
                    IFNULL( f.tebal, 0 )- 0.2 
                )* 0.006165 * IFNULL( f.panjang, 0 ) AS DECIMAL ( 10, 2 )) AS DECIMAL ( 10, 2 )) AS berat 
    FROM
        tb_d_mb a
        LEFT JOIN tb_m_mb b ON b.kode_mb = a.kode_mb
        LEFT JOIN tb_m_supp s ON s.kode_supp = b.kode_supp
        LEFT JOIN tb_m_relasi rs ON rs.kode_relasi = s.kode_relasi
        LEFT JOIN tb_m_cust c ON c.kode_cust = b.kode_cust
        LEFT JOIN tb_m_relasi rc ON rc.kode_relasi = c.kode_relasi
        LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item 
    WHERE
        a.kode_mb = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getReportFormMBPengambilanPKPFix = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.kode_mb,
        b.no_mb AS no_mutasi,
        b.tgl_mb AS tgl_mutasi,
        IFNULL( b.tgl_valuta, b.tgl_mb ) AS tgl_valuta,
        b.no_reff,
        a.no_kontrak,
        b.via,
        t.nip1 as nip_ttd,
        b.nopol,
        rs.nama_relasi AS supplier,
        CAST(
            CONCAT(
                IFNULL( rs.alamat, '' ),
            IF
                (
                    IFNULL( rs.alamat, '' )= '',
                    '',
                CHAR ( 13 )),
                IFNULL( rs.alamat2, '' ),
            IF
                (
                    IFNULL( rs.alamat2, '' )= '',
                    '',
                CHAR ( 13 )),
            IFNULL( rs.kota, '' )) AS CHAR ( 255 )) AS alamat_supplier,
        s.alias_nama AS nama_alias,
        CAST(
            CONCAT(
                IFNULL( s.alias_alamat, '' ),
            IF
                (
                    IFNULL( s.alias_alamat, '' )= '',
                    '',
                CHAR ( 13 )),
            IFNULL( s.alias_alamat2, '' )) AS CHAR ( 255 )) AS alamat_alias,
        rc.nama_relasi AS customer,
        CAST(
        IF
            (
                IFNULL( b.alamat_kirim, '' )= '',
                CONCAT(
                    IFNULL( c.alamat_kirim1, '' ),
                IF
                    (
                        IFNULL( c.alamat_kirim1, '' )= '',
                        '',
                    CHAR ( 13 )),
                    IFNULL( c.alamat_kirim2, '' ),
                IF
                    (
                        IFNULL( c.alamat_kirim2, '' )= '',
                        '',
                    CHAR ( 13 )),
                IFNULL( c.kota_kirim, '' )),
                b.alamat_kirim 
            ) AS CHAR ( 255 )) AS alamat_customer,
        b.keterangan,
        a.kode_item,
        f.no_item,#f.nama_item,
    IF
        ( TRIM( IFNULL( f.kustom3, '' ))<> '', f.kustom3, f.nama_item ) AS nama_item,
        a.satuan,
        a.qty,
        a.qty_std,#CAST(a.qty_std*f.berat AS DECIMAL(18,4)) berat,
        CAST(
            a.qty_std * CAST((
                    IFNULL( f.tebal, 0 )- 0.2 
                    )*(
                    IFNULL( f.tebal, 0 )- 0.2 
                )* 0.006165 * IFNULL( f.panjang, 0 ) AS DECIMAL ( 10, 2 )) AS DECIMAL ( 10, 2 )) AS berat 
    FROM
        tb_d_mb a
        LEFT JOIN tb_m_mb b ON b.kode_mb = a.kode_mb
        LEFT JOIN tb_m_supp s ON s.kode_supp = b.kode_supp
        LEFT JOIN tb_m_relasi rs ON rs.kode_relasi = s.kode_relasi
        LEFT JOIN tb_m_cust c ON c.kode_cust = b.kode_cust
        LEFT JOIN tb_m_relasi rc ON rc.kode_relasi = c.kode_relasi
        LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item 
        LEFT OUTER JOIN tb_cetakttd t ON t.kode_dokumen = a.kode_mb
    WHERE
        a.kode_mb = "${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getReportFormMBAntarEkspedisi = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT       
        a.kode_mb,
        b.no_mb AS no_mutasi,
        b.tgl_mb AS tgl_mutasi,
        IFNULL( b.tgl_valuta, b.tgl_mb ) AS tgl_valuta,
        b.no_reff,
        a.no_kontrak,
        b.via,
        b.nopol,
        rs.nama_relasi AS supplier,
        CAST(
            CONCAT(
                IFNULL( rs.alamat, '' ),
            IF
                (
                    IFNULL( rs.alamat, '' )= '',
                    '',
                CHAR ( 13 )),
                IFNULL( rs.alamat2, '' ),
            IF
                (
                    IFNULL( rs.alamat2, '' )= '',
                    '',
                CHAR ( 13 )),
            IFNULL( rs.kota, '' )) AS CHAR ( 255 )) AS alamat_supplier,
        s.alias_nama AS nama_alias,
        CAST(
            CONCAT(
                IFNULL( s.alias_alamat, '' ),
            IF
                (
                    IFNULL( s.alias_alamat, '' )= '',
                    '',
                CHAR ( 13 )),
            IFNULL( s.alias_alamat2, '' )) AS CHAR ( 255 )) AS alamat_alias,
        rc.nama_relasi AS customer,
        CAST(
        IF
            (
                IFNULL( b.alamat_kirim, '' )= '',
                CONCAT(
                    IFNULL( c.alamat_kirim1, '' ),
                IF
                    (
                        IFNULL( c.alamat_kirim1, '' )= '',
                        '',
                    CHAR ( 13 )),
                    IFNULL( c.alamat_kirim2, '' ),
                IF
                    (
                        IFNULL( c.alamat_kirim2, '' )= '',
                        '',
                    CHAR ( 13 )),
                IFNULL( c.kota_kirim, '' )),
                b.alamat_kirim 
            ) AS CHAR ( 255 )) AS alamat_customer,
        b.keterangan,
        a.kode_item,
        f.no_item,#f.nama_item,
    IF
        ( TRIM( IFNULL( f.kustom3, '' ))<> '', f.kustom3, f.nama_item ) AS nama_item,
        a.satuan,
        a.qty,
        a.qty_std,#CAST(a.qty_std*f.berat AS DECIMAL(18,4)) berat,
        CAST(
            a.qty_std * CAST((
                    IFNULL( f.tebal, 0 )- 0.2 
                    )*(
                    IFNULL( f.tebal, 0 )- 0.2 
                )* 0.006165 * IFNULL( f.panjang, 0 ) AS DECIMAL ( 10, 2 )) AS DECIMAL ( 10, 2 )) AS berat 
    FROM
        tb_d_mb a
        LEFT JOIN tb_m_mb b ON b.kode_mb = a.kode_mb
        LEFT JOIN tb_m_supp s ON s.kode_supp = b.kode_supp
        LEFT JOIN tb_m_relasi rs ON rs.kode_relasi = s.kode_relasi
        LEFT JOIN tb_m_cust c ON c.kode_cust = b.kode_cust
        LEFT JOIN tb_m_relasi rc ON rc.kode_relasi = c.kode_relasi
        LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item 
    WHERE
        a.kode_mb = "${param1}"
 
   `;
  return dbEnt.query(selectSql);
};
const getReportFormMBAntarEkspedisiFix = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT       
        a.kode_mb,
        b.no_mb AS no_mutasi,
        b.tgl_mb AS tgl_mutasi,
        IFNULL( b.tgl_valuta, b.tgl_mb ) AS tgl_valuta,
        b.no_reff,
        a.no_kontrak,
        b.via,
        t.nip1 as nip_ttd,
        b.nopol,
        rs.nama_relasi AS supplier,
        CAST(
            CONCAT(
                IFNULL( rs.alamat, '' ),
            IF
                (
                    IFNULL( rs.alamat, '' )= '',
                    '',
                CHAR ( 13 )),
                IFNULL( rs.alamat2, '' ),
            IF
                (
                    IFNULL( rs.alamat2, '' )= '',
                    '',
                CHAR ( 13 )),
            IFNULL( rs.kota, '' )) AS CHAR ( 255 )) AS alamat_supplier,
        s.alias_nama AS nama_alias,
        CAST(
            CONCAT(
                IFNULL( s.alias_alamat, '' ),
            IF
                (
                    IFNULL( s.alias_alamat, '' )= '',
                    '',
                CHAR ( 13 )),
            IFNULL( s.alias_alamat2, '' )) AS CHAR ( 255 )) AS alamat_alias,
        rc.nama_relasi AS customer,
        CAST(
        IF
            (
                IFNULL( b.alamat_kirim, '' )= '',
                CONCAT(
                    IFNULL( c.alamat_kirim1, '' ),
                IF
                    (
                        IFNULL( c.alamat_kirim1, '' )= '',
                        '',
                    CHAR ( 13 )),
                    IFNULL( c.alamat_kirim2, '' ),
                IF
                    (
                        IFNULL( c.alamat_kirim2, '' )= '',
                        '',
                    CHAR ( 13 )),
                IFNULL( c.kota_kirim, '' )),
                b.alamat_kirim 
            ) AS CHAR ( 255 )) AS alamat_customer,
        b.keterangan,
        a.kode_item,
        f.no_item,#f.nama_item,
    IF
        ( TRIM( IFNULL( f.kustom3, '' ))<> '', f.kustom3, f.nama_item ) AS nama_item,
        a.satuan,
        a.qty,
        a.qty_std,#CAST(a.qty_std*f.berat AS DECIMAL(18,4)) berat,
        CAST(
            a.qty_std * CAST((
                    IFNULL( f.tebal, 0 )- 0.2 
                    )*(
                    IFNULL( f.tebal, 0 )- 0.2 
                )* 0.006165 * IFNULL( f.panjang, 0 ) AS DECIMAL ( 10, 2 )) AS DECIMAL ( 10, 2 )) AS berat 
    FROM
        tb_d_mb a
        LEFT JOIN tb_m_mb b ON b.kode_mb = a.kode_mb
        LEFT JOIN tb_m_supp s ON s.kode_supp = b.kode_supp
        LEFT JOIN tb_m_relasi rs ON rs.kode_relasi = s.kode_relasi
        LEFT JOIN tb_m_cust c ON c.kode_cust = b.kode_cust
        LEFT JOIN tb_m_relasi rc ON rc.kode_relasi = c.kode_relasi
        LEFT JOIN tb_m_item f ON f.kode_item = a.kode_item 
        LEFT OUTER JOIN tb_cetakttd t ON t.kode_dokumen = a.kode_mb
    WHERE
        a.kode_mb = "${param1}"
 
   `;
  return dbEnt.query(selectSql);
};

const getReportFormPemasukanLainBMMaster = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  // SQL queries
  const selectSql = `
        SELECT
            m.*,
            a.no_akun AS no_akun_debet,
            a.nama_akun AS nama_akun_debet,
            concat( a.no_akun, ' - ', a.nama_akun ) AS ket_debet,
            a.kode_mu,
            ( CASE WHEN kosong = '0' THEN 'Baru' WHEN kosong = '1' THEN 'Cair' WHEN kosong = '2' THEN 'Tolak' ELSE NULL END ) AS status_warkat,
            ifnull( c.filegambar, '' ) AS gambar1,
            ifnull( d.filegambar, '' ) AS gambar2
        FROM
            tb_m_keuangan m
            LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun_debet
            LEFT OUTER JOIN tb_images c ON c.kode_dokumen = m.kode_dokumen
            AND c.id_dokumen = 1
            LEFT OUTER JOIN tb_images d ON d.kode_dokumen = m.kode_dokumen
            AND d.id_dokumen = 2
        WHERE m.dokumen = "BM" AND no_dokumen LIKE '${param1}%'

        ORDER BY
            no_dokumen
    `;
  return dbEnt.query(selectSql);
};
const getReportFormPemasukanLainBMDetail = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  // SQL queries
  const selectSql = `
     SELECT
        m.*,
        a.no_akun AS no_akun,
        a.nama_akun AS nama_akun,
        a.tipe,
        k.no_kerja,
    IF
        (
            a.tipe = 'Hutang',
            concat( sd.no_supp, '-', rsd.nama_relasi ),
        IF
            (
                a.tipe = 'Piutang',
                concat( cd.no_cust, '-', rcd.nama_relasi ),
            concat( sl.no_subledger, '-', sl.nama_subledger ))) AS nama_subledger,
        ( m.jumlah_mu *- 1 ) AS nilai_mu 
    FROM
        tb_d_jurnal m
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun
        LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
        LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
        LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_subledger
        LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja = m.kode_kerja 
    WHERE
        m.kode_dokumen ="${param1}"
        AND m.id_dokumen >1
    `;
  return dbEnt.query(selectSql);
};
const getReportFormPHU = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setDefaultMu = `SET @defaultMU = ( SELECT kode_mu FROM tb_perusahaan LIMIT 1 );`;
  const selectSql = `
    SELECT
        a.*,
        cast(
        IF
            (
                b.kode_mu = @defaultMU,
                format( b.netto_mu - b.memo_mu, 2 ),
                concat(
                    b.kode_mu,
                    ' ',
                    format( b.netto_mu - b.memo_mu - b.total_pajak_mu, 2 ),
                IF
                    (
                        b.total_pajak_rp > 0,
                        concat(
                            '; ',
                        @defaultMU,
                        ' ',
                    format( b.total_pajak_rp - b.memo_pajak, 2 )),
                    '' 
                ))) AS CHAR ( 150 )) total_hutang,
    b.netto_mu - b.memo_mu - b.lunas_mu AS owing,
    b.netto_mu - b.memo_mu total_faktur,
    b.total_pajak_rp - b.memo_pajak total_pajak,
    b.lunas_mu,
    b.lunas_pajak,
    IF
        (
            b.kode_mu = @defaultMU,
            b.netto_mu - b.memo_mu - b.lunas_mu,
        IF
            (
                a.pajak = 'Y',
                b.total_pajak_rp - b.memo_pajak - b.lunas_pajak,
                b.netto_mu - b.memo_mu -(
                    b.total_pajak_mu -(
                        b.memo_pajak / b.kurs_pajak 
                    ))- b.lunas_mu 
            ) 
        ) sisa_hutang,
        a.bayar_mu bayar,
        b.no_fb,
        b.tgl_fb,
        cast(
        IF
        ( a.bayar_mu > 0, 'Y', 'N' ) AS CHAR ( 1 )) byr,
        b.kode_mu,
        b.kurs,
        b.kurs_pajak,
        adddate( b.tgl_buku, d.tempo ) tgl_jt,
        datediff(
            adddate( b.tgl_buku, d.tempo ),
        curdate()) hari,
        udf_ambil_nosj ( a.kode_fb ) no_sj,
        m.*,
        m.jumlah_mu *- 1 AS jumlah_mis,
        r.nama_relasi,
        r.alamat,
        concat( "[", n.no_akun, "] - ", n.nama_akun ) nama_akun,
        (
        SELECT
            db.no_vch 
        FROM
            tb_d_vch da
            LEFT JOIN tb_m_vch db ON db.kode_vch = da.kode_vch 
        WHERE
            da.kode_fb = a.kode_fb 
            AND db.jenis <> 'B' 
            LIMIT 1 
        ) AS no_vch 
    FROM
        tb_d_pembayaran a
        LEFT OUTER JOIN tb_m_fb b ON b.kode_fb = a.kode_fb
        LEFT OUTER JOIN tb_m_termin d ON d.kode_termin = b.kode_termin
        LEFT OUTER JOIN tb_m_keuangan m ON m.kode_dokumen = a.kode_dokumen
        LEFT OUTER JOIN tb_m_supp s ON s.kode_supp = m.kode_supp
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
        LEFT OUTER JOIN tb_m_akun n ON n.kode_akun = m.kode_akun_kredit 
    WHERE
        a.kode_dokumen = "${param1}"
   `;
  return dbEnt.query(setDefaultMu).then(() => dbEnt.query(selectSql));
};

const getReportFormJU = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        m.*,
        a.no_akun AS no_akun,
        a.nama_akun AS nama_akun,
        a.tipe,
        k.no_kerja,
    IF
        (
            a.tipe = 'Hutang',
            concat( sd.no_supp, '-', rsd.nama_relasi ),
        IF
            (
                a.tipe = 'Piutang',
                concat( cd.no_cust, '-', rcd.nama_relasi ),
            concat( sl.no_subledger, '-', sl.nama_subledger ))) AS nama_subledger 
    FROM
        tb_d_jurnal m
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun
        LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
        LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
        LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_subledger
        LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja = m.kode_kerja 
    WHERE
        m.kode_dokumen = "${param1}"
   `;
  return dbEnt.query(selectSql);
};
const getReportFormPengeluaranLainBKK = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        m.*,
        ( SELECT sum( jumlah_mu ) FROM tb_d_jurnal WHERE kode_dokumen = "${param1}" AND id_dokumen > 1 GROUP BY kode_dokumen ) AS jumlah,
        a.no_akun AS no_akun,
        a.nama_akun AS nama_akun,
        a.tipe,
        k.no_kerja,
    IF
        (
            a.tipe = 'Hutang',
            concat( sd.no_supp, '-', rsd.nama_relasi ),
        IF
            (
                a.tipe = 'Piutang',
                concat( cd.no_cust, '-', rcd.nama_relasi ),
            concat( sl.no_subledger, '-', sl.nama_subledger ))) AS nama_subledger 
    FROM
        tb_d_jurnal m
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun
        LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
        LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
        LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_subledger
        LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja = m.kode_kerja 
    WHERE
        m.kode_dokumen = "${param1}" 
        AND m.id_dokumen >1;
   `;
  return dbEnt.query(selectSql);
};

const getReportFormFPB = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.*,
        IFNULL( diskon_mu, 0 )+ IFNULL( potongan_mu, 0 ) AS pot_mu,
        a.harga_mu * b.kurs AS harga_rp,
        a.jumlah_mu / a.qty_std AS harga_std,
        b.userid AS peminta,
        b.no_fpb,
        b.keterangan,
        b.alamat_kirim AS alamat,
        b.tgl_berlaku,
        b.fob,
        b.tgl_fpb,
        b.tgl_berlaku AS tgl_blk,
        b.total_mu,
        b.total_pajak_mu,
        b.kirim_mu,
        b.diskon_dok_mu,
        b.netto_mu,
        b.tgl_kirim,
        d.kode_supp,
        a.qty_std * f.berat AS jml_berat,
        b.kode_entitas,
        e.nama_relasi,
        e.alamat AS alamat_relasi,
        f.no_item,
    IF
        (
            LOCATE( 'Net', t.nama_termin )> 1,
            CONCAT( t.nama_termin, ' Hari' ),
        IF
            (
                t.tempo = 0,
                t.nama_termin,
            CONCAT( t.tempo, ' Hari' ))) AS nama_termin,
    IF
        (
            b.kena_pajak = 'I',
            b.netto_mu - IFNULL( b.kirim_mu, 0 )- b.total_pajak_mu,
        IF
        ( b.kena_pajak = 'E', b.total_mu - IFNULL( b.diskon_dok_mu, 0 ), 0 )) AS dpp_mu 
    FROM
        tb_d_fpb a
        LEFT OUTER JOIN tb_m_fpb b ON b.kode_fpb = a.kode_fpb
        LEFT OUTER JOIN tb_m_supp d ON d.kode_supp = b.kode_supp
        LEFT OUTER JOIN tb_m_relasi e ON e.kode_relasi = d.kode_relasi
        LEFT OUTER JOIN tb_m_item f ON f.kode_item = a.kode_item
        LEFT OUTER JOIN tb_m_termin t ON t.kode_termin = b.kode_termin
    WHERE
        a.kode_fpb = "${param1}" 
    GROUP BY
        a.kode_fpb,
        a.id_fpb
   `;
  return dbEnt.query(selectSql);
};

const getReportFormFPAC = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT 
  a.*,
  IFNULL(diskon_mu,0)+IFNULL(potongan_mu,0) AS pot_mu,
  a.harga_mu*b.kurs AS harga_rp,
  a.jumlah_mu/a.qty_std AS harga_std,
  b.userid AS peminta,b.no_fpac,b.keterangan,b.alamat_kirim AS alamat,b.tgl_berlaku,b.fob,
  b.tgl_fpac,b.tgl_berlaku AS tgl_blk,
  b.total_mu, b.total_pajak_mu, b.kirim_mu, b.diskon_dok_mu, b.netto_mu,b.tgl_kirim,
  b.entitas_cabang_jual, 
  d.kode_supp,a.qty_std*f.berat AS jml_berat,b.kode_entitas,
  e.nama_relasi,e.alamat AS alamat_relasi,
  f.no_item,
  IF(LOCATE('Net',t.nama_termin)>1,CONCAT(t.nama_termin,' Hari'),
     IF(t.tempo=0,t.nama_termin,CONCAT(t.tempo,' Hari'))) AS nama_termin,
  IF(b.kena_pajak='I', b.netto_mu-IFNULL(b.kirim_mu,0)-b.total_pajak_mu,
    IF(b.kena_pajak='E', b.total_mu-IFNULL(b.diskon_dok_mu,0),0)) AS dpp_mu     
FROM tb_d_fpac a
LEFT OUTER JOIN tb_m_fpac b ON b.kode_fpac=a.kode_fpac
LEFT OUTER JOIN tb_m_supp d ON d.kode_supp=b.kode_supp
LEFT OUTER JOIN tb_m_relasi e ON e.kode_relasi=d.kode_relasi
LEFT OUTER JOIN tb_m_item f ON f.kode_item=a.kode_item
LEFT OUTER JOIN tb_m_termin t ON t.kode_termin=b.kode_termin
WHERE a.kode_fpac='${param1}'  
GROUP BY a.kode_fpac,a.id_fpac
   `;
  return dbEnt.query(selectSql);
};

const getReportFormPPI = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setIsTunai = `SET @isTunai= EXISTS( SELECT aa.kode_fj FROM tb_d_penerimaan aa LEFT JOIN tb_m_fj bb ON bb.kode_fj=aa.kode_fj WHERE IFNULL(bb.cetak_tunai,'N')='Y' AND aa.kode_dokumen = "${param1}" ); `;
  const selectSql = `
    SELECT  
        k.*,
            /*if(k.kosong='B' or k.kosong='T' or k.kosong='C',*/concat("[",n.no_akun,"] - ",n.nama_akun)/*,null)*/ nama_akun,
            /*if(k.kosong='B' or k.kosong='T' or k.kosong='C',*/DATE_FORMAT(k.tgl_valuta,"%d-%m-%Y")/*,null)*/ tglvaluta,
            TIMESTAMPDIFF(DAY,k.tgl_valuta,DATE(c.tgl_fj)) * -1 AS umur_warkat,
        c.kode_fj,
        c.no_fj, 
        c.tgl_fj,
        adddate(c.tgl_Fj,b.tempo) as JT,
        c.netto_mu,
        c.Lunas_mu ,
        c.kode_mu,
        c.total_pajak_rp,
        c.kode_mu,
        a.kode_dokumen,
        a.kode_fj ,
        a.id_dokumen,
        a.pajak,
        a.bayar_mu,
        a.bayar_mu as Lunas_awal, 
        a.pay,((ifnull(c.netto_mu,0)-ifnull(c.memo_mu,0))-(ifnull(c.Lunas_mu,0)-ifnull(a.bayar_mu,0))) as owing,
        if(@isTunai,'TUNAI',r.nama_relasi) as nama_relasi
    from 
        tb_m_fj c 
        left outer join tb_d_penerimaan a on a.kode_fj=c.kode_fj 
        left join tb_m_termin b on b.kode_termin=c.kode_termin
        left outer join tb_m_cust t on t.kode_cust=c.kode_cust
        left outer join tb_m_relasi r on r.kode_relasi=t.kode_relasi
        left outer join tb_m_keuangan k on k.kode_dokumen=a.kode_dokumen
            left join tb_m_akun n on n.kode_akun=k.kode_akun_debet
    where  	
    a.kode_dokumen = "${param1}" 
    order by c.no_fj
   `;
  return dbEnt.query(selectSql);
};
const getDetailHutangSupplier = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const akhir = moment().format('YYYY-MM-DD');
  const selectSql = `
    SELECT
        r.nama_relasi,
        s.no_supp,
        p.no_reff AS no_SJ_Supp,
        p.tgl_sj,
        m.no_fb,
        m.tgl_fb,
        IFNULL( m.tgl_trxfb, m.tgl_fb ) AS tgl_trxfb,
        IFNULL( m.netto_mu, 0 )-(
            IFNULL((
            SELECT
                SUM( aa.bayar_mu ) 
            FROM
                tb_d_pembayaran aa
                LEFT JOIN tb_m_keuangan bb ON ( bb.kode_dokumen = aa.kode_dokumen ) 
            WHERE
                aa.kode_fb = m.kode_fb 
                AND bb.tgl_dokumen <= "${akhir}" AND IF ( DATE (${akhir}) >= DATE ( bb.tgl_pengakuan ),
                IFNULL( bb.kosong, '' )<> 'T',
                TRUE 
                ) 
                ),
            0 
            ) + IFNULL((
            SELECT
                SUM( dd.jumlah_mu ) 
            FROM
                tb_m_mpb mm
                LEFT OUTER JOIN tb_d_mpb dd ON dd.kode_mpb = mm.kode_mpb
                LEFT OUTER JOIN tb_d_fb aa ON aa.kode_lpb = dd.kode_lpb 
                AND aa.id_lpb = dd.id_lpb 
            WHERE
                aa.kode_fb = m.kode_fb 
                AND mm.tgl_mpb <= "${akhir}" 
            ),
            0 
            ) 
        ) AS Sisa_utang,
        ADDDATE( DATE ( IFNULL( m.tgl_trxfb, m.tgl_fb )), INTERVAL t.tempo DAY ) AS jatuh_tempo,
        TIMESTAMPDIFF(
            DAY,
            CURDATE(),(
            ADDDATE( DATE ( IFNULL( m.tgl_trxfb, m.tgl_fb )), INTERVAL t.tempo DAY ))) AS umur,
        t.tempo,
        t.nama_termin,
        n.no_vch 
        FROM
        tb_m_fb m
        LEFT JOIN tb_m_lpb p ON p.kode_lpb = m.kode_lpb
        LEFT JOIN tb_m_supp s ON s.kode_supp = m.kode_supp
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
        LEFT JOIN tb_m_termin t ON t.kode_termin = m.kode_termin
        LEFT JOIN tb_d_vch a ON a.kode_fb = m.kode_fb
        LEFT JOIN tb_m_vch n ON n.kode_vch = a.kode_vch  
        WHERE
        m.kode_supp = "${param1}" 
        AND 
        m.tgl_fb <= "${akhir}" HAVING Sisa_utang > 0 
        ORDER BY
        s.no_supp,
        p.tgl_sj,
        m.no_fb
   `;
  return dbEnt.query(selectSql);
};

const getDetailHistoryBayarSupplier = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setSupplier = `SET @Supplier = ${param1};`;
  const selectSql = `
    SELECT
        *,
        TIMESTAMPDIFF(
            DAY,
        IF
            ( st = "Tolak" OR st = "Cair", tgl_real, tgl_dokumen ),
        DATE ( tgl_fb )) * - 1 AS umur,
        IF
        ( st = "Warkat" OR st = "Tolak" OR st = "Memo Debet", 0, bayar ) AS realisasi 
        FROM
        (
            (
            SELECT
            IF
            (
                b.kosong = "W",
                "Warkat",
            IF
                (
                b.kosong = "T",
                "Tolak",
                IF
                (
                    b.kosong = "C",
                    "Cair",
                IF
                ( TRIM( IFNULL( b.no_warkat, "" ))<> "", "Transfer", "Tunai" )))) AS st,
            b.no_dokumen,
            b.tgl_dokumen,
            b.no_warkat,
            CAST(
            IF
                ((
                    b.kosong <> "W" 
                    AND b.kosong <> "C" 
                    AND b.kosong <> "T" 
                    ) 
                OR b.kosong IS NULL,
                NULL,
                DATE ( tgl_valuta )) AS DATETIME 
            ) tgl_tempo,
            CAST(
            IF
                ((
                    b.kosong <> "C" 
                    AND b.kosong <> "T" 
                    ) 
                OR b.kosong IS NULL,
                NULL,
                DATE ( tgl_pengakuan )) AS DATETIME 
            ) tgl_real,
            d.no_fb,
            d.tgl_fb,
            d.netto_mu,
            a.bayar_mu bayar, 
            r.nama_relasi
            FROM
            tb_d_pembayaran a
            LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
            LEFT JOIN tb_m_fb d ON d.kode_fb = a.kode_fb
            LEFT JOIN tb_m_supp s ON s.kode_supp = d.kode_supp
            LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi 
            WHERE# (LOWER(s.tipe)<>"cabang") AND
            ( s.no_supp = @Supplier ) 
            ORDER BY
            b.tgl_dokumen 
            ) UNION ALL
            (
            SELECT
            "Memo Debet" AS st,
            a.no_mpb AS no_dokumen,
            a.tgl_mpb AS tgl_dokumen,
            NULL AS no_warkat,
            NULL tgl_tempo,
            NULL tgl_real,
            d.no_fb,
            d.tgl_fb,
            d.netto_mu,
            a.netto_rp bayar,
            r.nama_relasi
            FROM
            tb_m_mpb a
            LEFT JOIN ( SELECT DISTINCT a.kode_mpb, b.kode_fb FROM tb_d_mpb a LEFT JOIN tb_d_fb b ON b.kode_lpb = a.kode_lpb ) b ON b.kode_mpb = a.kode_mpb
            LEFT JOIN tb_m_fb d ON d.kode_fb = b.kode_fb
            LEFT JOIN tb_m_supp s ON s.kode_supp = a.kode_supp
            LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi 
            WHERE# (LOWER(s.tipe)<>"cabang") AND
            ( s.no_supp = @Supplier ) 
            ORDER BY
            a.tgl_mpb 
            ) 
        ) a 
        ORDER BY
        tgl_dokumen DESC 
        LIMIT 5000;
   `;
  return dbEnt.query(setSupplier).then(() => dbEnt.query(selectSql));
};

const getReportFormFBM = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setCollation = `SET collation_connection = 'latin1_general_ci';`;
  const setSQLWARNING = `SET SQL_WARNINGS=0;`;
  const selectSql = `
    SELECT        
        d.no_fbm,d.tgl_fbm,        
        c.kode_fbm,c.id_fbm,c.qty,c.harga_rp,c.diskripsi,c.no_kontrak,c.berat,
        c.qty_sj,c.qty_utuh,c.qty_patah,c.qty_pabrik_split,c.qty_ekspedisi_split,
        c.qty_pabrik_real,c.qty_sj-c.qty_pabrik_real AS qty_terima, 
        d.total_rp,d.netto_rp,d.total_berat,
        d.kode_supp,d.no_mb,d.nopol,d.kode_gudang,d.kode_tujuan,d.via,
        d.userid,d.tgl_approval,
        f.nama_relasi,
        g.nama_gudang,h.nama_gudang AS nama_tujuan,                    
        d.total_berat-d.total_berat_ekspedisi AS sub_berat_detail,
        d.total_rp-d.total_klaim_ekspedisi AS sub_total_detail,
        l.tgl_mb,m.no_fj as no_fj_cust,n.no_fj as no_fj_pabrik,
        o.no_fj as no_fj_exp, c.qty_ps_utuh, c.qty_ps_patah    
    FROM tb_d_fbm c 
        LEFT OUTER JOIN tb_m_fbm d ON d.kode_fbm=c.kode_fbm
        LEFT OUTER JOIN tb_m_supp e ON e.kode_supp=d.kode_supp
        LEFT OUTER JOIN tb_m_relasi f ON f.kode_relasi=e.kode_relasi
        LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=d.kode_gudang
        LEFT OUTER JOIN tb_m_gudang h ON h.kode_gudang=d.kode_tujuan
        LEFT OUTER JOIN tb_m_mb l ON l.no_mb=d.no_mb
        LEFT OUTER JOIN tb_m_fj m ON m.fbm=d.no_fbm and m.klaim='N'
        LEFT OUTER JOIN tb_m_fj n ON n.fbm=d.no_fbm and n.klaim='Y'
        LEFT OUTER JOIN tb_m_fj o ON o.fbm=d.no_fbm and o.klaim='E'
    WHERE c.kode_fbm="${param1}"
    `;
  return dbEnt.query(setCollation).then(() => dbEnt.query(setSQLWARNING).then(() => dbEnt.query(selectSql)));
};

const getReportFormProsesPostingTTP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const setCustomer = `SET @Customer=(SELECT no_cust FROM tb_m_cust WHERE kode_cust="${params.param1}" LIMIT 1);`;
  const setTAkhir = `SET @TAkhir="${params.param2} 23:59:59" ;`;
  const selectSql = `
        SELECT a.*,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL a.batas DAY))))*-1
       AS odb
FROM
(
(
# PIUTANG PELANGGAN =====================================================================
SELECT
       IF(IFNULL(a.nama_om,'')='',s2.nama_om,a.nama_om) AS nama_om, 
       IF(IFNULL(a.nama_spv,'')='',s2.nama_spv,a.nama_spv) AS nama_spv, 
       CONCAT("[ ",s.no_cust," ] - ",r.nama_relasi) relasi,
       r.nama_relasi,
       s2.nama_sales AS sales_penjual,
       s.no_cust, a.kode_cust,
       a.no_fj,a.tgl_fj,a.tgl_dokumen,

       ROUND(SUM(a.kurang),2) AS sisa_piutang, 0 AS sisa_warkat,

       NULL AS bg_tempo,

       NULL AS umur_warkat,

       ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,
       ADDDATE(DATE(a.tgl_fj), INTERVAL tt.tempo DAY) AS jatuh_tempo_cetak, -- Penambahan jatuh Tempo Cetak
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fj)) * -1 AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY))))*-1
       AS od,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL tt.tempo DAY))))*-1
       AS od_cetak, -- Penambahan OD Cetak

       sl.no_sales,sl.nama_sales,
       CONCAT("[ ",sl.no_sales," ] - ",sl.nama_sales) AS sales,
       sa.area, CONCAT("[ ",sa.area," ] - ",sa.lokasi) AS rayon,
       t.tempo,
       tt.tempo AS tempo_cetak, -- Penambahan Tempo Cetak
       t.nama_termin,
       tt.nama_termin AS nama_termin_cetak, -- Penambahan Nama Termin Cetak

 (SELECT si.batas_bayar
  FROM tb_d_fj d
  LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
  LEFT JOIN tb_m_insentif si ON si.grp_item=i.grp AND si.kel_item=i.kustom10
  WHERE d.kode_fj=a.kode_fj AND si.tanggal<=a.tgl_fj
  ORDER BY si.tanggal DESC LIMIT 1) AS batas, 
  
#  i.grp,i.kustom10 
  (SELECT TRIM(i.grp) FROM tb_d_fj df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fj=a.kode_fj LIMIT 1) AS grp,
  (SELECT TRIM(i.kustom10) FROM tb_d_fj df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fj=a.kode_fj LIMIT 1) AS kustom10

FROM
(
SELECT
  a.kode_fj, a.kode_cust, a.kode_sales, a.kode_termin, 
  a.kode_termin_cetak_fj, -- Penambahan kode_termin_cetak
  a.no_fj, a.tgl_trxfj AS tgl_fj, a.tgl_fj AS tgl_dokumen, a.nama_om, a.nama_spv, a.kode_penjual,
  IF(DATEDIFF(@TAkhir,a.tgl_trxfj)>=0,
#  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - IFNULL(c.memo_mu,0) -
#  (IF(IFNULL(b.bayar_mu,0)>0, IFNULL(b.bayar_mu,0), IF(t.cod = "Y", 
#   IFNULL(a.lunas_mu,0), 0))))

  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
  # ============== Memo Kredit =====================
  IFNULL((SELECT SUM(netto_mu) FROM tb_m_mk  
          WHERE tgl_mk <= @TAkhir  AND kode_fj=a.kode_fj
  ),0) -
  # ============== Penerimaan Piutang ==============
  (IF(
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @TAkhir 
      AND IF(DATE(@TAkhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) >0, 
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @TAkhir 
      AND IF(DATE(@TAkhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0),
  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) 
   
  , 0)
  AS kurang
FROM tb_m_fj a
#LEFT JOIN
#  (
#    SELECT a.kode_fj, SUM(a.bayar_mu) bayar_mu
#    FROM tb_d_penerimaan a
#    LEFT JOIN tb_m_keuangan b ON (b.kode_dokumen=a.kode_dokumen)
#    LEFT JOIN tb_m_fj c ON (c.kode_fj=a.kode_fj)
#    LEFT JOIN tb_m_cust s ON (s.kode_cust = c.kode_cust)
#    LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi) 
#    WHERE (b.tgl_dokumen <= @TAkhir) 
#        AND IF(DATE(@TAkhir)>=DATE(b.tgl_pengakuan),IFNULL(b.kosong,'')<>'T',TRUE)
#        AND (s.no_cust = @Customer)
#    GROUP BY a.kode_fj
#  ) b ON (b.kode_fj=a.kode_fj)
#LEFT JOIN
#  (
#    SELECT kode_fj, SUM(netto_mu) memo_mu
#    FROM tb_m_mk  
#    WHERE tgl_mk <= @TAkhir
#    GROUP BY kode_fj
#  ) c ON (c.kode_fj=a.kode_fj)
LEFT JOIN tb_m_cust s ON (s.kode_cust = a.kode_cust)
LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi)  
LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
WHERE (a.tgl_trxfj <= @TAkhir) 
     AND (s.no_cust = @Customer)
) AS a
LEFT JOIN tb_m_cust s ON s.kode_cust = a.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT JOIN tb_m_sales sl ON sl.kode_sales=a.kode_sales
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT JOIN tb_m_area sa ON sa.kode_area=s.kode_area
LEFT OUTER JOIN tb_m_sales s2 ON s2.kode_sales=a.kode_penjual
LEFT JOIN tb_m_termin tt ON tt.kode_termin=a.kode_termin_cetak_fj -- Penambahan kode_termin_cetak
#LEFT JOIN (
#  SELECT d.kode_fj,i.grp,i.kustom10 FROM tb_d_fj d
#  LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
#  GROUP BY d.kode_fj) i ON i.kode_fj=a.kode_fj 
WHERE (a.kurang > 0) AND (a.tgl_fj <= @Takhir)  AND LOWER(s.tipe)<>"cabang" ##tambahan and lower
     AND (s.no_cust = @Customer)
GROUP BY a.no_fj
)

UNION ALL

# WARKAT ==========================================================================
(
SELECT
       a.nama_om, a.nama_spv, CONCAT("[ ",s.no_cust," ] - ",r.nama_relasi) relasi,
       r.nama_relasi,
       s2.nama_sales AS sales_penjual,
       s.no_cust, a.kode_cust,
       a.no_fj,a.tgl_fj,a.tgl_dokumen,

       0 AS sisa_piutang, ROUND(SUM(a.kurang),2) AS sisa_warkat,

       CAST(a.tgl_valuta AS DATE) AS bg_tempo,

       TIMESTAMPDIFF(DAY,DATE(a.tgl_valuta),DATE(a.tgl_fj)) * -1
       AS umur_warkat,

       ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY)
       AS jatuh_tempo,
       ADDDATE(DATE(a.tgl_fj), INTERVAL tt.tempo DAY) AS jatuh_tempo_cetak, -- Penambahan jatuh Tempo Cetak
       TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_fj)) * -1
       AS umur,
       (TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY))))*-1
       AS od,
	(TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(a.tgl_fj), INTERVAL tt.tempo DAY))))*-1
       AS od_cetak, -- Penambahan OD Cetak
       sl.no_sales,sl.nama_sales,
       CONCAT("[ ",sl.no_sales," ] - ",sl.nama_sales) AS sales,
       sa.area, CONCAT("[ ",sa.area," ] - ",sa.lokasi) AS rayon,
       t.tempo,
       tt.tempo AS tempo_cetak, -- Penambahan Tempo Cetak
       t.nama_termin,
       tt.nama_termin AS nama_termin_cetak, -- Penambahan Nama Termin Cetak

 (SELECT si.batas_bayar
  FROM tb_d_fj d
  LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
  LEFT JOIN tb_m_insentif si ON si.grp_item=i.grp AND si.kel_item=i.kustom10
  WHERE d.kode_fj=a.kode_fj AND si.tanggal<=a.tgl_fj
  ORDER BY si.tanggal DESC LIMIT 1) AS batas,
  
#  i.grp,i.kustom10 
  (SELECT TRIM(i.grp) FROM tb_d_fj df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fj=a.kode_fj LIMIT 1) AS grp,
  (SELECT TRIM(i.kustom10) FROM tb_d_fj df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fj=a.kode_fj LIMIT 1) AS kustom10 

FROM
(
SELECT
  c.kode_fj, c.kode_cust, c.kode_sales, c.kode_termin, c.kode_termin_cetak_fj, 
  c.no_fj, c.tgl_trxfj AS tgl_fj, c.tgl_fj AS tgl_dokumen, a.tgl_valuta, c.nama_om, c.nama_spv, c.kode_penjual,
  IF(DATEDIFF(@TAkhir,c.tgl_trxfj) >= 0,
    IFNULL(b.bayar_mu,0)
  , 0)
  AS kurang
FROM
tb_m_keuangan a
LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
LEFT JOIN tb_m_cust s ON (s.kode_cust = c.kode_cust)
LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi) 
LEFT JOIN tb_m_termin t ON (t.kode_termin=c.kode_termin)
WHERE a.dokumen="PU"
    AND
      (
        a.kosong="B"
        OR (a.kosong="T" AND tgl_pengakuan > @TAkhir)
        OR (a.kosong="C" AND tgl_pengakuan > @TAkhir)
      )
    AND (a.tgl_dokumen <= @TAkhir) 
    AND (s.no_cust = @Customer)
) AS a

LEFT JOIN tb_m_cust s ON (s.kode_cust=a.kode_cust)
LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi)
LEFT JOIN tb_m_sales sl ON (sl.kode_sales=a.kode_sales)
LEFT JOIN tb_m_termin t ON t.kode_termin=a.kode_termin
LEFT JOIN tb_m_area sa ON sa.kode_area=s.kode_area
LEFT JOIN tb_m_sales s2 ON (s2.kode_sales=a.kode_penjual)
LEFT JOIN tb_m_termin tt ON tt.kode_termin=a.kode_termin_cetak_fj -- Penambahan kode_termin_cetak
#LEFT JOIN (
#  SELECT d.kode_fj,i.grp,i.kustom10  FROM tb_d_fj d
#  LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
#  GROUP BY d.kode_fj) i ON i.kode_fj=a.kode_fj
WHERE (a.kurang > 0) AND (a.tgl_fj <= @Takhir) AND LOWER(s.tipe)<>"cabang" ## tambahan and lower
    AND (s.no_cust = @Customer)
GROUP BY a.no_fj, a.tgl_valuta
)    

) a

WHERE (a.sisa_piutang>0 OR a.sisa_warkat>0)
 AND (a.no_cust = @Customer)
 AND (a.tgl_fj <= @Takhir) 
 ORDER BY a.no_sales,a.nama_relasi,a.jatuh_tempo
 
-- tambah jatuh_tempo_cetak, umur_cetak, tempo_cetak, nama_termin_cetak
   `;
  return dbEnt
    .query(setCustomer)
    .then(() => dbEnt.query(setTAkhir))
    .then(() => dbEnt.query(selectSql));
};

const getReportFormBOKDashboard = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        select m.*,
  IFNULL(m.kmakhir,0)-IFNULL(m.kmawal,0) AS kmjalan,
  IF(k.kode_fk IS NULL,'Terbuka','Tertutup') AS st
from  tb_m_fk m
left join tb_m_keuangan k on k.kode_fk=m.kode_fk
where m.kode_fk= "${params.param1}" AND m.batal = 'N'

   `;
  return dbEnt.query(selectSql);
};

const quKasOpname = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  const setAwal = `SET @awal = '${params.param1}'`;
  const setAkhir = `SET @akhir = '${params.param1} 23:59:59'`;
  const setKodeAkun = `SET @kodeakun = '${params.param2}'`;
  const setTampil = `SET @tampil = '${params.param3}'`;
  selectSql = `
        SELECT
  a.*,
  b.nama_akun 
FROM
  (
  SELECT
    0 AS id,
    0 AS jn,
    0 AS tr,
    0 AS kr,
    DATE ( @awal ) AS tgl,
    NULL AS nama_sales,
    NULL AS no_warkat,
    DATE ( NULL ) AS tgl_tempo,
    CAST(
    'Saldo Awal' AS CHAR ( 160 )) AS keterangan,
    udf_saldoawalgl ( @kodeakun, @awal ) AS tunai,
    0 AS warkat,
    NULL AS kode_akun,
    NULL AS id_dokumen,
    NULL AS kode_dokumen UNION ALL
  SELECT
    * 
  FROM
    (
    SELECT
      * 
    FROM
      (## PENERIMAAN TUNAI PPI ##
      SELECT DISTINCTROW
        1 AS id,
        1 AS jn,
        1 AS tr,
        1 AS kr,
      IF
        ( TIME ( d.tgl_dokumen )= '00:00:00', ADDTIME( d.tgl_dokumen, TIME ( d.tgl_update )), d.tgl_dokumen ) AS tgl,#d.tgl_dokumen AS tgl,
        sl.nama_sales,
        NULL AS no_warkat,
        DATE ( NULL ) AS tgl_tempo,
        'Tunai' AS keterangan,
        SUM(
          ABS(
          IFNULL( d.jumlah_mu, 0 ))) AS tunai,
        0 AS warkat,
        d.kode_akun,
        d.id_dokumen,
        d.kode_dokumen 
      FROM
        tb_d_jurnal da
        LEFT JOIN tb_d_jurnal d ON d.kode_dokumen = da.kode_dokumen 
        AND d.id_dokumen <> da.id_dokumen 
        AND d.kode_akun <> da.kode_akun
        LEFT OUTER JOIN tb_m_keuangan m ON m.kode_dokumen = d.kode_dokumen
        LEFT OUTER JOIN tb_m_sales sl ON sl.kode_sales = m.kode_sales 
      WHERE
        da.dokumen = "PU" 
        AND da.kode_akun = @kodeakun 
        AND (
          IFNULL( m.kosong, 0 )<> "B" 
          AND IFNULL( m.kosong, 0 )<> "C" 
          AND IFNULL( m.kosong, 0 )<> "T" 
        ) 
        AND TRIM(
        IFNULL( m.no_warkat, "" ))= "" 
        AND IFNULL( d.jumlah_mu, 0 ) < 0 
        AND da.tgl_dokumen BETWEEN @awal 
        AND @akhir 
      GROUP BY
        DATE ( d.tgl_dokumen ),
        m.kode_sales UNION ALL## PENERIMAAN TRANSFER PPI ##
      SELECT
        1 AS id,
        2 AS jn,
        1 AS tr,
        1 AS kr,
      IF
        ( TIME ( m.tgl_dokumen )= '00:00:00', ADDTIME( m.tgl_dokumen, TIME ( m.tgl_update )), m.tgl_dokumen ) AS tgl,#m.tgl_dokumen AS tgl,
        l.nama_sales,
        m.no_warkat,
        DATE ( m.tgl_valuta ) AS tgl_tempo,
        'Transfer' AS keterangan,
        IFNULL( jumlah_mu, 0 ) AS tunai,
        0 AS warkat,
        m.kode_akun_debet AS kode_akun,
        NULL AS id_dokumen,
        NULL AS kode_dokumen 
      FROM
        tb_m_keuangan m
        LEFT OUTER JOIN tb_m_sales l ON ( l.kode_sales = m.kode_sales ) 
      WHERE
        m.dokumen = "PU" 
        AND m.kode_akun_debet = @kodeakun 
        AND m.tgl_dokumen BETWEEN @awal 
        AND @akhir 
        AND (
          IFNULL( m.kosong, 0 )<> "B" 
          AND IFNULL( m.kosong, 0 )<> "C" 
          AND IFNULL( m.kosong, 0 )<> "T" 
        ) 
        AND TRIM(
        IFNULL( m.no_warkat, "" ))<> "" UNION ALL## WARKAT CAIR ##
      SELECT
        1 AS id,
        3 AS jn,
        1 AS tr,
        1 AS kr,
      IF
        ( TIME ( m.tgl_pengakuan )= '00:00:00', ADDTIME( m.tgl_pengakuan, TIME ( m.tgl_update )), m.tgl_pengakuan ) AS tgl,#m.tgl_pengakuan AS tgl,
        l.nama_sales,
        m.no_warkat,
        DATE ( m.tgl_valuta ) AS tgl_tempo,
        'Pencairan Cek/Bilyet Giro' AS keterangan,
        IFNULL( jumlah_mu, 0 ) AS tunai,
        0 AS warkat,
        m.kode_akun_debet AS kode_akun,
        NULL AS id_dokumen,
        NULL AS kode_dokumen 
      FROM
        tb_m_keuangan m
        LEFT OUTER JOIN tb_m_sales l ON ( l.kode_sales = m.kode_sales ) 
      WHERE
        m.dokumen = "PU" 
        AND m.kode_akun_debet = @kodeakun 
        AND m.tgl_pengakuan BETWEEN @awal 
        AND @akhir 
        AND ( m.kosong = "C" ) UNION ALL## WARKAT BARU ##
      SELECT
        1 AS id,
        4 AS jn,
        1 AS tr,
        1 AS kr,
      IF
        ( TIME ( m.tgl_dokumen )= '00:00:00', ADDTIME( m.tgl_dokumen, TIME ( m.tgl_update )), m.tgl_dokumen ) AS tgl,#m.tgl_dokumen AS tgl,
        l.nama_sales,
        m.no_warkat,
        DATE ( m.tgl_valuta ) AS tgl_tempo,
        'Cek/Bilyet Giro' AS keterangan,
        0 AS tunai,
        IFNULL( jumlah_mu, 0 ) AS warkat,
        NULL AS kode_akun,
        NULL AS id_dokumen,
        NULL AS kode_dokumen 
      FROM
        tb_m_keuangan m
        LEFT OUTER JOIN tb_m_sales l ON ( l.kode_sales = m.kode_sales ) 
      WHERE
        m.dokumen = "PU" 
        AND m.tgl_dokumen BETWEEN @awal 
        AND @akhir 
        AND ( m.kosong = "B" ) 
        AND ( @tampil = "Y" ) #@kodeakun=(SELECT kode_akun_kas FROM tb_preferensi LIMIT 1)
        
      ) b 
    ORDER BY
      nama_sales,
      jn 
    ) c UNION ALL## PENERIMAAN TUNAI NON PPI ##
  SELECT DISTINCTROW
    2 AS id,
    5 AS jn,
    2 AS tr,
    1 AS kr,
  IF
    ( TIME ( d.tgl_dokumen )= '00:00:00', ADDTIME( d.tgl_dokumen, TIME ( d.tgl_update )), d.tgl_dokumen ) AS tgl,#d.tgl_dokumen AS tgl,
    NULL AS nama_sales,
    NULL AS no_warkat,
    DATE ( NULL ) AS tgl_tempo,
    CAST(
    IF
      (
        IFNULL( d.catatan, "" ) <> "",
        d.catatan,
      IF
        (
          IFNULL( m.catatan, "" ) <> "",
          m.catatan,
        udf_catatan ( d.dokumen ))) AS CHAR ( 160 )) AS keterangan,
    ABS(
    IFNULL( d.jumlah_mu, 0 )) AS tunai,
    0 AS warkat,
    d.kode_akun,
    d.id_dokumen,
    d.kode_dokumen 
  FROM
    tb_d_jurnal da
    LEFT JOIN tb_d_jurnal d ON d.kode_dokumen = da.kode_dokumen 
    AND d.id_dokumen <> da.id_dokumen 
    AND d.kode_akun <> da.kode_akun
    LEFT OUTER JOIN tb_m_keuangan m ON m.kode_dokumen = d.kode_dokumen
    LEFT OUTER JOIN tb_m_sales sl ON sl.kode_sales = m.kode_sales 
  WHERE
    da.kode_akun = @kodeakun 
    AND da.dokumen <> "PU" 
    AND IFNULL( d.jumlah_mu, 0 ) < 0 
    AND da.tgl_dokumen BETWEEN @awal 
    AND @akhir UNION ALL## PENGELUARAN TUNAI ##
  SELECT DISTINCTROW
    3 AS id,
    6 AS jn,
    3 AS tr,
    2 AS kr,
  IF
    ( TIME ( d.tgl_dokumen )= '00:00:00', ADDTIME( d.tgl_dokumen, TIME ( d.tgl_update )), d.tgl_dokumen ) AS tgl,#d.tgl_dokumen AS tgl,
    NULL AS nama_sales,
    NULL AS no_warkat,
    DATE ( NULL ) AS tgl_tempo,
    CAST(
    IF
      (
        IFNULL( d.catatan, "" ) <> "",
        d.catatan,
      IF
        (
          IFNULL( m.catatan, "" ) <> "",
          m.catatan,
        udf_catatan ( d.dokumen ))) AS CHAR ( 160 )) AS keterangan,
    ABS(
    IFNULL( d.jumlah_mu, 0 )) AS tunai,
    0 AS warkat,
    d.kode_akun,
    d.id_dokumen,
    d.kode_dokumen 
  FROM
    tb_d_jurnal da
    LEFT JOIN tb_d_jurnal d ON d.kode_dokumen = da.kode_dokumen 
    AND d.id_dokumen <> da.id_dokumen 
    AND d.kode_akun <> da.kode_akun
    LEFT OUTER JOIN tb_m_keuangan m ON m.kode_dokumen = d.kode_dokumen
    LEFT OUTER JOIN tb_m_sales sl ON sl.kode_sales = m.kode_sales 
  WHERE
    da.kode_akun = @kodeakun 
    AND da.dokumen <> "PU" 
    AND IFNULL( d.jumlah_mu, 0 ) > 0 
    AND da.tgl_dokumen BETWEEN @awal 
    AND @akhir UNION ALL## PENGELUARAN PPI ##
  SELECT DISTINCTROW
    3 AS id,
    6 AS jn,
    3 AS tr,
    2 AS kr,
  IF
    ( TIME ( d.tgl_dokumen )= '00:00:00', ADDTIME( d.tgl_dokumen, TIME ( d.tgl_update )), d.tgl_dokumen ) AS tgl,#d.tgl_dokumen AS tgl,
    NULL AS nama_sales,
    NULL AS no_warkat,
    DATE ( NULL ) AS tgl_tempo,
    CAST(
    IF
      (
        IFNULL( d.catatan, "" ) <> "",
        d.catatan,
      IF
        (
          IFNULL( m.catatan, "" ) <> "",
          m.catatan,
        udf_catatan ( d.dokumen ))) AS CHAR ( 160 )) AS keterangan,
    ABS(
    IFNULL( d.jumlah_mu, 0 )) AS tunai,
    0 AS warkat,
    d.kode_akun,
    d.id_dokumen,
    d.kode_dokumen 
  FROM
    tb_d_jurnal da
    LEFT JOIN tb_d_jurnal d ON d.kode_dokumen = da.kode_dokumen 
    AND d.id_dokumen <> da.id_dokumen 
    AND d.kode_akun <> da.kode_akun
    LEFT OUTER JOIN tb_m_keuangan m ON m.kode_dokumen = d.kode_dokumen
    LEFT OUTER JOIN tb_m_sales sl ON sl.kode_sales = m.kode_sales 
  WHERE
    da.dokumen = "PU" 
    AND da.kode_akun = @kodeakun 
    AND (
      IFNULL( m.kosong, 0 )<> "B" 
      AND IFNULL( m.kosong, 0 )<> "C" 
      AND IFNULL( m.kosong, 0 )<> "T" 
    ) 
    AND TRIM(
    IFNULL( m.no_warkat, "" ))= "" 
    AND IFNULL( d.jumlah_mu, 0 ) > 0 
    AND da.tgl_dokumen BETWEEN @awal 
    AND @akhir 
  ) a
  LEFT JOIN tb_m_akun b ON b.kode_akun = a.kode_akun 
   `;
  selectSql += ` ORDER BY kr, id, nama_sales, jn, tr, tgl;`;
  return dbEnt
    .query(setAwal)
    .then(() => dbEnt.query(setAkhir))
    .then(() => dbEnt.query(setKodeAkun))
    .then(() => dbEnt.query(setTampil))
    .then(() => dbEnt.query(selectSql));
};

const quKOPOpname = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT *,
  IFNULL(nsistem,0)-IFNULL(nfisik,0)+IFNULL(napp,0) AS selisih,
  CONCAT(userid,'  ',DATE_FORMAT(tgl_update,'%d-%m-%Y %H:%i %p')) AS user_input
FROM tb_cash_count
WHERE tgl=:tgl AND kode_akun=:kode_akun
   `;
  selectSql += ``;
  return dbEnt.query(selectSql, {
    replacements: {
      tgl: params.param1,
      kode_akun: params.param2,
    },
  });
};
const getReportFormRPE = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setColl = `SET collation_connection = 'latin1_general_ci';`;
  const setSQLWarn = `SET SQL_WARNINGS=0;`;
  let selectSql = `SELECT    
       a.kode_rpe,a.id_rpe,a.pay,IFNULL(b.biaya_lain,0) AS biaya_lain,b.ket_biaya,IFNULL(b.potongan_lain,0) AS potongan_lain,      
       b.tgl_rpe,b.no_rpe,b.via AS ekspedisi,CONCAT('No. Inv : ',b.no_reff) AS no_invoice, 
       b.sub_total,b.total_klaim_ekspedisi,b.total_klaim_pabrik,b.total_tambahan,b.total_pph,b.bayar_mu,   
       b.sub_total-b.total_klaim_ekspedisi AS sub_total_klaim,
       b.sub_total+b.total_tambahan+IFNULL(b.biaya_lain,0) AS total_tagih,
       IF(b.sub_total+b.total_tambahan+IFNULL(b.biaya_lain,0)<b.bayar_mu,b.sub_total+b.total_tambahan+IFNULL(b.biaya_lain,0),b.bayar_mu) AS total_bayar,
       IF(b.sub_total+b.total_tambahan+IFNULL(b.biaya_lain,0)<b.bayar_mu,b.sub_total+b.total_tambahan+IFNULL(b.biaya_lain,0),b.bayar_mu)
           -b.total_klaim_ekspedisi-b.total_pph-IFNULL(b.potongan_lain,0) AS total_pembayaran, 
       c.kode_fbm,c.id_fbm,c.qty,
       #c.harga_rp,
       a.harga_eks AS harga_rp,
       c.diskripsi,c.no_kontrak,c.berat,
       c.qty_sj,c.qty_pabrik_real,c.qty_sj-c.qty_pabrik_real AS qty_terima, 
       d.total_rp,d.netto_rp,d.total_berat,no_fbm,c.qty_ekspedisi_split,
       d.kode_supp,d.no_mb,d.nopol,d.kode_gudang,d.kode_tujuan,
       f.nama_relasi,
       g.nama_gudang,h.nama_gudang AS nama_tujuan,     
       b.keterangan,
       b.netto_mu ,          
       IF(b.total_pph>0,CONCAT('BANK ',k.bank_ppn),CONCAT('BANK ',k.bank)) AS bank,
       IF(b.total_pph>0,CONCAT('NO. ACC : ',k.norek_ppn),CONCAT('NO REKENING ',k.norek)) AS norek,
       IF(b.total_pph>0,CONCAT('A/N : ',k.nama_rek_ppn),CONCAT('A/N : ',k.nama_rek)) AS nama_rek,
       d.total_berat-d.total_berat_ekspedisi AS sub_berat_detail,
       #d.total_rp-d.total_klaim_ekspedisi AS sub_total_detail,
       ifnull(d.total_berat*a.harga_eks ,0) AS sub_total_detail,
    
       l.tgl_mb,l.jenis_kirim    
FROM tb_d_rpe a
LEFT OUTER JOIN tb_m_rpe b ON b.kode_rpe=a.kode_rpe
LEFT OUTER JOIN tb_d_fbm c ON c.kode_fbm=a.kode_fbm
LEFT OUTER JOIN tb_m_fbm d ON d.kode_fbm=c.kode_fbm
LEFT OUTER JOIN tb_m_supp e ON e.kode_supp=d.kode_supp
LEFT OUTER JOIN tb_m_relasi f ON f.kode_relasi=e.kode_relasi
LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang=d.kode_gudang
LEFT OUTER JOIN tb_m_gudang h ON h.kode_gudang=d.kode_tujuan
LEFT OUTER JOIN tb_m_ekspedisi k ON k.ekspedisi=b.via
LEFT OUTER JOIN tb_m_mb l ON l.no_mb=d.no_mb
WHERE a.kode_rpe= :kode_rpe 

ORDER BY IFNULL(a.waktuCeklis,'9999'), a.id_rpe`;
  return dbEnt
    .query(setColl)
    .then(() => dbEnt.query(setSQLWarn))
    .then(() =>
      dbEnt.query(selectSql, {
        replacements: {
          kode_rpe: params.param1,
        },
      }),
    );
};

const ReportFormRBA = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setColl = `SET collation_connection = 'latin1_general_ci';`;
  const setSQLWarn = `SET SQL_WARNINGS=0;`;
  const setNoCabang = `SET @nocabang = 0;`;
  const setNoPabrik = `SET @nopabrik = 0;`;
  let selectSql = `
        SELECT a.*,
 (SELECT nama_divisi FROM tb_perusahaan LIMIT 1) AS nama_divisi
FROM
( 
SELECT @nopabrik:=@nopabrik+1 AS no_urut,a.kode_rpeba,a.id_rpeba,a.kode_item,a.diskripsi,a.satuan,a.qty_pabrik_acc AS qty,IF(c.pph22='P',a.harga_pph,a.harga_pusat)  AS harga,
       IF(c.pph22='P',a.jumlah_pph,a.jumlah_pusat) AS jumlah,a.kode_mb,a.id_mb,a.no_kontrak,a.kode_fj,a.kode_supp,
       c.no_rpeba,c.tgl_rpeba,c.tgl_acc,c.total_pusat AS Total,
       b.no_item, 
       CASE WHEN b.kustom7='BESI' AND b.kustom7='BESI' THEN 
         (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
	  0.006165 * 
	  IFNULL(panjang,0) 
       ELSE
          b.berat + c.toleransi 
       END                
       AS brtsat, 

#       (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
#       0.006165 * 
#       IFNULL(panjang,0) AS brtsat,     
       d.no_fj,d.tgl_fj,e.tgl_mb,e.nopol,
       g.nama_relasi AS nama_supp,
       'LAPORAN KLAIM BARANG KURANG' AS nama_header,
       'pabrik' AS tipe,
       n.no_fbm ,IFNULL(f.alias_nama,'')AS alias_mnama,IFNULL(f.alias_alamat,'')AS alias_alamat,
       c.norek,o.bank,o.nama_rek,
       DATE_FORMAT(c.tgl_rpeba,'%e/%c') AS tgl1,
       DATE_FORMAT(c.tgl_app1,'%e/%c') AS tgl2,
       DATE_FORMAT(c.tgl_app2,'%e/%c') AS tgl3,
       c.catatan_keuangan
FROM tb_d_rpeba a 
LEFT OUTER JOIN tb_m_rpeba c ON c.kode_rpeba=a.kode_rpeba
LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item
LEFT OUTER JOIN tb_m_fj d ON d.kode_fj=a.kode_fj
LEFT OUTER JOIN tb_m_mb e ON e.kode_mb=a.kode_mb
LEFT OUTER JOIN tb_m_supp f ON f.kode_supp=a.kode_supp
LEFT OUTER JOIN tb_m_relasi g ON g.kode_relasi=f.kode_relasi
LEFT OUTER JOIN tb_d_insentif_jenis m ON m.grp=b.grp AND m.kelompok=b.kustom10
LEFT OUTER JOIN tb_m_fbm n ON n.kode_fbm=c.kode_fbm
LEFT OUTER JOIN tb_cabang_rekening o ON o.norek=c.norek
WHERE a.jumlah_pusat>0 AND a.kode_rpeba=:kode_rpeba
UNION ALL
SELECT @nocabang:=@nocabang+1 AS no_urut,a.kode_rpeba,a.id_rpeba,a.kode_item,a.diskripsi,a.satuan,a.qty-a.qty_pabrik_acc AS qty,q.harga_mu AS harga,
       (a.qty-a.qty_pabrik_acc)*q.harga_mu AS jumlah,a.kode_mb,a.id_mb,a.no_kontrak,a.kode_fj,a.kode_supp,
       c.no_rpeba,c.tgl_rpeba,c.tgl_acc,c.total_mu AS Total,
       b.no_item, 
#       (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
#       0.006165 * 
#       IFNULL(panjang,0) AS brtsat,     
       CASE WHEN b.kustom7='BESI' AND b.kustom7='BESI' THEN 
         (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
	  0.006165 * 
	  IFNULL(panjang,0) 
       ELSE
          b.berat + c.toleransi 
       END                
       AS brtsat,
       d.no_fj,d.tgl_fj,e.tgl_mb,e.nopol,
       g.nama_relasi AS nama_supp,
       'LAPORAN KLAIM BARANG KURANG BEBAN CABANG' AS nama_header,
       'cabang' AS tipe,
        n.no_fbm,IFNULL(f.alias_nama,'')AS alias_mnama,IFNULL(f.alias_alamat,'')AS alias_alamat,
        c.norek,o.bank,o.nama_rek,
       DATE_FORMAT(c.tgl_rpeba,'%e/%c') AS tgl1,
       DATE_FORMAT(c.tgl_app1,'%e/%c') AS tgl2,
       DATE_FORMAT(c.tgl_app2,'%e/%c') AS tgl3,
       c.catatan_keuangan
FROM tb_d_rpeba a 
LEFT OUTER JOIN tb_m_rpeba c ON c.kode_rpeba=a.kode_rpeba
LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item
LEFT OUTER JOIN tb_m_fj d ON d.kode_fj=a.kode_fj
LEFT OUTER JOIN tb_m_mb e ON e.kode_mb=a.kode_mb
LEFT OUTER JOIN tb_m_supp f ON f.kode_supp=a.kode_supp
LEFT OUTER JOIN tb_m_relasi g ON g.kode_relasi=f.kode_relasi
LEFT OUTER JOIN tb_d_insentif_jenis m ON m.grp=b.grp AND m.kelompok=b.kustom10
LEFT OUTER JOIN tb_m_fbm n ON n.kode_fbm=c.kode_fbm
LEFT OUTER JOIN tb_d_fbm s ON s.kode_fbm=n.kode_fbm AND s.id_mb=a.id_mb
LEFT OUTER JOIN tb_d_fj q ON q.kode_fj = d.kode_fj AND q.kode_item=a.kode_item AND q.id_fj=s.id_fbm
LEFT OUTER JOIN tb_cabang_rekening o ON o.norek=c.norek
WHERE a.jumlah_mu>a.jumlah_pusat AND a.qty-a.qty_pabrik_acc >0 AND a.kode_rpeba= :kode_rpeba
)a
WHERE a.kode_rpeba= :kode_rpeba`;
  return dbEnt
    .query(setColl)
    .then(() => dbEnt.query(setSQLWarn))
    .then(() => dbEnt.query(setNoCabang))
    .then(() => dbEnt.query(setNoPabrik))
    .then(() =>
      dbEnt.query(selectSql, {
        replacements: { kode_rpeba: params.param1 },
      }),
    );
};

const tandaTangan = async (ent, nip) => {
  const dbFas = await dbPoolFasdbs.promise();
  const SqlSelect = `
  
  SELECT * from tb_spesimen where nip = '${nip}'
    `;
    return dbFas.query(SqlSelect);
};

const ReportFormRBAFix = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setColl = `SET collation_connection = 'latin1_general_ci';`;
  const setSQLWarn = `SET SQL_WARNINGS=0;`;
  const setNoCabang = `SET @nocabang = 0;`;
  const setNoPabrik = `SET @nopabrik = 0;`;
  let selectSql = `
        SELECT b.nip3 as nip_app, b.nip1 as nip, a.*,
 (SELECT nama_divisi FROM tb_perusahaan LIMIT 1) AS nama_divisi
FROM
( 
SELECT @nopabrik:=@nopabrik+1 AS no_urut,a.kode_rpeba,a.id_rpeba,a.kode_item,a.diskripsi,a.satuan,a.qty_pabrik_acc AS qty,IF(c.pph22='P',a.harga_pph,a.harga_pusat)  AS harga,
       IF(c.pph22='P',a.jumlah_pph,a.jumlah_pusat) AS jumlah,a.kode_mb,a.id_mb,a.no_kontrak,a.kode_fj,a.kode_supp,
       c.no_rpeba,c.tgl_rpeba,c.tgl_acc,c.total_pusat AS Total,
       b.no_item, 
       CASE WHEN b.kustom7='BESI' AND b.kustom7='BESI' THEN 
         (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
	  0.006165 * 
	  IFNULL(panjang,0) 
       ELSE
          b.berat + c.toleransi 
       END                
       AS brtsat, 

#       (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
#       0.006165 * 
#       IFNULL(panjang,0) AS brtsat,     
       d.no_fj,d.tgl_fj,e.tgl_mb,e.nopol,
       g.nama_relasi AS nama_supp,
       'LAPORAN KLAIM BARANG KURANG' AS nama_header,
       'pabrik' AS tipe,
       n.no_fbm ,IFNULL(f.alias_nama,'')AS alias_mnama,IFNULL(f.alias_alamat,'')AS alias_alamat,
       c.norek,o.bank,o.nama_rek,
       DATE_FORMAT(c.tgl_rpeba,'%e/%c') AS tgl1,
       DATE_FORMAT(c.tgl_app1,'%e/%c') AS tgl2,
       DATE_FORMAT(c.tgl_app2,'%e/%c') AS tgl3,
       c.catatan_keuangan,
       c.userid,
       c.user_app2
FROM tb_d_rpeba a 
LEFT OUTER JOIN tb_m_rpeba c ON c.kode_rpeba=a.kode_rpeba
LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item
LEFT OUTER JOIN tb_m_fj d ON d.kode_fj=a.kode_fj
LEFT OUTER JOIN tb_m_mb e ON e.kode_mb=a.kode_mb
LEFT OUTER JOIN tb_m_supp f ON f.kode_supp=a.kode_supp
LEFT OUTER JOIN tb_m_relasi g ON g.kode_relasi=f.kode_relasi
LEFT OUTER JOIN tb_d_insentif_jenis m ON m.grp=b.grp AND m.kelompok=b.kustom10
LEFT OUTER JOIN tb_m_fbm n ON n.kode_fbm=c.kode_fbm
LEFT OUTER JOIN tb_cabang_rekening o ON o.norek=c.norek
WHERE a.jumlah_pusat>0 AND a.kode_rpeba=:kode_rpeba
UNION ALL
SELECT @nocabang:=@nocabang+1 AS no_urut,a.kode_rpeba,a.id_rpeba,a.kode_item,a.diskripsi,a.satuan,a.qty-a.qty_pabrik_acc AS qty,q.harga_mu AS harga,
       (a.qty-a.qty_pabrik_acc)*q.harga_mu AS jumlah,a.kode_mb,a.id_mb,a.no_kontrak,a.kode_fj,a.kode_supp,
       c.no_rpeba,c.tgl_rpeba,c.tgl_acc,c.total_mu AS Total,
       b.no_item, 
#       (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
#       0.006165 * 
#       IFNULL(panjang,0) AS brtsat,     
       CASE WHEN b.kustom7='BESI' AND b.kustom7='BESI' THEN 
         (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
	  0.006165 * 
	  IFNULL(panjang,0) 
       ELSE
          b.berat + c.toleransi 
       END                
       AS brtsat,
       d.no_fj,d.tgl_fj,e.tgl_mb,e.nopol,
       g.nama_relasi AS nama_supp,
       'LAPORAN KLAIM BARANG KURANG BEBAN CABANG' AS nama_header,
       'cabang' AS tipe,
        n.no_fbm,IFNULL(f.alias_nama,'')AS alias_mnama,IFNULL(f.alias_alamat,'')AS alias_alamat,
        c.norek,o.bank,o.nama_rek,
       DATE_FORMAT(c.tgl_rpeba,'%e/%c') AS tgl1,
       DATE_FORMAT(c.tgl_app1,'%e/%c') AS tgl2,
       DATE_FORMAT(c.tgl_app2,'%e/%c') AS tgl3,
       c.catatan_keuangan,
       c.userid,
       c.user_app2
FROM tb_d_rpeba a 
LEFT OUTER JOIN tb_m_rpeba c ON c.kode_rpeba=a.kode_rpeba
LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item
LEFT OUTER JOIN tb_m_fj d ON d.kode_fj=a.kode_fj
LEFT OUTER JOIN tb_m_mb e ON e.kode_mb=a.kode_mb
LEFT OUTER JOIN tb_m_supp f ON f.kode_supp=a.kode_supp
LEFT OUTER JOIN tb_m_relasi g ON g.kode_relasi=f.kode_relasi
LEFT OUTER JOIN tb_d_insentif_jenis m ON m.grp=b.grp AND m.kelompok=b.kustom10
LEFT OUTER JOIN tb_m_fbm n ON n.kode_fbm=c.kode_fbm
LEFT OUTER JOIN tb_d_fbm s ON s.kode_fbm=n.kode_fbm AND s.id_mb=a.id_mb
LEFT OUTER JOIN tb_d_fj q ON q.kode_fj = d.kode_fj AND q.kode_item=a.kode_item AND q.id_fj=s.id_fbm
LEFT OUTER JOIN tb_cabang_rekening o ON o.norek=c.norek
WHERE a.jumlah_mu>a.jumlah_pusat AND a.qty-a.qty_pabrik_acc >0 AND a.kode_rpeba= :kode_rpeba
)a
LEFT OUTER JOIN tb_cetakttd b ON b.kode_dokumen = :kode_rpeba
WHERE a.kode_rpeba= :kode_rpeba`;
  return dbEnt
    .query(setColl)
    .then(() => dbEnt.query(setSQLWarn))
    .then(() => dbEnt.query(setNoCabang))
    .then(() => dbEnt.query(setNoPabrik))
    .then(() =>
      dbEnt.query(selectSql, {
        replacements: { kode_rpeba: params.param1 },
      }),
    );
};

const getReportFormFDO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT 
  b.no_fdo AS no_mutasi, b.tgl_fdo AS tgl_mutasi, 
  b.reff_dokumen AS no_reff, IFNULL(dps.no_kontrak,pb.no_reff) AS no_kontrak, 
  b.reff_via AS via, b.reff_nopol AS nopol, 
  rs.nama_relasi AS supplier,
  CAST(
  CONCAT(IFNULL(rs.alamat,''),IF(IFNULL(rs.alamat,'')='','',CHAR(13)),
         IFNULL(rs.alamat2,''),IF(IFNULL(rs.alamat2,'')='','',CHAR(13)),
         IFNULL(rs.kota,'')) 
  AS CHAR(255)) AS alamat_supplier,
  rc.nama_relasi AS customer,
  CAST(
  IF(IFNULL(b.alamat_kirim,'')='',
  CONCAT(IFNULL(c.alamat_kirim1,''),IF(IFNULL(c.alamat_kirim1,'')='','',CHAR(13)),
         IFNULL(c.alamat_kirim2,''),IF(IFNULL(c.alamat_kirim2,'')='','',CHAR(13)),
         IFNULL(c.kota_kirim,''))
     ,b.alamat_kirim) 
  AS CHAR(255)) AS alamat_customer, b.keterangan,
  a.kode_item,f.no_item, f.nama_item, a.satuan, a.qty, a.qty_std,
  CAST(a.qty_std*f.berat AS DECIMAL(18,4)) berat
FROM tb_d_fdo a
LEFT OUTER JOIN tb_m_fdo b ON b.kode_fdo = a.kode_fdo
LEFT OUTER JOIN tb_m_supp s ON s.kode_supp = b.kode_supp
LEFT OUTER JOIN tb_m_relasi rs ON rs.kode_relasi = s.kode_relasi
LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = b.kode_cust
LEFT OUTER JOIN tb_m_relasi rc ON rc.kode_relasi = c.kode_relasi
LEFT OUTER JOIN tb_m_item f ON f.kode_item = a.kode_item
LEFT JOIN tb_m_lpb pb ON pb.kode_lpb=a.kode_lpb
LEFT JOIN tb_d_ps dps ON dps.kode_ps=a.kode_lpb AND dps.id_ps=a.id_lpb
WHERE b.kode_fdo=:kode_fdo ;
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_fdo: params.param1,
    },
  });
};
const quItemPak = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `SELECT p.kode_item,i.no_item,i.nama_item,
    p.satuan, p.qty*IFNULL(:qty_std,1) qty_std
FROM tb_m_itempak p
LEFT OUTER JOIN tb_m_item i ON i.kode_item=p.kode_itempak
WHERE p.kode_item= :kode_iten;`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_iten: params.param1,
      qty_std: params.param2,
    },
  });
};
module.exports = {
  tandaTangan,
  ReportFormRBAFix,
  get_ReportFormPP,
  get_ReportFormFB,
  get_ReportFormPB_Master,
  get_ReportFormPB_Detail,
  get_ReportFormPraPB_Master,
  get_ReportFormPraPB_Detail,
  get_ReportFormMPB,
  getListReportSPMDO,
  get_ReportFormSPMDO,
  getReportDetailFJ,
  getReportGroupingFJ,
  getReportDaftarSJ,
  getReportJadwalKirim,
  getReportUangMukaCustomer,
  getReportDetailSO,
  getReportUangMukaCustomerDetail,
  getReportFormSO,
  getReportOutStanding,
  getReportFormPenyesuaianStok,
  getReportFormMK,
  getReportFormMBAntarGudang,
  getReportFormMBPengambilanNonPKP,
  getReportFormMBPengambilanPKP,
  getReportFormMBAntarEkspedisi,
  getReportFormPemasukanLainBMMaster,
  getReportFormPemasukanLainBMDetail,
  getReportFormPHU,
  getReportFormJU,
  getReportFormPengeluaranLainBKK,
  getReportFormFPB,
  getReportFormFPAC,
  getReportFormPPI,
  getDetailHutangSupplier,
  getDetailHistoryBayarSupplier,
  getReportFormFBM,
  getReportFormProsesPostingTTP,
  getReportFormBOKDashboard,
  quKasOpname,
  quKOPOpname,
  getReportFormRPE,
  ReportFormRBA,
  getReportFormFDO,
  quItemPak,
  getReportFormMBPengambilanPKPFix,
  getReportFormMBPengambilanNonPKPFix,
  getReportFormMBAntarEkspedisiFix
};
