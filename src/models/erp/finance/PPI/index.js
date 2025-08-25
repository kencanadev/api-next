const { dbKCNAPI } = require('../../../../config/fasdbs');
const { initializeBranchConnections, kcnapiConnection } = require('../../../../config/orm');
const { copyString } = require('../../../../lib');
const globalModeels = require('../../../../models/erp/global/index');
const moment = require('moment');
const redisClient = require('../../../../redisClient');

const getListPenerimaanPiutang = async (ent, whereParam) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  var encodedString = `${whereParam}`;
  var decodedString = encodedString.replace(/%20/g, ' ').replace(/%27/g, "'").replace(/%25/g, '%');
  const selectSql = `
    SELECT a.* FROM (
        SELECT
            g.id_dokumen,
            g.filegambar as filegambarG,
            h.filegambar as filegambarH,
            i.filegambar as filegambarI,
            j.filegambar as filegambarJ,
            s.kelas,
            m.*,
            a.nama_akun,
            l.nama_sales,
            IFNULL( mbl.nama_sales, l.nama_sales ) AS nama_penagih,
        IF
            ((
                    m.kosong <> "B" 
                    AND m.kosong <> "C" 
                    AND m.kosong <> "T" 
                    ) 
                OR m.kosong IS NULL,
                NULL,
            DATE ( tgl_valuta )) jatuh_Tempo,
        IF
            ((
                    m.kosong <> "C" 
                    AND m.kosong <> "T" 
                    ) 
                OR m.kosong IS NULL,
                NULL,
            DATE ( tgl_pengakuan )) Pengakuan,
        IF
            ( m.STATUS = "Tertutup", "Sudah Cair", "Belum Cair" ) AS cair,
        IF
            (
                m.kosong = "B",
                "Warkat",
            IF
                (
                    m.kosong = "T",
                    "Tolak",
                IF
                    (
                        m.kosong = "C",
                        "Cair",
                    IF
                    ( trim( ifnull( m.no_warkat, "" ))<> "", "Transfer", "Tunai" )))) AS Jenis,
            s.no_cust,
            r.nama_relasi AS nama_cust,
            t.cnt AS cetak_w,
            
        IF
            ( t.STATUS = "Y", "Y", "N" ) AS status_w,
            ifnull( g.filegambar, '' ) AS gambar1,
            ifnull( h.filegambar, '' ) AS gambar2,
            ifnull( i.filegambar, '' ) AS gambar3 
        FROM
            tb_m_keuangan m
            LEFT JOIN tb_m_cust s ON s.kode_cust = m.kode_cust
            LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
            LEFT JOIN tb_m_sales l ON ( l.kode_sales = m.kode_sales )
            LEFT JOIN tb_m_akun a ON ( a.kode_akun = m.kode_akun_debet )
            LEFT JOIN tb_cetakprinter t ON t.kode_dokumen = m.kode_dokumen 
            AND t.dokumen = "W"
            LEFT JOIN tb_images g ON g.kode_dokumen = m.kode_dokumen 
            AND g.id_dokumen = 1
            LEFT JOIN tb_images h ON h.kode_dokumen = m.kode_dokumen 
            AND h.id_dokumen = 2
            LEFT JOIN tb_images i ON i.kode_dokumen = m.kode_dokumen 
            AND i.id_dokumen = 3
            LEFT JOIN tb_images j ON j.kode_dokumen = m.kode_dokumen 
            AND j.id_dokumen = 0
            LEFT JOIN tb_m_keuangan_mbl mbl ON mbl.no_ttp = m.no_TTP 
            AND mbl.kode_sales = m.kode_sales
            LEFT JOIN tb_m_sales sbl ON (
            sbl.kode_sales = mbl.kode_sales_in)
    ) a
        ${whereParam === 'all' ? '' : decodedString}
        `;

  return dbEnt.query(selectSql);
};

