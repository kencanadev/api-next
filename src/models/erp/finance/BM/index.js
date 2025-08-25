const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode } = require('../../global');

const getListPemasukkanLainBM = async (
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
  let selectSql;
  if (param12 === 'baru') {
    selectSql = `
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
            tb_m_keuangan_master m
            LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun_debet
            LEFT OUTER JOIN tb_images c ON c.kode_dokumen = m.kode_dokumen 
            AND c.id_dokumen = 1
            LEFT OUTER JOIN tb_images d ON d.kode_dokumen = m.kode_dokumen 
            AND d.id_dokumen = 2 
        WHERE m.dokumen = "BM" AND ( Approval <> "Y" OR approval IS NULL ) AND
        `;
  } else if (param12 === 'approved') {
    selectSql = `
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
        WHERE
            m.dokumen = "BM" AND
        `;
  }
  if (param1 !== 'all') {
    conditions.push(`tgl_dokumen BETWEEN "${param1}" AND "${param2} 23:59:59" `);
  }
  if (param3 !== 'all') {
    conditions.push(`m.catatan LIKE '${param3}%' `);
  }
  if (param4 !== 'all') {
    conditions.push(`no_dokumen LIKE '${param4}%' `);
  }
  if (param5 !== 'all') {
    conditions.push(`no_warkat LIKE '${param5}%' `);
  }
  if (param6 !== 'all') {
    conditions.push(`tgl_trxdokumen BETWEEN '${param6}%' AND "${param7} 23:59:59" `);
  }
  if (param8 !== 'all') {
    conditions.push(`kode_akun_debet LIKE "%${param8}" `);
  }
  if (param9 !== 'N') {
    conditions.push(`IFNULL( c.filegambar, "" )= ""`);
  }
  if (param10 !== 'N') {
    conditions.push(`IFNULL( d.filegambar, "" )= ""`);
  }
  if (param11 !== 'all') {
    conditions.push(`kosong = "${param11}"`);
  }
  if (param13 !== 'all') {
    conditions.push(`batal = "${param13}"`);
  }

  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += `
    ORDER BY
        no_dokumen`;

  return dbEnt.query(selectSql);
};

const getListDetailDokBM = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  let selectSql;
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  if (param1 === 'baru') {
    selectSql = `
            SELECT
            m.*,
            a.no_akun AS no_akun,
            a.nama_akun AS nama_akun,
            a.tipe,
        IF
            (
                a.tipe = 'Kas',
                a.kode_mu,
            ( SELECT kode_mu FROM tb_perusahaan )) AS kode_mu,
            k.no_kerja,
            l.nama_dept,
            p.nama_kry,
        IF
            (
                a.tipe = 'Hutang',
                sd.no_supp,
            IF
            ( a.tipe = 'Piutang', cd.no_cust, sl.no_subledger )) AS no_subledger,
        IF
            (
                a.tipe = 'Hutang',
                rsd.nama_relasi,
            IF
            ( a.tipe = 'Piutang', rcd.nama_relasi, sl.nama_subledger )) AS nama_subledger,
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
            tb_d_jurnal_detail m
            LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun
            LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = m.kode_subledger
            LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
            LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = m.kode_subledger
            LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
            LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_subledger
            LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja = m.kode_kerja
            LEFT OUTER JOIN tb_m_dept l ON l.kode_dept = m.kode_dept
            LEFT OUTER JOIN tb_m_kry p ON p.kode_kry = m.kode_kry 
        WHERE
            m.kode_dokumen = "${param2}" 
        ORDER BY
            m.id_dokumen
    `;
  } else if (param1 === 'approved') {
    selectSql = `
        SELECT
            m.*,
            a.no_akun AS no_akun,
            a.nama_akun AS nama_akun,
            a.tipe,
        IF
            (
                a.tipe = 'Kas',
                a.kode_mu,
            ( SELECT kode_mu FROM tb_perusahaan )) AS kode_mu,
            k.no_kerja,
            l.nama_dept,
            p.nama_kry,
        IF
            (
                a.tipe = 'Hutang',
                sd.no_supp,
            IF
            ( a.tipe = 'Piutang', cd.no_cust, sl.no_subledger )) AS no_subledger,
        IF
            (
                a.tipe = 'Hutang',
                rsd.nama_relasi,
            IF
            ( a.tipe = 'Piutang', rcd.nama_relasi, sl.nama_subledger )) AS nama_subledger,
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
            tb_d_jurnal m
            LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun
            LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = m.kode_subledger
            LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
            LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = m.kode_subledger
            LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
            LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_subledger
            LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja = m.kode_kerja
            LEFT OUTER JOIN tb_m_dept l ON l.kode_dept = m.kode_dept
            LEFT OUTER JOIN tb_m_kry p ON p.kode_kry = m.kode_kry 
        WHERE
            m.kode_dokumen = "${param2}" 
        ORDER BY
            m.id_dokumen`;
  }

  return dbEnt.query(selectSql);
};

