const { initializeBranchConnections } = require("../../../../../config/orm");
const { ansiReplaceText } = require("../../../../../lib");

const ListTargetPenjualan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = ` SELECT m.*, 'N' AS h1, 'N' AS h2, 'N' AS h3, 'N' AS h4, 'N' AS h5, 'N' AS h6,
  'N' AS h7, 'N' AS h8, 'N' AS h9, 'N' AS h10, 'N' AS h11, 'N' AS h12 
FROM tb_m_targetjual m
LEFT JOIN tb_m_kategori k ON k.kategori=m.kategori

 where tahun=:tahun
ORDER BY m.prioritas,m.margin DESC,m.kategori,m.kelompok
 `;
 if (params.param2 && params.param2 === 'raker') {
  selectSql = ansiReplaceText(selectSql, 'tb_m_targetjual', 'tb_m_targetjual_raker');
 }
  return dbEnt.query(selectSql, {
    replacements: {
      tahun: params.param1,
    },
  });
};

const ViewDataTargetPenjualan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `#View data target penjualan
  SELECT DISTINCT a.bulan,a.kategori,a.kelompok,
      #IFNULL(j.produk,'BELUM DISETTING') AS jenis,
      IF(IFNULL(i.kustom7,'NON BESI')='BESI','BESI','NON BESI') AS jenis,
      r.nama_relasi AS nama_cust,s.nama_sales,i.nama_item,
      a.qty,
      (a.qty*IFNULL(b.berat,0)) AS berat,
      a.qty*
      (CASE
      WHEN a.bulan="1" THEN b.harga1
      WHEN a.bulan="2" THEN b.harga2
      WHEN a.bulan="3" THEN b.harga3
      WHEN a.bulan="4" THEN b.harga4
      WHEN a.bulan="5" THEN b.harga5
      WHEN a.bulan="6" THEN b.harga6
      WHEN a.bulan="7" THEN b.harga7
      WHEN a.bulan="8" THEN b.harga8
      WHEN a.bulan="9" THEN b.harga9
      WHEN a.bulan="10" THEN b.harga10
      WHEN a.bulan="11" THEN b.harga11
      WHEN a.bulan="12" THEN b.harga12
      END) AS jumlah,
      b.prioritas  
  FROM tb_m_targetjual_item a
  LEFT JOIN tb_m_targetjual b ON b.tahun=a.tahun AND b.kategori=a.kategori AND b.kelompok=a.kelompok
  LEFT JOIN tb_m_cust m ON m.kode_cust=a.kode_cust
  LEFT JOIN tb_m_relasi r ON r.kode_relasi=m.kode_relasi
  LEFT JOIN tb_m_sales s ON s.kode_sales=a.kode_sales
  LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
  LEFT JOIN tb_d_insentif_jenis j ON j.grp=i.grp AND j.kelompok=i.kustom10
  WHERE a.jenis="F" AND a.tahun=:tahun
  ORDER BY b.prioritas,a.kategori,a.kelompok`;
  return dbEnt.query(selectSql, {
    replacements: {
      tahun: params.param1,
    },
  });
};