const getListCustomerPPI = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
    IF
        (
            a.kelas = 'N',
            'NOO',
        IF
            (
                a.kelas = 'G',
                'BlackList-G',
            IF
                (
                    a.kelas = 'M',
                    'Batal NOO',
                IF
                    (
                        a.kelas = 'L',
                        'Tidak Digarap',
                    IF
                    ( a.aktif = 'Y', 'Aktif', 'Non Aktif' ))))) AS status_warna,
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
                TRIM(
                IFNULL( a.alamat_kirim1, '' )),
            IF
                (
                    IFNULL( a.alamat_kirim1, '' )= '',
                    '',
                CHAR ( 13 )),
                TRIM(
                IFNULL( a.alamat_kirim2, '' )),
            IF
                (
                    IFNULL( a.alamat_kirim2, '' )= '',
                    '',
                CHAR ( 13 )),
            IF
                (
                    IFNULL( a.kecamatan_kirim, '' )= '',
                    '',
                    CONCAT(
                        'KEC.',
                        TRIM(
                        IFNULL( a.kecamatan_kirim, '' )))),
            IF
                (
                    IFNULL( a.kelurahan_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( a.kecamatan_kirim, '' )= '', '', ' ' ),
                        'KEL.',
                        TRIM(
                        IFNULL( a.kelurahan_kirim, '' )))),
            IF
                (
                    IFNULL( a.kecamatan_kirim, '' )= '' 
                    AND IFNULL( a.kelurahan_kirim, '' )= '',
                    '',
                CHAR ( 13 )),
            IF
                (
                    IFNULL( a.kota_kirim, '' )= '',
                    '',
                    TRIM(
                    IFNULL( a.kota_kirim, '' ))),
            IF
                (
                    IFNULL( a.propinsi_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( a.kota_kirim, '' )= '', '', ', ' ),
                        TRIM(
                        IFNULL( a.propinsi_kirim, '' )))),
            IF
                (
                    IFNULL( a.negara_kirim, '' )= '',
                    '',
                    CONCAT(
                    IF
                        ( IFNULL( a.propinsi_kirim, '' )= '', '', ', ' ),
                        TRIM(
                        IFNULL( a.negara_kirim, '' )))),
            IF
                (
                    IFNULL( a.kodepos_kirim, '' )= '' 
                    OR IFNULL( a.kodepos_kirim, '' )= '-',
                    '',
                    CONCAT(
                        CHAR ( 13 ),
                        'KODEPOS ',
                        TRIM(
                        IFNULL( a.kodepos_kirim, '' )))) 
            ) AS BINARY 
        ) AS alamat_kirim1,
        a.catatan,
        a.aktif,
        a.tipe,
        a.kelas,
        a.kode_akun_piutang,
        ak.nama_akun nama_akun_piutang,
        ak.no_akun no_akun_piutang,
        concat( no_cust, '-', nama_relasi ) AS subledger,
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
        f.kode_sales,
        f.no_sales,
        f.nama_sales,
        f.hp2 AS wa_sales,
        a.tipe,
        a.kode_akun_beban,
        a.beban_dikirim,
        a.beban_diambil,
        s.kode_sales AS kode_salesman,
        s.no_sales AS no_salesman,
        s.nama_sales AS nama_salesman,
        s.hp2 AS wa_salesman,
        a.tgl_sales,
        a.kode_sales_lama,
        t.nama_sales AS nama_sales_lama 
    FROM
        tb_m_cust a
        LEFT JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
        LEFT JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
        LEFT JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
        LEFT JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
        LEFT JOIN tb_m_area ar ON ar.kode_area = a.kode_area
        LEFT JOIN tb_m_sales f ON f.kode_sales = ar.kode_sales
        LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales
        LEFT JOIN tb_m_sales t ON t.kode_sales = a.kode_sales_lama
        LEFT JOIN tb_m_akun ak ON ak.kode_akun = a.kode_akun_piutang 
    WHERE
        a.kode_cust IN (
        SELECT DISTINCT
            kode_cust 
        FROM
            tb_m_fj c
            JOIN ( SELECT kode_mu kode_mu_dev FROM tb_preferensi LIMIT 1 ) d 
        WHERE
            (
            IF
                (
                    c.kode_mu <> d.kode_mu_dev,
                    ((
                            ifnull( c.netto_mu, 0 )- ifnull( c.memo_mu, 0 )- ifnull( c.total_pajak_rp, 0 ))-(
                        ifnull( c.Lunas_mu, 0 ))),
                    ((
                            ifnull( c.netto_mu, 0 )- ifnull( c.memo_mu, 0 ))-(
                        ifnull( c.Lunas_mu, 0 ))) 
                ) > 0 
            OR
            IF
                (
                    c.kode_mu <> d.kode_mu_dev,
                    ((
                            ifnull( c.total_pajak_rp, 0 )- ifnull( c.memo_pajak, 0 ))-(
                        ifnull( c.lunas_pajak, 0 ))),
                    0 
                ) > 0 
            ) /*and Status<>"Tertutup" and c.kode_termin<>"TR0000000002"*/
            
        ) 
    ORDER BY
        nama_relasi
   `;
  return dbEnt.query(selectSql);
};

const getDetailNoFakturPPI = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        c.kode_fj,
        c.no_fj,
        c.tgl_fj,
        c.tgl_trxfj,
        ADDDATE( c.tgl_Fj, b.tempo ) AS JT,
        c.netto_mu,
        c.Lunas_mu,
        s.kode_sales,
        s.nama_sales,
        DATEDIFF(ADDDATE( c.tgl_Fj, b.tempo ),CURDATE()) AS hari2,
    IF
        ( c.kode_mu <> d.kode_mu_dev, c.total_pajak_rp, 0 ) total_pajak_rp,
    IF
        ( c.kode_mu <> d.kode_mu_dev, c.lunas_pajak, 0 ) Lunas_pajak,
        c.kode_mu,
        "N" pajak,
        c.kode_mu,
        c.cetak_tunai,
    IF
        (
            c.kode_mu <> d.kode_mu_dev,
            ((
                    IFNULL( c.netto_mu, 0 )- IFNULL( c.uang_muka_mu, 0 )- IFNULL( c.memo_mu, 0 )- IFNULL( c.total_pajak_rp, 0 ))-(
                IFNULL( c.Lunas_mu, 0 ))),
            ((
                    IFNULL( c.netto_mu, 0 )- IFNULL( c.uang_muka_mu, 0 )- IFNULL( c.memo_mu, 0 ))-(
                IFNULL( c.Lunas_mu, 0 ))) 
        ) AS owing 
    FROM
        tb_m_fj c
        LEFT JOIN tb_m_termin b ON b.kode_termin = c.kode_termin
        JOIN ( SELECT kode_mu kode_mu_dev FROM tb_preferensi LIMIT 1 ) d 
        LEFT JOIN tb_m_sales s ON s.kode_sales = c.kode_penjual
    WHERE
        c.kode_cust = "${param1}" 
    AND
    IF
        (
            c.kode_mu <> d.kode_mu_dev,
            ((
                    IFNULL( c.netto_mu, 0 )- IFNULL( c.uang_muka_mu, 0 )- IFNULL( c.memo_mu, 0 )- IFNULL( c.total_pajak_rp, 0 ))-(
                IFNULL( c.Lunas_mu, 0 ))),
            ((
                    IFNULL( c.netto_mu, 0 )- IFNULL( c.uang_muka_mu, 0 )- IFNULL( c.memo_mu, 0 ))-(
                IFNULL( c.Lunas_mu, 0 ))) 
        ) > 0 
    ORDER BY
        c.tgl_fj,
        c.no_fj
   `;
  return dbEnt.query(selectSql);
};