const getListAkunKasBM = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        kode_akun,
        no_akun,
        nama_akun,
        header,
        aktif,
        tipe,
        normal,
        k.kurs,
        k.kurs_pajak,
        k.kode_mu,
    IF
        (
            ifnull( tingkat, 1 )= 1,
            no_akun,
        IF
            (
                grp = "Y",(
                CASE
                        tingkat 
                        WHEN 2 THEN
                        concat( space( 2 ), no_akun ) 
                        WHEN 3 THEN
                        concat( space( 4 ), no_akun ) 
                        WHEN 4 THEN
                        concat( space( 6 ), no_akun ) ELSE concat( space( 8 ), no_akun ) 
                    END 
                    ),
                    (
                    CASE
                            tingkat 
                            WHEN 2 THEN
                            concat( space( 4 ), no_akun ) 
                            WHEN 3 THEN
                            concat( space( 6 ), no_akun ) 
                            WHEN 4 THEN
                            concat( space( 8 ), no_akun ) ELSE concat( space( 10 ), no_akun ) 
                        END 
                        ))) AS noakun,
            IF
                (
                    ifnull( tingkat, 1 )= 1,
                    nama_akun,
                IF
                    (
                        grp = "Y",(
                        CASE
                                tingkat 
                                WHEN 2 THEN
                                concat( space( 2 ), nama_akun ) 
                                WHEN 3 THEN
                                concat( space( 4 ), nama_akun ) 
                                WHEN 4 THEN
                                concat( space( 6 ), nama_akun ) ELSE concat( space( 8 ), nama_akun ) 
                            END 
                            ),
                            (
                            CASE
                                    tingkat 
                                    WHEN 2 THEN
                                    concat( space( 4 ), nama_akun ) 
                                    WHEN 3 THEN
                                    concat( space( 6 ), nama_akun ) 
                                    WHEN 4 THEN
                                    concat( space( 8 ), nama_akun ) ELSE concat( space( 10 ), nama_akun ) 
                                END 
                                ))) AS namaakun,
                        udf_issubledger ( kode_akun ) AS isledger,
                        udf_saldobalanceglmu (
                            kode_akun,
                        curdate()) AS balance 
                    FROM
                        tb_m_akun
                        LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu = tb_m_akun.kode_mu 
                    WHERE
                        ( tipe = "Kas" OR kas = "Y" ) 
                        AND aktif = "Y" 
                ORDER BY
        no_akun
   `;
  return dbEnt.query(selectSql);
};

const getMasterPemasukkanLainBM = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;
  if (param2 === 'baru') {
    selectSql = `
    SELECT
        m.*,
        a.no_akun AS no_akun,
        a.nama_akun AS nama_akun,
        a.tipe,
    IF
        (
            a.tipe = 'Kas',
            a.kode_mu,
        ( SELECT kode_mu FROM tb_perusahaan )) AS kode_mu,
        udf_saldobalanceglmu (
            a.kode_akun,
        curdate()) AS balance,
        concat( sl.no_subledger, '-', sl.nama_subledger ) AS subledger 
    FROM
        tb_m_keuangan_master m
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun_debet
        LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_cust 
    WHERE
        m.kode_dokumen = "${param1}"
    `;
  } else {
    selectSql = `
    SELECT
        m.*,
        a.no_akun AS no_akun,
        a.nama_akun AS nama_akun,
        a.tipe,
    IF
        (
            a.tipe = 'Kas',
            a.kode_mu,
        ( SELECT kode_mu FROM tb_perusahaan )) AS kode_mu,
        udf_saldobalanceglmu (
            a.kode_akun,
        curdate()) AS balance,
        concat( sl.no_subledger, '-', sl.nama_subledger ) AS subledger 
    FROM
        tb_m_keuangan m
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun_debet
        LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_cust 
    WHERE
        m.kode_dokumen = "${param1}"`;
  }
  return dbEnt.query(selectSql);
};
const getDetailPemasukkanLainBM = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;
  if (param2 === 'baru') {
    selectSql = `
   SELECT
	m.*,
	a.no_akun AS no_akun,
	a.nama_akun AS nama_akun,
	a.tipe,
IF
	(
		a.tipe = 'Kas',
		a.kode_mu,
	( SELECT kode_mu FROM tb_perusahaan LIMIT 1 )) AS kode_mu,
	k.no_kerja,
	l.nama_dept,
	p.nama_kry,
IF
	(
		a.tipe = 'Hutang',
		sd.no_supp,
	IF
	( a.tipe = 'Piutang', cd.no_cust, sl.no_subledger )) AS no_subledger,
IF
	(
		a.tipe = 'Hutang',
		rsd.nama_relasi,
	IF
	( a.tipe = 'Piutang', rcd.nama_relasi, sl.nama_subledger )) AS nama_subledger,
IF
	(
		a.tipe = 'Hutang',
		concat( sd.no_supp, '-', rsd.nama_relasi ),
	IF
		(
			a.tipe = 'Piutang',
			concat( cd.no_cust, '-', rcd.nama_relasi ),
		concat( sl.no_subledger, '-', sl.nama_subledger ))) AS subledger,
	udf_issubledger ( m.kode_akun ) AS isledger,
	( m.jumlah_mu *- 1 ) AS nilai_mu 
