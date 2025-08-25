const { initializeBranchConnections } = require('../../../../config/orm');

const queryLogistik = () => {
  return {
    quTask: `SELECT *,CAST(@rnum:=IFNULL(@rnum,0)+1 AS SIGNED) AS rnum
    FROM
    (
    (
    -- reminder LPB
    SELECT kode_lpb AS kode_dokumen,
        1 AS id, 'Penerimaan Barang' AS dokumen, 
        b.no_supp AS kode, c.nama_relasi,
        no_lpb AS no_dokumen, tgl_trxlpb AS tanggal,
        status AS status_app,
        TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_trxlpb)) * -1 AS od,
        null as proses,
        g.nama_gudang, null as nota, null as nama_sales
    FROM tb_m_lpb a
    LEFT JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
    LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
    LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
    WHERE STATUS='Terbuka'
    )
    UNION ALL
    (
    SELECT DISTINCT a.kode_sj AS kode_dokumen,
        2 AS id, 'Surat Jalan' AS dokumen,
        b.no_cust AS kode, c.nama_relasi,       
        no_sj AS no_dokumen, tgl_trxsj AS tanggal,
        a.status AS status_app,
        TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_trxsj)) * -1 AS od,
        IFNULL(a.no_reff,'Belum Terima') AS proses,
        g.nama_gudang, a.nota, s.nama_sales
    FROM tb_m_sj a
    LEFT JOIN tb_m_cust b ON b.kode_cust=a.kode_cust
    LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
    LEFT JOIN tb_m_gudang g ON g.kode_gudang=a.kode_gudang
    LEFT JOIN tb_d_sj d ON d.kode_sj=a.kode_sj
    LEFT JOIN tb_m_so dso ON dso.kode_so=d.kode_so
    LEFT JOIN tb_m_sales s ON s.kode_sales=dso.kode_sales
    WHERE a.STATUS<>'Tertutup'
    )
    UNION ALL
    (
    SELECT DISTINCT
        mt.kode_ttb AS kode_dokumen,
        3 AS id, 'Tanda Terima Barang' AS dokumen,
        mc.no_cust AS kode, mi.nama_relasi,       
        mt.no_ttb AS no_dokumen, mt.tgl_ttb AS tanggal,
        mt.status AS status_app,
        TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(mt.tgl_ttb)) * -1 AS od,
        null as proses,
        g.nama_gudang, null as nota, null as nama_sales
    FROM tb_d_sj d
    LEFT JOIN tb_d_fj df ON df.kode_sj=d.kode_sj AND df.id_sj=d.id_sj 
    LEFT JOIN tb_d_ttb dt ON dt.kode_sj=d.kode_sj AND dt.id_sj=d.id_sj
    LEFT JOIN tb_d_mk dk ON dk.kode_ttb=dt.kode_ttb AND dk.id_ttb=dt.id_ttb
    LEFT JOIN tb_m_ttb mt ON mt.kode_ttb=dt.kode_ttb
    LEFT JOIN tb_m_fj mf ON mf.kode_fj=df.kode_fj
    LEFT JOIN tb_m_item i ON i.kode_item=dt.kode_item
    LEFT JOIN tb_m_cust mc ON mc.kode_cust=mt.kode_cust
    LEFT JOIN tb_m_relasi mi ON mi.kode_relasi=mc.kode_relasi
    LEFT JOIN tb_m_gudang g ON g.kode_gudang=mt.kode_gudang
    WHERE mt.kode_ttb IS NOT NULL
    # AND mt.tgl_ttb BETWEEN '2010-01-01' AND '2010-12-31 23:59:59'
    AND mf.status <> "Tertutup"
    AND d.qty_std=df.qty_std -- Cek kuantitas Surat Jalan sama dengan Faktur
    AND dk.kode_ttb IS NULL -- Cek ada TTB tapi tidak ada Memo Kredit
    )
    ) a
    ORDER BY id,tanggal,no_dokumen
    ;`,
    quDetail: `SELECT *
    FROM
    (
    (
    -- detail Permintaan Pembelian
    SELECT b.no_item, a.diskripsi, a.sat_std, a.qty_std,a.qty_sisa,
        CONVERT(udf_berat_item(a.kode_item,0)*a.qty_std,DECIMAL(18,4)) berat
    FROM tb_d_lpb a
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
    WHERE a.kode_lpb=:kode_dokumen
    ) 
    UNION ALL
    (
    -- detail Order Pembelian
    SELECT b.no_item, a.diskripsi, a.sat_std, a.qty_std,a.qty_sisa,
        CONVERT(udf_berat_item(a.kode_item,0)*a.qty_std,DECIMAL(18,4)) berat
    FROM tb_d_sj a
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
    WHERE a.kode_sj=:kode_dokumen
    )
    UNION ALL
    (
    -- detail Order Pembelian
    SELECT b.no_item, a.diskripsi, a.sat_std, a.qty_std,a.qty_sisa,
        CONVERT(udf_berat_item(a.kode_item,0)*a.qty_std,DECIMAL(18,4)) berat
    FROM tb_d_ttb a
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
    WHERE a.kode_ttb= :kode_dokumen
    )
    ) a`,
    quTaskSJUpdate: `UPDATE tb_m_sj
SET
  no_reff= :proses,
  nota= :nota
WHERE
  kode_sj = :Old_kode_dokumen`,
  };
};