const getDetailNoFakturPajakPPI = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        c.kode_fj,
        c.no_fj,
        c.tgl_fj,
        c.tgl_trxfj,
        ADDDATE( c.tgl_Fj, b.tempo ) AS JT,
        c.netto_mu,
        c.Lunas_mu,
    IF
        ( c.kode_mu <> d.kode_mu_dev, c.total_pajak_rp, 0 ) total_pajak_rp,
    IF
        ( c.kode_mu <> d.kode_mu_dev, c.lunas_pajak, 0 ) Lunas_pajak,
        c.kode_mu,
        "Y" pajak,
        c.kode_mu,
        c.cetak_tunai,
    IF
        (
            c.kode_mu <> d.kode_mu_dev,
            ((
                    IFNULL( c.total_pajak_rp, 0 )- IFNULL( c.memo_pajak, 0 ))-(
                IFNULL( c.lunas_pajak, 0 ))),
            0 
        ) AS owing 
    FROM
        tb_m_fj c
        LEFT JOIN tb_m_termin b ON b.kode_termin = c.kode_termin
        JOIN ( SELECT kode_mu kode_mu_dev FROM tb_preferensi LIMIT 1 ) d 
    WHERE
        c.kode_cust = "${param1}" 
    AND
    IF
        (
            c.kode_mu <> d.kode_mu_dev,
            ((
                    IFNULL( c.total_pajak_rp, 0 )- IFNULL( c.memo_pajak, 0 ))-(
                IFNULL( c.lunas_pajak, 0 ))),
            0 
        ) > 0 
    ORDER BY
        c.tgl_fj,
        c.no_fj
   `;
  return dbEnt.query(selectSql);
};

const postSimpanPPI = async (body, dbEnt, t) => {
  let kodePU;
  const TIMEOUT = 30000;

  const tokenKey = `token:${body.token}`;
    const tokenStatus = await redisClient.get(tokenKey);
    if (!tokenStatus) {
      throw new Error('Token tidak valid atau sudah digunakan.');
      // return {
      //   result: 'Token tidak valid atau sudah digunakan.',
      //   token: body.token,
      // };
    }
    await redisClient.del(tokenKey); // hapus token agar one-time

  const executeWithTimeout = async () => {
    const [result] = await globalModeels.getSp_GenerateUcode(body.entitas, 'PU');
    kodePU = result[0]['@pUcode'];

    // Master
    const SqlQueryHeader = `INSERT INTO tb_m_keuangan ( kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, tgl_trxdokumen, api_id, api_pending, api_catatan, api_norek, kode_aktiva, kode_um, no_kontrak_um ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ); `;

    const headerValues = [
      kodePU,
      body.dokumen,
      body.no_dokumen,
      body.tgl_dokumen,
      body.no_warkat,
      body.tgl_valuta,
      body.kode_cust,
      body.kode_akun_debet,
      body.kode_supp,
      body.kode_akun_kredit,
      body.kode_akun_diskon,
      body.kurs,
      body.debet_rp,
      body.kredit_rp,
      body.jumlah_rp,
      body.jumlah_mu,
      body.pajak,
      body.kosong,
      body.kepada,
      body.catatan,
      body.status,
      body.userid,
      body.tgl_update,
      body.status_approved,
      body.tgl_approved,
      body.tgl_pengakuan,
      body.no_TTP,
      body.tgl_TTP,
      body.kode_sales,
      body.kode_fk,
      body.approval,
      body.tgl_setorgiro,
      body.faktur,
      body.barcode,
      body.komplit,
      body.validasi1,
      body.validasi2,
      body.validasi3,
      body.validasi_ho2,
      body.validasi_ho3,
      body.validasi_catatan,
      body.tolak_catatan,
      body.kode_kry,
      body.tgl_trxdokumen,
      body.api_id,
      body.api_pending,
      body.api_catatan,
      body.api_norek,
      body.kode_aktiva,
      body.kode_um,
      body.no_kontrak_um,
    ];

    await dbEnt.query(SqlQueryHeader, { replacements: headerValues, transaction: t });

    // Keuangan
    const SqlQueryQuPay = `INSERT INTO tb_d_penerimaan ( kode_dokumen, kode_fj, id_dokumen, bayar_mu, pay ) VALUES (?, ?, ?, ?, ? );`;
    for (const detail of body.detail) {
      const quFJ = `UPDATE tb_m_fj SET approval = 'N', koreksi = 'Y' WHERE kode_fj = "${detail['kode_fj']}" ;`;
      const quPayValues = [kodePU, detail.kode_fj, detail.id_dokumen, detail.bayar_mu, detail.pay];

      await dbEnt.query(SqlQueryQuPay, { replacements: quPayValues, transaction: t });
      await dbEnt.query(quFJ, { transaction: t });
    }

    // Jurnal
    const SqlQueryJurnal = `
            INSERT INTO tb_d_jurnal
            (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
            `;
    for (const jurnal of body.jurnal) {
      const jurnalValues = [
        kodePU,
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

      await dbEnt.query(SqlQueryJurnal, { replacements: jurnalValues, transaction: t });
    }

    return {
      kode_dokumen: kodePU,
      data: body,
    };
  };

  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Server sedang sibuk, mohon coba lagi beberapa saat.')), TIMEOUT);
    });

    const result = await Promise.race([executeWithTimeout(), timeoutPromise]);

    return result;
  } catch (error) {
    await t.rollback();
    console.error('Error saving data ppi: ', error);
    throw new Error(`${error.message}`);
  }
};

const getDataFakturPPI = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT  
    b.No_dokumen,c.no_fj,c.tgl_fj,c.netto_mu,
    (ifnull(c.netto_mu,0)-ifnull(c.Lunas_mu,0)+a.bayar_mu) as Sisa_piutang, 
    a.bayar_mu,  
    if(b.kosong="C","CAIR",if(b.kosong="W","Warkat",If(b.kosong="T","Tolak","Warkat Cair"))) As Jenis_Bayar,
    adddate(c.tgl_buku,d.tempo) tgl_jt, 
    datediff(adddate(c.tgl_buku,d.tempo),curdate()) hari,
    b.Status as Status
    from 
    tb_m_fj c 
    left outer join tb_d_penerimaan a on a.kode_fj=c.kode_fj 
    Left Outer Join tb_m_keuangan b on a.kode_dokumen=b.kode_dokumen
    left outer join tb_m_termin d on d.kode_termin = c.kode_termin



    where a.kode_dokumen = "${param1}"
    order by b.No_dokumen
   `;
  return dbEnt.query(selectSql);
};
const getDataJurnalPPI = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
select m.*,
   a.no_akun as no_akun, a.nama_akun as nama_akun, a.tipe, 
   if(a.tipe='Kas', a.kode_mu, (select kode_mu from tb_perusahaan)) as kode_mu,
   k.no_kerja, l.nama_dept, p.nama_kry,
   if(a.tipe='Hutang',sd.no_supp,if(a.tipe='Piutang',cd.no_cust,sl.no_subledger)) as no_subledger,
   if(a.tipe='Hutang',rsd.nama_relasi,if(a.tipe='Piutang',rcd.nama_relasi,sl.nama_subledger)) as nama_subledger,
   if(a.tipe='Hutang',concat(sd.no_supp,'-',rsd.nama_relasi),
      if(a.tipe='Piutang',concat(cd.no_cust,'-',rcd.nama_relasi),
         concat(sl.no_subledger,'-',sl.nama_subledger))) as subledger