FROM
	tb_d_jurnal_detail m
	LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun
	LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = m.kode_subledger
	LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
	LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = m.kode_subledger
	LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
	LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_subledger
	LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja = m.kode_kerja
	LEFT OUTER JOIN tb_m_dept l ON l.kode_dept = m.kode_dept
	LEFT OUTER JOIN tb_m_kry p ON p.kode_kry = m.kode_kry 
    WHERE
        m.kode_dokumen = "${param1}"
        AND m.id_dokumen >1
   `;
  } else {
    selectSql = `
        SELECT
            m.*,
            a.no_akun AS no_akun,
            a.nama_akun AS nama_akun,
            a.tipe,
        IF
            (
                a.tipe = 'Kas',
                a.kode_mu,
            ( SELECT kode_mu FROM tb_perusahaan LIMIT 1 )) AS kode_mu,
            k.no_kerja,
            l.nama_dept,
            p.nama_kry,
        IF
            (
                a.tipe = 'Hutang',
                sd.no_supp,
            IF
            ( a.tipe = 'Piutang', cd.no_cust, sl.no_subledger )) AS no_subledger,
        IF
            (
                a.tipe = 'Hutang',
                rsd.nama_relasi,
            IF
            ( a.tipe = 'Piutang', rcd.nama_relasi, sl.nama_subledger )) AS nama_subledger,
        IF
            (
                a.tipe = 'Hutang',
                concat( sd.no_supp, '-', rsd.nama_relasi ),
            IF
                (
                    a.tipe = 'Piutang',
                    concat( cd.no_cust, '-', rcd.nama_relasi ),
                concat( sl.no_subledger, '-', sl.nama_subledger ))) AS subledger,
            udf_issubledger ( m.kode_akun ) AS isledger,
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
            LEFT OUTER JOIN tb_m_dept l ON l.kode_dept = m.kode_dept
            LEFT OUTER JOIN tb_m_kry p ON p.kode_kry = m.kode_kry 
        WHERE
            m.kode_dokumen = "${param1}"
            AND m.id_dokumen > 1
            `;
  }

  return dbEnt.query(selectSql);
};

const getDebetPemasukkanLainBM = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql;
  if (param2 === 'baru') {
    selectSql = `SELECT
        * 
    FROM
        tb_d_jurnal_detail m 
    WHERE
        kode_dokumen = "${param1}"
        AND id_dokumen =1

   `;
  } else {
    selectSql = `select * from tb_d_jurnal m
        where kode_dokumen= "${param1}"
            and id_dokumen=1