const quTask = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const rnum = `SET @rnum = 0;`;
  const [master] = await dbEnt.query(rnum).then(() => dbEnt.query(queryLogistik().quTask));
  const modifiedDataMaster = await Promise.all(
    master.map(async (item) => {
      const [detail] = await dbEnt.query(queryLogistik().quDetail, {
        replacements: { kode_dokumen: item.kode_dokumen },
      });
      return (modifiedItem = {
        ...item,
        detail: detail,
      });
    }),
  );
  return modifiedDataMaster;
};
const quPOLogistik = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const queryMPO = `
  SELECT *
  FROM
  (
  SELECT a.kode_sp AS kode_dokumen, 2 AS id, 'Order Pembelian' AS dokumen,
        a.no_sp AS no_dok, a.tgl_sp AS tgl, a.tgl_berlaku,a.tgl_kirim,
        b.no_supp, c.nama_relasi AS nama_supp,
        d.nama_termin, a.total_berat AS berat,
        a.status,
        CAST(CASE a.approval
                WHEN 'Y' THEN 'Disetujui'
                WHEN 'N' THEN 'Ditolak'
                WHEN 'C' THEN 'Koreksi'
                ELSE 'Baru'
              END
          AS CHAR(10)) status_app,
      IF(IFNULL(e.btl,0)>0 AND approval<>'N','Dibatalkan','') AS status_batal,
      TIMESTAMPDIFF(DAY,DATE(NOW()),DATE(a.tgl_kirim)) * -1 AS od
  FROM tb_m_sp a
      LEFT OUTER JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
      LEFT OUTER JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
      LEFT OUTER JOIN tb_m_termin d ON d.kode_termin = a.kode_termin
      LEFT OUTER JOIN
        (SELECT kode_sp,SUM(qty_batal) btl FROM tb_d_sp GROUP BY kode_sp) e ON e.kode_sp=a.kode_sp       
  WHERE IFNULL(a.approval,'')='Y'
    AND a.status<>'Tertutup'
  ) a
  order by id,tgl,no_dok
  ;
  `;
  const [hasilMaster] = await dbEnt.query(queryMPO);

  // return [...hasilMaster]

  let hasilKeseluruhan = [];

  await Promise.all(
    hasilMaster.map(async (item) => {
      const [hasilRemap] = await dbEnt.query(`
        SELECT b.no_item, a.diskripsi, a.sat_std, a.qty_std,a.qty_sisa,
          CONVERT(udf_berat_item(a.kode_item,0)*a.qty_std,DECIMAL(18,4)) berat
        FROM tb_d_sp a
            LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
        WHERE a.kode_sp= '${item.kode_dokumen}'
      `);

      hasilKeseluruhan.push({
        ...item,
        detail: hasilRemap ?? [],
      });
    }),
  );

  return hasilKeseluruhan;
};
const quTaskSJUpdate = async (body, dbEnt, t) => {
  try {
    const values = [body.proses, body.nota, body.kode_dokumen];
    await dbEnt.query(queryLogistik().quTaskSJUpdate, {
      replacements: {
        proses: body.proses,
        nota: body.nota,
        Old_kode_dokumen: body.kode_dokumen,
      },
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  quTask,
  quPOLogistik,
  quTaskSJUpdate,
};