const HistoriApprovalTarget = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT
      tahun,
      bulan,
      userid,
      tgl_update,
      keterangan
    FROM
      tb_m_targetjual_history
    WHERE tahun=:tahun
    ORDER BY
      tahun,
      bulan,
      tgl_update`;
  return dbEnt.query(selectSql, {
    replacements: {
      tahun: params.param1,
    },
  });
};

const KunciRakerTargetPenjualan = async (body, dbEnt, t) => {
  try {
      selectSql = `UPDATE tb_m_targetjual_app SET lockraker=:kunci WHERE tahun=:tahun;`;
      await dbEnt.query(selectSql, {
        replacements: {
          kunci: body.kunci,
          tahun: body.tahun,
        },
        transaction: t,
      });
    
  } catch (error) {
    console.error('Error Updating Kunci Raker data', error);
    throw new Error(`Error Updating Kunci Raker data: ${error.original ?? error}`);    
  }

};

const CheckCustomerSalesNonAktif = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  selectSql = `SELECT DISTINCT b.nama_sales 
    FROM tb_m_cust a 
    LEFT JOIN tb_m_sales b ON b.kode_sales=a.kode_sales 
    LEFT JOIN tb_m_relasi r ON r.kode_relasi=a.kode_relasi 
    WHERE a.aktif="Y" AND b.aktif<>"Y" 
    ORDER BY b.nama_sales;`;

  return dbEnt.query(selectSql);
}

const TargetTahunSebelumnya = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT 
      kategori,kelompok,satuan,berat,harga12 AS harga, 
      IF(qtyma1>qtyth1,qtyma1,qtyth1) AS qtyti1, 
      IF(qtyma2>qtyth2,qtyma2,qtyth2) AS qtyti2, 
      IF(qtyma3>qtyth3,qtyma3,qtyth3) AS qtyti3, 
      IF(qtyma4>qtyth4,qtyma4,qtyth4) AS qtyti4, 
      IF(qtyma5>qtyth5,qtyma5,qtyth5) AS qtyti5, 
      IF(qtyma6>qtyth6,qtyma6,qtyth6) AS qtyti6, 
      IF(qtyma7>qtyth7,qtyma7,qtyth7) AS qtyti7, 
      IF(qtyma8>qtyth8,qtyma8,qtyth8) AS qtyti8, 
      IF(qtyma9>qtyth9,qtyma9,qtyth9) AS qtyti9, 
      IF(qtyma10>qtyth10,qtyma10,qtyth10) AS qtyti10, 
      IF(qtyma11>qtyth11,qtyma11,qtyth11) AS qtyti11, 
      IF(qtyma12>qtyth12,qtyma12,qtyth12) AS qtyti12, 
      IF(nilaima1>nilaith1,nilaima1,nilaith1) AS nilaiti1, 
      IF(nilaima2>nilaith2,nilaima2,nilaith2) AS nilaiti2, 
      IF(nilaima3>nilaith3,nilaima3,nilaith3) AS nilaiti3, 
      IF(nilaima4>nilaith4,nilaima4,nilaith4) AS nilaiti4, 
      IF(nilaima5>nilaith5,nilaima5,nilaith5) AS nilaiti5, 
      IF(nilaima6>nilaith6,nilaima6,nilaith6) AS nilaiti6, 
      IF(nilaima7>nilaith7,nilaima7,nilaith7) AS nilaiti7, 
      IF(nilaima8>nilaith8,nilaima8,nilaith8) AS nilaiti8, 
      IF(nilaima9>nilaith9,nilaima9,nilaith9) AS nilaiti9, 
      IF(nilaima10>nilaith10,nilaima10,nilaith10) AS nilaiti10, 
      IF(nilaima11>nilaith11,nilaima11,nilaith11) AS nilaiti11, 
      IF(nilaima12>nilaith12,nilaima12,nilaith12) AS nilaiti12, 
      total_qty,total_berat,total_nilai,prioritas,margin 
    FROM tb_m_targetjual 
    WHERE tahun=:tahun
    ORDER BY prioritas,margin DESC,kategori,kelompok;`;
  return dbEnt.query(selectSql, {
    replacements: {
      tahun: params.param1,
    },
  });
};