`;
  }

  return dbEnt.query(selectSql);
};

const getAlokasiFakturPos = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const [dataRef] = await getMasterPemasukkanLainBM(ent, param1, param2);

  if (param2 === 'approved') {
    if (dataRef[0].bm_pos === 'Y') {
      const selectSql = `
        SELECT
            *,
            DATEDIFF(
                JT,
            CURDATE()) AS hari2,
            IFNULL( owing, 0 ) AS sisaPiutangFaktur2 
        FROM
            (
            SELECT
                c.kode_fj,
                c.no_fj,
                d.kosong,
                c.tgl_trxfj AS tgl_fj,
                ADDDATE( c.tgl_trxfj, b.tempo ) AS JT,
                c.netto_mu,
                c.Lunas_mu,
                c.kode_mu,
                c.total_pajak_rp,
                c.lunas_pajak,--  c.kode_mu,
                c.approval,
                c.koreksi,
                c.cetak_tunai,
                a.kode_dokumen,
                a.id_dokumen,
                a.pajak,
                a.bayar_mu,
                a.bayar_mu AS Lunas_awal,
                a.pay,
            IF
                (
                    c.kode_mu <> e.kode_mu_dev,
                IF
                    (
                        a.pajak = 'Y',
                    IF
                        (
                            d.kosong = "T",
                            ((
                                    IFNULL( c.total_pajak_rp, 0 )- IFNULL( c.memo_pajak, 0 ))-(
                                IFNULL( c.Lunas_pajak, 0 ))),
                            ((
                                    IFNULL( c.total_pajak_rp, 0 )- IFNULL( c.memo_pajak, 0 ))-(
                                IFNULL( c.Lunas_pajak, 0 ))) 
                        ),
                    IF
                        (
                            d.kosong = "T",
                            ((
                                    IFNULL( c.netto_mu, 0 )- IFNULL(
                                        c.memo_mu,
                                    0-IFNULL ( c.total_pajak_rp, 0 )))-(
                                IFNULL( f.total_bm, 0 ))),
                            ((
                                    IFNULL( c.netto_mu, 0 )- IFNULL(
                                        c.memo_mu,
                                    0-IFNULL ( c.total_pajak_rp, 0 )))-(
                                IFNULL( f.total_bm, 0 ))) 
                        ) 
                    ),
                IF
                    (
                        d.kosong = "T",
                        ((
                                IFNULL( c.netto_mu, 0 )- IFNULL( c.memo_mu, 0 ))-(
                            IFNULL( f.total_bm, 0 ))),
                        ((
                                IFNULL( c.netto_mu, 0 )- IFNULL( c.memo_mu, 0 ))-(
                            IFNULL( f.total_bm, 0 ))) 
                    ) 
                ) AS owing,
                d.tgl_dokumen 
            FROM
                tb_m_fj c
                LEFT JOIN tb_d_penerimaan_pos a ON a.kode_fj = c.kode_fj
                LEFT JOIN tb_m_keuangan d ON d.kode_dokumen = a.kode_dokumen
                LEFT JOIN tb_m_termin b ON b.kode_termin = c.kode_termin
                JOIN ( SELECT kode_mu kode_mu_dev FROM tb_preferensi LIMIT 1 ) e
                LEFT OUTER JOIN ( SELECT kode_fj, SUM( bayar_mu ) total_bm FROM tb_d_penerimaan_pos GROUP BY kode_fj ) f ON f.kode_fj = c.kode_fj 
            WHERE
                LEFT ( c.kode_fj, 2 )= "FT" 
                AND a.kode_dokumen = "${param1}" 
            ORDER BY
            c.tgl_fj 
            ) a
   `;
      return dbEnt.query(selectSql);
    } else {
      return [];
    }
  } else {
    const selectSql = `
        SELECT
            c.kode_fj,
            c.no_fj,
            c.tgl_fj,
            c.tgl_trxfj,
            ADDDATE( c.tgl_Fj, b.tempo ) AS JT,
            c.netto_mu,
            IFNULL( e.total_bm, 0 ) AS lunas_mu,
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
                    IFNULL( e.total_bm, 0 ))),
                ((
                        IFNULL( c.netto_mu, 0 )- IFNULL( c.memo_mu, 0 ))-(
                    IFNULL( e.total_bm, 0 ))) 
            ) AS owing 
        FROM
            tb_m_fj c
            LEFT JOIN tb_m_termin b ON b.kode_termin = c.kode_termin
            JOIN ( SELECT kode_mu kode_mu_dev FROM tb_preferensi LIMIT 1 ) d
            LEFT OUTER JOIN ( SELECT kode_fj, SUM( bayar_mu ) total_bm FROM tb_d_penerimaan_pos GROUP BY kode_fj ) e ON e.kode_fj = c.kode_fj 
        WHERE
            LEFT ( c.kode_fj, 2 )= "FT" 
            AND tgl_fj >= "2024-07-12" 
        HAVING
            lunas_mu < netto_mu 
        ORDER BY
            c.tgl_fj,
            c.no_fj
        `;
    return dbEnt.query(selectSql);
  }
};
const postSimpanPemasukkanLainBM = async (body, dbEnt, t) => {
  let kodeBM;

  const TIMEOUT = 30000;

  const executeWithTimeout = async () => {
    const [result] = await getSp_GenerateUcode(body.entitas, body.dokumen);
    kodeBM = result[0]['@pUcode'];

    if (body.bm_pos === 'N' && body.isEntitasPajak === 'N') {
      // Header
      const SqlQueryHeader = `INSERT INTO tb_m_keuangan_master ( kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, tgl_trxdokumen, api_id, api_catatan, api_pending, bm_pos ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;

      const headerValues = [
        kodeBM,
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
        body.bm_pos,
      ];

      await dbEnt.query(SqlQueryHeader, { replacements: headerValues, transaction: t });

      // Jurnal
      const SqlQueryJurnal = `INSERT INTO tb_d_jurnal_detail ( kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;

      for (const jurnal of body.jurnal) {
        const jurnalValues = [
          kodeBM,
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
        ];

        await dbEnt.query(SqlQueryJurnal, { replacements: jurnalValues, transaction: t });
      }

      return {
        kode_dokumen: kodeBM,
        // data: body,
      };
    } else {
      // Header
      const SqlQueryHeader = `INSERT INTO tb_m_keuangan ( kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, tgl_trxdokumen, api_id, api_catatan, api_pending, bm_pos ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;

      const headerValues = [
        kodeBM,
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
        body.bm_pos,
      ];

      await dbEnt.query(SqlQueryHeader, { replacements: headerValues, transaction: t });
      // Alokasi / Pay
      for (const alokasi of body.alokasi) {
        const SqlQueryQuPay = `INSERT INTO tb_d_penerimaan_pos ( kode_dokumen, kode_fj, id_dokumen, bayar_mu, pay ) VALUES (?, ?, ?, ?, ? );`;
        const quPayValues = [kodeBM, alokasi.kode_fj, alokasi.id_dokumen, alokasi.bayar_mu, alokasi.pay];
        await dbEnt.query(SqlQueryQuPay, {
          replacements: quPayValues,
          transaction: t,
        });
      }
      // Jurnal
      const SqlQueryJurnal = `INSERT INTO tb_d_jurnal ( kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
      for (const jurnal of body.jurnal) {
        const jurnalValues = [
          kodeBM,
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
        ];
        await dbEnt.query(SqlQueryJurnal, { replacements: jurnalValues, transaction: t });
      }

      return {
        kode_dokumen: kodeBM,
        // data: body,
      };
    }
  };

  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Server sedang sibuk, mohon coba lagi beberapa saat.')), TIMEOUT);
    });

    const result = await Promise.race([executeWithTimeout(), timeoutPromise]);

    return result;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`${error.original ?? error}`);
  }
};
const getSuplierDlgBM = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    select  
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

    WHERE
        a.aktif = "Y" 
        AND a.kode_mu = "${param1}" 
    ORDER BY
        no_supp
   `;
  return dbEnt.query(selectSql);
};

const getCustomerDlgBM = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        select 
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
        concat(no_cust, '-', nama_relasi) as subledger,
        b.nama_relasi,
        b.alamat,
        c.nama_termin,
        c.hari,
        c.persen,
        c.tempo,
        c.cod,
        d.kurs,
        d.kurs_pajak,
        e.nilai as nilai_pajak,
        f.kode_sales,f.no_sales,f.nama_sales, f.hp2 as wa_sales,
        a.tipe,a.kode_akun_beban,a.beban_dikirim,a.beban_diambil,
        s.kode_sales as kode_salesman,s.no_sales as no_salesman,s.nama_sales as nama_salesman, s.hp2 as wa_salesman,
        a.tgl_sales,a.kode_sales_lama, t.nama_sales as nama_sales_lama
    from tb_m_cust a
        left join tb_m_relasi b on b.kode_relasi = a.kode_relasi
        left join tb_m_termin c on c.kode_termin = a.kode_termin
        left join tb_m_kurs d on d.kode_mu = a.kode_mu
        left join tb_m_pajak e on e.kode_pajak = a.kode_pajak
        left join tb_m_area ar on ar.kode_area = a.kode_area
        left join tb_m_sales f on f.kode_sales = ar.kode_sales
        left join tb_m_sales s on s.kode_sales = a.kode_sales
        left join tb_m_sales t on t.kode_sales = a.kode_sales_lama
        left join tb_m_akun ak on ak.kode_akun = a.kode_akun_piutang
    where a.aktif="Y" and a.kode_mu="${param1}"
    order by no_cust

   `;
  return dbEnt.query(selectSql);
};
const patchUpdateBM = async (body, dbEnt) => {
  let connection;

  try {
    if ((body.param2 === 'baru' && body.bm_pos === 'N') || (body.param2 === 'baru' && body.bm_pos === null)) {
      connection = await dbEnt.getConnection();

      await connection.beginTransaction();

      // Delete detail phu berdasarkan kode phu
      const SqlDeleteDetail = `DELETE FROM tb_d_jurnal_detail WHERE kode_dokumen = "${body.kode_dokumen}"`;
      const deleteResult = await connection.query(SqlDeleteDetail);
      if (!deleteResult) {
        throw new Error('Gagal menghapus detail');
      }

      // Update header phu
      // Query untuk menyimpan header JU BARU
      // Update header phu
      const SqlQueryHeader = `
                UPDATE tb_m_keuangan_master 
                SET dokumen = ?,
                no_dokumen = ?,
                tgl_dokumen = ?,
                no_warkat = ?,
                tgl_valuta = ?,
                kode_cust = ?,
                kode_akun_debet = ?,
                kode_supp = ?,
                kode_akun_kredit = ?,
                kode_akun_diskon = ?,
                kurs = ?,
                debet_rp = ?,
                kredit_rp = ?,
                jumlah_rp = ?,
                jumlah_mu = ?,
                pajak = ?,
                kosong = ?,
                kepada = ?,
                catatan = ?,
                status = ?,
                userid = ?,
                tgl_update = ?,
                status_approved = ?,
                tgl_approved = ?,
                tgl_pengakuan = ?,
                no_TTP = ?,
                tgl_TTP = ?,
                kode_sales = ?,
                kode_fk = ?,
                approval = ?,
                tgl_setorgiro = ?,
                faktur = ?,
                barcode = ?,
                komplit = ?,
                validasi1 = ?,
                validasi2 = ?,
                validasi3 = ?,
                validasi_ho2 = ?,
                validasi_ho3 = ?,
                validasi_catatan = ?,
                tolak_catatan = ?,
                kode_kry = ?,
                tgl_trxdokumen = ?,
                api_id = ?,
                api_catatan = ?,
                api_pending = ?,
                bm_pos = ?
                WHERE
                    kode_dokumen = ?
            `;

      const headerValues = [
        'dokumen',
        'no_dokumen',
        'tgl_dokumen',
        'no_warkat',
        'tgl_valuta',
        'kode_cust',
        'kode_akun_debet',
        'kode_supp',
        'kode_akun_kredit',
        'kode_akun_diskon',
        'kurs',
        'debet_rp',
        'kredit_rp',
        'jumlah_rp',
        'jumlah_mu',
        'pajak',
        'kosong',
        'kepada',
        'catatan',
        'status',
        'userid',
        'tgl_update',
        'status_approved',
        'tgl_approved',
        'tgl_pengakuan',
        'no_TTP',
        'tgl_TTP',
        'kode_sales',
        'kode_fk',
        'approval',
        'tgl_setorgiro',
        'faktur',
        'barcode',
        'komplit',
        'validasi1',
        'validasi2',
        'validasi3',
        'validasi_ho2',
        'validasi_ho3',
        'validasi_catatan',
        'tolak_catatan',
        'kode_kry',
        'tgl_trxdokumen',
        'api_id',
        'api_catatan',
        'api_pending',
        'bm_pos',
        'kode_dokumen',
      ];
      const headerValuesMapped = headerValues.map((a) => {
        return body[a] !== undefined ? body[a] : null;
      });
      const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
      if (headerResult.affectedRows === 0) {
        throw new Error('Gagal memperbarui header PHU');
      }
      // Jika ada data jurnal yang perlu disimpan
      for (const jurnal of body.jurnal) {
        // Query untuk menyimpan detail jurnal
        const SqlQueryJurnal = `
            INSERT INTO tb_d_jurnal_detail ( kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )
            `;

        // Menyiapkan nilai-nilai untuk detail jurnal
        const jurnalValues = [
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
        ];
        // Memetakan nilai-nilai untuk detail jurnal
        const jurnalValuesMapped = jurnalValues.map((a) => {
          return jurnal[a] !== undefined ? jurnal[a] : null;
        });

        // Menjalankan query untuk menyimpan detail jurnal
        const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);

        if (!jurnalResult) {
          throw new Error('Gagal menyimpan detail jurnal');
        }
      }

      await connection.commit();
      return {
        success: true,
        message: 'Data BM berhasil diperbarui.',
        headerResult,
      };
    } else if (body.param2 === 'approved') {
      if (body.bm_pos === 'Y') {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        // Delete detail jurnal phu berdasarkan kode phu
        const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = '${body.kode_dokumen}'`;
        const deleteResultJurnal = await connection.query(SqlDeleteDetailJurnal);
        if (!deleteResultJurnal) {
          throw new Error('Gagal menghapus detail jurnal');
        }
        const SqlDeleteDetailAlokasi = `DELETE FROM tb_d_penerimaan_pos WHERE kode_dokumen = '${body.kode_dokumen}'`;
        const deleteResultAlokasi = await connection.query(SqlDeleteDetailAlokasi);
        if (!deleteResultAlokasi) {
          throw new Error('Gagal menghapus detail POS');
        }

        // Update header phu
        const SqlQueryHeader = `
                UPDATE tb_m_keuangan 
                SET dokumen = ?,
                no_dokumen = ?,
                tgl_dokumen = ?,
                no_warkat = ?,
                tgl_valuta = ?,
                kode_cust = ?,
                kode_akun_debet = ?,
                kode_supp = ?,
                kode_akun_kredit = ?,
                kode_akun_diskon = ?,
                kurs = ?,
                debet_rp = ?,
                kredit_rp = ?,
                jumlah_rp = ?,
                jumlah_mu = ?,
                pajak = ?,
                kosong = ?,
                kepada = ?,
                catatan = ?,
                status = ?,
                userid = ?,
                tgl_update = ?,
                status_approved = ?,
                tgl_approved = ?,
                tgl_pengakuan = ?,
                no_TTP = ?,
                tgl_TTP = ?,
                kode_sales = ?,
                kode_fk = ?,
                approval = ?,
                tgl_setorgiro = ?,
                faktur = ?,
                barcode = ?,
                komplit = ?,
                validasi1 = ?,
                validasi2 = ?,
                validasi3 = ?,
                validasi_ho2 = ?,
                validasi_ho3 = ?,
                validasi_catatan = ?,
                tolak_catatan = ?,
                kode_kry = ?,
                tgl_trxdokumen = ?,
                api_id = ?,
                api_catatan = ?,
                api_pending = ?,
                bm_pos = ?
                WHERE
                    kode_dokumen = ?
            `;

        const headerValues = [
          'dokumen',
          'no_dokumen',
          'tgl_dokumen',
          'no_warkat',
          'tgl_valuta',
          'kode_cust',
          'kode_akun_debet',
          'kode_supp',
          'kode_akun_kredit',
          'kode_akun_diskon',
          'kurs',
          'debet_rp',
          'kredit_rp',
          'jumlah_rp',
          'jumlah_mu',
          'pajak',
          'kosong',
          'kepada',
          'catatan',
          'status',
          'userid',
          'tgl_update',
          'status_approved',
          'tgl_approved',
          'tgl_pengakuan',
          'no_TTP',
          'tgl_TTP',
          'kode_sales',
          'kode_fk',
          'approval',
          'tgl_setorgiro',
          'faktur',
          'barcode',
          'komplit',
          'validasi1',
          'validasi2',
          'validasi3',
          'validasi_ho2',
          'validasi_ho3',
          'validasi_catatan',
          'tolak_catatan',
          'kode_kry',
          'tgl_trxdokumen',
          'api_id',
          'api_catatan',
          'api_pending',
          'bm_pos',
          'kode_dokumen',
        ]; // Memetakan nilai-nilai untuk header phu
        const headerValuesMapped = headerValues.map((a) => {
          return body[a] !== undefined ? body[a] : null;
        });
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
        if (headerResult.affectedRows === 0) {
          throw new Error('Gagal memperbarui header PHU');
        }

        for (const jurnal of body.jurnal) {
          // Query untuk menyimpan detail jurnal
          const SqlQueryJurnal = `
            INSERT INTO tb_d_jurnal 
            (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
          // Menyiapkan nilai-nilai untuk detail jurnal
          const jurnalValues = [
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
          // Memetakan nilai-nilai untuk detail jurnal
          const jurnalValuesMapped = jurnalValues.map((a) => {
            return jurnal[a] !== undefined ? jurnal[a] : null;
          });

          // Menjalankan query untuk menyimpan detail jurnal
          const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);

          if (!jurnalResult) {
            throw new Error('Gagal menyimpan detail jurnal');
          }
        }

        for (const alokasi of body.alokasi) {
          const SqlQueryQuPay = `INSERT INTO tb_d_penerimaan_pos ( kode_dokumen, kode_fj, id_dokumen, bayar_mu, pay ) VALUES (?, ?, ?, ?, ? );`;

          // Menyiapkan nilai-nilai untuk header JU
          const quPayValues = ['kode_dokumen', 'kode_fj', 'id_dokumen', 'bayar_mu', 'pay'];

          // Memetakan nilai-nilai untuk header JU
          const quPayValuesMapped = quPayValues.map((a) => {
            return alokasi[a] !== undefined ? alokasi[a] : null;
          });

          quPayResult = await connection.query(SqlQueryQuPay, quPayValuesMapped);
          if (!quPayResult) {
            throw new Error('Gagal menyimpan Alokasi Faktur POS');
          }
        }
        await connection.commit();
        return {
          success: true,
          message: 'Data BM berhasil diperbarui.',
          headerResult,
        };
      } else {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        // Delete detail jurnal phu berdasarkan kode phu
        const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = '${body.kode_dokumen}'`;
        const deleteResultJurnal = await connection.query(SqlDeleteDetailJurnal);
        if (!deleteResultJurnal) {
          throw new Error('Gagal menghapus detail jurnal');
        }

        // Update header phu
        const SqlQueryHeader = `
                UPDATE tb_m_keuangan 
                SET dokumen = ?,
                no_dokumen = ?,
                tgl_dokumen = ?,
                no_warkat = ?,
                tgl_valuta = ?,
                kode_cust = ?,
                kode_akun_debet = ?,
                kode_supp = ?,
                kode_akun_kredit = ?,
                kode_akun_diskon = ?,
                kurs = ?,
                debet_rp = ?,
                kredit_rp = ?,
                jumlah_rp = ?,
                jumlah_mu = ?,
                pajak = ?,
                kosong = ?,
                kepada = ?,
                catatan = ?,
                status = ?,
                userid = ?,
                tgl_update = ?,
                status_approved = ?,
                tgl_approved = ?,
                tgl_pengakuan = ?,
                no_TTP = ?,
                tgl_TTP = ?,
                kode_sales = ?,
                kode_fk = ?,
                approval = ?,
                tgl_setorgiro = ?,
                faktur = ?,
                barcode = ?,
                komplit = ?,
                validasi1 = ?,
                validasi2 = ?,
                validasi3 = ?,
                validasi_ho2 = ?,
                validasi_ho3 = ?,
                validasi_catatan = ?,
                tolak_catatan = ?,
                kode_kry = ?,
                tgl_trxdokumen = ?,
                api_id = ?,
                api_catatan = ?,
                api_pending = ?,
                bm_pos = ?
                WHERE
                    kode_dokumen = ?
            `;

        const headerValues = [
          'dokumen',
          'no_dokumen',
          'tgl_dokumen',
          'no_warkat',
          'tgl_valuta',
          'kode_cust',
          'kode_akun_debet',
          'kode_supp',
          'kode_akun_kredit',
          'kode_akun_diskon',
          'kurs',
          'debet_rp',
          'kredit_rp',
          'jumlah_rp',
          'jumlah_mu',
          'pajak',
          'kosong',
          'kepada',
          'catatan',
          'status',
          'userid',
          'tgl_update',
          'status_approved',
          'tgl_approved',
          'tgl_pengakuan',
          'no_TTP',
          'tgl_TTP',
          'kode_sales',
          'kode_fk',
          'approval',
          'tgl_setorgiro',
          'faktur',
          'barcode',
          'komplit',
          'validasi1',
          'validasi2',
          'validasi3',
          'validasi_ho2',
          'validasi_ho3',
          'validasi_catatan',
          'tolak_catatan',
          'kode_kry',
          'tgl_trxdokumen',
          'api_id',
          'api_catatan',
          'api_pending',
          'bm_pos',
          'kode_dokumen',
        ]; // Memetakan nilai-nilai untuk header phu
        const headerValuesMapped = headerValues.map((a) => {
          return body[a] !== undefined ? body[a] : null;
        });
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
        if (headerResult.affectedRows === 0) {
          throw new Error('Gagal memperbarui header PHU');
        }

        for (const jurnal of body.jurnal) {
          // Query untuk menyimpan detail jurnal
          const SqlQueryJurnal = `
            INSERT INTO tb_d_jurnal 
            (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
          // Menyiapkan nilai-nilai untuk detail jurnal
          const jurnalValues = [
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
          // Memetakan nilai-nilai untuk detail jurnal
          const jurnalValuesMapped = jurnalValues.map((a) => {
            return jurnal[a] !== undefined ? jurnal[a] : null;
          });

          // Menjalankan query untuk menyimpan detail jurnal
          const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);

          if (!jurnalResult) {
            throw new Error('Gagal menyimpan detail jurnal');
          }
        }
        await connection.commit();
        return {
          success: true,
          message: 'Data BM berhasil diperbarui.',
          headerResult,
        };
      }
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
const postApprovalBM = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    // Delete keuangan_master berdasarkan kode dokumen
    const SqlDeleteMaster = `DELETE FROM tb_m_keuangan_master WHERE kode_dokumen = ?`;
    const deleteResultMaster = await connection.query(SqlDeleteMaster, [body.kode_dokumen]);

    if (!deleteResultMaster) {
      throw new Error('Gagal menghapus master');
    }

    // Delete detail phu berdasarkan kode phu
    const SqlDeleteDetail = `DELETE FROM tb_d_jurnal_detail WHERE kode_dokumen = ?`;
    const deleteResult = await connection.query(SqlDeleteDetail, [body.kode_dokumen]);
    if (!deleteResult) {
      throw new Error('Gagal menghapus detail');
    }

    // Query untuk menyimpan header JU BARU
    const SqlQueryHeader = `
            INSERT INTO tb_m_keuangan (
                kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, 
                kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, 
                kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, 
                tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, 
                kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, 
                validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, 
                tgl_trxdokumen, api_id, api_catatan, api_pending, bm_pos 
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

    // Menyiapkan nilai-nilai untuk header JU
    const headerValues = [
      'kode_dokumen',
      'dokumen',
      'no_dokumen',
      'tgl_dokumen',
      'no_warkat',
      'tgl_valuta',
      'kode_cust',
      'kode_akun_debet',
      'kode_supp',
      'kode_akun_kredit',
      'kode_akun_diskon',
      'kurs',
      'debet_rp',
      'kredit_rp',
      'jumlah_rp',
      'jumlah_mu',
      'pajak',
      'kosong',
      'kepada',
      'catatan',
      'status',
      'userid',
      'tgl_update',
      'status_approved',
      'tgl_approved',
      'tgl_pengakuan',
      'no_TTP',
      'tgl_TTP',
      'kode_sales',
      'kode_fk',
      'approval',
      'tgl_setorgiro',
      'faktur',
      'barcode',
      'komplit',
      'validasi1',
      'validasi2',
      'validasi3',
      'validasi_ho2',
      'validasi_ho3',
      'validasi_catatan',
      'tolak_catatan',
      'kode_kry',
      'tgl_trxdokumen',
      'api_id',
      'api_catatan',
      'api_pending',
      'bm_pos',
    ];

    // Memetakan nilai-nilai untuk header JU
    const headerValuesMapped = headerValues.map((key) => (body[key] !== undefined ? body[key] : null));

    for (const jurnal of body.jurnal) {
      // Query untuk menyimpan detail jurnal
      const SqlQueryJurnal = `
                INSERT INTO tb_d_jurnal (
                    kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, 
                    kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, 
                    tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, 
                    tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

      // Menyiapkan nilai-nilai untuk detail jurnal
      const jurnalValues = [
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
      ];

      // Memetakan nilai-nilai untuk detail jurnal
      const jurnalValuesMapped = jurnalValues.map((key) => (jurnal[key] !== undefined ? jurnal[key] : null));

      // Menjalankan query untuk menyimpan detail jurnal
      const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);
      if (!jurnalResult) {
        throw new Error('Gagal menyimpan detail jurnal');
      }
    }

    // Menjalankan query untuk menyimpan header JU
    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
    if (!headerResult) {
      throw new Error('Gagal menyimpan BM');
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
const getTUM = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.*,
        e.no_item 
    FROM
        tb_d_tum a
        LEFT OUTER JOIN tb_m_item e ON e.kode_item = a.kode_item 
    WHERE
        a.kode_dokumen = "${param1}"
   `;
  return dbEnt.query(selectSql);
};
module.exports = {
  getListPemasukkanLainBM,
  getListDetailDokBM,
  getListAkunKasBM,
  getMasterPemasukkanLainBM,
  getDetailPemasukkanLainBM,
  getDebetPemasukkanLainBM,
  postSimpanPemasukkanLainBM,
  getSuplierDlgBM,
  getCustomerDlgBM,
  patchUpdateBM,
  getAlokasiFakturPos,
  postApprovalBM,
  getTUM,
};
