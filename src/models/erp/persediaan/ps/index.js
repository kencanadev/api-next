const moment = require('moment');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');

const getListPenyesuaianStock = async (ent, param1, param2, param3, param4, param5, param6, param7) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        a.*,
        b.nama_gudang,
        c.catatan,
        o.keterangan as keterangan_tambahan,
    IF
        ( d.kode_ps IS NULL, 'N', 'Y' ) AS beban 
    FROM
        tb_m_ps a
        LEFT JOIN tb_m_gudang b ON b.kode_gudang = a.kode_gudang
        LEFT JOIN ( SELECT kode_ps, IFNULL( catatan, 'Manual pembebanan' ) AS catatan FROM tb_d_ps WHERE kode_sumber IS NOT NULL GROUP BY kode_ps ) c ON c.kode_ps = a.kode_ps
        LEFT JOIN ( SELECT kode_ps FROM tb_d_ps WHERE kode_rps IS NOT NULL GROUP BY kode_ps ) d ON d.kode_ps = a.kode_ps
        LEFT JOIN tb_opname_mutasi o ON o.dokumen="PS" AND o.kode_ref=a.kode_ps 
    WHERE
   `;

  if (param1 === 'Y') {
    conditions.push(`nilai_adj = 'Y'`);
  } else if (param1 === 'N') {
    conditions.push(`nilai_adj <> 'Y'`);
  }
  if (param2 === 'N') {
    conditions.push(`kode_item IS NULL`);
  } else if (param2 === 'Y') {
    conditions.push(`kode_item IS NOT NULL`);
  }
  if (param3 !== 'all') {
    conditions.push(`no_ps LIKE '${param3}%'`);
  }
  if (param4 !== 'all') {
    conditions.push(`tgl_ps BETWEEN "${param4}"`);
  } else {
    conditions.push(`tgl_ps BETWEEN "2000-01-01"`);
  }
  if (param5 !== 'all') {
    conditions.push(`"${param5} 23:59:59"`);
  } else {
    conditions.push(`"${moment().format('YYYY-MM-DD')} 23:59:59"`);
  }
  if (param6 !== 'all') {
    conditions.push(`nama_gudang LIKE "${param6}%"`);
  }

  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }
  selectSql += `
    ORDER BY
    no_ps DESC 
    LIMIT ${param7}`;
  return dbEnt.query(selectSql);
};

const getListPenyesuaianStockFilter = async (ent, param1, param2, param3, param4, param5, param6, param7, param8) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT a.* FROM (
    SELECT
        a.*,
        b.nama_gudang,
        c.catatan,
        o.keterangan as keterangan_tambahan,
        m.no_akun,
        IF(m.no_akun = '1-10702' OR m.no_akun = '6-10316', 'Non Persediaan', 'Persediaan') AS tipe_dokumen,
    IF
        ( d.kode_ps IS NULL, 'N', 'Y' ) AS beban 
    FROM
        tb_m_ps a
        LEFT JOIN tb_m_gudang b ON b.kode_gudang = a.kode_gudang
        LEFT JOIN ( SELECT kode_ps, IFNULL( catatan, 'Manual pembebanan' ) AS catatan FROM tb_d_ps WHERE kode_sumber IS NOT NULL GROUP BY kode_ps ) c ON c.kode_ps = a.kode_ps
        LEFT JOIN ( SELECT kode_ps FROM tb_d_ps WHERE kode_rps IS NOT NULL GROUP BY kode_ps ) d ON d.kode_ps = a.kode_ps
        LEFT JOIN tb_opname_mutasi o ON o.dokumen="PS" AND o.kode_ref=a.kode_ps
        LEFT JOIN tb_m_akun m ON m.kode_akun = a.kode_akun_ps 
        ) a
    WHERE
   `;

  if (param1 === 'Y') {
    conditions.push(`a.nilai_adj = 'Y'`);
  } else if (param1 === 'N') {
    conditions.push(`a.nilai_adj <> 'Y'`);
  }
  if (param2 === 'N') {
    conditions.push(`a.kode_item IS NULL`);
  } else if (param2 === 'Y') {
    conditions.push(`a.kode_item IS NOT NULL`);
  }
  if (param3 !== 'all') {
    conditions.push(`a.no_ps LIKE '${param3}%'`);
  }
  if (param4 !== 'all') {
    conditions.push(`a.tgl_ps BETWEEN "${param4}"`);
  } else {
    conditions.push(`a.tgl_ps BETWEEN "2000-01-01"`);
  }
  if (param5 !== 'all') {
    conditions.push(`"${param5} 23:59:59"`);
  } else {
    conditions.push(`"${moment().format('YYYY-MM-DD')} 23:59:59"`);
  }
  if (param6 !== 'all') {
    conditions.push(`a.nama_gudang LIKE "${param6}%"`);
  }
  if (param8 !== 'all') {
    conditions.push(`a.tipe_dokumen LIKE "${param8}%"`);
  }

  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }
  selectSql += `
    ORDER BY
    a.no_ps DESC 
    LIMIT ${param7}`;
  return dbEnt.query(selectSql);
};