from tb_d_jurnal m
left outer join tb_m_akun a on a.kode_akun=m.kode_akun
left outer join tb_m_cust cd on cd.kode_cust=m.kode_subledger
left outer join tb_m_relasi rcd on rcd.kode_relasi=cd.kode_relasi
left outer join tb_m_supp sd on sd.kode_supp=m.kode_subledger
left outer join tb_m_relasi rsd on rsd.kode_relasi=sd.kode_relasi
left outer join tb_m_subledger sl on sl.kode_subledger=m.kode_subledger
left outer join tb_m_kerja k on k.kode_kerja=m.kode_kerja
left outer join tb_m_dept l on l.kode_dept=m.kode_dept
left outer join tb_m_kry p on p.kode_kry=m.kode_kry
where m.kode_dokumen="${param1}"
   `;
  return dbEnt.query(selectSql);
};
const getCekRekeningCustomer = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        * 
    FROM
        tb_d_cust_bank 
    WHERE
        kode_cust = "${param1}"
        AND aktif = "Y"
   `;
  return dbEnt.query(selectSql);
};

const getMasterPpi = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    select m.*, 
   a.no_akun as no_akun, a.nama_akun as nama_akun, a.tipe,
   udf_issubledger(m.kode_akun_debet) as isledger,
   udf_saldobalanceglmu(m.kode_akun_debet,curdate()) as balance,
   if(a.tipe='Kas', a.kode_mu, (select kode_mu from tb_perusahaan)) as kode_mu,
   s.no_cust, s.catatan as ket_cust, s.kode_akun_piutang, s.tipe tipe_cust, 
   ak.nama_akun nama_akun_piutang, ak.no_akun no_akun_piutang, ak.tipe tipe_akun_piutang,
   b.nama_sales, b.hp2 as wa_sales,
   r.nama_relasi as nama_cust,
   udf_saldo_uangmukajual(m.kode_cust,m.tgl_dokumen) as uang_muka