const PenjualanTahunSebelumnya = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT * FROM ( 
      SELECT 
      i.grp AS kategori, i.kustom10 AS kelompok,MIN(i.satuan) AS satuan, 
      CEIL(SUM(IFNULL(d.qty_std,0))) AS qty, 
      CEIL(SUM(IFNULL(d.jumlah_mu,0))) AS nilai, 
      IF(IFNULL(k.prioritas,999)=0,999,IFNULL(k.prioritas,999)) AS prioritas, 
      CEIL(SUM(IFNULL(d.jumlah_mu,0)))-CEIL(SUM(IFNULL(d.hpp,0))) AS margin 
      FROM tb_d_fj d 
      LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj 
      LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust 
      LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales 
      LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
      LEFT JOIN tb_m_kategori k ON k.kategori=i.grp 
      WHERE YEAR(m.tgl_fj)= :tahun  AND MONTH(m.tgl_fj) IN (:bulan)
        AND LOWER(c.tipe) <> "cabang" AND NOT(c.kelas="G" OR c.kelas="H" OR c.kelas="L") AND s.internal="N" 
        AND i.status<>"Non Aktif" 
      GROUP BY i.grp,i.kustom10 
      ) a 
      ORDER BY prioritas,margin DESC,kategori,kelompok;`

  return dbEnt.query(selectSql, {
    replacements: {
      tahun: params.param1,
      bulan: params.param2.split(",")
    },
  });
};

const HistoriPenjualanTertinggi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `SELECT kategori,kelompok,satuan,MAX(qty) AS qty,MAX(nilai) AS nilai,prioritas,margin 
      FROM ( 
      SELECT 
      i.grp AS kategori, i.kustom10 AS kelompok,MIN(i.satuan) AS satuan, 
      CEIL(SUM(IFNULL(d.qty_std,0))) AS qty, 
      CEIL(SUM(IFNULL(d.jumlah_mu,0))) AS nilai, 
      IF(IFNULL(k.prioritas,999)=0,999,IFNULL(k.prioritas,999)) AS prioritas, 
      CEIL(SUM(IFNULL(d.jumlah_mu,0)))-CEIL(SUM(IFNULL(d.hpp,0))) AS margin 
      FROM tb_d_fj d 
      LEFT JOIN tb_m_fj m ON m.kode_fj=d.kode_fj 
      LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
      LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
      LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
      LEFT JOIN tb_m_kategori k ON k.kategori=i.grp 
      WHERE YEAR(m.tgl_fj) BETWEEN :periode  AND MONTH(m.tgl_fj)= :bulan
        AND LOWER(c.tipe) <> "cabang" AND NOT(c.kelas="G" OR c.kelas="H" OR c.kelas="L") AND s.internal="N"
        AND i.status<>"Non Aktif"
      GROUP BY YEAR(m.tgl_fj),MONTH(m.tgl_fj),i.grp,i.kustom10 
      ) a 
      GROUP BY kategori,kelompok 
      ORDER BY prioritas,margin DESC,kategori,kelompok;`;
  return dbEnt.query(selectSql, {
    replacements: {
      periode: `${params.param1} AND ${params.param2}`,
      bulan: params.param3.split(",")
    },
  });
};

const HitungRekomendasiTarget = async (ent, params) => {
  const [quData] = await ListTargetPenjualan(ent, { param1: '2025' });
  let prosesUpdatePersen, prosesUpdateFinal = false;
  let additionalData = {};
  const sBulan = params.param1.split(";"); //pilihBulan
  const sInterval = params.param2; //rgBulan
  const nPersen = params.param3; //edPersen
  const sField = (Number(params.param4) === 1) ? 'qtyma' : 'qtyth'; //rgData
  prosesUpdatePersen = params.param5; //chGrowth

  //Hitung Piutang
  prosesUpdateFinal = (Number(params.param6) === 2) ? true : false; //rgCara

  if(prosesUpdatePersen) {
    let hargaChecked = false;
    const months = 12;
    for (let month of months) {
      additionalData[`qtyth${month}`] = 0;
      additionalData[`qtyt${month}`] = 0;
      additionalData[`persen${month}`] = 0;
      additionalData[`harga${month}`] = 0;
    }

    const [getTarget] = await TargetTahunSebelumnya(ent, params);
    const selectedData = quData.filter((item) => getTarget.map(target => target.kategori).includes(item.kategori) && getTarget.map(target => target.kelompok).includes(item.kelompok));
    for (let item of selectedData) {
      for (let month of sBulan) {
        // Skip months 11 and 12
        if (Number(month) === 11 || Number(month) === 12) continue;
        item[`qtyma${month}`] = parseFloat(item[`qtyi${month}`]);
        // item[`beratma${month}`] = parseFloat((item[`qtyi${month}`] * ));
      }
    }

  }
};

module.exports = {
  ListTargetPenjualan,
  ViewDataTargetPenjualan,
  HistoriApprovalTarget,
  KunciRakerTargetPenjualan
  
};