const getListMBPS = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let setKodeGudang = `SET @kodegudang ='${param1}'`;
  let setKodeItem = `SET @kodeitem = '${param2}'`;
  selectSql = `
	SELECT
		CAST(
		b.nopol AS CHAR ( 25 )) diskon,
		CAST( 0 AS DECIMAL ) potongan_mu,
		CAST( 0 AS DECIMAL ) harga_akhir,
		a.kode_item,
		a.no_item,
		a.harga1,
		a.harga2,
		a.harga3,
		a.harga4,
		a.harga5,
		a.berat,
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
		ROUND( b.stok, 2 ) AS min_qty,
		a.pot_qty,
		a.potkg_qty,
		a.min_qty2,
		a.pot_qty2,
		a.potkg_qty2,
		a.berlaku_ms,
		a.bunga,
		a.min_tunai,
		a.min_kredit,
		b.no_mbref AS kustom2,
		DATE_FORMAT( b.tgl, "%d-%m-%Y" ) AS kustom3,
		a.franco,
		a.tempo_supp,
		a.marginonly 
	FROM
		(
		SELECT
			b.no_mbref,
			b.tgl,
			b.nopol,
			b.kode_item,
			SUM( b.stok ) AS stok 
		FROM
			(#IN MB
			SELECT
				m.no_mb AS no_mbref,
				DATE ( m.tgl_mb ) AS tgl,
				m.nopol,
				d.kode_item,
				IFNULL( d.qty_std, 0 ) AS stok 
			FROM
				tb_d_mb d
				LEFT JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
				LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item 
			WHERE
				YEAR ( m.tgl_mb )>= 2022 
				AND m.kode_tujuan = @kodegudang 
				AND d.kode_item LIKE @kodeitem UNION ALL#OUT MB
			SELECT
				m.no_mb AS no_mbref,
				DATE ( m.tgl_mb ) AS tgl,
				m.nopol,
				d.kode_item,
				IFNULL( d.qty_std, 0 )*- 1 AS stok 
			FROM
				tb_d_mb d
				LEFT JOIN tb_m_mb m ON m.no_mb = d.no_mbref
				LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item 
			WHERE
				YEAR ( m.tgl_mb )>= 2022 
				AND m.kode_tujuan = @kodegudang 
				AND IFNULL( d.no_mbref, "" )<> "" 
				AND d.kode_item LIKE @kodeitem UNION ALL#OUT SJ
			SELECT
				m.no_mb AS no_mbref,
				DATE ( m.tgl_mb ) AS tgl,
				m.nopol,
				d.kode_item,
				IFNULL( d.qty_std, 0 )*- 1 AS stok 
			FROM
				tb_d_sj d
				LEFT JOIN tb_m_sj p ON p.kode_sj = d.kode_sj
				LEFT JOIN tb_m_mb m ON m.no_mb = d.no_mbref
				LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item 
			WHERE
				YEAR ( m.tgl_mb )>= 2022 
				AND p.kode_gudang = @kodegudang 
				AND IFNULL( d.no_mbref, "" )<> "" 
				AND d.kode_item LIKE @kodeitem UNION ALL#OUT PS
			SELECT
				m.no_mb AS no_mbref,
				DATE ( m.tgl_mb ) AS tgl,
				m.nopol,
				d.kode_item,
				IFNULL( d.qty_std, 0 ) AS stok 
			FROM
				tb_d_ps d
				LEFT JOIN tb_m_ps p ON p.kode_ps = d.kode_ps
				LEFT JOIN tb_m_mb m ON m.no_mb = d.no_mbref 
			WHERE
				YEAR ( m.tgl_mb )>= 2022 
				AND p.kode_gudang = @kodegudang 
				AND IFNULL( d.no_mbref, "" )<> "" 
				AND d.kode_item LIKE @kodeitem 
				AND IFNULL( d.qty_std, 0 )< 0 
			) b 
		GROUP BY
			b.no_mbref,
			b.tgl,
			b.nopol,
			b.kode_item 
		HAVING
			stok > 0 
		) b
		LEFT JOIN tb_m_item a ON a.kode_item = b.kode_item 
	WHERE
		status <> "Non Aktif" 
		AND tipe = "Persediaan" 
		AND a.kode_item = "@kodeitem"
	ORDER BY
		kustom2
   `;

  return dbEnt
    .query(setKodeGudang)
    .then(() => dbEnt.query(setKodeItem))
    .then(() => dbEnt.query(selectSql));
};
const postSimpanPS = async (dbEnt, body, pUcode) => {
  let connection;
  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();
    const sqlQueryHeader = `
		INSERT INTO tb_m_ps ( kode_ps, no_ps, tgl_ps, tgl_buku, kode_gudang, kode_akun_ps, nilai_adj, netto_rp, keterangan, status, userid, tgl_update, kode_item, qty_std ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

    const headerValues = [
      pUcode,
      'no_ps',
      'tgl_ps',
      'tgl_buku',
      'kode_gudang',
      'kode_akun_ps',
      'nilai_adj',
      'netto_rp',
      'keterangan',
      'status',
      'userid',
      'tgl_update',
      'kode_item',
      'qty_std',
    ];
    const headerValuesMapped = headerValues.map((a) => {
      if (a === pUcode) {
        return pUcode;
      } else {
        return body[a] !== undefined ? body[a] : null;
      }
    });

    const headerResult = await connection.query(sqlQueryHeader, headerValuesMapped);

    for (const detail of body.detail) {
      const sqlQueryDetail = `
			INSERT INTO tb_d_ps ( kode_ps, id_ps, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, kode_dept, kode_kerja, hpp, no_kontrak, no_mbref, kode_sumber, kode_rps, beban, catatan ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
      const detailValues = [
        pUcode,
        'id_ps',
        'kode_item',
        'satuan',
        'qty',
        'sat_std',
        'qty_std',
        'harga_rp',
        'jumlah_rp',
        'kode_dept',
        'kode_kerja',
        'hpp',
        'no_kontrak',
        'no_mbref',
        'kode_sumber',
        'kode_rps',
        'beban',
        'catatan',
      ];
      const detailValuesMapped = detailValues.map((a) => {
        if (a === pUcode) {
          return pUcode;
        } else {
          return detail[a] !== undefined ? detail[a] : null;
        }
      });
      const detailResult = await connection.query(sqlQueryDetail, detailValuesMapped);
      if (!detailResult) {
        throw new Error('Gagal Menyimpan Detail');
      }
    }
    for (const jurnal of body.jurnal) {
      const sqlQueryJurnal = `
				INSERT INTO tb_d_jurnal ( kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
			`;
      const jurnalValues = [
        pUcode,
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
      const jurnalValuesMapped = jurnalValues.map((a) => {
        if (a === pUcode) {
          return pUcode;
        } else {
          return jurnal[a] !== undefined ? jurnal[a] : null;
        }
      });
      const jurnalResult = await connection.query(sqlQueryJurnal, jurnalValuesMapped);
      if (!jurnalResult) {
        throw new Error('Gagal Menyimpan Jurnal');
      }
    }

    await connection.commit();
    return headerResult;
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error.message;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getHPPPS = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  if (param2 === 'all') {
    var param2Modified = moment().format('YYYY-MM-DD');
  } else {
    var param2Modified = param2;
  }
  const selectSql = `
    SELECT
	    ifnull( udf_hppgudang ("${param1}","${param2Modified}", "${param3}" ), 0 ) AS hpp
   `;
  return dbEnt.query(selectSql);
};

const getDetailDokPS = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.*,
        b.no_item,
        b.nama_item,
        c.nama_dept,
        d.nama_kerja 
    FROM
        tb_d_ps a
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
        LEFT OUTER JOIN tb_m_dept c ON c.kode_dept = a.kode_dept
        LEFT OUTER JOIN tb_m_kerja d ON d.kode_kerja = a.kode_kerja 
    WHERE
        a.kode_ps ="${param1}";
   `;
  return dbEnt.query(selectSql);
};
const getJurnalDokPS = async (ent, param1) => {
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
	m.kode_dokumen ="${param1}"
   `;
  return dbEnt.query(selectSql);
};
const patchUpdatePS = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    // Delete detail SJ berdasarkan kode SJ
    const SqlDeleteDetail = `DELETE FROM tb_d_ps WHERE kode_ps = '${body.kode_ps}'`;
    const deleteDetailResult = await connection.query(SqlDeleteDetail);
    if (!deleteDetailResult) {
      throw new Error('Gagal menghapus detail');
    }
    //     // Delete detail jurnal SJ berdasarkan kode SJ
    const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = '${body.kode_ps}'`;
    const deleteResultJurnal = await connection.query(SqlDeleteDetailJurnal);
    if (!deleteResultJurnal) {
      throw new Error('Gagal menghapus detail jurnal');
    }

    // Update header SJ
    const SqlQueryHeader = `
        UPDATE tb_m_ps 
        SET 
        no_ps = ?,
        tgl_ps = ?,
        tgl_buku = ?,
        kode_gudang = ?,
        kode_akun_ps = ?,
        nilai_adj = ?,
        netto_rp = ?,
        keterangan = ?,
        status = ?,
        userid = ?,
        tgl_update = NOW(),
        kode_item = ?,
        qty_std = ? 
        WHERE
            kode_ps = ?
    `;

    const headerValues = [
      'no_ps',
      'tgl_ps',
      'tgl_buku',
      'kode_gudang',
      'kode_akun_ps',
      'nilai_adj',
      'netto_rp',
      'keterangan',
      'status',
      'userid',
      'kode_item',
      'qty_std',
      'kode_ps',
    ]; // Memetakan nilai-nilai untuk header SJ
    const headerValuesMapped = headerValues.map((a) => {
      return body[a] !== undefined ? body[a] : null;
    });
    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
    if (headerResult.affectedRows === 0) {
      throw new Error('Gagal memperbarui header PS');
    }

    // Iterasi untuk menyimpan setiap detail SJ
    for (const detail of body.detail) {
      const SqlQueryDetail = `
            INSERT INTO tb_d_ps (
                kode_ps,
                id_ps,
                kode_item,
                satuan,
                qty,
                sat_std,
                qty_std,
                harga_rp,
                jumlah_rp,
                kode_dept,
                kode_kerja,
                hpp,
                no_kontrak,
                no_mbref,
                kode_sumber,
                kode_rps,
                beban,
                catatan,
                batal_beban,
                batal_alasan,
                batal_userid,
                batal_tanggal 
            )
            VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;

      const detailValues = [
        'kode_ps',
        'id_ps',
        'kode_item',
        'satuan',
        'qty',
        'sat_std',
        'qty_std',
        'harga_rp',
        'jumlah_rp',
        'kode_dept',
        'kode_kerja',
        'hpp',
        'no_kontrak',
        'no_mbref',
        'kode_sumber',
        'kode_rps',
        'beban',
        'catatan',
        'batal_beban',
        'batal_alasan',
        'batal_userid',
        'batal_tanggal',
      ];
      const detailValuesMapped = detailValues.map((a) => {
        return detail[a] !== undefined ? detail[a] : null;
      });
      const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);
      if (detailResult.affectedRows === 0) {
        throw new Error('Gagal menyimpan detail SJ');
      }
    }

    // Iterasi untuk menyimpan setiap detail jurnal SJ
    for (const jurnal of body.jurnal) {
      const SqlQueryJurnal = `
        INSERT INTO tb_d_jurnal 
            (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?)
            `;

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
        'audit',
        'kode_kry',
        'kode_jual',
        'no_kontrak_um',
      ];
      const jurnalValuesMapped = jurnalValues.map((a) => {
        return jurnal[a] !== undefined ? jurnal[a] : null;
      });
      const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);
      if (jurnalResult.affectedRows === 0) {
        throw new Error('Gagal menyimpan detail jurnal');
      }
    }
    await connection.commit();
    return {
      success: true,
      message: 'Data PS berhasil diperbarui.',
      headerResult,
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

const getMasterPS = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    select a.*,
        b.no_akun no_akun_ps,
        b.nama_akun nama_akun_ps,
        b.tipe tipe_akun_ps,
        g.nama_gudang
    from tb_m_ps a
        left outer join tb_m_akun b on b.kode_akun = a.kode_akun_ps
        LEFT OUTER JOIN tb_m_gudang g ON a.kode_gudang = g.kode_gudang
    where kode_ps = '${param1}'

   `;
  return dbEnt.query(selectSql);
};

const getDetailPS = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    select a.*,
       /*udf_qtystokpergudang(:gudang, a.kode_item, :tgl)*/
       cast(0 as decimal(16,4)) as qty_lama,
       if(m.nilai_adj='Y', a.jumlah_rp, a.hpp*a.qty_std) hppPerubahan,
       a.hpp*a.qty_std hppPerubahan,
       b.no_item,
       b.nama_item,
       c.nama_dept,
       d.nama_kerja
from tb_d_ps a
     left join tb_m_ps m on (m.kode_ps=a.kode_ps)
     left outer join tb_m_item b on b.kode_item = a.kode_item
     left outer join tb_m_dept c on c.kode_dept = a.kode_dept
     left outer join tb_m_kerja d on d.kode_kerja = a.kode_kerja
where a.kode_ps = "${param1}"

   `;
  return dbEnt.query(selectSql);
};