from tb_m_keuangan m
left outer join tb_m_akun a on a.kode_akun=m.kode_akun_debet
left outer join tb_m_cust s on s.kode_cust=m.kode_cust
left outer join tb_m_akun ak on ak.kode_akun=s.kode_akun_piutang
left outer join tb_m_relasi r on r.kode_relasi=s.kode_relasi
left join tb_m_sales b on (b.kode_sales=m.kode_sales)
where m.kode_dokumen="${param1}"
   `;
  return dbEnt.query(selectSql);
};

const getDetailPpi = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
SELECT *,
  DATEDIFF(JT,CURDATE()) AS hari2,
  IFNULL(owing,0)-IFNULL(bayar_mu,0) AS sisaPiutangFaktur2 
FROM (
SELECT
  c.kode_fj,
  c.no_fj,
  d.kosong,
  c.tgl_trxfj AS tgl_fj,
  adddate(c.tgl_trxfj,b.tempo) AS JT,
  c.netto_mu,
  c.Lunas_mu ,
  c.kode_mu,
  c.total_pajak_rp,
  c.lunas_pajak,
--  c.kode_mu,
  c.approval,c.koreksi,c.cetak_tunai,
  a.kode_dokumen,
  a.id_dokumen,
  a.pajak,
  a.bayar_mu,
  a.bayar_mu as Lunas_awal,
  a.pay,
  if(c.kode_mu<>e.kode_mu_dev,
    if(a.pajak='Y',
      if(d.kosong="T",
        ((ifnull(c.total_pajak_rp,0)-ifnull(c.uang_muka_mu,0)-ifnull(c.memo_pajak,0))-(ifnull(c.Lunas_pajak,0))),
        ((ifnull(c.total_pajak_rp,0)-ifnull(c.uang_muka_mu,0)-ifnull(c.memo_pajak,0))-(ifnull(c.Lunas_pajak,0)-ifnull(a.bayar_mu,0)))
      ),
      if(d.kosong="T",
        ((ifnull(c.netto_mu,0)-ifnull(c.uang_muka_mu,0)-ifnull(c.memo_mu,0-ifnull(c.total_pajak_rp,0)))-(ifnull(c.Lunas_mu,0))),
        ((ifnull(c.netto_mu,0)-ifnull(c.uang_muka_mu,0)-ifnull(c.memo_mu,0-ifnull(c.total_pajak_rp,0)))-(ifnull(c.Lunas_mu,0)-ifnull(a.bayar_mu,0)))
      )
    ),
    if(d.kosong="T",
      ((ifnull(c.netto_mu,0)-ifnull(c.uang_muka_mu,0)-ifnull(c.memo_mu,0))-(ifnull(c.Lunas_mu,0))),
      ((ifnull(c.netto_mu,0)-ifnull(c.uang_muka_mu,0)-ifnull(c.memo_mu,0))-(ifnull(c.Lunas_mu,0)-ifnull(a.bayar_mu,0)))
      )
  ) as owing, d.tgl_dokumen
from
  tb_m_fj c
  left join tb_d_penerimaan a on a.kode_fj=c.kode_fj
  left join tb_m_keuangan d on d.kode_dokumen=a.kode_dokumen
  left join tb_m_termin b on b.kode_termin=c.kode_termin
  join (select kode_mu kode_mu_dev from tb_preferensi limit 1) e
where
  a.kode_dokumen="${param1}"
order by c.tgl_fj
) a
   `;
  return dbEnt.query(selectSql);
};
const getJurnalPpi = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    select m.*,
    a.no_akun as no_akun, a.nama_akun as nama_akun, a.tipe, 
    if(a.tipe='Kas', 
        a.kode_mu, 
        (select kode_mu from tb_perusahaan)) as kode_mu,
    d.nama_dept,
    k.nama_kerja,
    if(a.tipe='Hutang',
        sd.no_supp,
        if(a.tipe='Piutang',
        cd.no_cust,
        sl.no_subledger)) as no_subledger,
    if(a.tipe='Hutang',
        rsd.nama_relasi,
        if(a.tipe='Piutang',
        rcd.nama_relasi,
        sl.nama_subledger)) as nama_subledger,
    udf_issubledger(m.kode_akun) as isledger
    from tb_d_jurnal m
    left outer join tb_m_akun a on a.kode_akun=m.kode_akun
    left outer join tb_m_cust cd on cd.kode_cust=m.kode_subledger
    left outer join tb_m_relasi rcd on rcd.kode_relasi=cd.kode_relasi
    left outer join tb_m_supp sd on sd.kode_supp=m.kode_subledger
    left outer join tb_m_relasi rsd on rsd.kode_relasi=sd.kode_relasi
    left outer join tb_m_subledger sl on sl.kode_subledger=m.kode_subledger
    left outer join tb_m_dept d on d.kode_dept=m.kode_dept
    left outer join tb_m_kerja k on k.kode_kerja=m.kode_kerja
    left outer join tb_m_keuangan ku on ku.kode_dokumen=m.kode_dokumen
    where m.kode_dokumen= "${param1}"
     ${param2 ? `and m.id_dokumen>= ${param2}` : ''}
     ${param3 ? `and m.id_dokumen<= ${param3}` : ''}
   `;

  return dbEnt.query(selectSql);
};

const patchUpdatePPI = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    // Periksa bahwa kode_dokumen ada dan tidak null
    if (!body.kode_dokumen) {
      throw new Error('kode_dokumen is missing in body');
    }

    // Delete Asli
    const SqlDeleteDetail = `DELETE FROM tb_d_penerimaan WHERE kode_dokumen = ?`;
    const deleteResult = await connection.query(SqlDeleteDetail, [body.kode_dokumen]);

    if (!deleteResult) {
      throw new Error('Gagal menghapus detail');
    }

    const SqlDeleteJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = ?`;
    const deleteJurnalResult = await connection.query(SqlDeleteJurnal, [body.kode_dokumen]);

    if (!deleteJurnalResult) {
      throw new Error('Gagal menghapus jurnal');
    }

    const SqlQueryHeader = `UPDATE tb_m_keuangan SET dokumen = ?, no_dokumen = ?, tgl_dokumen = ?, no_warkat = ?, tgl_valuta = ?, kode_cust = ?, kode_akun_debet = ?, kode_supp = ?, kode_akun_kredit = ?, kode_akun_diskon = ?, kurs = ?, debet_rp = ?, kredit_rp = ?, jumlah_rp = ?, jumlah_mu = ?, pajak = ?, kosong = ?, kepada = ?, catatan = ?, status = ?, userid = ?, tgl_update = ?, status_approved = ?, tgl_approved = ?, tgl_pengakuan = ?, no_TTP = ?, tgl_TTP = ?, kode_sales = ?, kode_fk = ?, approval = ?, tgl_setorgiro = ?, faktur = ?, barcode = ?, komplit = ?, validasi1 = ?, validasi2 = ?, validasi3 = ?, validasi_ho2 = ?, validasi_ho3 = ?, validasi_catatan = ?, tolak_catatan = ?, kode_kry = ?, tgl_trxdokumen = ?, api_id = ?, api_catatan = ?, api_pending = ?, api_norek = ? WHERE kode_dokumen = ?`;

    const headerValues = [
      body.dokumen,
      body.no_dokumen,
      body.tgl_dokumen,
      body.no_warkat,
      body.tgl_valuta,
      body.kode_cust,
      body.kode_akun_debet,
      body.kode_supp,
      body.kode_akun_kredit,
      body.kode_akun_diskon,
      body.kurs,
      body.debet_rp,
      body.kredit_rp,
      body.jumlah_rp,
      body.jumlah_mu,
      body.pajak,
      body.kosong,
      body.kepada,
      body.catatan,
      body.status,
      body.userid,
      body.tgl_update,
      body.status_approved,
      body.tgl_approved,
      body.tgl_pengakuan,
      body.no_TTP,
      body.tgl_TTP,
      body.kode_sales,
      body.kode_fk,
      body.approval,
      body.tgl_setorgiro,
      body.faktur,
      body.barcode,
      body.komplit,
      body.validasi1,
      body.validasi2,
      body.validasi3,
      body.validasi_ho2,
      body.validasi_ho3,
      body.validasi_catatan,
      body.tolak_catatan,
      body.kode_kry,
      body.tgl_trxdokumen,
      body.api_id,
      body.api_catatan,
      body.api_pending,
      body.api_norek,
      body.kode_dokumen, // Ini harus di akhir sebagai bagian dari klausa WHERE
    ];

    const headerResult = await connection.query(SqlQueryHeader, headerValues);

    // Pay
    for (const detail of body.detail) {
      const SqlQueryQuPay = `INSERT INTO tb_d_penerimaan (kode_dokumen, kode_fj, id_dokumen, bayar_mu, pay) VALUES (?, ?, ?, ?, ?);`;

      const quPayValues = [body.kode_dokumen, detail.kode_fj, detail.id_dokumen, detail.bayar_mu, detail.pay];

      const quFJ = `UPDATE tb_m_fj SET approval = 'N', koreksi = 'Y' WHERE kode_fj = ?;`;

      const quPayResult = await connection.query(SqlQueryQuPay, quPayValues);
      await connection.query(quFJ, [detail.kode_fj]);

      if (!quPayResult) {
        throw new Error('Gagal menyimpan detail Faktur POS');
      }
    }

    // Jurnal
    for (const jurnal of body.jurnal) {
      const SqlQueryJurnal = `
            INSERT INTO tb_d_jurnal 
            (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

      const jurnalValues = [
        body.kode_dokumen,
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
      const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValues);

      if (!jurnalResult) {
        throw new Error('Gagal menyimpan detail jurnal');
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

const postPencairanPembatalanPPI = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    // Periksa bahwa kode_dokumen ada dan tidak null
    if (!body.kode_dokumen) {
      throw new Error('kode_dokumen is missing in body');
    }
    const updateHeaderPPI = async (body, connection) => {
      const SqlQueryHeader = `UPDATE tb_m_keuangan SET dokumen = ?, no_dokumen = ?, tgl_dokumen = ?, no_warkat = ?, tgl_valuta = ?, kode_cust = ?, kode_akun_debet = ?, kode_supp = ?, kode_akun_kredit = ?, kode_akun_diskon = ?, kurs = ?, debet_rp = ?, kredit_rp = ?, jumlah_rp = ?, jumlah_mu = ?, pajak = ?, kosong = ?, kepada = ?, catatan = ?, status = ?, userid = ?, tgl_update = ?, status_approved = ?, tgl_approved = ?, tgl_pengakuan = ?, no_TTP = ?, tgl_TTP = ?, kode_sales = ?, kode_fk = ?, approval = ?, tgl_setorgiro = ?, faktur = ?, barcode = ?, komplit = ?, validasi1 = ?, validasi2 = ?, validasi3 = ?, validasi_ho2 = ?, validasi_ho3 = ?, validasi_catatan = ?, tolak_catatan = ?, kode_kry = ?, tgl_trxdokumen = ?, api_id = ?, api_catatan = ?, api_pending = ?, api_norek = ? WHERE kode_dokumen = ?`;

      const headerValues = [
        body.dokumen,
        body.no_dokumen,
        body.tgl_dokumen,
        body.no_warkat,
        body.tgl_valuta,
        body.kode_cust,
        body.kode_akun_debet,
        body.kode_supp,
        body.kode_akun_kredit,
        body.kode_akun_diskon,
        body.kurs,
        body.debet_rp,
        body.kredit_rp,
        body.jumlah_rp,
        body.jumlah_mu,
        body.pajak,
        body.kosong,
        body.kepada,
        body.catatan,
        body.status,
        body.userid,
        moment().format('YYYY-MM-DD HH:mm:ss'),
        body.status_approved,
        body.tgl_approved,
        body.tgl_pengakuan,
        body.no_TTP,
        body.tgl_TTP,
        body.kode_sales,
        body.kode_fk,
        body.approval,
        body.tgl_setorgiro,
        body.faktur,
        body.barcode,
        body.komplit,
        body.validasi1,
        body.validasi2,
        body.validasi3,
        body.validasi_ho2,
        body.validasi_ho3,
        body.validasi_catatan,
        body.tolak_catatan,
        body.kode_kry,
        body.tgl_trxdokumen,
        body.api_id,
        body.api_catatan,
        body.api_pending,
        body.api_norek,
        body.kode_dokumen, // Ini harus di akhir sebagai bagian dari klausa WHERE
      ];

      const headerResult = await connection.query(SqlQueryHeader, headerValues);

      if (headerResult.affectedRows === 0) {
        throw new Error('Gagal memperbarui header PPi');
      }
    };
    // Fungsi untuk menyimpan detail jurnal
    const saveJurnalDetail = async (jurnal, connection, kode_dokumen, jurnalID) => {
      const SqlQueryJurnal = `INSERT INTO tb_d_jurnal (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

      const jurnalValues = [
        kode_dokumen,
        jurnalID,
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
        moment().format('YYYY-MM-DD HH:mm:ss'),
        jurnal.audit,
        jurnal.kode_kry,
        jurnal.kode_jual,
        jurnal.no_kontrak_um,
      ];
      const [jurnalResult] = await connection.query(SqlQueryJurnal, jurnalValues);

      if (!jurnalResult) {
        throw new Error('Gagal menyimpan detail jurnal');
      }
    };

    if (body.con_pay === 'pencairan') {
      await updateHeaderPPI(body, connection);
      let jurnalID = 101;
      if (body.jurnal && Array.isArray(body.jurnal)) {
        for (const jurnal of body.jurnal) {
          await saveJurnalDetail(jurnal, connection, body.kode_dokumen, jurnalID++);
        }
      }
    } else if (body.con_pay === 'penolakan') {
      await updateHeaderPPI(body, connection);
      let jurnalID = 201;
      if (body.jurnal && Array.isArray(body.jurnal)) {
        for (const jurnal of body.jurnal) {
          await saveJurnalDetail(jurnal, connection, body.kode_dokumen, jurnalID++);
        }
      }
      const [quKeuangan] = await globalModeels.execCMD(
        dbEnt,
        `SELECT
                m.*,
                a.no_akun AS no_akun,
                a.nama_akun AS nama_akun,
                a.tipe,
                udf_issubledger ( m.kode_akun_debet ) AS isledger,
                udf_saldobalanceglmu (
                    m.kode_akun_debet,
                curdate()) AS balance,
                IF
                (
                    a.tipe = 'Kas',
                    a.kode_mu,
                ( SELECT kode_mu FROM tb_perusahaan )) AS kode_mu,
                s.no_cust,
                s.catatan AS ket_cust,
                s.kode_akun_piutang,
                s.tipe tipe_cust,
                ak.nama_akun nama_akun_piutang,
                ak.no_akun no_akun_piutang,
                ak.tipe tipe_akun_piutang,
                b.nama_sales,
                b.hp2 AS wa_sales,
                r.nama_relasi AS nama_cust,
                udf_saldo_uangmukajual ( m.kode_cust, m.tgl_dokumen ) AS uang_muka 
                FROM
                tb_m_keuangan m
                LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun_debet
                LEFT OUTER JOIN tb_m_cust s ON s.kode_cust = m.kode_cust
                LEFT OUTER JOIN tb_m_akun ak ON ak.kode_akun = s.kode_akun_piutang
                LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
                LEFT JOIN tb_m_sales b ON ( b.kode_sales = m.kode_sales ) 
                WHERE
                m.kode_dokumen = "${body.kode_dokumen}"`,
        'Query quKeuangan',
      );
      const quPay = await globalModeels.execCMD(
        dbEnt,
        `SELECT *,
                    DATEDIFF(JT,CURDATE()) AS hari2,
                    IFNULL(owing,0)-IFNULL(bayar_mu,0) AS sisaPiutangFaktur2 
                    FROM (
                    SELECT
                    c.kode_fj,
                    c.no_fj,
                    d.kosong,
                    c.tgl_trxfj AS tgl_fj,
                    adddate(c.tgl_trxfj,b.tempo) AS JT,
                    c.netto_mu,
                    c.Lunas_mu ,
                    c.kode_mu,
                    c.total_pajak_rp,
                    c.lunas_pajak,
                    --  c.kode_mu,
                    c.approval,c.koreksi,c.cetak_tunai,
                    a.kode_dokumen,
                    a.id_dokumen,
                    a.pajak,
                    a.bayar_mu,
                    a.bayar_mu as Lunas_awal,
                    a.pay,
                    if(c.kode_mu<>e.kode_mu_dev,
                        if(a.pajak='Y',
                        if(d.kosong="T",
                            ((ifnull(c.total_pajak_rp,0)-ifnull(c.uang_muka_mu,0)-ifnull(c.memo_pajak,0))-(ifnull(c.Lunas_pajak,0))),
                            ((ifnull(c.total_pajak_rp,0)-ifnull(c.uang_muka_mu,0)-ifnull(c.memo_pajak,0))-(ifnull(c.Lunas_pajak,0)-ifnull(a.bayar_mu,0)))
                        ),
                        if(d.kosong="T",
                            ((ifnull(c.netto_mu,0)-ifnull(c.uang_muka_mu,0)-ifnull(c.memo_mu,0-ifnull(c.total_pajak_rp,0)))-(ifnull(c.Lunas_mu,0))),
                            ((ifnull(c.netto_mu,0)-ifnull(c.uang_muka_mu,0)-ifnull(c.memo_mu,0-ifnull(c.total_pajak_rp,0)))-(ifnull(c.Lunas_mu,0)-ifnull(a.bayar_mu,0)))
                        )
                        ),
                        if(d.kosong="T",
                        ((ifnull(c.netto_mu,0)-ifnull(c.uang_muka_mu,0)-ifnull(c.memo_mu,0))-(ifnull(c.Lunas_mu,0))),
                        ((ifnull(c.netto_mu,0)-ifnull(c.uang_muka_mu,0)-ifnull(c.memo_mu,0))-(ifnull(c.Lunas_mu,0)-ifnull(a.bayar_mu,0)))
                        )
                    ) as owing, d.tgl_dokumen
                    from
                    tb_m_fj c
                    left join tb_d_penerimaan a on a.kode_fj=c.kode_fj
                    left join tb_m_keuangan d on d.kode_dokumen=a.kode_dokumen
                    left join tb_m_termin b on b.kode_termin=c.kode_termin
                    join (select kode_mu kode_mu_dev from tb_preferensi limit 1) e
                    where
                    a.kode_dokumen="${body.kode_dokumen}"
                    order by c.tgl_fj
                    ) a;`,
        'Query quPay',
      );
      let sCatatan = '';
      for (const pay of quPay) {
        if (pay.sisaPiutangFaktur2 <= 0) {
          sCatatan = sCatatan + ',' + pay.no_fj;
          const fjKeluar = await globalModeels.execCMD(
            dbEnt,
            ` INSERT INTO tb_d_fj_keluar SET kode_sales = "${quKeuangan.kode_sales}", kode_fj = "${pay.kode_fj}", tgl_keluar = NULL, status_keluar = "K", userid = "${body.userid}" ON DUPLICATE KEY UPDATE kode_sales = "${quKeuangan.kode_sales}", kode_fj = "${pay.kode_fj}", tgl_keluar = "${quKeuangan.tgl_pengakuan}", status_keluar = "K", userid = "${body.userid}" `,
            'Update Faktur Keluar',
          );
          // Handle any potential error in insertion
          if (!fjKeluar) {
            throw new Error(`Gagal memasukkan/ memperbarui tb_d_fj_keluar untuk kode_fj: ${pay.kode_fj}`);
          }
          await globalModeels.execCMD(
            dbEnt,
            `INSERT INTO tb_d_fj_opname 
            SET kode_fj = "${pay.kode_fj}",
            tgl_opname = "${moment().format('YYYY-MM-DD HH:mm:ss')}",
            catatan = "Diganti warkat ${quKeuangan.no_warkat}",
            status_opname = "Y",
            userid = "${body.userid}" 
            ON DUPLICATE KEY UPDATE kode_fj = "${pay.kode_fj}",
            catatan = "Diganti warkat ${quKeuangan.no_warkat}",
            tgl_opname = "${moment().format('YYYY-MM-DD HH:mm:ss')}",
            status_opname = "Y",
            userid = "${body.userid}"`,
            'Update Faktur Opname',
          );
        }
      }
      if (sCatatan != '') {
        sCatatan = 'Warkat tolak faktur No : ' + copyString(sCatatan, 2, sCatatan.length);

        await globalModeels.execCMD(
          dbEnt,
          `INSERT INTO tb_d_fj_opname 
            SET kode_fj = "${quKeuangan.kode_dokumen}",
            tgl_opname = NOW(),
            catatan = "${sCatatan}",
            status_opname = "Y",
            userid = "${body.userid}" 
            ON DUPLICATE KEY UPDATE kode_fj = "${quKeuangan.kode_dokumen}",
            catatan = "${sCatatan}",
            tgl_opname = NOW(),
            status_opname = "Y",
            userid = "${body.userid}"`,
          'Update Warkat Opname',
        );
      }
      for (const detail of body.detail) {
        await globalModeels.execCMD(
          dbEnt,
          `UPDATE tb_m_fj
            SET lunas_mu=IF((IFNULL(lunas_mu,0) - ${detail.bayar_mu})<=0,
              0,IFNULL(lunas_mu,0)- ${detail.bayar_mu})
            WHERE kode_fj='${detail.kode_fj}';`
        )
      }
    } else if (body.con_pay === 'pembatalan') {
      await updateHeaderPPI(body, connection);
      if (body.kosong === 'T') {
        for (const detail of body.detail) {
          if (detail.pay === 'Y') {
            await globalModeels.execCMD(
              dbEnt,
              `UPDATE tb_m_fj SET lunas_mu = IF ( ( IFNULL( uang_muka_mu, 0 ) + IFNULL( memo_mu, 0 ) + IFNULL( lunas_mu, 0 ) + ${detail.bayar_mu} ) > IFNULL( netto_mu, 0 ), IFNULL( netto_mu, 0 ) - IFNULL( uang_muka_mu, 0 ) - IFNULL( memo_mu, 0 ), IFNULL( lunas_mu, 0 ) + ${detail.bayar_mu} ) WHERE kode_fj = "${detail.kode_fj}";`,
              'Update Pelunasan Faktur : ' + detail.kode_fj,
            );
            await globalModeels.execCMD(
              dbEnt,
              `DELETE FROM tb_d_fj_keluar where kode_fj = "${detail.kode_fj}"`,
              'Update Faktur Keluar : ' + detail.kode_fj,
            );
            await globalModeels.execCMD(
              dbEnt,
              `DELETE FROM tb_d_fj_opname where kode_fj = "${detail.kode_fj}"`,
              'Update Warkat Opname : ' + detail.kode_fj,
            );
          }
        }
      }
      await globalModeels.execCMD(
        dbEnt,
        `DELETE FROM tb_d_fj_keluar WHERE kode_fj = "${body.kode_dokumen}"`,
        'Update Faktur Keluar : ' + body.kode_dokumen,
      );
      await globalModeels.execCMD(
        dbEnt,
        `DELETE FROM tb_d_fj_opname where kode_fj = "${body.kode_dokumen}"`,
        'Update Warkat Opname : ' + body.kode_dokumen,
      );
      const updateStatusKeuangan = `UPDATE tb_m_keuangan SET kosong = "B", tgl_pengakuan = NULL, status_approved = "Koreksi", approval = "N", faktur = "N", STATUS = "Terbuka", tgl_update = now(), userid = ? WHERE kode_dokumen = ?`;

      const valueUpdateStatus = [body.userid, body.kode_dokumen];

      await connection.query(updateStatusKeuangan, valueUpdateStatus);

      await globalModeels.execCMD(
        dbEnt,
        `delete from tb_d_jurnal where id_Dokumen>100 and kode_dokumen = "${body.kode_dokumen}"`,
        'Hapus Jurnal : ' + body.kode_dokumen,
      );
      if (body.api_id > 0) {
        const DBAPI = dbKCNAPI.promise();
        DBAPI.query(
          `UPDATE mutasi SET dokumen="BATAL", userid="${body.userid}", tgl_update = NOW() WHERE id = ${body.api_id}`,
        );
      }
    }
    await connection.commit();
    return {
      success: true,
      message: 'Data PPi berhasil diperbarui.',
    };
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

const getBarcodePPI = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;
  if (param1) {
    selectSql = `SELECT "${param1.trim()}" AS kode, CONCAT( "PPI CHECK/BG/", "${param1
      .trim()
      .substring(0, 6)}" ) AS dokumen;`;
  } else {
    selectSql = `SELECT CONCAT("BRCD",DATE_FORMAT(NOW(),"%y%m%d%H%i%s"), LPAD(FLOOR(RAND() * 999.99), 3, "0")) AS kode, CONCAT( "PPI CHECK/BG/", DATE_FORMAT( NOW(), "%y%m%d" )) AS dokumen;`;
  }
  return dbEnt.query(selectSql);
};

const UpdateBarcodePPI = async (body, dbEnt, t) => {
  try {
    const quUpdateBarcode = `UPDATE tb_m_keuangan SET barcode = "${body.barcode}" WHERE kode_dokumen = "${body.kode_dokumen}"`;
    const quUpdateBarcodeValue = [body.barcode, body.kode_dokumen];
    await dbEnt.query(quUpdateBarcode, {
      replacements: quUpdateBarcodeValue,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  getListPenerimaanPiutang,
  getListCustomerPPI,
  getDetailNoFakturPPI,
  getDetailNoFakturPajakPPI,
  postSimpanPPI,
  getDataFakturPPI,
  getDataJurnalPPI,
  getCekRekeningCustomer,
  getMasterPpi,
  getDetailPpi,
  getJurnalPpi,
  patchUpdatePPI,
  postPencairanPembatalanPPI,
  getBarcodePPI,
  UpdateBarcodePPI,
};