const getJurnalPS = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    select m.*,
        a.no_akun as no_akun,
        a.nama_akun as nama_akun,
        a.tipe,
        if (a.tipe='Kas',a.kode_mu,(select kode_mu from tb_perusahaan)) as kode_mu,
        k.no_kerja,
        if (a.tipe = 'Hutang', sd.no_supp, if (a.tipe = 'Piutang', cd.no_cust, sl.no_subledger)) as no_subledger,
        if (a.tipe = 'Hutang', rsd.nama_relasi, if (a.tipe = 'Piutang', rcd.nama_relasi, sl.nama_subledger)) as nama_subledger,
        if (a.tipe = 'Hutang', concat(sd.no_supp, '-', rsd.nama_relasi), if (a.tipe = 'Piutang',
            concat(cd.no_cust, '-', rcd.nama_relasi), concat(sl.no_subledger, '-', sl.nama_subledger)))as subledger,
        udf_issubledger(m.kode_akun) as isledger
    from tb_d_jurnal m
        left outer join tb_m_akun a on a.kode_akun = m.kode_akun
        left outer join tb_m_cust cd on cd.kode_cust = m.kode_subledger
        left outer join tb_m_relasi rcd on rcd.kode_relasi = cd.kode_relasi
        left outer join tb_m_supp sd on sd.kode_supp = m.kode_subledger
        left outer join tb_m_relasi rsd on rsd.kode_relasi = sd.kode_relasi
        left outer join tb_m_subledger sl on sl.kode_subledger = m.kode_subledger
        left outer join tb_m_kerja k on k.kode_kerja = m.kode_kerja
    where m.kode_dokumen='${param1}'
    order by m.kredit_rp, m.debet_rp

   `;
  return dbEnt.query(selectSql);
};
module.exports = {
  getListPenyesuaianStock,
  getListMBPS,
  postSimpanPS,
  getHPPPS,
  getDetailDokPS,
  getJurnalDokPS,
  patchUpdatePS,
  getMasterPS,
  getDetailPS,
  getJurnalPS,
  getListPenyesuaianStockFilter,
};
