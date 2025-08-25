const moment = require('moment');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const { getSp_GenerateUcode, jurnalOtomatis, auditOtomatis } = require('../../global');
const { initializeBranchConnections } = require('../../../../config/orm');

const getListFBM = async (ent, param1, param2, param3, param4, param5, param6, param7, param8, param9, param10) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        a.*,
    IF
        (
            IFNULL( a.jenis_fbm, "" )= "",
        IF
            ( a.jenis_kirim = "KG", "Expedisi Kirim Gudang", "Expedisi Kirim Langsung" ),
        IF
            (
                a.jenis_fbm = "MKL",
                "Mobil Sendiri Langsung",
            IF
                (
                    a.jenis_fbm = "MKG",
                    "Mobil Sendiri Gudang",
                IF
                    (
                        a.jenis_fbm = "KG",
                        "Expedisi Kirim Gudang",
                    IF
                    ( a.jenis_fbm = "AG", "DO Pabrik", "Expedisi Kirim Langsung 1" ))))) AS jenis,
        b.nama_gudang gudang_asal,
        c.nama_gudang gudang_utama,
        d.nama_gudang gudang_bs,
        CONVERT (
            a.keterangan,
        CHAR ( 200 )) ket,
        cast(
        CASE
                a.approval 
                WHEN 'Y' THEN
                'Disetujui' 
                WHEN 'N' THEN
                'Ditolak' 
                WHEN 'C' THEN
                'Koreksi' 
                WHEN 'B' THEN
                'Dibatalkan' ELSE 'Baru' 
            END AS CHAR ( 10 )) status_app 
    FROM
        tb_m_fbm a
        LEFT JOIN tb_m_gudang b ON b.kode_gudang = a.kode_gudang
        LEFT JOIN tb_m_gudang c ON c.kode_gudang = a.kode_gudang_utama
        LEFT JOIN tb_m_gudang d ON d.kode_gudang = a.kode_gudang_bs
        LEFT JOIN tb_m_supp s ON s.kode_supp = a.kode_supp
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi 
    WHERE
   `;

  if (param1 !== 'all') {
    conditions.push(`a.no_fbm LIKE '${param1}%'`);
  }

  if (param2 !== 'all') {
    conditions.push(`r.nama_relasi like '${param2}%'`);
  }

  if (param3 !== 'all') {
    conditions.push(`a.tgl_fbm BETWEEN '${param3}'`);
  } else {
    conditions.push(`a.tgl_fbm BETWEEN '2000-01-01'`);
  }

  if (param4 !== 'all') {
    conditions.push(`'${param4} 23:59:59'`);
  } else {
    conditions.push(`'${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59'`);
  }

  if (param5 !== 'all') {
    conditions.push(`a.kode_gudang LIKE '${param5}%'`);
  }
  if (param6 !== 'all') {
    conditions.push(`a.kode_tujuan LIKE '${param6}%'`);
  }
  if (param7 !== 'all') {
    conditions.push(`a.no_mb LIKE '${param7}%'`);
  }

  if (param8 !== 'all') {
    conditions.push(`a.via LIKE '${param8}%'`);
  }

  if (param9 !== 'all') {
    conditions.push(`a.nopol LIKE '${param9}%'`);
  }

  if (param10 === 'MUTASI') {
    conditions.push(`a.jenis_fbm = 'MUTASI'`);
  } else if (param10 === 'GVCTTB') {
    conditions.push(`a.jenis_fbm = 'GVCTTB'`);
  } else if (param10 === 'GVCUST') {
    conditions.push(`a.jenis_fbm = 'GVCUST'`);
  } else if (param10 === 'MKG') {
    conditions.push(`IFNULL(a.jenis_fbm,"") = "MKG"`);
  } else if (param10 === 'MKL') {
    conditions.push(`IFNULL(a.jenis_fbm,"") = "MKL"`);
  } else if (param10 === 'KG') {
    conditions.push(` a.jenis_kirim = "KG" AND IFNULL(a.jenis_fbm,"") <> "MKG"`);
  } else if (param10 === 'KL') {
    conditions.push(`a.jenis_kirim = "KL" AND IFNULL(a.jenis_fbm,"") <> "MKL"`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += `
    ORDER BY
        no_fbm;`;
  return dbEnt.query(selectSql);
};

const getListFBMB = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;
  let conditions = [];
  if (param1 === 'FBMMBLKG') {
    selectSql = `
        SELECT
            a.*,
            b.no_item,
            b.nama_item,
            b.grp,
            b.kustom10,
            b.kustom9,
            udf_berat_item ( a.kode_item, e.toleransi ) AS brtsat,
            CAST(
            udf_berat_item ( a.kode_item, e.toleransi )* a.qty_std AS DECIMAL ( 18, 4 )) AS brt,
            e.no_mb,
            ifnull( e.fbm_no_so, '' ) AS no_so,
            e.tgl_mb,
            b.STATUS,
            e.keterangan,
            e.kontrak,
            e.via,
            e.kode_gudang,
            e.kode_tujuan,
            e.kode_supp,
            e.ekspedisi,
            e.kode_cust,
            e.no_reff,
            e.nopol,
            e.alamat_kirim,
            e.toleransi,
            e.harga_eks,
            e.harga_tambahan,
            e.jenis_kirim,
            e.jenis_mobil,
            ga.nama_gudang gudang_asal,
            gt.nama_gudang gudang_tujuan,
            i.nama_relasi,
            h.nama_relasi AS nama_supplier,
            l.fbm_kode_gudang_utama,
            l.fbm_kode_gudang_bs,
            l.fbm_kode_gudang_cust,
            gu.nama_gudang nama_gudang_utama,
            gb.nama_gudang nama_gudang_bs,
            gc.nama_gudang nama_gudang_cust,
        IF
            ( IFNULL( b.kustom7, "" )= "" OR IFNULL( b.kustom7, "" )<> "BESI", "NON BESI", "BESI" ) AS jenis_produk,
        IF
            ( IFNULL( b.nama_cetak, '' )= '', b.nama_item, b.nama_cetak ) AS nama_cetak,
            n.harga_mu AS harga_so,
            n.kode_mu AS kode_mu_so,
            n.kode_pajak AS kode_pajak_so,
            n.kurs AS kurs_so,
            n.kurs_pajak AS kurs_pajak_so,
            o.kode_termin AS kode_termin_so,
            o.kode_sales AS kode_sales_so,
            o.kode_jual AS kode_jual_so,
            fp.kode_fpmb,
            rc.qty_utuh,
            rc.qty_kurang,
            sj.kode_do,
            sj.kode_sj,
            n.kode_so,
            o.kode_sales,
            o.kode_mu,
            o.kurs,
            o.kurs_pajak,
            o.kena_pajak,
            o.total_berat,
            o.cetak_tunai,
            rc.tgl_selesai_hitung 
        FROM
            tb_d_mb a
            LEFT JOIN tb_m_item b ON b.kode_item = a.kode_item
            LEFT JOIN tb_m_mb e ON e.kode_mb = a.kode_mb
            LEFT OUTER JOIN tb_rencek_fpmb fp ON fp.kode_mb = e.kode_mb
            LEFT OUTER JOIN tb_rencek rc ON rc.kode_dokumen_reff = e.kode_mb
            LEFT JOIN tb_m_gudang ga ON ga.kode_gudang = e.kode_gudang
            LEFT JOIN tb_m_gudang gt ON gt.kode_gudang = e.kode_tujuan
            LEFT JOIN tb_m_supp f ON f.kode_supp = e.kode_supp
            LEFT JOIN tb_m_cust g ON g.kode_cust = e.kode_cust
            LEFT JOIN tb_m_relasi h ON h.kode_relasi = f.kode_relasi
            LEFT JOIN tb_m_relasi i ON i.kode_relasi = g.kode_relasi
            LEFT JOIN tb_m_ekspedisi j ON j.ekspedisi = e.via
            LEFT JOIN tb_setting_ac l ON l.kodecabang ="${ent}"
            LEFT JOIN tb_m_gudang gu ON gu.kode_gudang = l.fbm_kode_gudang_utama
            LEFT JOIN tb_m_gudang gb ON gb.kode_gudang = l.fbm_kode_gudang_bs
            LEFT JOIN tb_m_gudang gc ON gc.kode_gudang = l.fbm_kode_gudang_cust
            LEFT JOIN tb_d_insentif_jenis m ON m.grp = b.grp 
            AND m.kelompok = b.kustom10
            LEFT JOIN tb_d_so n ON n.kode_so = a.fbm_kode_so 
            AND n.id_so = a.fbm_id_so
            LEFT JOIN tb_d_do spm ON spm.kode_so = n.kode_so
            LEFT JOIN tb_d_sj sj ON sj.kode_sj = e.do_kode_sj
            LEFT JOIN tb_m_so o ON o.kode_so = a.fbm_kode_so
            LEFT JOIN tb_d_fbm df ON df.kode_mb = a.kode_mb 
            AND df.id_mb = a.id_mb 
        WHERE
            e.ekspedisi = "Y" 
            AND e.jenis_kirim = "KG" 
            AND e.tgl_mb <= "${moment().format('YYYY-MM-DD')} 23:59:59" 
            AND ((
                    df.kode_mb IS NULL 
                    ) 
            OR ( IFNULL( df.qty_utuh, 0 )= 0 )) 
            AND NOT EXISTS ( SELECT kode_mb FROM tb_m_mb WHERE kode_gudang_cabang = a.kode_mb AND nama_gudang_cabang = "BATAL DO PABRIK" ) 
            AND e.jenis_mb = "MKG" 
            AND IFNULL( a.nota, "" ) <> "BATAL" 
            AND fp.approval = "Y" AND
       `;
  } else if (param1 === 'FBMMBLKL') {
    selectSql = `
        SELECT
            a.*,
            b.no_item,
            b.nama_item,
            b.grp,
            b.kustom10,
            b.kustom9,
            udf_berat_item ( a.kode_item, e.toleransi ) AS brtsat,
            CAST(
            udf_berat_item ( a.kode_item, e.toleransi )* a.qty_std AS DECIMAL ( 18, 4 )) AS brt,
            e.no_mb,
            ifnull( e.fbm_no_so, '' ) AS no_so,
            e.tgl_mb,
            b.STATUS,
            e.keterangan,
            e.kontrak,
            e.via,
            e.kode_gudang,
            e.kode_tujuan,
            e.kode_supp,
            e.ekspedisi,
            e.kode_cust,
            e.no_reff,
            e.nopol,
            e.alamat_kirim,
            e.toleransi,
            e.harga_eks,
            e.harga_tambahan,
            e.jenis_kirim,
            e.jenis_mobil,
            ga.nama_gudang gudang_asal,
            gt.nama_gudang gudang_tujuan,
            i.nama_relasi,
            h.nama_relasi AS nama_supplier,
            l.fbm_kode_gudang_utama,
            l.fbm_kode_gudang_bs,
            l.fbm_kode_gudang_cust,
            gu.nama_gudang nama_gudang_utama,
            gb.nama_gudang nama_gudang_bs,
            gc.nama_gudang nama_gudang_cust,
        IF
            ( IFNULL( b.kustom7, "" )= "" OR IFNULL( b.kustom7, "" )<> "BESI", "NON BESI", "BESI" ) AS jenis_produk,
        IF
            ( IFNULL( b.nama_cetak, '' )= '', b.nama_item, b.nama_cetak ) AS nama_cetak,
            n.harga_mu AS harga_so,
            n.kode_mu AS kode_mu_so,
            n.kode_pajak AS kode_pajak_so,
            n.kurs AS kurs_so,
            n.kurs_pajak AS kurs_pajak_so,
            o.kode_termin AS kode_termin_so,
            o.kode_sales AS kode_sales_so,
            o.kode_jual AS kode_jual_so,
            fp.kode_fpmb,
            rc.qty_utuh,
            rc.qty_kurang,
            sj.kode_do,
            sj.kode_sj,
            n.kode_so,
            o.kode_sales,
            o.kode_mu,
            o.kurs,
            o.kurs_pajak,
            o.kena_pajak,
            o.total_berat,
            o.cetak_tunai,
            rc.tgl_selesai_hitung 
        FROM
            tb_d_mb a
            LEFT JOIN tb_m_item b ON b.kode_item = a.kode_item
            LEFT JOIN tb_m_mb e ON e.kode_mb = a.kode_mb
            LEFT OUTER JOIN tb_rencek_fpmb fp ON fp.kode_mb = e.kode_mb
            LEFT OUTER JOIN tb_rencek rc ON rc.kode_dokumen_reff = e.kode_mb
            LEFT JOIN tb_m_gudang ga ON ga.kode_gudang = e.kode_gudang
            LEFT JOIN tb_m_gudang gt ON gt.kode_gudang = e.kode_tujuan
            LEFT JOIN tb_m_supp f ON f.kode_supp = e.kode_supp
            LEFT JOIN tb_m_cust g ON g.kode_cust = e.kode_cust
            LEFT JOIN tb_m_relasi h ON h.kode_relasi = f.kode_relasi
            LEFT JOIN tb_m_relasi i ON i.kode_relasi = g.kode_relasi
            LEFT JOIN tb_m_ekspedisi j ON j.ekspedisi = e.via
            LEFT JOIN tb_setting_ac l ON l.kodecabang = "${ent}"
            LEFT JOIN tb_m_gudang gu ON gu.kode_gudang = l.fbm_kode_gudang_utama
            LEFT JOIN tb_m_gudang gb ON gb.kode_gudang = l.fbm_kode_gudang_bs
            LEFT JOIN tb_m_gudang gc ON gc.kode_gudang = l.fbm_kode_gudang_cust
            LEFT JOIN tb_d_insentif_jenis m ON m.grp = b.grp 
            AND m.kelompok = b.kustom10
            LEFT JOIN tb_d_so n ON n.kode_so = a.fbm_kode_so 
            AND n.id_so = a.fbm_id_so
            LEFT JOIN tb_d_do spm ON spm.kode_so = n.kode_so
            LEFT JOIN tb_d_sj sj ON sj.kode_sj = e.do_kode_sj
            LEFT JOIN tb_m_so o ON o.kode_so = a.fbm_kode_so
            LEFT JOIN tb_d_fbm df ON df.kode_mb = a.kode_mb 
            AND df.id_mb = a.id_mb 
        WHERE
            e.jenis_mb = "MKL" 
            AND e.tgl_mb <= "${moment().format('YYYY-MM-DD')} 23:59:59" 
            AND fp.approval = "Y" 
            AND NOT (
            e.no_mb IN ( SELECT no_mb FROM tb_m_fbm WHERE approval <> "B" )) 
            AND NOT EXISTS ( SELECT kode_mb FROM tb_m_mb WHERE kode_gudang_cabang = a.kode_mb AND nama_gudang_cabang = "BATAL DO PABRIK" ) 
            AND e.jenis_mb = "MKL" AND
        `;
  } else if (param1 === 'FBM2') {
    selectSql = `
        SELECT
            a.*,
            b.no_item,
            b.nama_item,
            b.grp,
            b.kustom10,
            b.kustom9,
            udf_berat_item ( a.kode_item, e.toleransi ) AS brtsat,
            CAST(
            udf_berat_item ( a.kode_item, e.toleransi )* a.qty_std AS DECIMAL ( 18, 4 )) AS brt,
            e.no_mb,
            ifnull( e.fbm_no_so, '' ) AS no_so,
            e.tgl_mb,
            b.STATUS,
            e.keterangan,
            e.kontrak,
            e.via,
            e.kode_gudang,
            e.kode_tujuan,
            e.kode_supp,
            e.ekspedisi,
            e.kode_cust,
            e.no_reff,
            e.nopol,
            e.alamat_kirim,
            e.toleransi,
            e.harga_eks,
            e.harga_tambahan,
            e.jenis_kirim,
            e.jenis_mobil,
            ga.nama_gudang gudang_asal,
            gt.nama_gudang gudang_tujuan,
            i.nama_relasi,
            h.nama_relasi AS nama_supplier,
            l.fbm_kode_gudang_utama,
            l.fbm_kode_gudang_bs,
            l.fbm_kode_gudang_cust,
            gu.nama_gudang nama_gudang_utama,
            gb.nama_gudang nama_gudang_bs,
            gc.nama_gudang nama_gudang_cust,
        IF
            ( IFNULL( b.kustom7, "" )= "" OR IFNULL( b.kustom7, "" )<> "BESI", "NON BESI", "BESI" ) AS jenis_produk,
        IF
            ( IFNULL( b.nama_cetak, '' )= '', b.nama_item, b.nama_cetak ) AS nama_cetak,
            n.harga_mu AS harga_so,
            n.kode_mu AS kode_mu_so,
            n.kode_pajak AS kode_pajak_so,
            n.kurs AS kurs_so,
            n.kurs_pajak AS kurs_pajak_so,
            o.kode_termin AS kode_termin_so,
            o.kode_sales AS kode_sales_so,
            o.kode_jual AS kode_jual_so,
            fp.kode_fpmb,
            rc.qty_utuh,
            rc.qty_kurang,
            sj.kode_do,
            sj.kode_sj,
            n.kode_so,
            o.kode_sales,
            o.kode_mu,
            o.kurs,
            o.kurs_pajak,
            o.kena_pajak,
            o.total_berat,
            o.cetak_tunai,
            rc.tgl_selesai_hitung 
        FROM
            tb_d_mb a
            LEFT JOIN tb_m_item b ON b.kode_item = a.kode_item
            LEFT JOIN tb_m_mb e ON e.kode_mb = a.kode_mb
            LEFT OUTER JOIN tb_rencek_fpmb fp ON fp.kode_mb = e.kode_mb
            LEFT OUTER JOIN tb_rencek rc ON rc.kode_dokumen_reff = e.kode_mb
            LEFT JOIN tb_m_gudang ga ON ga.kode_gudang = e.kode_gudang
            LEFT JOIN tb_m_gudang gt ON gt.kode_gudang = e.kode_tujuan
            LEFT JOIN tb_m_supp f ON f.kode_supp = e.kode_supp
            LEFT JOIN tb_m_cust g ON g.kode_cust = e.kode_cust
            LEFT JOIN tb_m_relasi h ON h.kode_relasi = f.kode_relasi
            LEFT JOIN tb_m_relasi i ON i.kode_relasi = g.kode_relasi
            LEFT JOIN tb_m_ekspedisi j ON j.ekspedisi = e.via
            LEFT JOIN tb_setting_ac l ON l.kodecabang = "${ent}"
            LEFT JOIN tb_m_gudang gu ON gu.kode_gudang = l.fbm_kode_gudang_utama
            LEFT JOIN tb_m_gudang gb ON gb.kode_gudang = l.fbm_kode_gudang_bs
            LEFT JOIN tb_m_gudang gc ON gc.kode_gudang = l.fbm_kode_gudang_cust
            LEFT JOIN tb_d_insentif_jenis m ON m.grp = b.grp 
            AND m.kelompok = b.kustom10
            LEFT JOIN tb_d_so n ON n.kode_so = a.fbm_kode_so 
            AND n.id_so = a.fbm_id_so
            LEFT JOIN tb_d_do spm ON spm.kode_so = n.kode_so
            LEFT JOIN tb_d_sj sj ON sj.kode_sj = e.do_kode_sj
            LEFT JOIN tb_m_so o ON o.kode_so = a.fbm_kode_so
            LEFT JOIN tb_d_fbm df ON df.kode_mb = a.kode_mb 
            AND df.id_mb = a.id_mb 
        WHERE
            e.ekspedisi = "Y" 
            AND e.jenis_kirim = "KG" 
            AND e.tgl_mb <= "${moment().format('YYYY-MM-DD')} 23:59:59" 
            AND ((
                    df.kode_mb IS NULL 
                    ) 
            OR ( IFNULL( df.qty_utuh, 0 )= 0 )) 
            AND NOT EXISTS ( SELECT kode_mb FROM tb_m_mb WHERE kode_gudang_cabang = a.kode_mb AND nama_gudang_cabang = "BATAL DO PABRIK" ) 
            AND e.jenis_mb = "KG" 
            AND IFNULL( a.nota, "" ) <> "BATAL" 
            AND fp.approval = "Y" AND
        `;
  } else if (param1 === 'FBMKL') {
    selectSql = `
        SELECT
            a.*,
            b.no_item,
            b.nama_item,
            b.grp,
            b.kustom10,
            b.kustom9,
            udf_berat_item ( a.kode_item, e.toleransi ) AS brtsat,
            CAST(
            udf_berat_item ( a.kode_item, e.toleransi )* a.qty_std AS DECIMAL ( 18, 4 )) AS brt,
            e.no_mb,
            ifnull( e.fbm_no_so, '' ) AS no_so,
            e.tgl_mb,
            b.STATUS,
            e.keterangan,
            e.kontrak,
            e.via,
            e.kode_gudang,
            e.kode_tujuan,
            e.kode_supp,
            e.ekspedisi,
            e.kode_cust,
            e.no_reff,
            e.nopol,
            e.alamat_kirim,
            e.toleransi,
            e.harga_eks,
            e.harga_tambahan,
            e.jenis_kirim,
            e.jenis_mobil,
            ga.nama_gudang gudang_asal,
            gt.nama_gudang gudang_tujuan,
            i.nama_relasi,
            h.nama_relasi AS nama_supplier,
            l.fbm_kode_gudang_utama,
            l.fbm_kode_gudang_bs,
            l.fbm_kode_gudang_cust,
            gu.nama_gudang nama_gudang_utama,
            gb.nama_gudang nama_gudang_bs,
            gc.nama_gudang nama_gudang_cust,
        IF
            ( IFNULL( b.kustom7, "" )= "" OR IFNULL( b.kustom7, "" )<> "BESI", "NON BESI", "BESI" ) AS jenis_produk,
        IF
            ( IFNULL( b.nama_cetak, '' )= '', b.nama_item, b.nama_cetak ) AS nama_cetak,
            n.harga_mu AS harga_so,
            n.kode_mu AS kode_mu_so,
            n.kode_pajak AS kode_pajak_so,
            n.kurs AS kurs_so,
            n.kurs_pajak AS kurs_pajak_so,
            o.kode_termin AS kode_termin_so,
            o.kode_sales AS kode_sales_so,
            o.kode_jual AS kode_jual_so,
            rc.qty_utuh,
            rc.qty_kurang 
        FROM
            tb_d_mb a
            LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
            LEFT OUTER JOIN tb_m_mb e ON e.kode_mb = a.kode_mb
            LEFT OUTER JOIN tb_rencek_fpmb fp ON fp.kode_mb = e.kode_mb
            LEFT OUTER JOIN tb_rencek rc ON rc.kode_dokumen_reff = e.kode_mb
            LEFT OUTER JOIN tb_m_gudang ga ON ga.kode_gudang = e.kode_gudang
            LEFT OUTER JOIN tb_m_gudang gt ON gt.kode_gudang = e.kode_tujuan
            LEFT JOIN tb_m_supp f ON f.kode_supp = e.kode_supp
            LEFT JOIN tb_m_cust g ON g.kode_cust = e.kode_cust
            LEFT JOIN tb_m_relasi h ON h.kode_relasi = f.kode_relasi
            LEFT JOIN tb_m_relasi i ON i.kode_relasi = g.kode_relasi
            LEFT JOIN tb_m_ekspedisi j ON j.ekspedisi = e.via 
            LEFT JOIN tb_setting_ac l ON l.kodecabang = "${ent}"
            LEFT OUTER JOIN tb_m_gudang gu ON gu.kode_gudang = l.fbm_kode_gudang_utama
            LEFT OUTER JOIN tb_m_gudang gb ON gb.kode_gudang = l.fbm_kode_gudang_bs
            LEFT OUTER JOIN tb_m_gudang gc ON gc.kode_gudang = l.fbm_kode_gudang_cust
            LEFT OUTER JOIN tb_d_insentif_jenis m ON m.grp = b.grp 
            AND m.kelompok = b.kustom10
            LEFT OUTER JOIN tb_d_so n ON n.kode_so = a.fbm_kode_so 
            AND n.id_so = a.fbm_id_so
            LEFT OUTER JOIN tb_m_so o ON o.kode_so = a.fbm_kode_so 
        WHERE
            e.ekspedisi = "Y" 
            AND e.jenis_kirim = "KL" 
            AND e.tgl_mb <= "${moment().format('YYYY-MM-DD')} 23:59:59" 
            AND NOT (
            e.no_mb IN ( SELECT no_mb FROM tb_m_fbm )) 
            AND NOT EXISTS ( SELECT kode_mb FROM tb_m_mb WHERE kode_gudang_cabang = a.kode_mb AND nama_gudang_cabang = "BATAL DO PABRIK" ) 
            AND e.jenis_mb = "KL"  AND 
        `;
  }
  if (param2 !== 'all') {
    conditions.push(`e.no_mb LIKE "${param2}%"`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += ` GROUP BY
        a.kode_mb,
        a.id_mb 
    ORDER BY
        tgl_MB DESC`;
  return dbEnt.query(selectSql);
};

const getListCustFBM = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
  SELECT 
  IF (
    a.kelas = 'N', 
    'NOO', 
    IF (
      a.kelas = 'G', 
      'BlackList-G', 
      IF (
        a.kelas = 'M', 
        'Batal NOO', 
        IF (
          a.kelas = 'L', 
          'Tidak Digarap', 
          IF (
            a.aktif = 'Y', 'Aktif', 'Non Aktif'
          )
        )
      )
    )
  ) AS status_warna, 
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
        IFNULL(a.alamat_kirim1, '')
      ), 
      IF (
        IFNULL(a.alamat_kirim1, '')= '', 
        '', 
        CHAR (13)
      ), 
      TRIM(
        IFNULL(a.alamat_kirim2, '')
      ), 
      IF (
        IFNULL(a.alamat_kirim2, '')= '', 
        '', 
        CHAR (13)
      ), 
      IF (
        IFNULL(a.kecamatan_kirim, '')= '', 
        '', 
        CONCAT(
          'KEC.', 
          TRIM(
            IFNULL(a.kecamatan_kirim, '')
          )
        )
      ), 
      IF (
        IFNULL(a.kelurahan_kirim, '')= '', 
        '', 
        CONCAT(
          IF (
            IFNULL(a.kecamatan_kirim, '')= '', 
            '', 
            ' '
          ), 
          'KEL.', 
          TRIM(
            IFNULL(a.kelurahan_kirim, '')
          )
        )
      ), 
      IF (
        IFNULL(a.kecamatan_kirim, '')= '' 
        AND IFNULL(a.kelurahan_kirim, '')= '', 
        '', 
        CHAR (13)
      ), 
      IF (
        IFNULL(a.kota_kirim, '')= '', 
        '', 
        TRIM(
          IFNULL(a.kota_kirim, '')
        )
      ), 
      IF (
        IFNULL(a.propinsi_kirim, '')= '', 
        '', 
        CONCAT(
          IF (
            IFNULL(a.kota_kirim, '')= '', 
            '', 
            ', '
          ), 
          TRIM(
            IFNULL(a.propinsi_kirim, '')
          )
        )
      ), 
      IF (
        IFNULL(a.negara_kirim, '')= '', 
        '', 
        CONCAT(
          IF (
            IFNULL(a.propinsi_kirim, '')= '', 
            '', 
            ', '
          ), 
          TRIM(
            IFNULL(a.negara_kirim, '')
          )
        )
      ), 
      IF (
        IFNULL(a.kodepos_kirim, '')= '' 
        OR IFNULL(a.kodepos_kirim, '')= '-', 
        '', 
        CONCAT(
          CHAR (13), 
          'KODEPOS ', 
          TRIM(
            IFNULL(a.kodepos_kirim, '')
          )
        )
      )
    ) AS BINARY
  ) AS alamat_kirim1, 
  a.catatan, 
  a.aktif, 
  a.tipe, 
  a.kelas, 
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
  a.aktif = "Y" 
  AND a.kelas = "H" 
ORDER BY 
  b.nama_relasi;
  `;

  return dbEnt.query(selectSql);
};

const getListTimbangFBM = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
      a.*,
      DATE_FORMAT( a.tgl_timbang, '%d-%m-%Y' ) AS tanggal,
      DATE_FORMAT( a.tgl_timbang, '%h:%i' ) AS jam,
    IF
      ( IFNULL( i.nama_cetak, '' )= '', i.nama_item, i.nama_cetak ) AS nama_item 
    FROM
      tb_timbang a
      LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item 
    WHERE
      a.dokumen = "MB" 
      AND a.hitung = 'Y' 
      AND a.kode_dokumen =(
      SELECT
        kode_mb 
      FROM
        tb_m_mb 
      WHERE
        no_mb = "${param1}"
        LIMIT 1 
      ) 
    ORDER BY
      a.kode_dokumen,
      a.id_dokumen,
      a.tgl_timbang DESC
   `;
  return dbEnt.query(selectSql);
};

const getMasterFBM_KG = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
  SELECT a.*,
  ga.nama_gudang gudang_asal,gt.nama_gudang gudang_tujuan,
  e.nama_relasi, d.nama_relasi AS nama_supplier,
  gu.nama_gudang nama_gudang_utama,gb.nama_gudang nama_gudang_bs,
  h.nama_relasi AS nama_cust_pabrik,g.kode_termin,IFNULL(g.kode_mu,m.kode_mu) AS kode_mu,
  IFNULL(j.kurs,o.kurs) AS kurs,IFNULL(j.kurs_pajak,o.kurs_pajak) AS kurs_pajak,IFNULL(g.kode_pajak,m.kode_pajak) AS kode_pajak,
  i.kode_sales,  
  CASE WHEN
  g.kode_pajak<>'N' THEN
  'I'
  ELSE
  'N' 
  END AS kena_pajak,
  g.alamat_kirim1 AS alamat_kirim_pabrik,
  l.nama_relasi AS nama_cust_ekspedisi,
  k.alamat_kirim1 AS alamat_kirim_ekspedisi,
  n.kode_sales AS kode_sales_exp,
  m.kode_termin AS kode_termin_exp,
  '' AS kode_gudang_cust,
  '' AS nama_gudang_cust,
  '' AS kode_termin_so,
  '' AS kode_jual_so 


FROM tb_m_fbm a
LEFT OUTER JOIN tb_m_gudang ga ON ga.kode_gudang=a.kode_gudang
LEFT OUTER JOIN tb_m_gudang gt ON gt.kode_gudang=a.kode_tujuan
LEFT JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi d ON d.kode_relasi=b.kode_relasi
LEFT JOIN tb_m_relasi e ON e.kode_relasi=c.kode_relasi
LEFT JOIN tb_m_ekspedisi f ON f.ekspedisi=a.via
LEFT OUTER JOIN tb_m_gudang gu ON gu.kode_gudang=a.kode_gudang_utama
LEFT OUTER JOIN tb_m_gudang gb ON gb.kode_gudang=a.kode_gudang_bs
LEFT JOIN tb_m_cust g ON g.kode_cust=a.kode_cust_pabrik
LEFT JOIN tb_m_relasi h ON h.kode_relasi=g.kode_relasi
LEFT OUTER JOIN tb_m_sales i ON i.kode_sales=g.kode_sales
LEFT OUTER JOIN tb_m_kurs j ON j.kode_mu = g.kode_mu
LEFT JOIN tb_m_cust k ON k.kode_cust=a.kode_cust_ekspedisi
LEFT JOIN tb_m_relasi l ON l.kode_relasi=k.kode_relasi
LEFT JOIN tb_m_cust m ON m.kode_cust=a.kode_cust_ekspedisi
LEFT OUTER JOIN tb_m_sales n ON n.kode_sales=m.kode_sales
LEFT OUTER JOIN tb_m_kurs o ON o.kode_mu = m.kode_mu
WHERE a.kode_fbm='${param1}'
  `;
  return dbEnt.query(selectSql);
};

const getMasterFBM_KL = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
  SELECT a.*,
  ga.nama_gudang gudang_asal,gt.nama_gudang gudang_tujuan,
  e.nama_relasi, d.nama_relasi AS nama_supplier,
  gu.nama_gudang nama_gudang_utama,gb.nama_gudang nama_gudang_bs,gc.nama_gudang nama_gudang_cust,
  h.nama_relasi AS nama_cust_pabrik,g.kode_termin,c.kode_mu,
  j.kurs,j.kurs_pajak,c.kode_pajak,
  i.kode_sales,  
  CASE WHEN
  g.kode_pajak<>'N' THEN
  'I'
  ELSE
  'N' 
  END AS kena_pajak,
  g.alamat_kirim1 AS alamat_kirim_pabrik,
  l.nama_relasi AS nama_cust_ekspedisi,
  k.alamat_kirim1 AS alamat_kirim_ekspedisi,
  'N' AS klaim,
  n.kode_sales AS kode_sales_exp,
  m.kode_termin AS kode_termin_exp

FROM tb_m_fbm a
LEFT OUTER JOIN tb_m_gudang ga ON ga.kode_gudang=a.kode_gudang
LEFT OUTER JOIN tb_m_gudang gt ON gt.kode_gudang=a.kode_tujuan
LEFT JOIN tb_m_supp b ON b.kode_supp=a.kode_supp
LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi d ON d.kode_relasi=b.kode_relasi
LEFT JOIN tb_m_relasi e ON e.kode_relasi=c.kode_relasi
LEFT JOIN tb_m_ekspedisi f ON f.ekspedisi=a.via
LEFT OUTER JOIN tb_m_gudang gu ON gu.kode_gudang=a.kode_gudang_utama
LEFT OUTER JOIN tb_m_gudang gb ON gb.kode_gudang=a.kode_gudang_bs
LEFT OUTER JOIN tb_m_gudang gc ON gc.kode_gudang=a.kode_gudang_cust
LEFT JOIN tb_m_cust g ON g.kode_cust=a.kode_cust_pabrik
LEFT JOIN tb_m_relasi h ON h.kode_relasi=g.kode_relasi
LEFT OUTER JOIN tb_m_sales i ON i.kode_sales=g.kode_sales
LEFT OUTER JOIN tb_m_kurs j ON j.kode_mu = c.kode_mu
LEFT JOIN tb_m_cust k ON k.kode_cust=a.kode_cust_ekspedisi
LEFT JOIN tb_m_relasi l ON l.kode_relasi=k.kode_relasi
LEFT JOIN tb_m_cust m ON m.kode_cust=a.kode_cust_ekspedisi
LEFT OUTER JOIN tb_m_sales n ON n.kode_sales=m.kode_sales
WHERE a.kode_fbm='${param1}'
  `;
  return dbEnt.query(selectSql);
};

const getDetailFBM_KG = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
  SELECT a.*,
  b.no_item,b.nama_item,       
  #CASE WHEN b.kustom7='BESI' THEN 
  #  (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
  #  0.006165 * 
  #  IFNULL(panjang,0) 
  #ELSE
  #   b.berat + c.toleransi 
  #END                
  udf_berat_item(a.kode_item, c.toleransi) AS brtsat,
  #CASE WHEN b.kustom7='BESI' THEN 
  #       CAST(
  #       (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
  #       0.006165 * 
  #       IFNULL(panjang,0)*
  #       a.qty_std 
  #       AS DECIMAL(18,4))
  #ELSE
  #       CAST(
  #       (b.berat + c.toleransi) *
  #       a.qty_std 
  #       AS DECIMAL(18,4))
  #END 
  CAST(udf_berat_item(a.kode_item, c.toleransi)*a.qty_std AS DECIMAL(18,4)) AS brt,
  udf_berat_item(a.kode_item,0) AS bobot, 
  IFNULL(a.qty_std,0) AS qty_old,
  IF(IFNULL(b.kustom7,"")="" OR IFNULL(b.kustom7,"")<>"BESI","NON BESI","BESI") AS jenis_produk,
  b.kode_akun_persediaan, 
  IF(IFNULL(b.nama_cetak,'')='',b.nama_item,b.nama_cetak) AS nama_cetak,

#add 20240402-0903
  sj.kode_do, sj.id_do, sj.kode_sj, sj.id_sj

FROM tb_d_fbm a 
LEFT OUTER JOIN tb_m_fbm c ON c.kode_fbm=a.kode_fbm
LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item
LEFT OUTER JOIN tb_d_insentif_jenis d ON d.grp=b.grp AND d.kelompok=b.kustom10

#add 20240402-0903
LEFT JOIN tb_d_sj sj ON sj.kode_so = a.kode_so AND sj.id_sj = a.id_mb
WHERE a.kode_fbm='${param1}'
  `;
  return dbEnt.query(selectSql);
};

const getDetailFBM_KL = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
  SELECT a.*,
  b.no_item,b.nama_item,        
  #CASE WHEN b.kustom7='BESI' THEN 
  #  (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
  #  0.006165 * 
  #  IFNULL(panjang,0) 
  #ELSE
  #   b.berat + c.toleransi 
  #END                
  udf_berat_item(a.kode_item, c.toleransi) AS brtsat,
  #CASE WHEN b.kustom7='BESI' THEN 
  #       CAST(
  #       (IFNULL(tebal,0)-c.toleransi)*(IFNULL(tebal,0)-c.toleransi)*
  #       0.006165 * 
  #       IFNULL(panjang,0)*
  #       a.qty_std 
  #       AS DECIMAL(18,4))
  #ELSE
  #       CAST(
  #       (b.berat + c.toleransi) *
  #       a.qty_std 
  #       AS DECIMAL(18,4))
  #END 
  CAST(udf_berat_item(a.kode_item, c.toleransi)*a.qty_std AS DECIMAL(18,4)) AS brt,
  udf_berat_item(a.kode_item,0) AS bobot, 
  IFNULL(a.qty_std,0) AS qty_old,
  IF(IFNULL(b.kustom7,"")="" OR IFNULL(b.kustom7,"")<>"BESI","NON BESI","BESI") AS jenis_produk,
  b.kode_akun_persediaan, 
  CASE WHEN       
  b.nama_cetak IS NULL THEN b.nama_item
  WHEN
  b.nama_cetak ='' THEN b.nama_item
  ELSE
  b.nama_cetak
  END AS nama_cetak,
#add 20240402-0903
  sj.kode_do, sj.id_do, sj.kode_sj, sj.id_sj

FROM tb_d_fbm a 
LEFT OUTER JOIN tb_m_fbm c ON c.kode_fbm=a.kode_fbm
LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item
LEFT OUTER JOIN tb_d_insentif_jenis d ON d.grp=b.grp AND d.kelompok=b.kustom10

#add 20240402-0903
LEFT JOIN tb_d_sj sj ON sj.kode_so = a.kode_so AND sj.id_sj = a.id_mb
WHERE a.kode_fbm='${param1}'
  `;
  return dbEnt.query(selectSql);
};

const postSimpanFBMKL = async (body, dbEnt, pUcode) => {
  let connection;
  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    // SQL Queries
    const sqlMaster = `INSERT INTO tb_m_fbm ( kode_fbm, no_fbm, tgl_fbm, kode_supp, ekspedisi, alamat_kirim, via, total_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, approval, tgl_approval, kontrak, nopol, kode_gudang, kode_tujuan, no_reff, no_mb, kode_cust, realisasi, toleransi, harga_eks, jenis_kirim, jenis_mobil, harga_tambahan, kode_gudang_utama, kode_gudang_bs, pph23, kode_cust_pabrik, kode_cust_ekspedisi, total_berat_ekspedisi, total_berat_pabrik, total_klaim_ekspedisi, total_klaim_pabrik, kode_fj, kirim_langsung, no_so, kode_gudang_cust, kode_termin_so, kode_sales_so, kode_jual_so, tgl_trxfbm, kode_entitas, tgl_terima, pph22, jenis_fbm, kode_fpmb, kode_sj, kode_do, kode_so ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const sqlDetail = `INSERT INTO tb_d_fbm ( kode_fbm, id_fbm, kode_item, diskripsi, satuan, qty, sat_std, qty_std, harga_rp, hpp, jumlah_rp, kode_mb, id_mb, berat, no_kontrak, qty_sj, qty_kurang, qty_patah, qty_utuh, qty_pabrik_split, qty_pabrik_hois, qty_pabrik_real, qty_ekspedisi_split, berat_ekspedisi, berat_pabrik, jumlah_klaim_ekspedisi, jumlah_klaim_pabrik, kode_so, id_so, harga_so, harga_nonkontrak, hasil_timbang, qty_ps_utuh, kd_gd_utama, gd_utama, qty_ps_patah, kd_gd_bs, gd_bs ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    // Values
    const masterValues = [
      pUcode,
      body.no_fbm,
      body.tgl_fbm,
      body.kode_supp,
      body.ekspedisi,
      body.alamat_kirim,
      body.via,
      body.total_rp,
      body.netto_rp,
      body.total_berat,
      body.keterangan,
      body.status,
      body.userid,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      body.approval,
      body.tgl_approval,
      body.kontrak,
      body.nopol,
      body.kode_gudang,
      body.kode_tujuan,
      body.no_reff,
      body.no_mb,
      body.kode_cust,
      body.realisasi,
      body.toleransi,
      body.harga_eks,
      body.jenis_kirim,
      body.jenis_mobil,
      body.harga_tambahan,
      body.kode_gudang_utama,
      body.kode_gudang_bs,
      body.pph23,
      body.kode_cust_pabrik,
      body.kode_cust_ekspedisi,
      body.total_berat_ekspedisi,
      body.total_berat_pabrik,
      body.total_klaim_ekspedisi,
      body.total_klaim_pabrik,
      body.kode_fj,
      body.kirim_langsung,
      body.no_so,
      body.kode_gudang_cust,
      body.kode_termin_so,
      body.kode_sales_so,
      body.kode_jual_so,
      body.tgl_trxfbm,
      body.kode_entitas,
      body.tgl_terima,
      body.pph22,
      body.jenis_fbm,
      body.kode_fpmb,
      body.kode_sj,
      body.kode_do,
      body.kode_so,
    ];

    const masterResult = await connection.query(sqlMaster, masterValues);

    if (!masterResult) throw new Error('Gagal menyimpan Master FBM');

    for (const detail of body.detail) {
      const detailValues = [
        pUcode,
        detail.id_fbm,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.harga_rp,
        detail.hpp,
        detail.jumlah_rp,
        detail.kode_mb,
        detail.id_mb,
        detail.berat,
        detail.no_kontrak,
        detail.qty_sj,
        detail.qty_kurang,
        detail.qty_patah,
        detail.qty_utuh,
        detail.qty_pabrik_split,
        detail.qty_pabrik_hois,
        detail.qty_pabrik_real,
        detail.qty_ekspedisi_split,
        detail.berat_ekspedisi,
        detail.berat_pabrik,
        detail.jumlah_klaim_ekspedisi,
        detail.jumlah_klaim_pabrik,
        detail.kode_so,
        detail.id_so,
        detail.harga_so,
        detail.harga_nonkontrak,
        detail.hasil_timbang,
        detail.qty_ps_utuh,
        detail.kd_gd_utama,
        detail.gd_utama,
        detail.qty_ps_patah,
        detail.kd_gd_bs,
        detail.gd_bs,
      ];
      const detailResult = await connection.query(sqlDetail, detailValues);
      if (!detailResult) throw new Error('Gagal menyimpan Detail FBM');
    }

    // Commit transaction if all queries are successful
    await connection.commit();
    return masterResult;
  } catch (error) {
    // Rollback transaction if any query fails
    if (connection) await connection.rollback();
    throw error;
  } finally {
    // Always release connection after transaction is complete
    if (connection) connection.release();
  }
};
const postSimpanFBMMBLKL = async (body, dbEnt, pUcode) => {
  let connection;
  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    // SQL Queries
    const sqlMaster = `INSERT INTO tb_m_fbm ( kode_fbm, no_fbm, tgl_fbm, kode_supp, ekspedisi, alamat_kirim, via, total_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, approval, tgl_approval, kontrak, nopol, kode_gudang, kode_tujuan, no_reff, no_mb, kode_cust, realisasi, toleransi, harga_eks, jenis_kirim, jenis_mobil, harga_tambahan, kode_gudang_utama, kode_gudang_bs, pph23, kode_cust_pabrik, kode_cust_ekspedisi, total_berat_ekspedisi, total_berat_pabrik, total_klaim_ekspedisi, total_klaim_pabrik, kode_fj, kirim_langsung, no_so, kode_gudang_cust, kode_termin_so, kode_sales_so, kode_jual_so, tgl_trxfbm, kode_entitas, tgl_terima, pph22, jenis_fbm, kode_fpmb, kode_sj, kode_do, kode_so ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const sqlDetail = `INSERT INTO tb_d_fbm ( kode_fbm, id_fbm, kode_item, diskripsi, satuan, qty, sat_std, qty_std, harga_rp, hpp, jumlah_rp, kode_mb, id_mb, berat, no_kontrak, qty_sj, qty_kurang, qty_patah, qty_utuh, qty_pabrik_split, qty_pabrik_hois, qty_pabrik_real, qty_ekspedisi_split, berat_ekspedisi, berat_pabrik, jumlah_klaim_ekspedisi, jumlah_klaim_pabrik, kode_so, id_so, harga_so, harga_nonkontrak, hasil_timbang ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const updateSO = `update tb_m_so set fbm = ? where kode_so= ?`;
    // Values
    const masterValues = [
      pUcode,
      body.no_fbm,
      body.tgl_fbm,
      body.kode_supp,
      body.ekspedisi,
      body.alamat_kirim,
      body.via,
      body.total_rp,
      body.netto_rp,
      body.total_berat,
      body.keterangan,
      body.status,
      body.userid,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      body.approval,
      body.tgl_approval,
      body.kontrak,
      body.nopol,
      body.kode_gudang,
      body.kode_tujuan,
      body.no_reff,
      body.no_mb,
      body.kode_cust,
      body.realisasi,
      body.toleransi,
      body.harga_eks,
      body.jenis_kirim,
      body.jenis_mobil,
      body.harga_tambahan,
      body.kode_gudang_utama,
      body.kode_gudang_bs,
      body.pph23,
      body.kode_cust_pabrik,
      body.kode_cust_ekspedisi,
      body.total_berat_ekspedisi,
      body.total_berat_pabrik,
      body.total_klaim_ekspedisi,
      body.total_klaim_pabrik,
      body.kode_fj,
      body.kirim_langsung,
      body.no_so,
      body.kode_gudang_cust,
      body.kode_termin_so,
      body.kode_sales_so,
      body.kode_jual_so,
      body.tgl_trxfbm,
      body.kode_entitas,
      body.tgl_terima,
      body.pph22,
      body.jenis_fbm,
      body.kode_fpmb,
      body.kode_sj,
      body.kode_do,
      body.kode_so,
    ];

    const masterResult = await connection.query(sqlMaster, masterValues);

    if (!masterResult) throw new Error('Gagal menyimpan Master FBM');

    for (const detail of body.detail) {
      const detailValues = [
        pUcode,
        detail.id_fbm,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.harga_rp,
        detail.hpp,
        detail.jumlah_rp,
        detail.kode_mb,
        detail.id_mb,
        detail.berat,
        detail.no_kontrak,
        detail.qty_sj,
        detail.qty_kurang,
        detail.qty_patah,
        detail.qty_utuh,
        detail.qty_pabrik_split,
        detail.qty_pabrik_hois,
        detail.qty_pabrik_real,
        detail.qty_ekspedisi_split,
        detail.berat_ekspedisi,
        detail.berat_pabrik,
        detail.jumlah_klaim_ekspedisi,
        detail.jumlah_klaim_pabrik,
        detail.kode_so,
        detail.id_so,
        detail.harga_so,
        detail.harga_nonkontrak,
        detail.hasil_timbang,
      ];
      const detailResult = await connection.query(sqlDetail, detailValues);
      if (!detailResult) throw new Error('Gagal menyimpan Detail FBM');
    }
    await connection.query(updateSO, [body.no_fbm, body.kode_so]);
    // Commit transaction if all queries are successful
    await connection.commit();
    return masterResult;
  } catch (error) {
    // Rollback transaction if any query fails
    if (connection) await connection.rollback();
    throw error;
  } finally {
    // Always release connection after transaction is complete
    if (connection) connection.release();
  }
};

const patchEditSimpanFBM = async (body, dbEnt) => {
  let connection;
  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();
    const sqlDeleteDetail = `DELETE FROM tb_d_fbm WHERE kode_fbm = ?`;
    const deleteResultSqlQuDetail = await connection.query(sqlDeleteDetail, [body.kode_fbm]);
    if (!deleteResultSqlQuDetail) {
      throw new Error('Gagal menghapus detail');
    }

    // SQL Queries
    const quM = `UPDATE tb_m_fbm SET no_fbm = ?, tgl_fbm = ?, kode_supp = ?, ekspedisi = ?, alamat_kirim = ?, via = ?, total_rp = ?, netto_rp = ?, total_berat = ?, keterangan = ?, STATUS = ?, userid = ?, tgl_update = ?, approval = ?, tgl_approval = ?, kontrak = ?, nopol = ?, kode_gudang = ?, kode_tujuan = ?, no_reff = ?, no_mb = ?, kode_cust = ?, realisasi = ?, toleransi = ?, harga_eks = ?, jenis_kirim = ?, jenis_mobil = ?, harga_tambahan = ?, kode_gudang_utama = ?, kode_gudang_bs = ?, pph23 = ?, kode_cust_pabrik = ?, kode_cust_ekspedisi = ?, total_berat_ekspedisi = ?, total_berat_pabrik = ?, total_klaim_ekspedisi = ?, total_klaim_pabrik = ?, kode_fj = ?, kirim_langsung = ?, no_so = ?, kode_gudang_cust = ?, kode_termin_so = ?, kode_sales_so = ?, kode_jual_so = ?, rba = ?, tgl_trxfbm = ?, kode_entitas = ?, tgl_terima = ?, pph22 =?, kode_fpmb = ?, jenis_fbm = ?, kode_sj = ?, kode_do = ?, kode_so = ?, cetak_tunai = ? WHERE kode_fbm = ?`;
    const sqlDetail = `INSERT INTO tb_d_fbm 
(kode_fbm, id_fbm, kode_item, diskripsi, satuan, qty, sat_std, qty_std, harga_rp, hpp, jumlah_rp, kode_mb, id_mb, berat, no_kontrak, qty_sj, qty_kurang, qty_patah, qty_utuh, qty_pabrik_split, qty_pabrik_hois, qty_pabrik_real, qty_ekspedisi_split, berat_ekspedisi, berat_pabrik, jumlah_klaim_ekspedisi, jumlah_klaim_pabrik, kode_so, id_so, harga_so, harga_nonkontrak, hasil_timbang, qty_ps_utuh, kd_gd_utama, gd_utama, qty_ps_patah, kd_gd_bs, gd_bs) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    // Values
    const quMValue = [
      body.no_fbm,
      body.tgl_fbm,
      body.kode_supp,
      body.ekspedisi,
      body.alamat_kirim,
      body.via,
      body.total_rp,
      body.netto_rp,
      body.total_berat,
      body.keterangan,
      body.status,
      body.userid,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      body.approval,
      body.tgl_approval,
      body.kontrak,
      body.nopol,
      body.kode_gudang,
      body.kode_tujuan,
      body.no_reff,
      body.no_mb,
      body.kode_cust,
      body.realisasi,
      body.toleransi,
      body.harga_eks,
      body.jenis_kirim,
      body.jenis_mobil,
      body.harga_tambahan,
      body.kode_gudang_utama,
      body.kode_gudang_bs,
      body.pph23,
      body.kode_cust_pabrik,
      body.kode_cust_ekspedisi,
      body.total_berat_ekspedisi,
      body.total_berat_pabrik,
      body.total_klaim_ekspedisi,
      body.total_klaim_pabrik,
      body.kode_fj,
      body.kirim_langsung,
      body.no_so,
      body.kode_gudang_cust,
      body.kode_termin_so,
      body.kode_sales_so,
      body.kode_jual_so,
      body.rba,
      body.tgl_trxfbm,
      body.kode_entitas,
      body.tgl_terima,
      body.pph22,
      body.kode_fpmb,
      body.jenis_fbm,
      body.kode_sj,
      body.kode_do,
      body.kode_so,
      body.cetak_tunai,
      body.kode_fbm,
    ];
    console.log(quMValue);
    // query queries
    const quMResult = await connection.query(quM, quMValue);
    if (!quMResult) throw new Error('Gagal menyimpan');

    for (const detail of body.detail) {
      const detailValues = [
        detail.kode_fbm,
        detail.id_fbm,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.harga_rp,
        detail.hpp,
        detail.jumlah_rp,
        detail.kode_mb,
        detail.id_mb,
        detail.berat,
        detail.no_kontrak,
        detail.qty_sj,
        detail.qty_kurang,
        detail.qty_patah,
        detail.qty_utuh,
        detail.qty_pabrik_split,
        detail.qty_pabrik_hois,
        detail.qty_pabrik_real,
        detail.qty_ekspedisi_split,
        detail.berat_ekspedisi,
        detail.berat_pabrik,
        detail.jumlah_klaim_ekspedisi,
        detail.jumlah_klaim_pabrik,
        detail.kode_so,
        detail.id_so,
        detail.harga_so,
        detail.harga_nonkontrak,
        detail.hasil_timbang,
        detail.qty_ps_utuh,
        detail.kd_gd_utama,
        detail.gd_utama,
        detail.qty_ps_patah,
        detail.kd_gd_bs,
        detail.gd_bs,
      ];
      console.log('body detail', detailValues);
      const detailResult = await connection.query(sqlDetail, detailValues);
      if (!detailResult) throw new Error('Gagal menyimpan Detail FBM');
    }
    // Commit transaction if all queries are successful
    await connection.commit();
    return quMResult;
  } catch (error) {
    // Rollback transaction if any query fails
    if (connection) await connection.rollback();
    throw error;
  } finally {
    // Always release connection after transaction is complete
    if (connection) connection.release();
  }
};
const getRencekFBM = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT * FROM tb_rencek WHERE kode_dokumen_reff = :kode_reff`;
  if (params.param2 !== 'all') {
    selectSql += ` AND id_dokumen = ${params.param2}`;
  }
  return dbEnt.query(selectSql, {
    replacements: {
      kode_reff: params.param1,
    }
  });
};

const getCetakBaNonPKPFBM = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setCollation = `SET COLLATION_CONNECTION = 'latin1_general_ci'`;
  const setSQLWarning = `SET SQL_WARNINGS = 0`;
  const selectSql = `
        SELECT
  d.no_fbm,
  d.tgl_fbm,
  c.kode_fbm,
  c.id_fbm,
  c.qty,
  c.harga_rp,
  c.diskripsi,
  c.no_kontrak,
  c.berat,
  c.qty_sj,
  c.qty_pabrik_real,
  c.qty_sj - c.qty_pabrik_real AS qty_terima,
  d.total_rp,
  d.netto_rp,
  d.total_berat,
  no_fbm,
  c.qty_ekspedisi_split,
  d.kode_supp,
  d.no_mb,
  d.nopol,
  d.kode_gudang,
  d.kode_tujuan,
  f.nama_relasi,
  g.nama_gudang,
  h.nama_gudang AS nama_tujuan,
  d.total_berat - d.total_berat_ekspedisi AS sub_berat_detail,
  d.total_rp - d.total_klaim_ekspedisi AS sub_total_detail,
  l.tgl_mb,
  e.alias_nama,
  e.alias_alamat,
  l.tgl_valuta 
FROM
  tb_d_fbm c
  LEFT OUTER JOIN tb_m_fbm d ON d.kode_fbm = c.kode_fbm
  LEFT OUTER JOIN tb_m_supp e ON e.kode_supp = d.kode_supp
  LEFT OUTER JOIN tb_m_relasi f ON f.kode_relasi = e.kode_relasi
  LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang = d.kode_gudang
  LEFT OUTER JOIN tb_m_gudang h ON h.kode_gudang = d.kode_tujuan
  LEFT OUTER JOIN tb_m_mb l ON l.no_mb = d.no_mb
  WHERE c.kode_fbm="${param1}" and ifnull(c.qty_pabrik_real,0) >0
   `;
  return dbEnt
    .query(setCollation)
    .then(() => dbEnt.query(setSQLWarning))
    .then(() => dbEnt.query(selectSql));
};
const getKodeAkunPiutangFBM = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        select a.kode_akun_piutang,b.nama_relasi from tb_m_cust a 
          left join tb_m_relasi b on b.kode_relasi=a.kode_relasi 
          where a.kode_cust="${param1}";
   `;
  return dbEnt.query(selectSql);
};
const getKodeAkunPajakJualFBM = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        select a.kode_akun_pajakjual from tb_m_pajak a  
          left join tb_m_cust b ON b.kode_pajak=a.kode_pajak  
          where b.kode_cust="${param1}";
   `;
  return dbEnt.query(selectSql);
};
const getKodePajakFBM = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        SELECT kode_pajak,nilai,catatan FROM tb_m_pajak where kode_pajak = "${param1}";
   `;
  return dbEnt.query(selectSql);
};

const getCekPSFBM = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT * FROM 
(
SELECT a.kode_fbm, a.id_fbm, a.kd_gd_utama AS kode_gudang, a.gd_utama AS nama_gudang, 
a.kode_item, a.diskripsi, a.satuan, a.qty_ps_utuh AS qty, b.kode_akun_persediaan
FROM tb_d_fbm a 
LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item
WHERE a.kode_fbm = "${param1}" AND a.qty_ps_utuh > 0
UNION ALL
SELECT a.kode_fbm, a.id_fbm, a.kd_gd_bs AS kode_gudang, a.gd_bs AS nama_gudang, 
a.kode_item, a.diskripsi, a.satuan, a.qty_ps_patah AS qty, b.kode_akun_persediaan
FROM tb_d_fbm a 
LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item
WHERE a.kode_fbm = "${param1}" AND a.qty_ps_patah > 0
) a
ORDER BY a.id_fbm ;
   `;
  return dbEnt.query(selectSql);
};

const getTtbItem = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;
  if (param1 === 'patah') {
    selectSql = `
        select a.*, so.harga_mu 
      from tb_d_fbm a 
      LEFT JOIN tb_m_fbm fbm ON fbm.kode_fbm = a.kode_fbm 
      LEFT JOIN tb_d_so so ON so.kode_so = fbm.kode_so AND so.id_so = a.id_fbm  
      where a.qty_patah > 0 and a.kode_fbm = "${param2}"
      order by a.id_fbm
     `;
  } else if (param1 === 'split') {
    selectSql = `
        select a.*, so.harga_mu 
    from tb_d_fbm a 
    LEFT JOIN tb_m_fbm fbm ON fbm.kode_fbm = a.kode_fbm 
    LEFT JOIN tb_d_so so ON so.kode_so = fbm.kode_so  AND so.id_so = a.id_fbm 
    where a.qty_kurang > 0 and a.kode_fbm = "${param2}"
    order by a.id_fbm;
     `;
  }

  return dbEnt.query(selectSql);
};

const getTTBFBMPusat = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql = '';

  selectSql = `
      SELECT a.kode_sj AS kode_ttb, 
      a.no_sj AS no_ttb, 
      a.tgl_sj AS tgl_ttb, 
      a.tgl_sj AS tgl_buku, 
      a.no_sj AS no_reff, 
      a.fob AS dokumen, 
      a.kode_gudang, 
      a.kode_cust, 
      a.via, 
      a.pengemudi, 
      a.nopol, 
      a.total_rp, 
      a.total_diskon_rp, 
      a.total_pajak_rp, 
      a.netto_rp, 
      a.keterangan, 
      "Terbuka" AS STATUS, 
      "Userid" AS userid, 
      NOW() AS tgl_update, 
      a.kode_jual, 
      a.fdo AS alasan 
        FROM tb_m_sj a 
          LEFT JOIN tb_d_sj b ON b.kode_sj = a.kode_sj 
          LEFT JOIN tb_m_do c ON c.kode_do = b.kode_do 
          LEFT JOIN tb_d_do d ON d.kode_do = c.kode_do 
          LEFT JOIN tb_m_so e ON e.kode_so = d.kode_so 
      where a.kode_sj = "${param1}" 
      GROUP BY a.kode_sj;
   `;

  if (param2 === 'utuh') {

    selectSql = `
      SELECT a.kode_sj AS kode_ttb, 
      a.no_sj AS no_ttb, 
      a.tgl_sj AS tgl_ttb, 
      a.tgl_sj AS tgl_buku, 
      a.no_sj AS no_reff, 
      a.fob AS dokumen, 
      a.kode_gudang, 
      a.kode_cust, 
      a.via, 
      a.pengemudi, 
      a.nopol, 
      g.total_rp, 
      g.total_diskon_rp, 
      g.total_pajak_rp, 
      g.netto_rp, 
      a.keterangan, 
      "Terbuka" AS STATUS, 
      "Userid" AS userid, 
      NOW() AS tgl_update, 
      a.kode_jual, 
      a.fdo AS alasan 
        FROM tb_m_sj a 
          LEFT JOIN tb_d_sj b ON b.kode_sj = a.kode_sj 
          LEFT JOIN tb_m_do c ON c.kode_do = b.kode_do 
          LEFT JOIN tb_d_do d ON d.kode_do = c.kode_do 
          LEFT JOIN tb_m_so e ON e.kode_so = d.kode_so 
         LEFT JOIN tb_d_fj f ON f.kode_sj = b.kode_sj 
         LEFT JOIN tb_m_fj g ON g.kode_fj = f.kode_fj 
      where a.kode_sj = "${param1}" 
      GROUP BY a.kode_sj;
   `;
  } else if (param2 === 'split') {

    selectSql = `
      SELECT a.kode_sj AS kode_ttb,
      a.no_sj AS no_ttb,
      a.tgl_sj AS tgl_ttb,
      a.tgl_sj AS tgl_buku,
      a.no_sj AS no_reff,
      a.fob AS dokumen,
      a.kode_gudang,
      a.kode_cust,
      a.via,
      a.pengemudi,
      a.nopol,
      a.total_rp,
      a.total_diskon_rp,
      a.total_pajak_rp,
      a.netto_rp,
      a.keterangan,
      "Terbuka" AS STATUS,
      "Userid" AS userid,
      NOW() AS tgl_update,
      a.kode_jual,
      a.fdo AS alasan
        FROM tb_m_sj a
          LEFT JOIN tb_d_sj b ON b.kode_sj = a.kode_sj
          LEFT JOIN tb_m_do c ON c.kode_do = b.kode_do
          LEFT JOIN tb_d_do d ON d.kode_do = c.kode_do
          LEFT JOIN tb_m_so e ON e.kode_so = d.kode_so
      WHERE e.fbm =  "${param1}"
   `;
  }
  return dbEnt.query(selectSql);
};
const getTTBFBMDetailPusat = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT   sj.kode_sj AS kode_ttb, 
         sj.id_sj AS id_ttb, 
         sj.kode_sj, 
         sj.id_sj, 
         spm.kode_do, 
         spm.id_do, 
         so.kode_so, 
         so.id_so, 
         a.kode_item, 
         a.diskripsi, 
         a.satuan, 
         a.qty, 
         a.sat_std, 
         a.qty_std, 
         a.qty_std AS qty_sisa, 
         a.qty_kurang, 
         a.qty_patah, 
         sj.kode_mu, 
         sj.kurs, 
         sj.kurs_pajak, 
         so.harga_mu, 
         sj.diskon, 
         sj.diskon_mu, 
         sj.potongan_mu, 
         sj.kode_pajak, 
         sj.pajak, 
         sj.include, 
         sj.pajak_mu, 
         (a.qty_kurang*so.harga_mu) AS jumlah_mu, 
         (a.qty_kurang*so.harga_mu) AS jumlah_rp, 
         NULL AS ket, 
         sj.kode_dept, 
         sj.kode_kerja, 
         sj.hpp, 
         sj.qty_std AS qty_sisa_lkb 
         FROM tb_d_fbm a 
         LEFT JOIN tb_m_fbm fbm ON fbm.kode_fbm = a.kode_fbm 
	       LEFT JOIN tb_d_sj sj ON sj.kode_sj = fbm.kode_sj AND sj.id_sj = a.id_fbm 
         LEFT JOIN tb_d_do spm ON spm.kode_do = fbm.kode_do AND spm.id_do = a.id_fbm 
         LEFT JOIN tb_d_so so ON so.kode_so = fbm.kode_so AND so.id_so = a.id_fbm 
         where sj.kode_sj ="${param1}" AND qty_patah > 0 ;
   `;

  if (param2 === 'utuh') {

    selectSql = `
      SELECT a.kode_sj AS kode_ttb, 
         a.id_sj AS id_ttb, 
        a.kode_sj, 
         a.id_sj, 
         a.kode_do, 
         a.id_do, 
        a.kode_so, 
         a.id_so, 
         a.kode_item, 
         a.diskripsi, 
         a.satuan, 
         #a.qty, 
         a.sat_std, 
         #a.qty_std, 
         #a.qty_std AS qty_sisa, 
         dfbm.qty_utuh AS qty, 
         dfbm.qty_utuh AS qty_std, 
         dfbm.qty_utuh AS qty_sisa, 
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
        (a.harga_mu * dfbm.qty_utuh) AS jumlah_mu, 
        (a.harga_mu * dfbm.qty_utuh) AS jumlah_rp, 
        NULL AS ket, 
        a.kode_dept, 
        a.kode_kerja, 
        a.hpp, 
        a.qty_std AS qty_sisa_lkb, 
        dfbm.qty_utuh 
        FROM tb_d_sj a 
        LEFT JOIN tb_m_fbm fbm ON fbm.no_mb = a.no_mbref 
        LEFT JOIN tb_d_fbm dfbm ON dfbm.kode_fbm = fbm.kode_fbm 
        LEFT JOIN tb_m_do c ON c.kode_do = a.kode_do 
        LEFT JOIN tb_d_do d ON d.kode_do = c.kode_do 
        LEFT JOIN tb_m_so e ON e.kode_so = d.kode_so 
       WHERE a.kode_sj=  "${param1}" AND a.id_sj = dfbm.id_fbm 
       GROUP BY a.id_sj 
   `;
  } else if (param2 === 'split') {
    selectSql = `
       SELECT a.kode_sj AS kode_ttb,
        a.id_sj AS id_ttb,
       a.kode_sj,
        a.id_sj,
        a.kode_do,
        a.id_do,
        a.kode_so,
        a.id_so,
        a.kode_item,
        a.diskripsi,
        a.satuan,
        a.qty,
        a.sat_std,
        a.qty_std,
        a.qty_std AS qty_sisa,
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
       NULL AS ket,
       a.kode_dept,
       a.kode_kerja,
       a.hpp,
       a.qty_std AS qty_sisa_lkb
       FROM tb_d_sj a
       LEFT JOIN tb_m_do c ON c.kode_do = a.kode_do
       LEFT JOIN tb_d_do d ON d.kode_do = c.kode_do
       LEFT JOIN tb_m_so e ON e.kode_so = d.kode_so
      WHERE e.fbm = "${param1}"
   `;
  }
  return dbEnt.query(selectSql);
};

const postApprovalFBMMKG = async (connection, body) => {
  let kodeMBUtuh;
  let kodeMBPatah;
  let kodeSOPabrik;
  let kodeSPMPabrik;
  let kodeSJPabrik;
  let kodeFJPabrik;
  const utuh = body.utuh;
  const patah = body.patah;
  const pabrik = body.pabrik;
  try {
    const quMB = `INSERT INTO tb_m_mb ( kode_mb, no_mb, tgl_mb, tgl_valuta, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, status, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak, status_export, kode_gudang_cabang, nama_gudang_cabang, fdo, fbm ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDetailMB = `INSERT INTO tb_d_mb ( kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, berat, hpp, no_kontrak, kode_fpb, id_fpb, export, no_refkontrak, fbm_id_so, fbm_kode_so, nota, berat_cetak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    if (utuh) {
      if (utuh.mb) {
        const [pUcodeMBUtuh] = await getSp_GenerateUcode(body.entitas, 'MB');
        kodeMBUtuh = pUcodeMBUtuh[0]['@pUcode'];
        const valueMB = [
          kodeMBUtuh,
          utuh.mb.no_mb,
          utuh.mb.tgl_mb,
          utuh.mb.tgl_valuta,
          utuh.mb.kode_gudang,
          utuh.mb.kode_tujuan,
          utuh.mb.netto_rp,
          utuh.mb.total_berat,
          utuh.mb.keterangan,
          utuh.mb.status,
          utuh.mb.userid,
          utuh.mb.tgl_update,
          utuh.mb.persediaan,
          utuh.mb.no_reff,
          utuh.mb.kode_supp,
          utuh.mb.kode_cust,
          utuh.mb.nopol,
          utuh.mb.via,
          utuh.mb.alamat_kirim,
          utuh.mb.kontrak,
          utuh.mb.status_export,
          utuh.mb.kode_gudang_cabang,
          utuh.mb.nama_gudang_cabang,
          utuh.mb.fdo,
          utuh.mb.fbm,
        ];
        await connection.query(quMB, valueMB);
        if (utuh.mb.detail) {
          for (const detailMB of utuh.mb.detail) {
            const valueDetailMB = [
              kodeMBUtuh,
              detailMB.id_mb,
              detailMB.kode_pmb,
              detailMB.id_pmb,
              detailMB.kode_item,
              detailMB.satuan,
              detailMB.qty,
              detailMB.sat_std,
              detailMB.qty_std,
              detailMB.harga_rp,
              detailMB.jumlah_rp,
              detailMB.berat,
              detailMB.hpp,
              detailMB.no_kontrak,
              detailMB.kode_fpb,
              detailMB.id_fpb,
              detailMB.export,
              detailMB.no_refkontrak,
              detailMB.fbm_id_so,
              detailMB.fbm_kode_so,
              detailMB.nota,
              detailMB.berat_cetak,
              detailMB.no_mbref,
            ];
            await connection.query(quDetailMB, valueDetailMB);
          }
        }
        if (utuh.mb.jurnal) {
          await jurnalOtomatis(utuh.mb.jurnal, connection, kodeMBUtuh, 'MB UTUH');
        }
        if (utuh.mb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(utuh.mb.audit, connection, uCodeAudit[0]['@pUcode'], kodeMBUtuh);
        }
      }
    }
    if (patah) {
      if (patah.mb) {
        const [pUcodeMBPatah] = await getSp_GenerateUcode(body.entitas, 'MB');
        kodeMBPatah = pUcodeMBPatah[0]['@pUcode'];
        const valueMB = [
          kodeMBPatah,
          patah.mb.no_mb,
          patah.mb.tgl_mb,
          patah.mb.tgl_valuta,
          patah.mb.kode_gudang,
          patah.mb.kode_tujuan,
          patah.mb.netto_rp,
          patah.mb.total_berat,
          patah.mb.keterangan,
          patah.mb.status,
          patah.mb.userid,
          patah.mb.tgl_update,
          patah.mb.persediaan,
          patah.mb.no_reff,
          patah.mb.kode_supp,
          patah.mb.kode_cust,
          patah.mb.nopol,
          patah.mb.via,
          patah.mb.alamat_kirim,
          patah.mb.kontrak,
          patah.mb.status_export,
          patah.mb.kode_gudang_cabang,
          patah.mb.nama_gudang_cabang,
          patah.mb.fdo,
          patah.mb.fbm,
        ];
        await connection.query(quMB, valueMB);
        if (patah.mb.detail) {
          for (const detailMB of patah.mb.detail) {
            const valueDetailMB = [
              kodeMBPatah,
              detailMB.id_mb,
              detailMB.kode_pmb,
              detailMB.id_pmb,
              detailMB.kode_item,
              detailMB.satuan,
              detailMB.qty,
              detailMB.sat_std,
              detailMB.qty_std,
              detailMB.harga_rp,
              detailMB.jumlah_rp,
              detailMB.berat,
              detailMB.hpp,
              detailMB.no_kontrak,
              detailMB.kode_fpb,
              detailMB.id_fpb,
              detailMB.export,
              detailMB.no_refkontrak,
              detailMB.fbm_id_so,
              detailMB.fbm_kode_so,
              detailMB.nota,
              detailMB.berat_cetak,
              detailMB.no_mbref,
            ];
            await connection.query(quDetailMB, valueDetailMB);
          }
        }
        if (patah.mb.jurnal) {
          await jurnalOtomatis(patah.mb.jurnal, connection, kodeMBPatah, 'MB PATAH');
        }
        if (patah.mb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(patah.mb.audit, connection, uCodeAudit[0]['@pUcode'], kodeMBPatah);
        }
      }
    }
    if (pabrik) {
      if (pabrik.so) {
        const quSO = `INSERT INTO tb_m_so ( kode_so, no_so, tgl_so, no_reff, kode_sales, kode_cust, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, tutup, keterangan, status, approval, tgl_approval, userid, tgl_update, tgl_jatuh_tempo, tgl_BPB, tgl_dikirim, kirim_langsung, cara_kirim, kode_kirim, kode_jual, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota, keterangan_batal, fdo, komplit, fbm ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSODetail = `INSERT INTO tb_d_so ( kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_sisa_po, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal, kode_fpb, id_fpb, kode_fpac, id_fpac ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodePabrik] = await getSp_GenerateUcode(body.entitas, 'SO');
        kodeSOPabrik = pUcodePabrik[0]['@pUcode'];
        const value = [
          kodeSOPabrik,
          pabrik.so.no_so,
          pabrik.so.tgl_so,
          pabrik.so.no_reff,
          pabrik.so.kode_sales,
          pabrik.so.kode_cust,
          pabrik.so.alamat_kirim,
          pabrik.so.via,
          pabrik.so.fob,
          pabrik.so.kode_termin,
          pabrik.so.kode_mu,
          pabrik.so.kurs,
          pabrik.so.kurs_pajak,
          pabrik.so.kena_pajak,
          pabrik.so.diskon_dok,
          pabrik.so.total_mu,
          pabrik.so.diskon_dok_mu,
          pabrik.so.total_diskon_mu,
          pabrik.so.total_pajak_mu,
          pabrik.so.kirim_mu,
          pabrik.so.netto_mu,
          pabrik.so.total_rp,
          pabrik.so.diskon_dok_rp,
          pabrik.so.total_diskon_rp,
          pabrik.so.total_pajak_rp,
          pabrik.so.kirim_rp,
          pabrik.so.netto_rp,
          pabrik.so.total_berat,
          pabrik.so.tutup,
          pabrik.so.keterangan,
          pabrik.so.status,
          pabrik.so.approval,
          pabrik.so.tgl_approval,
          pabrik.so.userid,
          pabrik.so.tgl_update,
          pabrik.so.tgl_jatuh_tempo,
          pabrik.so.tgl_BPB,
          pabrik.so.tgl_dikirim,
          pabrik.so.kirim_langsung,
          pabrik.so.cara_kirim,
          pabrik.so.kode_kirim,
          pabrik.so.kode_jual,
          pabrik.so.status_kirim,
          pabrik.so.no_sjpabrik,
          pabrik.so.tgl_sjpabrik,
          pabrik.so.tgl_sjfax,
          pabrik.so.nota,
          pabrik.so.keterangan_batal,
          pabrik.so.fdo,
          pabrik.so.komplit,
          pabrik.so.fbm,
        ];
        await connection.query(quSO, value);
        if (pabrik.so.detail) {
          for (const detailSO of pabrik.so.detail) {
            const valueDetailSO = [
              kodeSOPabrik,
              detailSO.id_so,
              detailSO.kode_item,
              detailSO.diskripsi,
              detailSO.satuan,
              detailSO.qty,
              detailSO.sat_std,
              detailSO.qty_std,
              detailSO.qty_sisa,
              detailSO.qty_sisa_po,
              detailSO.kode_mu,
              detailSO.kurs,
              detailSO.kurs_pajak,
              detailSO.harga_mu,
              detailSO.diskon,
              detailSO.diskon_mu,
              detailSO.potongan_mu,
              detailSO.kode_pajak,
              detailSO.pajak,
              detailSO.include,
              detailSO.pajak_mu,
              detailSO.jumlah_mu,
              detailSO.jumlah_rp,
              detailSO.berat,
              detailSO.kode_dept,
              detailSO.kode_kerja,
              detailSO.qty_batal,
              detailSO.kode_fpb,
              detailSO.id_fpb,
              detailSO.kode_fpac,
              detailSO.id_fpac,
            ];
            await connection.query(quSODetail, valueDetailSO);
          }
        }
        if (pabrik.so.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.so.audit, connection, uCodeAudit[0]['@pUcode'], kodeSOPabrik);
        }
      }
      if (pabrik.spm) {
        const quSPM = `INSERT INTO tb_m_do ( kode_do, no_do, tgl_do, tgl_kirim, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual, keterangan_batal, nota, fdo ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailSPM = `INSERT INTO tb_d_do ( kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSPMPabrik] = await getSp_GenerateUcode(body.entitas, 'DO');
        kodeSPMPabrik = pUcodeSPMPabrik[0]['@pUcode'];
        const valueSPM = [
          kodeSPMPabrik,
          pabrik.spm.no_do,
          pabrik.spm.tgl_do,
          pabrik.spm.tgl_kirim,
          pabrik.spm.kode_cust,
          pabrik.spm.alamat_kirim,
          pabrik.spm.via,
          pabrik.spm.fob,
          pabrik.spm.pengemudi,
          pabrik.spm.nopol,
          pabrik.spm.total_berat,
          pabrik.spm.keterangan,
          pabrik.spm.status,
          pabrik.spm.userid,
          pabrik.spm.tgl_update,
          pabrik.spm.kode_gudang,
          pabrik.spm.kode_kirim,
          pabrik.spm.kode_jual,
          pabrik.spm.keterangan_batal,
          pabrik.spm.nota,
          pabrik.spm.fdo,
        ];
        await connection.query(quSPM, valueSPM);
        if (pabrik.spm.detail) {
          for (const detailSPM of pabrik.spm.detail) {
            const valueDetailSPM = [
              kodeSPMPabrik,
              detailSPM.id_do,
              kodeSOPabrik,
              detailSPM.id_so,
              detailSPM.kode_item,
              detailSPM.diskripsi,
              detailSPM.satuan,
              detailSPM.qty,
              detailSPM.sat_std,
              detailSPM.qty_std,
              detailSPM.qty_sisa,
              detailSPM.kode_mu,
              detailSPM.kurs,
              detailSPM.kurs_pajak,
              detailSPM.harga_mu,
              detailSPM.diskon,
              detailSPM.diskon_mu,
              detailSPM.potongan_mu,
              detailSPM.kode_pajak,
              detailSPM.pajak,
              detailSPM.include,
              detailSPM.pajak_mu,
              detailSPM.jumlah_mu,
              detailSPM.jumlah_rp,
              detailSPM.berat,
              detailSPM.kode_dept,
              detailSPM.kode_kerja,
              detailSPM.qty_batal,
            ];
            await connection.query(quDetailSPM, valueDetailSPM);
          }
        }
        if (pabrik.spm.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.spm.audit, connection, uCodeAudit[0]['@pUcode'], kodeSPMPabrik);
        }
      }
      if (pabrik.sj) {
        const quSJ = `INSERT INTO tb_m_sj ( kode_sj, no_sj, tgl_sj, no_reff, kode_gudang, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, dokumen, kode_jual, kirim, nota, fdo, tgl_trxsj, cetak_tunai ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSJDetail = `INSERT INTO tb_d_sj ( kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak, harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu, no_kontrak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSJPabrik] = await getSp_GenerateUcode(body.entitas, 'SJ');
        kodeSJPabrik = pUcodeSJPabrik[0]['@pUcode'];
        const valueSJ = [
          kodeSJPabrik,
          pabrik.sj.no_sj,
          pabrik.sj.tgl_sj,
          pabrik.sj.no_reff,
          pabrik.sj.kode_gudang,
          pabrik.sj.kode_cust,
          pabrik.sj.alamat_kirim,
          pabrik.sj.via,
          pabrik.sj.fob,
          pabrik.sj.pengemudi,
          pabrik.sj.nopol,
          pabrik.sj.total_rp,
          pabrik.sj.total_diskon_rp,
          pabrik.sj.total_pajak_rp,
          pabrik.sj.netto_rp,
          pabrik.sj.total_berat,
          pabrik.sj.keterangan,
          pabrik.sj.status,
          pabrik.sj.userid,
          pabrik.sj.tgl_update,
          pabrik.sj.dokumen,
          pabrik.sj.kode_jual,
          pabrik.sj.kirim,
          pabrik.sj.nota,
          pabrik.sj.fdo,
          pabrik.sj.tgl_trxsj,
          pabrik.sj.cetak_tunai,
        ];

        await connection.query(quSJ, valueSJ);
        if (pabrik.sj.detail) {
          for (const detailSJ of pabrik.sj.detail) {
            const valueDetailSJ = [
              kodeSJPabrik,
              detailSJ.id_sj,
              kodeSPMPabrik,
              detailSJ.id_do,
              kodeSOPabrik,
              detailSJ.id_so,
              detailSJ.kode_item,
              detailSJ.diskripsi,
              detailSJ.satuan,
              detailSJ.qty,
              detailSJ.sat_std,
              detailSJ.qty_std,
              detailSJ.qty_sisa,
              detailSJ.qty_retur,
              detailSJ.kode_mu,
              detailSJ.kurs,
              detailSJ.kurs_pajak,
              detailSJ.harga_mu,
              detailSJ.hpp,
              detailSJ.diskon,
              detailSJ.diskon_mu,
              detailSJ.potongan_mu,
              detailSJ.kode_pajak,
              detailSJ.pajak,
              detailSJ.include,
              detailSJ.pajak_mu,
              detailSJ.jumlah_mu,
              detailSJ.jumlah_rp,
              detailSJ.kode_dept,
              detailSJ.kode_kerja,
              detailSJ.diskon_dok_mu,
              detailSJ.kirim_mu,
              detailSJ.no_kontrak,
              detailSJ.no_mbref,
            ];
            await connection.query(quSJDetail, valueDetailSJ);
          }
        }
        if (pabrik.sj.jurnal) {
          await jurnalOtomatis(pabrik.sj.jurnal, connection, kodeSJPabrik, 'SJ PABRIK');
        }
        if (pabrik.sj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.sj.audit, connection, uCodeAudit[0]['@pUcode'], kodeSJPabrik);
        }
      }
      if (pabrik.fj) {
        const quFJ = `INSERT INTO tb_m_fj ( kode_fj, no_fj, tgl_fj, tgl_buku, no_reff, kode_sales, kode_cust, kode_akun_piutang, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, uang_Muka_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, dokumen, beban_antar_cabang, kode_tagih, kode_penjual, bd, bayar_mu, tunai, debet, debet_tunai, kredit, kredit_dp, kredit_diskon, kredit_bp, kredit_biaya, voucher, bulat, kode_mk, retur, tum, kode_tum, koreksi, referal, kode_jual, approval, apptime, fdo, komplit, fbm, klaim, tgl_trxfj, nama_om, nama_spv, tgl_limpahan, sales_penjual, cetak_tunai, kode_termin_cetak_fj ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailFJ = `INSERT INTO tb_d_fj ( kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, hpp, bonus, id_bonus ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeFJPabrik] = await getSp_GenerateUcode(body.entitas, 'FJ');
        kodeFJPabrik = pUcodeFJPabrik[0]['@pUcode'];
        const valueFJ = [
          kodeFJPabrik,
          pabrik.fj.no_fj,
          pabrik.fj.tgl_fj,
          pabrik.fj.tgl_buku,
          pabrik.fj.no_reff,
          pabrik.fj.kode_sales,
          pabrik.fj.kode_cust,
          pabrik.fj.kode_akun_piutang,
          pabrik.fj.tgl_kirim,
          pabrik.fj.alamat_kirim,
          pabrik.fj.via,
          pabrik.fj.fob,
          pabrik.fj.kode_termin,
          pabrik.fj.kode_mu,
          pabrik.fj.kurs,
          pabrik.fj.kurs_pajak,
          pabrik.fj.kena_pajak,
          pabrik.fj.no_faktur_pajak,
          pabrik.fj.diskon_dok,
          pabrik.fj.total_mu,
          pabrik.fj.diskon_dok_mu,
          pabrik.fj.total_diskon_mu,
          pabrik.fj.total_pajak_mu,
          pabrik.fj.kirim_mu,
          pabrik.fj.netto_mu,
          pabrik.fj.uang_Muka_mu,
          pabrik.fj.memo_mu,
          pabrik.fj.lunas_mu,
          pabrik.fj.memo_pajak,
          pabrik.fj.lunas_pajak,
          pabrik.fj.total_rp,
          pabrik.fj.diskon_dok_rp,
          pabrik.fj.total_diskon_rp,
          pabrik.fj.total_pajak_rp,
          pabrik.fj.kirim_rp,
          pabrik.fj.netto_rp,
          pabrik.fj.total_berat,
          pabrik.fj.kode_akun_kirim,
          pabrik.fj.kode_akun_diskon_termin,
          pabrik.fj.kode_akun_diskon_dok,
          pabrik.fj.keterangan,
          pabrik.fj.status,
          pabrik.fj.userid,
          pabrik.fj.tgl_update,
          pabrik.fj.dokumen,
          pabrik.fj.beban_antar_cabang,
          pabrik.fj.kode_tagih,
          pabrik.fj.kode_penjual,
          pabrik.fj.bd,
          pabrik.fj.bayar_mu,
          pabrik.fj.tunai,
          pabrik.fj.debet,
          pabrik.fj.debet_tunai,
          pabrik.fj.kredit,
          pabrik.fj.kredit_dp,
          pabrik.fj.kredit_diskon,
          pabrik.fj.kredit_bp,
          pabrik.fj.kredit_biaya,
          pabrik.fj.voucher,
          pabrik.fj.bulat,
          pabrik.fj.kode_mk,
          pabrik.fj.retur,
          pabrik.fj.tum,
          pabrik.fj.kode_tum,
          pabrik.fj.koreksi,
          pabrik.fj.referal,
          pabrik.fj.kode_jual,
          pabrik.fj.approval,
          pabrik.fj.apptime,
          pabrik.fj.fdo,
          pabrik.fj.komplit,
          pabrik.fj.fbm,
          pabrik.fj.klaim,
          pabrik.fj.tgl_trxfj,
          pabrik.fj.nama_om,
          pabrik.fj.nama_spv,
          pabrik.fj.tgl_limpahan,
          pabrik.fj.sales_penjual,
          pabrik.fj.cetak_tunai,
          pabrik.fj.kode_termin_cetak_fj,
        ];
        await connection.query(quFJ, valueFJ);
        if (pabrik.fj.detail) {
          for (const detailFJ of pabrik.fj.detail) {
            const valueDetail = [
              kodeFJPabrik,
              detailFJ.id_fj,
              kodeSJPabrik,
              detailFJ.id_sj,
              kodeSPMPabrik,
              detailFJ.id_do,
              kodeSOPabrik,
              detailFJ.id_so,
              detailFJ.kode_item,
              detailFJ.diskripsi,
              detailFJ.satuan,
              detailFJ.qty,
              detailFJ.sat_std,
              detailFJ.qty_std,
              detailFJ.qty_sisa,
              detailFJ.kode_mu,
              detailFJ.kurs,
              detailFJ.kurs_pajak,
              detailFJ.harga_mu,
              detailFJ.diskon,
              detailFJ.diskon_mu,
              detailFJ.potongan_mu,
              detailFJ.kode_pajak,
              detailFJ.pajak,
              detailFJ.include,
              detailFJ.pajak_mu,
              detailFJ.jumlah_mu,
              detailFJ.jumlah_rp,
              detailFJ.berat,
              detailFJ.kode_dept,
              detailFJ.kode_kerja,
              detailFJ.hpp,
              detailFJ.bonus,
              detailFJ.id_bonus,
            ];

            await connection.query(quDetailFJ, valueDetail);
          }
        }
        if (pabrik.fj.jurnal) {
          await jurnalOtomatis(pabrik.fj.jurnal, connection, kodeFJPabrik, 'FJ PABRIK');
        }
        if (pabrik.fj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.fj.audit, connection, uCodeAudit[0]['@pUcode'], kodeFJPabrik);
        }
      }
    }
    const data = {
      kodeMBUtuh: kodeMBUtuh,
      kodeMBPatah: kodeMBPatah,
      kodeSOPabrik: kodeSOPabrik,
      kodeSPMPabrik: kodeSPMPabrik,
      kodeSJPabrik: kodeSJPabrik,
      kodeFJPabrik: kodeFJPabrik,
    };
    return data;
  } catch (error) {
    throw new Error(error);
  }
};
const postApprovalFBMMKL = async (connection, body) => {
  let kodeTTBPatah;
  let kodeFJUtuh;
  let kodeTTBPabrik;
  let kodeSOPabrik;
  let kodeSPMPabrik;
  let kodeSJPabrik;
  let kodeFJPabrik;
  const { utuh, pabrik, patah } = body;
  try {
    if (patah) {
      if (patah.ttb) {
        const quTTB = `INSERT INTO tb_m_ttb ( kode_ttb, no_ttb, tgl_ttb, tgl_buku, no_reff, dokumen, kode_gudang, kode_cust, via, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, status, userid, tgl_update, kode_jual, alasan, jenis_ttb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailTTB = `INSERT INTO tb_d_ttb ( kode_ttb, id_ttb, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, hpp, qty_sisa_lkb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [kodeTTB] = await getSp_GenerateUcode(body.entitas, 'TB');
        kodeTTBPatah = kodeTTB[0]['@pUcode'];

        const valueTTB = [
          kodeTTBPatah,
          patah.ttb.no_ttb,
          patah.ttb.tgl_ttb,
          patah.ttb.tgl_buku,
          patah.ttb.no_reff,
          patah.ttb.dokumen,
          patah.ttb.kode_gudang,
          patah.ttb.kode_cust,
          patah.ttb.via,
          patah.ttb.pengemudi,
          patah.ttb.nopol,
          patah.ttb.total_rp,
          patah.ttb.total_diskon_rp,
          patah.ttb.total_pajak_rp,
          patah.ttb.netto_rp,
          patah.ttb.keterangan,
          patah.ttb.status,
          patah.ttb.userid,
          patah.ttb.tgl_update,
          patah.ttb.kode_jual,
          patah.ttb.alasan,
          patah.ttb.jenis_ttb,
        ];
        await connection.query(quTTB, valueTTB);
        if (patah.ttb.detail) {
          for (const detailTTB of patah.ttb.detail) {
            const valueDetailTTB = [
              kodeTTBPatah,
              detailTTB.id_ttb,
              detailTTB.kode_sj,
              detailTTB.id_sj,
              detailTTB.kode_do,
              detailTTB.id_do,
              detailTTB.kode_so,
              detailTTB.id_so,
              detailTTB.kode_item,
              detailTTB.diskripsi,
              detailTTB.satuan,
              detailTTB.qty,
              detailTTB.sat_std,
              detailTTB.qty_std,
              detailTTB.qty_sisa,
              detailTTB.kode_mu,
              detailTTB.kurs,
              detailTTB.kurs_pajak,
              detailTTB.harga_mu,
              detailTTB.diskon,
              detailTTB.diskon_mu,
              detailTTB.potongan_mu,
              detailTTB.kode_pajak,
              detailTTB.pajak,
              detailTTB.include,
              detailTTB.pajak_mu,
              detailTTB.jumlah_mu,
              detailTTB.jumlah_rp,
              detailTTB.ket,
              detailTTB.kode_dept,
              detailTTB.kode_kerja,
              detailTTB.hpp,
              detailTTB.qty_sisa_lkb,
            ];
            await connection.query(quDetailTTB, valueDetailTTB);
          }
        }
        if (patah.ttb.jurnal) {
          await jurnalOtomatis(patah.ttb.jurnal, connection, kodeTTBPatah, 'TTB PATAH');
        }
        if (patah.ttb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(patah.ttb.audit, connection, uCodeAudit[0]['@pUcode'], kodeTTBPatah);
        }
      }
    }

    if (pabrik) {
      if (pabrik.ttb) {
        const quTTB = `INSERT INTO tb_m_ttb ( kode_ttb, no_ttb, tgl_ttb, tgl_buku, no_reff, dokumen, kode_gudang, kode_cust, via, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, status, userid, tgl_update, kode_jual, alasan, jenis_ttb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailTTB = `INSERT INTO tb_d_ttb ( kode_ttb, id_ttb, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, hpp, qty_sisa_lkb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [kodeTTBPabrikRes] = await getSp_GenerateUcode(body.entitas, 'TB');
        kodeTTBPabrik = kodeTTBPabrikRes[0]['@pUcode'];

        const valueTTB = [
          kodeTTBPabrik,
          pabrik.ttb.no_ttb,
          pabrik.ttb.tgl_ttb,
          pabrik.ttb.tgl_buku,
          pabrik.ttb.no_reff,
          pabrik.ttb.dokumen,
          pabrik.ttb.kode_gudang,
          pabrik.ttb.kode_cust,
          pabrik.ttb.via,
          pabrik.ttb.pengemudi,
          pabrik.ttb.nopol,
          pabrik.ttb.total_rp,
          pabrik.ttb.total_diskon_rp,
          pabrik.ttb.total_pajak_rp,
          pabrik.ttb.netto_rp,
          pabrik.ttb.keterangan,
          pabrik.ttb.status,
          pabrik.ttb.userid,
          pabrik.ttb.tgl_update,
          pabrik.ttb.kode_jual,
          pabrik.ttb.alasan,
          pabrik.ttb.jenis_ttb,
        ];

        await connection.query(quTTB, valueTTB);
        if (pabrik.ttb.detail) {
          for (const detailTTBPabrik of pabrik.ttb.detail) {
            const valuePabrik = [
              kodeTTBPabrik,
              detailTTBPabrik.id_ttb,
              detailTTBPabrik.kode_sj,
              detailTTBPabrik.id_sj,
              detailTTBPabrik.kode_do,
              detailTTBPabrik.id_do,
              detailTTBPabrik.kode_so,
              detailTTBPabrik.id_so,
              detailTTBPabrik.kode_item,
              detailTTBPabrik.diskripsi,
              detailTTBPabrik.satuan,
              detailTTBPabrik.qty,
              detailTTBPabrik.sat_std,
              detailTTBPabrik.qty_std,
              detailTTBPabrik.qty_sisa,
              detailTTBPabrik.kode_mu,
              detailTTBPabrik.kurs,
              detailTTBPabrik.kurs_pajak,
              detailTTBPabrik.harga_mu,
              detailTTBPabrik.diskon,
              detailTTBPabrik.diskon_mu,
              detailTTBPabrik.potongan_mu,
              detailTTBPabrik.kode_pajak,
              detailTTBPabrik.pajak,
              detailTTBPabrik.include,
              detailTTBPabrik.pajak_mu,
              detailTTBPabrik.jumlah_mu,
              detailTTBPabrik.jumlah_rp,
              detailTTBPabrik.ket,
              detailTTBPabrik.kode_dept,
              detailTTBPabrik.kode_kerja,
              detailTTBPabrik.hpp,
              detailTTBPabrik.qty_sisa_lkb,
            ];
            await connection.query(quDetailTTB, valuePabrik);
          }
        }
        if (pabrik.ttb.jurnal) {
          await jurnalOtomatis(pabrik.ttb.jurnal, connection, kodeTTBPabrik, 'TTB PATAH');
        }
        if (pabrik.ttb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.ttb.audit, connection, uCodeAudit[0]['@pUcode'], kodeTTBPabrik);
        }
      }
      if (pabrik.so) {
        const quSO = `INSERT INTO tb_m_so ( kode_so, no_so, tgl_so, no_reff, kode_sales, kode_cust, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, tutup, keterangan, status, approval, tgl_approval, userid, tgl_update, tgl_jatuh_tempo, tgl_BPB, tgl_dikirim, kirim_langsung, cara_kirim, kode_kirim, kode_jual, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota, keterangan_batal, fdo, komplit, fbm ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSODetail = `INSERT INTO tb_d_so ( kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_sisa_po, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal, kode_fpb, id_fpb, kode_fpac, id_fpac ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodePabrik] = await getSp_GenerateUcode(body.entitas, 'SO');
        kodeSOPabrik = pUcodePabrik[0]['@pUcode'];
        const value = [
          kodeSOPabrik,
          pabrik.so.no_so,
          pabrik.so.tgl_so,
          pabrik.so.no_reff,
          pabrik.so.kode_sales,
          pabrik.so.kode_cust,
          pabrik.so.alamat_kirim,
          pabrik.so.via,
          pabrik.so.fob,
          pabrik.so.kode_termin,
          pabrik.so.kode_mu,
          pabrik.so.kurs,
          pabrik.so.kurs_pajak,
          pabrik.so.kena_pajak,
          pabrik.so.diskon_dok,
          pabrik.so.total_mu,
          pabrik.so.diskon_dok_mu,
          pabrik.so.total_diskon_mu,
          pabrik.so.total_pajak_mu,
          pabrik.so.kirim_mu,
          pabrik.so.netto_mu,
          pabrik.so.total_rp,
          pabrik.so.diskon_dok_rp,
          pabrik.so.total_diskon_rp,
          pabrik.so.total_pajak_rp,
          pabrik.so.kirim_rp,
          pabrik.so.netto_rp,
          pabrik.so.total_berat,
          pabrik.so.tutup,
          pabrik.so.keterangan,
          pabrik.so.status,
          pabrik.so.approval,
          pabrik.so.tgl_approval,
          pabrik.so.userid,
          pabrik.so.tgl_update,
          pabrik.so.tgl_jatuh_tempo,
          pabrik.so.tgl_BPB,
          pabrik.so.tgl_dikirim,
          pabrik.so.kirim_langsung,
          pabrik.so.cara_kirim,
          pabrik.so.kode_kirim,
          pabrik.so.kode_jual,
          pabrik.so.status_kirim,
          pabrik.so.no_sjpabrik,
          pabrik.so.tgl_sjpabrik,
          pabrik.so.tgl_sjfax,
          pabrik.so.nota,
          pabrik.so.keterangan_batal,
          pabrik.so.fdo,
          pabrik.so.komplit,
          pabrik.so.fbm,
        ];
        await connection.query(quSO, value);
        if (pabrik.so.detail) {
          for (const detailSO of pabrik.so.detail) {
            const valueDetailSO = [
              kodeSOPabrik,
              detailSO.id_so,
              detailSO.kode_item,
              detailSO.diskripsi,
              detailSO.satuan,
              detailSO.qty,
              detailSO.sat_std,
              detailSO.qty_std,
              detailSO.qty_sisa,
              detailSO.qty_sisa_po,
              detailSO.kode_mu,
              detailSO.kurs,
              detailSO.kurs_pajak,
              detailSO.harga_mu,
              detailSO.diskon,
              detailSO.diskon_mu,
              detailSO.potongan_mu,
              detailSO.kode_pajak,
              detailSO.pajak,
              detailSO.include,
              detailSO.pajak_mu,
              detailSO.jumlah_mu,
              detailSO.jumlah_rp,
              detailSO.berat,
              detailSO.kode_dept,
              detailSO.kode_kerja,
              detailSO.qty_batal,
              detailSO.kode_fpb,
              detailSO.id_fpb,
              detailSO.kode_fpac,
              detailSO.id_fpac,
            ];
            await connection.query(quSODetail, valueDetailSO);
          }
        }
        if (pabrik.so.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.so.audit, connection, uCodeAudit[0]['@pUcode'], kodeSOPabrik);
        }
      }
      if (pabrik.spm) {
        const quSPM = `INSERT INTO tb_m_do ( kode_do, no_do, tgl_do, tgl_kirim, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual, keterangan_batal, nota, fdo ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailSPM = `INSERT INTO tb_d_do ( kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSPMPabrik] = await getSp_GenerateUcode(body.entitas, 'DO');
        kodeSPMPabrik = pUcodeSPMPabrik[0]['@pUcode'];
        const valueSPM = [
          kodeSPMPabrik,
          pabrik.spm.no_do,
          pabrik.spm.tgl_do,
          pabrik.spm.tgl_kirim,
          pabrik.spm.kode_cust,
          pabrik.spm.alamat_kirim,
          pabrik.spm.via,
          pabrik.spm.fob,
          pabrik.spm.pengemudi,
          pabrik.spm.nopol,
          pabrik.spm.total_berat,
          pabrik.spm.keterangan,
          pabrik.spm.status,
          pabrik.spm.userid,
          pabrik.spm.tgl_update,
          pabrik.spm.kode_gudang,
          pabrik.spm.kode_kirim,
          pabrik.spm.kode_jual,
          pabrik.spm.keterangan_batal,
          pabrik.spm.nota,
          pabrik.spm.fdo,
        ];
        await connection.query(quSPM, valueSPM);
        if (pabrik.spm.detail) {
          for (const detailSPM of pabrik.spm.detail) {
            const valueDetailSPM = [
              kodeSPMPabrik,
              detailSPM.id_do,
              kodeSOPabrik,
              detailSPM.id_so,
              detailSPM.kode_item,
              detailSPM.diskripsi,
              detailSPM.satuan,
              detailSPM.qty,
              detailSPM.sat_std,
              detailSPM.qty_std,
              detailSPM.qty_sisa,
              detailSPM.kode_mu,
              detailSPM.kurs,
              detailSPM.kurs_pajak,
              detailSPM.harga_mu,
              detailSPM.diskon,
              detailSPM.diskon_mu,
              detailSPM.potongan_mu,
              detailSPM.kode_pajak,
              detailSPM.pajak,
              detailSPM.include,
              detailSPM.pajak_mu,
              detailSPM.jumlah_mu,
              detailSPM.jumlah_rp,
              detailSPM.berat,
              detailSPM.kode_dept,
              detailSPM.kode_kerja,
              detailSPM.qty_batal,
            ];
            await connection.query(quDetailSPM, valueDetailSPM);
          }
        }
        if (pabrik.spm.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.spm.audit, connection, uCodeAudit[0]['@pUcode'], kodeSPMPabrik);
        }
      }
      if (pabrik.sj) {
        const quSJ = `INSERT INTO tb_m_sj ( kode_sj, no_sj, tgl_sj, no_reff, kode_gudang, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, dokumen, kode_jual, kirim, nota, fdo, tgl_trxsj, cetak_tunai ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSJDetail = `INSERT INTO tb_d_sj ( kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak, harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu, no_kontrak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSJPabrik] = await getSp_GenerateUcode(body.entitas, 'SJ');
        kodeSJPabrik = pUcodeSJPabrik[0]['@pUcode'];
        const valueSJ = [
          kodeSJPabrik,
          pabrik.sj.no_sj,
          pabrik.sj.tgl_sj,
          pabrik.sj.no_reff,
          pabrik.sj.kode_gudang,
          pabrik.sj.kode_cust,
          pabrik.sj.alamat_kirim,
          pabrik.sj.via,
          pabrik.sj.fob,
          pabrik.sj.pengemudi,
          pabrik.sj.nopol,
          pabrik.sj.total_rp,
          pabrik.sj.total_diskon_rp,
          pabrik.sj.total_pajak_rp,
          pabrik.sj.netto_rp,
          pabrik.sj.total_berat,
          pabrik.sj.keterangan,
          pabrik.sj.status,
          pabrik.sj.userid,
          pabrik.sj.tgl_update,
          pabrik.sj.dokumen,
          pabrik.sj.kode_jual,
          pabrik.sj.kirim,
          pabrik.sj.nota,
          pabrik.sj.fdo,
          pabrik.sj.tgl_trxsj,
          pabrik.sj.cetak_tunai,
        ];

        await connection.query(quSJ, valueSJ);
        if (pabrik.sj.detail) {
          for (const detailSJ of pabrik.sj.detail) {
            const valueDetailSJ = [
              kodeSJPabrik,
              detailSJ.id_sj,
              kodeSPMPabrik,
              detailSJ.id_do,
              kodeSOPabrik,
              detailSJ.id_so,
              detailSJ.kode_item,
              detailSJ.diskripsi,
              detailSJ.satuan,
              detailSJ.qty,
              detailSJ.sat_std,
              detailSJ.qty_std,
              detailSJ.qty_sisa,
              detailSJ.qty_retur,
              detailSJ.kode_mu,
              detailSJ.kurs,
              detailSJ.kurs_pajak,
              detailSJ.harga_mu,
              detailSJ.hpp,
              detailSJ.diskon,
              detailSJ.diskon_mu,
              detailSJ.potongan_mu,
              detailSJ.kode_pajak,
              detailSJ.pajak,
              detailSJ.include,
              detailSJ.pajak_mu,
              detailSJ.jumlah_mu,
              detailSJ.jumlah_rp,
              detailSJ.kode_dept,
              detailSJ.kode_kerja,
              detailSJ.diskon_dok_mu,
              detailSJ.kirim_mu,
              detailSJ.no_kontrak,
              detailSJ.no_mbref,
            ];
            await connection.query(quSJDetail, valueDetailSJ);
          }
        }
        if (pabrik.sj.jurnal) {
          await jurnalOtomatis(pabrik.sj.jurnal, connection, kodeSJPabrik, 'SJ PABRIK');
        }
        if (pabrik.sj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.sj.audit, connection, uCodeAudit[0]['@pUcode'], kodeSJPabrik);
        }
      }
      if (pabrik.fj) {
        const quFJ = `INSERT INTO tb_m_fj ( kode_fj, no_fj, tgl_fj, tgl_buku, no_reff, kode_sales, kode_cust, kode_akun_piutang, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, uang_Muka_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, dokumen, beban_antar_cabang, kode_tagih, kode_penjual, bd, bayar_mu, tunai, debet, debet_tunai, kredit, kredit_dp, kredit_diskon, kredit_bp, kredit_biaya, voucher, bulat, kode_mk, retur, tum, kode_tum, koreksi, referal, kode_jual, approval, apptime, fdo, komplit, fbm, klaim, tgl_trxfj, nama_om, nama_spv, tgl_limpahan, sales_penjual, cetak_tunai, kode_termin_cetak_fj ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailFJ = `INSERT INTO tb_d_fj ( kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, hpp, bonus, id_bonus ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeFJPabrik] = await getSp_GenerateUcode(body.entitas, 'FJ');
        kodeFJPabrik = pUcodeFJPabrik[0]['@pUcode'];
        const valueFJ = [
          kodeFJPabrik,
          pabrik.fj.no_fj,
          pabrik.fj.tgl_fj,
          pabrik.fj.tgl_buku,
          pabrik.fj.no_reff,
          pabrik.fj.kode_sales,
          pabrik.fj.kode_cust,
          pabrik.fj.kode_akun_piutang,
          pabrik.fj.tgl_kirim,
          pabrik.fj.alamat_kirim,
          pabrik.fj.via,
          pabrik.fj.fob,
          pabrik.fj.kode_termin,
          pabrik.fj.kode_mu,
          pabrik.fj.kurs,
          pabrik.fj.kurs_pajak,
          pabrik.fj.kena_pajak,
          pabrik.fj.no_faktur_pajak,
          pabrik.fj.diskon_dok,
          pabrik.fj.total_mu,
          pabrik.fj.diskon_dok_mu,
          pabrik.fj.total_diskon_mu,
          pabrik.fj.total_pajak_mu,
          pabrik.fj.kirim_mu,
          pabrik.fj.netto_mu,
          pabrik.fj.uang_Muka_mu,
          pabrik.fj.memo_mu,
          pabrik.fj.lunas_mu,
          pabrik.fj.memo_pajak,
          pabrik.fj.lunas_pajak,
          pabrik.fj.total_rp,
          pabrik.fj.diskon_dok_rp,
          pabrik.fj.total_diskon_rp,
          pabrik.fj.total_pajak_rp,
          pabrik.fj.kirim_rp,
          pabrik.fj.netto_rp,
          pabrik.fj.total_berat,
          pabrik.fj.kode_akun_kirim,
          pabrik.fj.kode_akun_diskon_termin,
          pabrik.fj.kode_akun_diskon_dok,
          pabrik.fj.keterangan,
          pabrik.fj.status,
          pabrik.fj.userid,
          pabrik.fj.tgl_update,
          pabrik.fj.dokumen,
          pabrik.fj.beban_antar_cabang,
          pabrik.fj.kode_tagih,
          pabrik.fj.kode_penjual,
          pabrik.fj.bd,
          pabrik.fj.bayar_mu,
          pabrik.fj.tunai,
          pabrik.fj.debet,
          pabrik.fj.debet_tunai,
          pabrik.fj.kredit,
          pabrik.fj.kredit_dp,
          pabrik.fj.kredit_diskon,
          pabrik.fj.kredit_bp,
          pabrik.fj.kredit_biaya,
          pabrik.fj.voucher,
          pabrik.fj.bulat,
          pabrik.fj.kode_mk,
          pabrik.fj.retur,
          pabrik.fj.tum,
          pabrik.fj.kode_tum,
          pabrik.fj.koreksi,
          pabrik.fj.referal,
          pabrik.fj.kode_jual,
          pabrik.fj.approval,
          pabrik.fj.apptime,
          pabrik.fj.fdo,
          pabrik.fj.komplit,
          pabrik.fj.fbm,
          pabrik.fj.klaim,
          pabrik.fj.tgl_trxfj,
          pabrik.fj.nama_om,
          pabrik.fj.nama_spv,
          pabrik.fj.tgl_limpahan,
          pabrik.fj.sales_penjual,
          pabrik.fj.cetak_tunai,
          pabrik.fj.kode_termin_cetak_fj,
        ];
        await connection.query(quFJ, valueFJ);
        if (pabrik.fj.detail) {
          for (const detailFJ of pabrik.fj.detail) {
            const valueDetail = [
              kodeFJPabrik,
              detailFJ.id_fj,
              kodeSJPabrik,
              detailFJ.id_sj,
              kodeSPMPabrik,
              detailFJ.id_do,
              kodeSOPabrik,
              detailFJ.id_so,
              detailFJ.kode_item,
              detailFJ.diskripsi,
              detailFJ.satuan,
              detailFJ.qty,
              detailFJ.sat_std,
              detailFJ.qty_std,
              detailFJ.qty_sisa,
              detailFJ.kode_mu,
              detailFJ.kurs,
              detailFJ.kurs_pajak,
              detailFJ.harga_mu,
              detailFJ.diskon,
              detailFJ.diskon_mu,
              detailFJ.potongan_mu,
              detailFJ.kode_pajak,
              detailFJ.pajak,
              detailFJ.include,
              detailFJ.pajak_mu,
              detailFJ.jumlah_mu,
              detailFJ.jumlah_rp,
              detailFJ.berat,
              detailFJ.kode_dept,
              detailFJ.kode_kerja,
              detailFJ.hpp,
              detailFJ.bonus,
              detailFJ.id_bonus,
            ];

            await connection.query(quDetailFJ, valueDetail);
          }
        }
        if (pabrik.fj.jurnal) {
          await jurnalOtomatis(pabrik.fj.jurnal, connection, kodeFJPabrik, 'FJ PABRIK');
        }
        if (pabrik.fj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.fj.audit, connection, uCodeAudit[0]['@pUcode'], kodeFJPabrik);
        }
      }
    }
    if (utuh) {
      if (utuh.fj) {
        const quFJ = `INSERT INTO tb_m_fj ( kode_fj, no_fj, tgl_fj, tgl_buku, no_reff, kode_sales, kode_cust, kode_akun_piutang, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, uang_Muka_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, dokumen, beban_antar_cabang, kode_tagih, kode_penjual, bd, bayar_mu, tunai, debet, debet_tunai, kredit, kredit_dp, kredit_diskon, kredit_bp, kredit_biaya, voucher, bulat, kode_mk, retur, tum, kode_tum, koreksi, referal, kode_jual, approval, apptime, fdo, komplit, fbm, klaim, tgl_trxfj, nama_om, nama_spv, tgl_limpahan, sales_penjual, cetak_tunai, kode_termin_cetak_fj ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailFJ = `INSERT INTO tb_d_fj ( kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, hpp, bonus, id_bonus ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeFJPabrik] = await getSp_GenerateUcode(body.entitas, 'FJ');
        kodeFJUtuh = pUcodeFJPabrik[0]['@pUcode'];
        const valueFJ = [
          kodeFJUtuh,
          utuh.fj.no_fj,
          utuh.fj.tgl_fj,
          utuh.fj.tgl_buku,
          utuh.fj.no_reff,
          utuh.fj.kode_sales,
          utuh.fj.kode_cust,
          utuh.fj.kode_akun_piutang,
          utuh.fj.tgl_kirim,
          utuh.fj.alamat_kirim,
          utuh.fj.via,
          utuh.fj.fob,
          utuh.fj.kode_termin,
          utuh.fj.kode_mu,
          utuh.fj.kurs,
          utuh.fj.kurs_pajak,
          utuh.fj.kena_pajak,
          utuh.fj.no_faktur_pajak,
          utuh.fj.diskon_dok,
          utuh.fj.total_mu,
          utuh.fj.diskon_dok_mu,
          utuh.fj.total_diskon_mu,
          utuh.fj.total_pajak_mu,
          utuh.fj.kirim_mu,
          utuh.fj.netto_mu,
          utuh.fj.uang_Muka_mu,
          utuh.fj.memo_mu,
          utuh.fj.lunas_mu,
          utuh.fj.memo_pajak,
          utuh.fj.lunas_pajak,
          utuh.fj.total_rp,
          utuh.fj.diskon_dok_rp,
          utuh.fj.total_diskon_rp,
          utuh.fj.total_pajak_rp,
          utuh.fj.kirim_rp,
          utuh.fj.netto_rp,
          utuh.fj.total_berat,
          utuh.fj.kode_akun_kirim,
          utuh.fj.kode_akun_diskon_termin,
          utuh.fj.kode_akun_diskon_dok,
          utuh.fj.keterangan,
          utuh.fj.status,
          utuh.fj.userid,
          utuh.fj.tgl_update,
          utuh.fj.dokumen,
          utuh.fj.beban_antar_cabang,
          utuh.fj.kode_tagih,
          utuh.fj.kode_penjual,
          utuh.fj.bd,
          utuh.fj.bayar_mu,
          utuh.fj.tunai,
          utuh.fj.debet,
          utuh.fj.debet_tunai,
          utuh.fj.kredit,
          utuh.fj.kredit_dp,
          utuh.fj.kredit_diskon,
          utuh.fj.kredit_bp,
          utuh.fj.kredit_biaya,
          utuh.fj.voucher,
          utuh.fj.bulat,
          utuh.fj.kode_mk,
          utuh.fj.retur,
          utuh.fj.tum,
          utuh.fj.kode_tum,
          utuh.fj.koreksi,
          utuh.fj.referal,
          utuh.fj.kode_jual,
          utuh.fj.approval,
          utuh.fj.apptime,
          utuh.fj.fdo,
          utuh.fj.komplit,
          utuh.fj.fbm,
          utuh.fj.klaim,
          utuh.fj.tgl_trxfj,
          utuh.fj.nama_om,
          utuh.fj.nama_spv,
          utuh.fj.tgl_limpahan,
          utuh.fj.sales_penjual,
          utuh.fj.cetak_tunai,
          utuh.fj.kode_termin_cetak_fj,
        ];
        await connection.query(quFJ, valueFJ);
        if (utuh.fj.detail) {
          for (const detailFJ of utuh.fj.detail) {
            const valueDetail = [
              kodeFJUtuh,
              detailFJ.id_fj,
              kodeSJPabrik,
              detailFJ.id_sj,
              kodeSPMPabrik,
              detailFJ.id_do,
              kodeSOPabrik,
              detailFJ.id_so,
              detailFJ.kode_item,
              detailFJ.diskripsi,
              detailFJ.satuan,
              detailFJ.qty,
              detailFJ.sat_std,
              detailFJ.qty_std,
              detailFJ.qty_sisa,
              detailFJ.kode_mu,
              detailFJ.kurs,
              detailFJ.kurs_pajak,
              detailFJ.harga_mu,
              detailFJ.diskon,
              detailFJ.diskon_mu,
              detailFJ.potongan_mu,
              detailFJ.kode_pajak,
              detailFJ.pajak,
              detailFJ.include,
              detailFJ.pajak_mu,
              detailFJ.jumlah_mu,
              detailFJ.jumlah_rp,
              detailFJ.berat,
              detailFJ.kode_dept,
              detailFJ.kode_kerja,
              detailFJ.hpp,
              detailFJ.bonus,
              detailFJ.id_bonus,
            ];

            await connection.query(quDetailFJ, valueDetail);
          }
        }
        if (utuh.fj.jurnal) {
          await jurnalOtomatis(utuh.fj.jurnal, connection, kodeFJUtuh, 'FJ PABRIK');
        }
        if (utuh.fj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(utuh.fj.audit, connection, uCodeAudit[0]['@pUcode'], kodeFJUtuh);
        }
      }
    }
    const data = {
      kodeTTBPatah: kodeTTBPatah,
      kodeFJUtuh: kodeFJUtuh,
      kodeTTBPabrik: kodeTTBPabrik,
      kodeSOPabrik: kodeSOPabrik,
      kodeSPMPabrik: kodeSPMPabrik,
      kodeSJPabrik: kodeSJPabrik,
      kodeFJPabrik: kodeFJPabrik,
    };
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

const postApprovalFBMKG = async (connection, body) => {
  let kodeMBPatah;
  let kodeMBUtuh;
  let kodeSOPabrik;
  let kodeSPMPabrik;
  let kodeSJPabrik;
  let kodeFJPabrik;
  let kodeSOExpedisi;
  let kodeSPMExpedisi;
  let kodeSJExpedisi;
  let kodeFJExpedisi;
  const { utuh, patah, pabrik, expedisi } = body;
  try {
    const quMB = `INSERT INTO tb_m_mb ( kode_mb, no_mb, tgl_mb, tgl_valuta, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, status, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak, status_export, kode_gudang_cabang, nama_gudang_cabang, fdo, fbm ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDetailMB = `INSERT INTO tb_d_mb ( kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, berat, hpp, no_kontrak, kode_fpb, id_fpb, export, no_refkontrak, fbm_id_so, fbm_kode_so, nota, berat_cetak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    if (utuh) {
      if (utuh.mb) {
        const [pUcodeMBUtuh] = await getSp_GenerateUcode(body.entitas, 'MB');
        kodeMBUtuh = pUcodeMBUtuh[0]['@pUcode'];
        const valueMB = [
          kodeMBUtuh,
          utuh.mb.no_mb,
          utuh.mb.tgl_mb,
          utuh.mb.tgl_valuta,
          utuh.mb.kode_gudang,
          utuh.mb.kode_tujuan,
          utuh.mb.netto_rp,
          utuh.mb.total_berat,
          utuh.mb.keterangan,
          utuh.mb.status,
          utuh.mb.userid,
          utuh.mb.tgl_update,
          utuh.mb.persediaan,
          utuh.mb.no_reff,
          utuh.mb.kode_supp,
          utuh.mb.kode_cust,
          utuh.mb.nopol,
          utuh.mb.via,
          utuh.mb.alamat_kirim,
          utuh.mb.kontrak,
          utuh.mb.status_export,
          utuh.mb.kode_gudang_cabang,
          utuh.mb.nama_gudang_cabang,
          utuh.mb.fdo,
          utuh.mb.fbm,
        ];
        await connection.query(quMB, valueMB);
        if (utuh.mb.detail) {
          for (const detailMB of utuh.mb.detail) {
            const valueDetailMB = [
              kodeMBUtuh,
              detailMB.id_mb,
              detailMB.kode_pmb,
              detailMB.id_pmb,
              detailMB.kode_item,
              detailMB.satuan,
              detailMB.qty,
              detailMB.sat_std,
              detailMB.qty_std,
              detailMB.harga_rp,
              detailMB.jumlah_rp,
              detailMB.berat,
              detailMB.hpp,
              detailMB.no_kontrak,
              detailMB.kode_fpb,
              detailMB.id_fpb,
              detailMB.export,
              detailMB.no_refkontrak,
              detailMB.fbm_id_so,
              detailMB.fbm_kode_so,
              detailMB.nota,
              detailMB.berat_cetak,
              detailMB.no_mbref,
            ];
            await connection.query(quDetailMB, valueDetailMB);
          }
        }
        if (utuh.mb.jurnal) {
          await jurnalOtomatis(utuh.mb.jurnal, connection, kodeMBUtuh, 'MB UTUH');
        }
        if (utuh.mb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(utuh.mb.audit, connection, uCodeAudit[0]['@pUcode'], kodeMBUtuh);
        }
      }
    }
    if (patah) {
      if (patah.mb) {
        const [pUcodeMBPatah] = await getSp_GenerateUcode(body.entitas, 'MB');
        kodeMBPatah = pUcodeMBPatah[0]['@pUcode'];
        const valueMB = [
          kodeMBPatah,
          patah.mb.no_mb,
          patah.mb.tgl_mb,
          patah.mb.tgl_valuta,
          patah.mb.kode_gudang,
          patah.mb.kode_tujuan,
          patah.mb.netto_rp,
          patah.mb.total_berat,
          patah.mb.keterangan,
          patah.mb.status,
          patah.mb.userid,
          patah.mb.tgl_update,
          patah.mb.persediaan,
          patah.mb.no_reff,
          patah.mb.kode_supp,
          patah.mb.kode_cust,
          patah.mb.nopol,
          patah.mb.via,
          patah.mb.alamat_kirim,
          patah.mb.kontrak,
          patah.mb.status_export,
          patah.mb.kode_gudang_cabang,
          patah.mb.nama_gudang_cabang,
          patah.mb.fdo,
          patah.mb.fbm,
        ];
        await connection.query(quMB, valueMB);
        if (patah.mb.detail) {
          for (const detailMB of patah.mb.detail) {
            const valueDetailMB = [
              kodeMBPatah,
              detailMB.id_mb,
              detailMB.kode_pmb,
              detailMB.id_pmb,
              detailMB.kode_item,
              detailMB.satuan,
              detailMB.qty,
              detailMB.sat_std,
              detailMB.qty_std,
              detailMB.harga_rp,
              detailMB.jumlah_rp,
              detailMB.berat,
              detailMB.hpp,
              detailMB.no_kontrak,
              detailMB.kode_fpb,
              detailMB.id_fpb,
              detailMB.export,
              detailMB.no_refkontrak,
              detailMB.fbm_id_so,
              detailMB.fbm_kode_so,
              detailMB.nota,
              detailMB.berat_cetak,
              detailMB.no_mbref,
            ];
            await connection.query(quDetailMB, valueDetailMB);
          }
        }
        if (patah.mb.jurnal) {
          await jurnalOtomatis(patah.mb.jurnal, connection, kodeMBPatah, 'MB PATAH');
        }
        if (patah.mb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(patah.mb.audit, connection, uCodeAudit[0]['@pUcode'], kodeMBPatah);
        }
      }
    }
    if (pabrik) {
      if (pabrik.so) {
        const quSO = `INSERT INTO tb_m_so ( kode_so, no_so, tgl_so, no_reff, kode_sales, kode_cust, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, tutup, keterangan, status, approval, tgl_approval, userid, tgl_update, tgl_jatuh_tempo, tgl_BPB, tgl_dikirim, kirim_langsung, cara_kirim, kode_kirim, kode_jual, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota, keterangan_batal, fdo, komplit, fbm ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSODetail = `INSERT INTO tb_d_so ( kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_sisa_po, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal, kode_fpb, id_fpb, kode_fpac, id_fpac ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodePabrik] = await getSp_GenerateUcode(body.entitas, 'SO');
        kodeSOPabrik = pUcodePabrik[0]['@pUcode'];
        const value = [
          kodeSOPabrik,
          pabrik.so.no_so,
          pabrik.so.tgl_so,
          pabrik.so.no_reff,
          pabrik.so.kode_sales,
          pabrik.so.kode_cust,
          pabrik.so.alamat_kirim,
          pabrik.so.via,
          pabrik.so.fob,
          pabrik.so.kode_termin,
          pabrik.so.kode_mu,
          pabrik.so.kurs,
          pabrik.so.kurs_pajak,
          pabrik.so.kena_pajak,
          pabrik.so.diskon_dok,
          pabrik.so.total_mu,
          pabrik.so.diskon_dok_mu,
          pabrik.so.total_diskon_mu,
          pabrik.so.total_pajak_mu,
          pabrik.so.kirim_mu,
          pabrik.so.netto_mu,
          pabrik.so.total_rp,
          pabrik.so.diskon_dok_rp,
          pabrik.so.total_diskon_rp,
          pabrik.so.total_pajak_rp,
          pabrik.so.kirim_rp,
          pabrik.so.netto_rp,
          pabrik.so.total_berat,
          pabrik.so.tutup,
          pabrik.so.keterangan,
          pabrik.so.status,
          pabrik.so.approval,
          pabrik.so.tgl_approval,
          pabrik.so.userid,
          pabrik.so.tgl_update,
          pabrik.so.tgl_jatuh_tempo,
          pabrik.so.tgl_BPB,
          pabrik.so.tgl_dikirim,
          pabrik.so.kirim_langsung,
          pabrik.so.cara_kirim,
          pabrik.so.kode_kirim,
          pabrik.so.kode_jual,
          pabrik.so.status_kirim,
          pabrik.so.no_sjpabrik,
          pabrik.so.tgl_sjpabrik,
          pabrik.so.tgl_sjfax,
          pabrik.so.nota,
          pabrik.so.keterangan_batal,
          pabrik.so.fdo,
          pabrik.so.komplit,
          pabrik.so.fbm,
        ];
        await connection.query(quSO, value);
        if (pabrik.so.detail) {
          for (const detailSO of pabrik.so.detail) {
            const valueDetailSO = [
              kodeSOPabrik,
              detailSO.id_so,
              detailSO.kode_item,
              detailSO.diskripsi,
              detailSO.satuan,
              detailSO.qty,
              detailSO.sat_std,
              detailSO.qty_std,
              detailSO.qty_sisa,
              detailSO.qty_sisa_po,
              detailSO.kode_mu,
              detailSO.kurs,
              detailSO.kurs_pajak,
              detailSO.harga_mu,
              detailSO.diskon,
              detailSO.diskon_mu,
              detailSO.potongan_mu,
              detailSO.kode_pajak,
              detailSO.pajak,
              detailSO.include,
              detailSO.pajak_mu,
              detailSO.jumlah_mu,
              detailSO.jumlah_rp,
              detailSO.berat,
              detailSO.kode_dept,
              detailSO.kode_kerja,
              detailSO.qty_batal,
              detailSO.kode_fpb,
              detailSO.id_fpb,
              detailSO.kode_fpac,
              detailSO.id_fpac,
            ];
            await connection.query(quSODetail, valueDetailSO);
          }
        }
        if (pabrik.so.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.so.audit, connection, uCodeAudit[0]['@pUcode'], kodeSOPabrik);
        }
      }
      if (pabrik.spm) {
        const quSPM = `INSERT INTO tb_m_do ( kode_do, no_do, tgl_do, tgl_kirim, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual, keterangan_batal, nota, fdo ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailSPM = `INSERT INTO tb_d_do ( kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSPMPabrik] = await getSp_GenerateUcode(body.entitas, 'SPM');
        kodeSPMPabrik = pUcodeSPMPabrik[0]['@pUcode'];
        const valueSPM = [
          kodeSPMPabrik,
          pabrik.spm.no_do,
          pabrik.spm.tgl_do,
          pabrik.spm.tgl_kirim,
          pabrik.spm.kode_cust,
          pabrik.spm.alamat_kirim,
          pabrik.spm.via,
          pabrik.spm.fob,
          pabrik.spm.pengemudi,
          pabrik.spm.nopol,
          pabrik.spm.total_berat,
          pabrik.spm.keterangan,
          pabrik.spm.status,
          pabrik.spm.userid,
          pabrik.spm.tgl_update,
          pabrik.spm.kode_gudang,
          pabrik.spm.kode_kirim,
          pabrik.spm.kode_jual,
          pabrik.spm.keterangan_batal,
          pabrik.spm.nota,
          pabrik.spm.fdo,
        ];
        await connection.query(quSPM, valueSPM);
        if (pabrik.spm.detail) {
          for (const detailSPM of pabrik.spm.detail) {
            const valueDetailSPM = [
              kodeSPMPabrik,
              detailSPM.id_do,
              kodeSOPabrik,
              detailSPM.id_so,
              detailSPM.kode_item,
              detailSPM.diskripsi,
              detailSPM.satuan,
              detailSPM.qty,
              detailSPM.sat_std,
              detailSPM.qty_std,
              detailSPM.qty_sisa,
              detailSPM.kode_mu,
              detailSPM.kurs,
              detailSPM.kurs_pajak,
              detailSPM.harga_mu,
              detailSPM.diskon,
              detailSPM.diskon_mu,
              detailSPM.potongan_mu,
              detailSPM.kode_pajak,
              detailSPM.pajak,
              detailSPM.include,
              detailSPM.pajak_mu,
              detailSPM.jumlah_mu,
              detailSPM.jumlah_rp,
              detailSPM.berat,
              detailSPM.kode_dept,
              detailSPM.kode_kerja,
              detailSPM.qty_batal,
            ];
            await connection.query(quDetailSPM, valueDetailSPM);
          }
        }
        if (pabrik.spm.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.spm.audit, connection, uCodeAudit[0]['@pUcode'], kodeSPMPabrik);
        }
      }
      if (pabrik.sj) {
        const quSJ = `INSERT INTO tb_m_sj ( kode_sj, no_sj, tgl_sj, no_reff, kode_gudang, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, dokumen, kode_jual, kirim, nota, fdo, tgl_trxsj, cetak_tunai ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSJDetail = `INSERT INTO tb_d_sj ( kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak, harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu, no_kontrak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSJPabrik] = await getSp_GenerateUcode(body.entitas, 'SJ');
        kodeSJPabrik = pUcodeSJPabrik[0]['@pUcode'];
        const valueSJ = [
          kodeSJPabrik,
          pabrik.sj.no_sj,
          pabrik.sj.tgl_sj,
          pabrik.sj.no_reff,
          pabrik.sj.kode_gudang,
          pabrik.sj.kode_cust,
          pabrik.sj.alamat_kirim,
          pabrik.sj.via,
          pabrik.sj.fob,
          pabrik.sj.pengemudi,
          pabrik.sj.nopol,
          pabrik.sj.total_rp,
          pabrik.sj.total_diskon_rp,
          pabrik.sj.total_pajak_rp,
          pabrik.sj.netto_rp,
          pabrik.sj.total_berat,
          pabrik.sj.keterangan,
          pabrik.sj.status,
          pabrik.sj.userid,
          pabrik.sj.tgl_update,
          pabrik.sj.dokumen,
          pabrik.sj.kode_jual,
          pabrik.sj.kirim,
          pabrik.sj.nota,
          pabrik.sj.fdo,
          pabrik.sj.tgl_trxsj,
          pabrik.sj.cetak_tunai,
        ];

        await connection.query(quSJ, valueSJ);
        if (pabrik.sj.detail) {
          for (const detailSJ of pabrik.sj.detail) {
            const valueDetailSJ = [
              kodeSJPabrik,
              detailSJ.id_sj,
              kodeSPMPabrik,
              detailSJ.id_do,
              kodeSOPabrik,
              detailSJ.id_so,
              detailSJ.kode_item,
              detailSJ.diskripsi,
              detailSJ.satuan,
              detailSJ.qty,
              detailSJ.sat_std,
              detailSJ.qty_std,
              detailSJ.qty_sisa,
              detailSJ.qty_retur,
              detailSJ.kode_mu,
              detailSJ.kurs,
              detailSJ.kurs_pajak,
              detailSJ.harga_mu,
              detailSJ.hpp,
              detailSJ.diskon,
              detailSJ.diskon_mu,
              detailSJ.potongan_mu,
              detailSJ.kode_pajak,
              detailSJ.pajak,
              detailSJ.include,
              detailSJ.pajak_mu,
              detailSJ.jumlah_mu,
              detailSJ.jumlah_rp,
              detailSJ.kode_dept,
              detailSJ.kode_kerja,
              detailSJ.diskon_dok_mu,
              detailSJ.kirim_mu,
              detailSJ.no_kontrak,
              detailSJ.no_mbref,
            ];
            await connection.query(quSJDetail, valueDetailSJ);
          }
        }
        if (pabrik.sj.jurnal) {
          await jurnalOtomatis(pabrik.sj.jurnal, connection, kodeSJPabrik, 'SJ PABRIK');
        }
        if (pabrik.sj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.sj.audit, connection, uCodeAudit[0]['@pUcode'], kodeSJPabrik);
        }
      }
      if (pabrik.fj) {
        const quFJ = `INSERT INTO tb_m_fj ( kode_fj, no_fj, tgl_fj, tgl_buku, no_reff, kode_sales, kode_cust, kode_akun_piutang, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, uang_Muka_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, dokumen, beban_antar_cabang, kode_tagih, kode_penjual, bd, bayar_mu, tunai, debet, debet_tunai, kredit, kredit_dp, kredit_diskon, kredit_bp, kredit_biaya, voucher, bulat, kode_mk, retur, tum, kode_tum, koreksi, referal, kode_jual, approval, apptime, fdo, komplit, fbm, klaim, tgl_trxfj, nama_om, nama_spv, tgl_limpahan, sales_penjual, cetak_tunai, kode_termin_cetak_fj ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailFJ = `INSERT INTO tb_d_fj ( kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, hpp, bonus, id_bonus ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeFJPabrik] = await getSp_GenerateUcode(body.entitas, 'FJ');
        kodeFJPabrik = pUcodeFJPabrik[0]['@pUcode'];
        const valueFJ = [
          kodeFJPabrik,
          pabrik.fj.no_fj,
          pabrik.fj.tgl_fj,
          pabrik.fj.tgl_buku,
          pabrik.fj.no_reff,
          pabrik.fj.kode_sales,
          pabrik.fj.kode_cust,
          pabrik.fj.kode_akun_piutang,
          pabrik.fj.tgl_kirim,
          pabrik.fj.alamat_kirim,
          pabrik.fj.via,
          pabrik.fj.fob,
          pabrik.fj.kode_termin,
          pabrik.fj.kode_mu,
          pabrik.fj.kurs,
          pabrik.fj.kurs_pajak,
          pabrik.fj.kena_pajak,
          pabrik.fj.no_faktur_pajak,
          pabrik.fj.diskon_dok,
          pabrik.fj.total_mu,
          pabrik.fj.diskon_dok_mu,
          pabrik.fj.total_diskon_mu,
          pabrik.fj.total_pajak_mu,
          pabrik.fj.kirim_mu,
          pabrik.fj.netto_mu,
          pabrik.fj.uang_Muka_mu,
          pabrik.fj.memo_mu,
          pabrik.fj.lunas_mu,
          pabrik.fj.memo_pajak,
          pabrik.fj.lunas_pajak,
          pabrik.fj.total_rp,
          pabrik.fj.diskon_dok_rp,
          pabrik.fj.total_diskon_rp,
          pabrik.fj.total_pajak_rp,
          pabrik.fj.kirim_rp,
          pabrik.fj.netto_rp,
          pabrik.fj.total_berat,
          pabrik.fj.kode_akun_kirim,
          pabrik.fj.kode_akun_diskon_termin,
          pabrik.fj.kode_akun_diskon_dok,
          pabrik.fj.keterangan,
          pabrik.fj.status,
          pabrik.fj.userid,
          pabrik.fj.tgl_update,
          pabrik.fj.dokumen,
          pabrik.fj.beban_antar_cabang,
          pabrik.fj.kode_tagih,
          pabrik.fj.kode_penjual,
          pabrik.fj.bd,
          pabrik.fj.bayar_mu,
          pabrik.fj.tunai,
          pabrik.fj.debet,
          pabrik.fj.debet_tunai,
          pabrik.fj.kredit,
          pabrik.fj.kredit_dp,
          pabrik.fj.kredit_diskon,
          pabrik.fj.kredit_bp,
          pabrik.fj.kredit_biaya,
          pabrik.fj.voucher,
          pabrik.fj.bulat,
          pabrik.fj.kode_mk,
          pabrik.fj.retur,
          pabrik.fj.tum,
          pabrik.fj.kode_tum,
          pabrik.fj.koreksi,
          pabrik.fj.referal,
          pabrik.fj.kode_jual,
          pabrik.fj.approval,
          pabrik.fj.apptime,
          pabrik.fj.fdo,
          pabrik.fj.komplit,
          pabrik.fj.fbm,
          pabrik.fj.klaim,
          pabrik.fj.tgl_trxfj,
          pabrik.fj.nama_om,
          pabrik.fj.nama_spv,
          pabrik.fj.tgl_limpahan,
          pabrik.fj.sales_penjual,
          pabrik.fj.cetak_tunai,
          pabrik.fj.kode_termin_cetak_fj,
        ];
        await connection.query(quFJ, valueFJ);
        if (pabrik.fj.detail) {
          for (const detailFJ of pabrik.fj.detail) {
            const valueDetail = [
              kodeFJPabrik,
              detailFJ.id_fj,
              kodeSJPabrik,
              detailFJ.id_sj,
              kodeSPMPabrik,
              detailFJ.id_do,
              kodeSOPabrik,
              detailFJ.id_so,
              detailFJ.kode_item,
              detailFJ.diskripsi,
              detailFJ.satuan,
              detailFJ.qty,
              detailFJ.sat_std,
              detailFJ.qty_std,
              detailFJ.qty_sisa,
              detailFJ.kode_mu,
              detailFJ.kurs,
              detailFJ.kurs_pajak,
              detailFJ.harga_mu,
              detailFJ.diskon,
              detailFJ.diskon_mu,
              detailFJ.potongan_mu,
              detailFJ.kode_pajak,
              detailFJ.pajak,
              detailFJ.include,
              detailFJ.pajak_mu,
              detailFJ.jumlah_mu,
              detailFJ.jumlah_rp,
              detailFJ.berat,
              detailFJ.kode_dept,
              detailFJ.kode_kerja,
              detailFJ.hpp,
              detailFJ.bonus,
              detailFJ.id_bonus,
            ];

            await connection.query(quDetailFJ, valueDetail);
          }
        }
        if (pabrik.fj.jurnal) {
          await jurnalOtomatis(pabrik.fj.jurnal, connection, kodeFJPabrik, 'FJ PABRIK');
        }
        if (pabrik.fj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.fj.audit, connection, uCodeAudit[0]['@pUcode'], kodeFJPabrik);
        }
      }
    }
    if (expedisi) {
      if (expedisi.so) {
        const quSO = `INSERT INTO tb_m_so ( kode_so, no_so, tgl_so, no_reff, kode_sales, kode_cust, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, tutup, keterangan, status, approval, tgl_approval, userid, tgl_update, tgl_jatuh_tempo, tgl_BPB, tgl_dikirim, kirim_langsung, cara_kirim, kode_kirim, kode_jual, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota, keterangan_batal, fdo, komplit, fbm ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSODetail = `INSERT INTO tb_d_so ( kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_sisa_po, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal, kode_fpb, id_fpb, kode_fpac, id_fpac ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeExpedisi] = await getSp_GenerateUcode(body.entitas, 'SO');
        kodeSOExpedisi = pUcodeExpedisi[0]['@pUcode'];
        const value = [
          kodeSOExpedisi,
          expedisi.so.no_so,
          expedisi.so.tgl_so,
          expedisi.so.no_reff,
          expedisi.so.kode_sales,
          expedisi.so.kode_cust,
          expedisi.so.alamat_kirim,
          expedisi.so.via,
          expedisi.so.fob,
          expedisi.so.kode_termin,
          expedisi.so.kode_mu,
          expedisi.so.kurs,
          expedisi.so.kurs_pajak,
          expedisi.so.kena_pajak,
          expedisi.so.diskon_dok,
          expedisi.so.total_mu,
          expedisi.so.diskon_dok_mu,
          expedisi.so.total_diskon_mu,
          expedisi.so.total_pajak_mu,
          expedisi.so.kirim_mu,
          expedisi.so.netto_mu,
          expedisi.so.total_rp,
          expedisi.so.diskon_dok_rp,
          expedisi.so.total_diskon_rp,
          expedisi.so.total_pajak_rp,
          expedisi.so.kirim_rp,
          expedisi.so.netto_rp,
          expedisi.so.total_berat,
          expedisi.so.tutup,
          expedisi.so.keterangan,
          expedisi.so.status,
          expedisi.so.approval,
          expedisi.so.tgl_approval,
          expedisi.so.userid,
          expedisi.so.tgl_update,
          expedisi.so.tgl_jatuh_tempo,
          expedisi.so.tgl_BPB,
          expedisi.so.tgl_dikirim,
          expedisi.so.kirim_langsung,
          expedisi.so.cara_kirim,
          expedisi.so.kode_kirim,
          expedisi.so.kode_jual,
          expedisi.so.status_kirim,
          expedisi.so.no_sjpabrik,
          expedisi.so.tgl_sjpabrik,
          expedisi.so.tgl_sjfax,
          expedisi.so.nota,
          expedisi.so.keterangan_batal,
          expedisi.so.fdo,
          expedisi.so.komplit,
          expedisi.so.fbm,
        ];
        await connection.query(quSO, value);
        if (expedisi.so.detail) {
          for (const detailSO of expedisi.so.detail) {
            const valueDetailSO = [
              kodeSOExpedisi,
              detailSO.id_so,
              detailSO.kode_item,
              detailSO.diskripsi,
              detailSO.satuan,
              detailSO.qty,
              detailSO.sat_std,
              detailSO.qty_std,
              detailSO.qty_sisa,
              detailSO.qty_sisa_po,
              detailSO.kode_mu,
              detailSO.kurs,
              detailSO.kurs_pajak,
              detailSO.harga_mu,
              detailSO.diskon,
              detailSO.diskon_mu,
              detailSO.potongan_mu,
              detailSO.kode_pajak,
              detailSO.pajak,
              detailSO.include,
              detailSO.pajak_mu,
              detailSO.jumlah_mu,
              detailSO.jumlah_rp,
              detailSO.berat,
              detailSO.kode_dept,
              detailSO.kode_kerja,
              detailSO.qty_batal,
              detailSO.kode_fpb,
              detailSO.id_fpb,
              detailSO.kode_fpac,
              detailSO.id_fpac,
            ];
            await connection.query(quSODetail, valueDetailSO);
          }
        }
        if (expedisi.so.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(expedisi.so.audit, connection, uCodeAudit[0]['@pUcode'], kodeSOExpedisi);
        }
      }
      if (expedisi.spm) {
        const quSPM = `INSERT INTO tb_m_do ( kode_do, no_do, tgl_do, tgl_kirim, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual, keterangan_batal, nota, fdo ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailSPM = `INSERT INTO tb_d_do ( kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSPMExpedisi] = await getSp_GenerateUcode(body.entitas, 'SPM');
        kodeSPMExpedisi = pUcodeSPMExpedisi[0]['@pUcode'];
        const valueSPM = [
          kodeSPMExpedisi,
          expedisi.spm.no_do,
          expedisi.spm.tgl_do,
          expedisi.spm.tgl_kirim,
          expedisi.spm.kode_cust,
          expedisi.spm.alamat_kirim,
          expedisi.spm.via,
          expedisi.spm.fob,
          expedisi.spm.pengemudi,
          expedisi.spm.nopol,
          expedisi.spm.total_berat,
          expedisi.spm.keterangan,
          expedisi.spm.status,
          expedisi.spm.userid,
          expedisi.spm.tgl_update,
          expedisi.spm.kode_gudang,
          expedisi.spm.kode_kirim,
          expedisi.spm.kode_jual,
          expedisi.spm.keterangan_batal,
          expedisi.spm.nota,
          expedisi.spm.fdo,
        ];
        await connection.query(quSPM, valueSPM);
        if (expedisi.spm.detail) {
          for (const detailSPM of expedisi.spm.detail) {
            const valueDetailSPM = [
              kodeSPMExpedisi,
              detailSPM.id_do,
              kodeSOExpedisi,
              detailSPM.id_so,
              detailSPM.kode_item,
              detailSPM.diskripsi,
              detailSPM.satuan,
              detailSPM.qty,
              detailSPM.sat_std,
              detailSPM.qty_std,
              detailSPM.qty_sisa,
              detailSPM.kode_mu,
              detailSPM.kurs,
              detailSPM.kurs_pajak,
              detailSPM.harga_mu,
              detailSPM.diskon,
              detailSPM.diskon_mu,
              detailSPM.potongan_mu,
              detailSPM.kode_pajak,
              detailSPM.pajak,
              detailSPM.include,
              detailSPM.pajak_mu,
              detailSPM.jumlah_mu,
              detailSPM.jumlah_rp,
              detailSPM.berat,
              detailSPM.kode_dept,
              detailSPM.kode_kerja,
              detailSPM.qty_batal,
            ];
            await connection.query(quDetailSPM, valueDetailSPM);
          }
        }
        if (expedisi.spm.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(expedisi.spm.audit, connection, uCodeAudit[0]['@pUcode'], kodeSPMExpedisi);
        }
      }
      if (expedisi.sj) {
        const quSJ = `INSERT INTO tb_m_sj ( kode_sj, no_sj, tgl_sj, no_reff, kode_gudang, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, dokumen, kode_jual, kirim, nota, fdo, tgl_trxsj, cetak_tunai ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSJDetail = `INSERT INTO tb_d_sj ( kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak, harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu, no_kontrak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSJExpedisi] = await getSp_GenerateUcode(body.entitas, 'SJ');
        kodeSJExpedisi = pUcodeSJExpedisi[0]['@pUcode'];
        const valueSJ = [
          kodeSJExpedisi,
          expedisi.sj.no_sj,
          expedisi.sj.tgl_sj,
          expedisi.sj.no_reff,
          expedisi.sj.kode_gudang,
          expedisi.sj.kode_cust,
          expedisi.sj.alamat_kirim,
          expedisi.sj.via,
          expedisi.sj.fob,
          expedisi.sj.pengemudi,
          expedisi.sj.nopol,
          expedisi.sj.total_rp,
          expedisi.sj.total_diskon_rp,
          expedisi.sj.total_pajak_rp,
          expedisi.sj.netto_rp,
          expedisi.sj.total_berat,
          expedisi.sj.keterangan,
          expedisi.sj.status,
          expedisi.sj.userid,
          expedisi.sj.tgl_update,
          expedisi.sj.dokumen,
          expedisi.sj.kode_jual,
          expedisi.sj.kirim,
          expedisi.sj.nota,
          expedisi.sj.fdo,
          expedisi.sj.tgl_trxsj,
          expedisi.sj.cetak_tunai,
        ];

        await connection.query(quSJ, valueSJ);
        if (expedisi.sj.detail) {
          for (const detailSJ of expedisi.sj.detail) {
            const valueDetailSJ = [
              kodeSJExpedisi,
              detailSJ.id_sj,
              kodeSPMExpedisi,
              detailSJ.id_do,
              kodeSOExpedisi,
              detailSJ.id_so,
              detailSJ.kode_item,
              detailSJ.diskripsi,
              detailSJ.satuan,
              detailSJ.qty,
              detailSJ.sat_std,
              detailSJ.qty_std,
              detailSJ.qty_sisa,
              detailSJ.qty_retur,
              detailSJ.kode_mu,
              detailSJ.kurs,
              detailSJ.kurs_pajak,
              detailSJ.harga_mu,
              detailSJ.hpp,
              detailSJ.diskon,
              detailSJ.diskon_mu,
              detailSJ.potongan_mu,
              detailSJ.kode_pajak,
              detailSJ.pajak,
              detailSJ.include,
              detailSJ.pajak_mu,
              detailSJ.jumlah_mu,
              detailSJ.jumlah_rp,
              detailSJ.kode_dept,
              detailSJ.kode_kerja,
              detailSJ.diskon_dok_mu,
              detailSJ.kirim_mu,
              detailSJ.no_kontrak,
              detailSJ.no_mbref,
            ];
            await connection.query(quSJDetail, valueDetailSJ);
          }
        }
        if (expedisi.sj.jurnal) {
          await jurnalOtomatis(expedisi.sj.jurnal, connection, kodeSJExpedisi, 'SJ EXPEDISI');
        }
        if (expedisi.sj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(expedisi.sj.audit, connection, uCodeAudit[0]['@pUcode'], kodeSJExpedisi);
        }
      }
      if (expedisi.fj) {
        const quFJ = `INSERT INTO tb_m_fj ( kode_fj, no_fj, tgl_fj, tgl_buku, no_reff, kode_sales, kode_cust, kode_akun_piutang, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, uang_Muka_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, dokumen, beban_antar_cabang, kode_tagih, kode_penjual, bd, bayar_mu, tunai, debet, debet_tunai, kredit, kredit_dp, kredit_diskon, kredit_bp, kredit_biaya, voucher, bulat, kode_mk, retur, tum, kode_tum, koreksi, referal, kode_jual, approval, apptime, fdo, komplit, fbm, klaim, tgl_trxfj, nama_om, nama_spv, tgl_limpahan, sales_penjual, cetak_tunai, kode_termin_cetak_fj ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailFJ = `INSERT INTO tb_d_fj ( kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, hpp, bonus, id_bonus ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeFJExpedisi] = await getSp_GenerateUcode(body.entitas, 'FJ');
        kodeFJExpedisi = pUcodeFJExpedisi[0]['@pUcode'];
        const valueFJ = [
          kodeFJExpedisi,
          expedisi.fj.no_fj,
          expedisi.fj.tgl_fj,
          expedisi.fj.tgl_buku,
          expedisi.fj.no_reff,
          expedisi.fj.kode_sales,
          expedisi.fj.kode_cust,
          expedisi.fj.kode_akun_piutang,
          expedisi.fj.tgl_kirim,
          expedisi.fj.alamat_kirim,
          expedisi.fj.via,
          expedisi.fj.fob,
          expedisi.fj.kode_termin,
          expedisi.fj.kode_mu,
          expedisi.fj.kurs,
          expedisi.fj.kurs_pajak,
          expedisi.fj.kena_pajak,
          expedisi.fj.no_faktur_pajak,
          expedisi.fj.diskon_dok,
          expedisi.fj.total_mu,
          expedisi.fj.diskon_dok_mu,
          expedisi.fj.total_diskon_mu,
          expedisi.fj.total_pajak_mu,
          expedisi.fj.kirim_mu,
          expedisi.fj.netto_mu,
          expedisi.fj.uang_Muka_mu,
          expedisi.fj.memo_mu,
          expedisi.fj.lunas_mu,
          expedisi.fj.memo_pajak,
          expedisi.fj.lunas_pajak,
          expedisi.fj.total_rp,
          expedisi.fj.diskon_dok_rp,
          expedisi.fj.total_diskon_rp,
          expedisi.fj.total_pajak_rp,
          expedisi.fj.kirim_rp,
          expedisi.fj.netto_rp,
          expedisi.fj.total_berat,
          expedisi.fj.kode_akun_kirim,
          expedisi.fj.kode_akun_diskon_termin,
          expedisi.fj.kode_akun_diskon_dok,
          expedisi.fj.keterangan,
          expedisi.fj.status,
          expedisi.fj.userid,
          expedisi.fj.tgl_update,
          expedisi.fj.dokumen,
          expedisi.fj.beban_antar_cabang,
          expedisi.fj.kode_tagih,
          expedisi.fj.kode_penjual,
          expedisi.fj.bd,
          expedisi.fj.bayar_mu,
          expedisi.fj.tunai,
          expedisi.fj.debet,
          expedisi.fj.debet_tunai,
          expedisi.fj.kredit,
          expedisi.fj.kredit_dp,
          expedisi.fj.kredit_diskon,
          expedisi.fj.kredit_bp,
          expedisi.fj.kredit_biaya,
          expedisi.fj.voucher,
          expedisi.fj.bulat,
          expedisi.fj.kode_mk,
          expedisi.fj.retur,
          expedisi.fj.tum,
          expedisi.fj.kode_tum,
          expedisi.fj.koreksi,
          expedisi.fj.referal,
          expedisi.fj.kode_jual,
          expedisi.fj.approval,
          expedisi.fj.apptime,
          expedisi.fj.fdo,
          expedisi.fj.komplit,
          expedisi.fj.fbm,
          expedisi.fj.klaim,
          expedisi.fj.tgl_trxfj,
          expedisi.fj.nama_om,
          expedisi.fj.nama_spv,
          expedisi.fj.tgl_limpahan,
          expedisi.fj.sales_penjual,
          expedisi.fj.cetak_tunai,
          expedisi.fj.kode_termin_cetak_fj,
        ];
        await connection.query(quFJ, valueFJ);
        if (expedisi.fj.detail) {
          for (const detailFJ of expedisi.fj.detail) {
            const valueDetail = [
              kodeFJExpedisi,
              detailFJ.id_fj,
              kodeSJExpedisi,
              detailFJ.id_sj,
              kodeSPMExpedisi,
              detailFJ.id_do,
              kodeSOExpedisi,
              detailFJ.id_so,
              detailFJ.kode_item,
              detailFJ.diskripsi,
              detailFJ.satuan,
              detailFJ.qty,
              detailFJ.sat_std,
              detailFJ.qty_std,
              detailFJ.qty_sisa,
              detailFJ.kode_mu,
              detailFJ.kurs,
              detailFJ.kurs_pajak,
              detailFJ.harga_mu,
              detailFJ.diskon,
              detailFJ.diskon_mu,
              detailFJ.potongan_mu,
              detailFJ.kode_pajak,
              detailFJ.pajak,
              detailFJ.include,
              detailFJ.pajak_mu,
              detailFJ.jumlah_mu,
              detailFJ.jumlah_rp,
              detailFJ.berat,
              detailFJ.kode_dept,
              detailFJ.kode_kerja,
              detailFJ.hpp,
              detailFJ.bonus,
              detailFJ.id_bonus,
            ];

            await connection.query(quDetailFJ, valueDetail);
          }
        }
        if (expedisi.fj.jurnal) {
          await jurnalOtomatis(expedisi.fj.jurnal, connection, kodeFJExpedisi, 'FJ EXPEDISI');
        }
        if (expedisi.fj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(expedisi.fj.audit, connection, uCodeAudit[0]['@pUcode'], kodeFJExpedisi);
        }
      }
    }

    const data = {
      kodeMBPatah: kodeMBPatah,
      kodeMBUtuh: kodeMBUtuh,
      kodeSOPabrik: kodeSOPabrik,
      kodeSPMPabrik: kodeSPMPabrik,
      kodeSJPabrik: kodeSJPabrik,
      kodeFJPabrik: kodeFJPabrik,
      kodeSOExpedisi: kodeSOExpedisi,
      kodeSPMExpedisi: kodeSPMExpedisi,
      kodeSJExpedisi: kodeSJExpedisi,
      kodeFJExpedisi: kodeFJExpedisi,
    };

    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

const postApprovalFBMKL = async (connection, body) => {
  let kodeMBPatah;
  let kodeSPMUtuh;
  let kodeSJUtuh;
  let kodeFJUtuh;
  let kodeSOExpedisi;
  let kodeSPMExpedisi;
  let kodeSJExpedisi;
  let kodeFJExpedisi;
  let kodeSOPabrik;
  let kodeSPMPabrik;
  let kodeSJPabrik;
  let kodeFJPabrik;
  const { utuh, patah, expedisi, pabrik } = body;
  try {
    const quMB = `INSERT INTO tb_m_mb ( kode_mb, no_mb, tgl_mb, tgl_valuta, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, status, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak, status_export, kode_gudang_cabang, nama_gudang_cabang, fdo, fbm ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDetailMB = `INSERT INTO tb_d_mb ( kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, berat, hpp, no_kontrak, kode_fpb, id_fpb, export, no_refkontrak, fbm_id_so, fbm_kode_so, nota, berat_cetak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    if (utuh) {
      if (utuh.spm) {
        const quSPM = `INSERT INTO tb_m_do ( kode_do, no_do, tgl_do, tgl_kirim, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual, keterangan_batal, nota, fdo ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailSPM = `INSERT INTO tb_d_do ( kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSPMUtuh] = await getSp_GenerateUcode(body.entitas, 'SPM');
        kodeSPMUtuh = pUcodeSPMUtuh[0]['@pUcode'];
        const valueSPM = [
          kodeSPMUtuh,
          utuh.spm.no_do,
          utuh.spm.tgl_do,
          utuh.spm.tgl_kirim,
          utuh.spm.kode_cust,
          utuh.spm.alamat_kirim,
          utuh.spm.via,
          utuh.spm.fob,
          utuh.spm.pengemudi,
          utuh.spm.nopol,
          utuh.spm.total_berat,
          utuh.spm.keterangan,
          utuh.spm.status,
          utuh.spm.userid,
          utuh.spm.tgl_update,
          utuh.spm.kode_gudang,
          utuh.spm.kode_kirim,
          utuh.spm.kode_jual,
          utuh.spm.keterangan_batal,
          utuh.spm.nota,
          utuh.spm.fdo,
        ];
        await connection.query(quSPM, valueSPM);
        if (utuh.spm.detail) {
          for (const detailSPM of utuh.spm.detail) {
            const valueDetailSPM = [
              kodeSPMUtuh,
              detailSPM.id_do,
              detailSPM.kode_so,
              detailSPM.id_so,
              detailSPM.kode_item,
              detailSPM.diskripsi,
              detailSPM.satuan,
              detailSPM.qty,
              detailSPM.sat_std,
              detailSPM.qty_std,
              detailSPM.qty_sisa,
              detailSPM.kode_mu,
              detailSPM.kurs,
              detailSPM.kurs_pajak,
              detailSPM.harga_mu,
              detailSPM.diskon,
              detailSPM.diskon_mu,
              detailSPM.potongan_mu,
              detailSPM.kode_pajak,
              detailSPM.pajak,
              detailSPM.include,
              detailSPM.pajak_mu,
              detailSPM.jumlah_mu,
              detailSPM.jumlah_rp,
              detailSPM.berat,
              detailSPM.kode_dept,
              detailSPM.kode_kerja,
              detailSPM.qty_batal,
            ];
            await connection.query(quDetailSPM, valueDetailSPM);
          }
        }
        if (utuh.spm.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(utuh.spm.audit, connection, uCodeAudit[0]['@pUcode'], kodeSPMUtuh);
        }
      }
      if (utuh.sj) {
        const quSJ = `INSERT INTO tb_m_sj ( kode_sj, no_sj, tgl_sj, no_reff, kode_gudang, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, dokumen, kode_jual, kirim, nota, fdo, tgl_trxsj, cetak_tunai ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSJDetail = `INSERT INTO tb_d_sj ( kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak, harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu, no_kontrak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSJUtuh] = await getSp_GenerateUcode(body.entitas, 'SJ');
        kodeSJUtuh = pUcodeSJUtuh[0]['@pUcode'];
        const valueSJ = [
          kodeSJUtuh,
          utuh.sj.no_sj,
          utuh.sj.tgl_sj,
          utuh.sj.no_reff,
          utuh.sj.kode_gudang,
          utuh.sj.kode_cust,
          utuh.sj.alamat_kirim,
          utuh.sj.via,
          utuh.sj.fob,
          utuh.sj.pengemudi,
          utuh.sj.nopol,
          utuh.sj.total_rp,
          utuh.sj.total_diskon_rp,
          utuh.sj.total_pajak_rp,
          utuh.sj.netto_rp,
          utuh.sj.total_berat,
          utuh.sj.keterangan,
          utuh.sj.status,
          utuh.sj.userid,
          utuh.sj.tgl_update,
          utuh.sj.dokumen,
          utuh.sj.kode_jual,
          utuh.sj.kirim,
          utuh.sj.nota,
          utuh.sj.fdo,
          utuh.sj.tgl_trxsj,
          utuh.sj.cetak_tunai,
        ];

        await connection.query(quSJ, valueSJ);
        if (utuh.sj.detail) {
          for (const detailSJ of utuh.sj.detail) {
            const valueDetailSJ = [
              kodeSJUtuh,
              detailSJ.id_sj,
              kodeSPMUtuh,
              detailSJ.id_do,
              detailSJ.kode_so,
              detailSJ.id_so,
              detailSJ.kode_item,
              detailSJ.diskripsi,
              detailSJ.satuan,
              detailSJ.qty,
              detailSJ.sat_std,
              detailSJ.qty_std,
              detailSJ.qty_sisa,
              detailSJ.qty_retur,
              detailSJ.kode_mu,
              detailSJ.kurs,
              detailSJ.kurs_pajak,
              detailSJ.harga_mu,
              detailSJ.hpp,
              detailSJ.diskon,
              detailSJ.diskon_mu,
              detailSJ.potongan_mu,
              detailSJ.kode_pajak,
              detailSJ.pajak,
              detailSJ.include,
              detailSJ.pajak_mu,
              detailSJ.jumlah_mu,
              detailSJ.jumlah_rp,
              detailSJ.kode_dept,
              detailSJ.kode_kerja,
              detailSJ.diskon_dok_mu,
              detailSJ.kirim_mu,
              detailSJ.no_kontrak,
              detailSJ.no_mbref,
            ];
            await connection.query(quSJDetail, valueDetailSJ);
          }
        }
        if (utuh.sj.jurnal) {
          await jurnalOtomatis(utuh.sj.jurnal, connection, kodeSJUtuh, 'SJ UTUH');
        }
        if (utuh.sj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(utuh.sj.audit, connection, uCodeAudit[0]['@pUcode'], kodeSJUtuh);
        }
      }
      if (utuh.fj) {
        const quFJ = `INSERT INTO tb_m_fj ( kode_fj, no_fj, tgl_fj, tgl_buku, no_reff, kode_sales, kode_cust, kode_akun_piutang, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, uang_Muka_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, dokumen, beban_antar_cabang, kode_tagih, kode_penjual, bd, bayar_mu, tunai, debet, debet_tunai, kredit, kredit_dp, kredit_diskon, kredit_bp, kredit_biaya, voucher, bulat, kode_mk, retur, tum, kode_tum, koreksi, referal, kode_jual, approval, apptime, fdo, komplit, fbm, klaim, tgl_trxfj, nama_om, nama_spv, tgl_limpahan, sales_penjual, cetak_tunai, kode_termin_cetak_fj ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailFJ = `INSERT INTO tb_d_fj ( kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, hpp, bonus, id_bonus ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeFJUtuh] = await getSp_GenerateUcode(body.entitas, 'FJ');
        kodeFJUtuh = pUcodeFJUtuh[0]['@pUcode'];
        const valueFJ = [
          kodeFJUtuh,
          utuh.fj.no_fj,
          utuh.fj.tgl_fj,
          utuh.fj.tgl_buku,
          utuh.fj.no_reff,
          utuh.fj.kode_sales,
          utuh.fj.kode_cust,
          utuh.fj.kode_akun_piutang,
          utuh.fj.tgl_kirim,
          utuh.fj.alamat_kirim,
          utuh.fj.via,
          utuh.fj.fob,
          utuh.fj.kode_termin,
          utuh.fj.kode_mu,
          utuh.fj.kurs,
          utuh.fj.kurs_pajak,
          utuh.fj.kena_pajak,
          utuh.fj.no_faktur_pajak,
          utuh.fj.diskon_dok,
          utuh.fj.total_mu,
          utuh.fj.diskon_dok_mu,
          utuh.fj.total_diskon_mu,
          utuh.fj.total_pajak_mu,
          utuh.fj.kirim_mu,
          utuh.fj.netto_mu,
          utuh.fj.uang_Muka_mu,
          utuh.fj.memo_mu,
          utuh.fj.lunas_mu,
          utuh.fj.memo_pajak,
          utuh.fj.lunas_pajak,
          utuh.fj.total_rp,
          utuh.fj.diskon_dok_rp,
          utuh.fj.total_diskon_rp,
          utuh.fj.total_pajak_rp,
          utuh.fj.kirim_rp,
          utuh.fj.netto_rp,
          utuh.fj.total_berat,
          utuh.fj.kode_akun_kirim,
          utuh.fj.kode_akun_diskon_termin,
          utuh.fj.kode_akun_diskon_dok,
          utuh.fj.keterangan,
          utuh.fj.status,
          utuh.fj.userid,
          utuh.fj.tgl_update,
          utuh.fj.dokumen,
          utuh.fj.beban_antar_cabang,
          utuh.fj.kode_tagih,
          utuh.fj.kode_penjual,
          utuh.fj.bd,
          utuh.fj.bayar_mu,
          utuh.fj.tunai,
          utuh.fj.debet,
          utuh.fj.debet_tunai,
          utuh.fj.kredit,
          utuh.fj.kredit_dp,
          utuh.fj.kredit_diskon,
          utuh.fj.kredit_bp,
          utuh.fj.kredit_biaya,
          utuh.fj.voucher,
          utuh.fj.bulat,
          utuh.fj.kode_mk,
          utuh.fj.retur,
          utuh.fj.tum,
          utuh.fj.kode_tum,
          utuh.fj.koreksi,
          utuh.fj.referal,
          utuh.fj.kode_jual,
          utuh.fj.approval,
          utuh.fj.apptime,
          utuh.fj.fdo,
          utuh.fj.komplit,
          utuh.fj.fbm,
          utuh.fj.klaim,
          utuh.fj.tgl_trxfj,
          utuh.fj.nama_om,
          utuh.fj.nama_spv,
          utuh.fj.tgl_limpahan,
          utuh.fj.sales_penjual,
          utuh.fj.cetak_tunai,
          utuh.fj.kode_termin_cetak_fj,
        ];
        await connection.query(quFJ, valueFJ);
        if (utuh.fj.detail) {
          for (const detailFJ of utuh.fj.detail) {
            const valueDetail = [
              kodeFJUtuh,
              detailFJ.id_fj,
              kodeSJUtuh,
              detailFJ.id_sj,
              kodeSPMUtuh,
              detailFJ.id_do,
              detailFJ.kode_so,
              detailFJ.id_so,
              detailFJ.kode_item,
              detailFJ.diskripsi,
              detailFJ.satuan,
              detailFJ.qty,
              detailFJ.sat_std,
              detailFJ.qty_std,
              detailFJ.qty_sisa,
              detailFJ.kode_mu,
              detailFJ.kurs,
              detailFJ.kurs_pajak,
              detailFJ.harga_mu,
              detailFJ.diskon,
              detailFJ.diskon_mu,
              detailFJ.potongan_mu,
              detailFJ.kode_pajak,
              detailFJ.pajak,
              detailFJ.include,
              detailFJ.pajak_mu,
              detailFJ.jumlah_mu,
              detailFJ.jumlah_rp,
              detailFJ.berat,
              detailFJ.kode_dept,
              detailFJ.kode_kerja,
              detailFJ.hpp,
              detailFJ.bonus,
              detailFJ.id_bonus,
            ];

            await connection.query(quDetailFJ, valueDetail);
          }
        }
        if (utuh.fj.jurnal) {
          await jurnalOtomatis(utuh.fj.jurnal, connection, kodeFJUtuh, 'FJ UTUH');
        }
        if (utuh.fj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(utuh.fj.audit, connection, uCodeAudit[0]['@pUcode'], kodeFJUtuh);
        }
      }
    }
    if (patah) {
      if (patah.mb) {
        const [pUcodeMBPatah] = await getSp_GenerateUcode(body.entitas, 'MB');
        kodeMBPatah = pUcodeMBPatah[0]['@pUcode'];
        const valueMB = [
          kodeMBPatah,
          patah.mb.no_mb,
          patah.mb.tgl_mb,
          patah.mb.tgl_valuta,
          patah.mb.kode_gudang,
          patah.mb.kode_tujuan,
          patah.mb.netto_rp,
          patah.mb.total_berat,
          patah.mb.keterangan,
          patah.mb.status,
          patah.mb.userid,
          patah.mb.tgl_update,
          patah.mb.persediaan,
          patah.mb.no_reff,
          patah.mb.kode_supp,
          patah.mb.kode_cust,
          patah.mb.nopol,
          patah.mb.via,
          patah.mb.alamat_kirim,
          patah.mb.kontrak,
          patah.mb.status_export,
          patah.mb.kode_gudang_cabang,
          patah.mb.nama_gudang_cabang,
          patah.mb.fdo,
          patah.mb.fbm,
        ];
        await connection.query(quMB, valueMB);
        if (patah.mb.detail) {
          for (const detailMB of patah.mb.detail) {
            const valueDetailMB = [
              kodeMBPatah,
              detailMB.id_mb,
              detailMB.kode_pmb,
              detailMB.id_pmb,
              detailMB.kode_item,
              detailMB.satuan,
              detailMB.qty,
              detailMB.sat_std,
              detailMB.qty_std,
              detailMB.harga_rp,
              detailMB.jumlah_rp,
              detailMB.berat,
              detailMB.hpp,
              detailMB.no_kontrak,
              detailMB.kode_fpb,
              detailMB.id_fpb,
              detailMB.export,
              detailMB.no_refkontrak,
              detailMB.fbm_id_so,
              detailMB.fbm_kode_so,
              detailMB.nota,
              detailMB.berat_cetak,
              detailMB.no_mbref,
            ];
            await connection.query(quDetailMB, valueDetailMB);
          }
        }
        if (patah.mb.jurnal) {
          await jurnalOtomatis(patah.mb.jurnal, connection, kodeMBPatah, 'MB PATAH');
        }
        if (patah.mb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(patah.mb.audit, connection, uCodeAudit[0]['@pUcode'], kodeMBPatah);
        }
      }
    }
    if (pabrik) {
      if (pabrik.so) {
        const quSO = `INSERT INTO tb_m_so ( kode_so, no_so, tgl_so, no_reff, kode_sales, kode_cust, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, tutup, keterangan, status, approval, tgl_approval, userid, tgl_update, tgl_jatuh_tempo, tgl_BPB, tgl_dikirim, kirim_langsung, cara_kirim, kode_kirim, kode_jual, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota, keterangan_batal, fdo, komplit, fbm ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSODetail = `INSERT INTO tb_d_so ( kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_sisa_po, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal, kode_fpb, id_fpb, kode_fpac, id_fpac ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodePabrik] = await getSp_GenerateUcode(body.entitas, 'SO');
        kodeSOPabrik = pUcodePabrik[0]['@pUcode'];
        const value = [
          kodeSOPabrik,
          pabrik.so.no_so,
          pabrik.so.tgl_so,
          pabrik.so.no_reff,
          pabrik.so.kode_sales,
          pabrik.so.kode_cust,
          pabrik.so.alamat_kirim,
          pabrik.so.via,
          pabrik.so.fob,
          pabrik.so.kode_termin,
          pabrik.so.kode_mu,
          pabrik.so.kurs,
          pabrik.so.kurs_pajak,
          pabrik.so.kena_pajak,
          pabrik.so.diskon_dok,
          pabrik.so.total_mu,
          pabrik.so.diskon_dok_mu,
          pabrik.so.total_diskon_mu,
          pabrik.so.total_pajak_mu,
          pabrik.so.kirim_mu,
          pabrik.so.netto_mu,
          pabrik.so.total_rp,
          pabrik.so.diskon_dok_rp,
          pabrik.so.total_diskon_rp,
          pabrik.so.total_pajak_rp,
          pabrik.so.kirim_rp,
          pabrik.so.netto_rp,
          pabrik.so.total_berat,
          pabrik.so.tutup,
          pabrik.so.keterangan,
          pabrik.so.status,
          pabrik.so.approval,
          pabrik.so.tgl_approval,
          pabrik.so.userid,
          pabrik.so.tgl_update,
          pabrik.so.tgl_jatuh_tempo,
          pabrik.so.tgl_BPB,
          pabrik.so.tgl_dikirim,
          pabrik.so.kirim_langsung,
          pabrik.so.cara_kirim,
          pabrik.so.kode_kirim,
          pabrik.so.kode_jual,
          pabrik.so.status_kirim,
          pabrik.so.no_sjpabrik,
          pabrik.so.tgl_sjpabrik,
          pabrik.so.tgl_sjfax,
          pabrik.so.nota,
          pabrik.so.keterangan_batal,
          pabrik.so.fdo,
          pabrik.so.komplit,
          pabrik.so.fbm,
        ];
        await connection.query(quSO, value);
        if (pabrik.so.detail) {
          for (const detailSO of pabrik.so.detail) {
            const valueDetailSO = [
              kodeSOPabrik,
              detailSO.id_so,
              detailSO.kode_item,
              detailSO.diskripsi,
              detailSO.satuan,
              detailSO.qty,
              detailSO.sat_std,
              detailSO.qty_std,
              detailSO.qty_sisa,
              detailSO.qty_sisa_po,
              detailSO.kode_mu,
              detailSO.kurs,
              detailSO.kurs_pajak,
              detailSO.harga_mu,
              detailSO.diskon,
              detailSO.diskon_mu,
              detailSO.potongan_mu,
              detailSO.kode_pajak,
              detailSO.pajak,
              detailSO.include,
              detailSO.pajak_mu,
              detailSO.jumlah_mu,
              detailSO.jumlah_rp,
              detailSO.berat,
              detailSO.kode_dept,
              detailSO.kode_kerja,
              detailSO.qty_batal,
              detailSO.kode_fpb,
              detailSO.id_fpb,
              detailSO.kode_fpac,
              detailSO.id_fpac,
            ];
            await connection.query(quSODetail, valueDetailSO);
          }
        }
        if (pabrik.so.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.so.audit, connection, uCodeAudit[0]['@pUcode'], kodeSOPabrik);
        }
      }
      if (pabrik.spm) {
        const quSPM = `INSERT INTO tb_m_do ( kode_do, no_do, tgl_do, tgl_kirim, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual, keterangan_batal, nota, fdo ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailSPM = `INSERT INTO tb_d_do ( kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSPMPabrik] = await getSp_GenerateUcode(body.entitas, 'SPM');
        kodeSPMPabrik = pUcodeSPMPabrik[0]['@pUcode'];
        const valueSPM = [
          kodeSPMPabrik,
          pabrik.spm.no_do,
          pabrik.spm.tgl_do,
          pabrik.spm.tgl_kirim,
          pabrik.spm.kode_cust,
          pabrik.spm.alamat_kirim,
          pabrik.spm.via,
          pabrik.spm.fob,
          pabrik.spm.pengemudi,
          pabrik.spm.nopol,
          pabrik.spm.total_berat,
          pabrik.spm.keterangan,
          pabrik.spm.status,
          pabrik.spm.userid,
          pabrik.spm.tgl_update,
          pabrik.spm.kode_gudang,
          pabrik.spm.kode_kirim,
          pabrik.spm.kode_jual,
          pabrik.spm.keterangan_batal,
          pabrik.spm.nota,
          pabrik.spm.fdo,
        ];
        await connection.query(quSPM, valueSPM);
        if (pabrik.spm.detail) {
          for (const detailSPM of pabrik.spm.detail) {
            const valueDetailSPM = [
              kodeSPMPabrik,
              detailSPM.id_do,
              kodeSOPabrik,
              detailSPM.id_so,
              detailSPM.kode_item,
              detailSPM.diskripsi,
              detailSPM.satuan,
              detailSPM.qty,
              detailSPM.sat_std,
              detailSPM.qty_std,
              detailSPM.qty_sisa,
              detailSPM.kode_mu,
              detailSPM.kurs,
              detailSPM.kurs_pajak,
              detailSPM.harga_mu,
              detailSPM.diskon,
              detailSPM.diskon_mu,
              detailSPM.potongan_mu,
              detailSPM.kode_pajak,
              detailSPM.pajak,
              detailSPM.include,
              detailSPM.pajak_mu,
              detailSPM.jumlah_mu,
              detailSPM.jumlah_rp,
              detailSPM.berat,
              detailSPM.kode_dept,
              detailSPM.kode_kerja,
              detailSPM.qty_batal,
            ];
            await connection.query(quDetailSPM, valueDetailSPM);
          }
        }
        if (pabrik.spm.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.spm.audit, connection, uCodeAudit[0]['@pUcode'], kodeSPMPabrik);
        }
      }
      if (pabrik.sj) {
        const quSJ = `INSERT INTO tb_m_sj ( kode_sj, no_sj, tgl_sj, no_reff, kode_gudang, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, dokumen, kode_jual, kirim, nota, fdo, tgl_trxsj, cetak_tunai ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSJDetail = `INSERT INTO tb_d_sj ( kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak, harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu, no_kontrak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSJPabrik] = await getSp_GenerateUcode(body.entitas, 'SJ');
        kodeSJPabrik = pUcodeSJPabrik[0]['@pUcode'];
        const valueSJ = [
          kodeSJPabrik,
          pabrik.sj.no_sj,
          pabrik.sj.tgl_sj,
          pabrik.sj.no_reff,
          pabrik.sj.kode_gudang,
          pabrik.sj.kode_cust,
          pabrik.sj.alamat_kirim,
          pabrik.sj.via,
          pabrik.sj.fob,
          pabrik.sj.pengemudi,
          pabrik.sj.nopol,
          pabrik.sj.total_rp,
          pabrik.sj.total_diskon_rp,
          pabrik.sj.total_pajak_rp,
          pabrik.sj.netto_rp,
          pabrik.sj.total_berat,
          pabrik.sj.keterangan,
          pabrik.sj.status,
          pabrik.sj.userid,
          pabrik.sj.tgl_update,
          pabrik.sj.dokumen,
          pabrik.sj.kode_jual,
          pabrik.sj.kirim,
          pabrik.sj.nota,
          pabrik.sj.fdo,
          pabrik.sj.tgl_trxsj,
          pabrik.sj.cetak_tunai,
        ];

        await connection.query(quSJ, valueSJ);
        if (pabrik.sj.detail) {
          for (const detailSJ of pabrik.sj.detail) {
            const valueDetailSJ = [
              kodeSJPabrik,
              detailSJ.id_sj,
              kodeSPMPabrik,
              detailSJ.id_do,
              kodeSOPabrik,
              detailSJ.id_so,
              detailSJ.kode_item,
              detailSJ.diskripsi,
              detailSJ.satuan,
              detailSJ.qty,
              detailSJ.sat_std,
              detailSJ.qty_std,
              detailSJ.qty_sisa,
              detailSJ.qty_retur,
              detailSJ.kode_mu,
              detailSJ.kurs,
              detailSJ.kurs_pajak,
              detailSJ.harga_mu,
              detailSJ.hpp,
              detailSJ.diskon,
              detailSJ.diskon_mu,
              detailSJ.potongan_mu,
              detailSJ.kode_pajak,
              detailSJ.pajak,
              detailSJ.include,
              detailSJ.pajak_mu,
              detailSJ.jumlah_mu,
              detailSJ.jumlah_rp,
              detailSJ.kode_dept,
              detailSJ.kode_kerja,
              detailSJ.diskon_dok_mu,
              detailSJ.kirim_mu,
              detailSJ.no_kontrak,
              detailSJ.no_mbref,
            ];
            await connection.query(quSJDetail, valueDetailSJ);
          }
        }
        if (pabrik.sj.jurnal) {
          await jurnalOtomatis(pabrik.sj.jurnal, connection, kodeSJPabrik, 'SJ PABRIK');
        }
        if (pabrik.sj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.sj.audit, connection, uCodeAudit[0]['@pUcode'], kodeSJPabrik);
        }
      }
      if (pabrik.fj) {
        const quFJ = `INSERT INTO tb_m_fj ( kode_fj, no_fj, tgl_fj, tgl_buku, no_reff, kode_sales, kode_cust, kode_akun_piutang, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, uang_Muka_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, dokumen, beban_antar_cabang, kode_tagih, kode_penjual, bd, bayar_mu, tunai, debet, debet_tunai, kredit, kredit_dp, kredit_diskon, kredit_bp, kredit_biaya, voucher, bulat, kode_mk, retur, tum, kode_tum, koreksi, referal, kode_jual, approval, apptime, fdo, komplit, fbm, klaim, tgl_trxfj, nama_om, nama_spv, tgl_limpahan, sales_penjual, cetak_tunai, kode_termin_cetak_fj ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailFJ = `INSERT INTO tb_d_fj ( kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, hpp, bonus, id_bonus ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeFJPabrik] = await getSp_GenerateUcode(body.entitas, 'FJ');
        kodeFJPabrik = pUcodeFJPabrik[0]['@pUcode'];
        const valueFJ = [
          kodeFJPabrik,
          pabrik.fj.no_fj,
          pabrik.fj.tgl_fj,
          pabrik.fj.tgl_buku,
          pabrik.fj.no_reff,
          pabrik.fj.kode_sales,
          pabrik.fj.kode_cust,
          pabrik.fj.kode_akun_piutang,
          pabrik.fj.tgl_kirim,
          pabrik.fj.alamat_kirim,
          pabrik.fj.via,
          pabrik.fj.fob,
          pabrik.fj.kode_termin,
          pabrik.fj.kode_mu,
          pabrik.fj.kurs,
          pabrik.fj.kurs_pajak,
          pabrik.fj.kena_pajak,
          pabrik.fj.no_faktur_pajak,
          pabrik.fj.diskon_dok,
          pabrik.fj.total_mu,
          pabrik.fj.diskon_dok_mu,
          pabrik.fj.total_diskon_mu,
          pabrik.fj.total_pajak_mu,
          pabrik.fj.kirim_mu,
          pabrik.fj.netto_mu,
          pabrik.fj.uang_Muka_mu,
          pabrik.fj.memo_mu,
          pabrik.fj.lunas_mu,
          pabrik.fj.memo_pajak,
          pabrik.fj.lunas_pajak,
          pabrik.fj.total_rp,
          pabrik.fj.diskon_dok_rp,
          pabrik.fj.total_diskon_rp,
          pabrik.fj.total_pajak_rp,
          pabrik.fj.kirim_rp,
          pabrik.fj.netto_rp,
          pabrik.fj.total_berat,
          pabrik.fj.kode_akun_kirim,
          pabrik.fj.kode_akun_diskon_termin,
          pabrik.fj.kode_akun_diskon_dok,
          pabrik.fj.keterangan,
          pabrik.fj.status,
          pabrik.fj.userid,
          pabrik.fj.tgl_update,
          pabrik.fj.dokumen,
          pabrik.fj.beban_antar_cabang,
          pabrik.fj.kode_tagih,
          pabrik.fj.kode_penjual,
          pabrik.fj.bd,
          pabrik.fj.bayar_mu,
          pabrik.fj.tunai,
          pabrik.fj.debet,
          pabrik.fj.debet_tunai,
          pabrik.fj.kredit,
          pabrik.fj.kredit_dp,
          pabrik.fj.kredit_diskon,
          pabrik.fj.kredit_bp,
          pabrik.fj.kredit_biaya,
          pabrik.fj.voucher,
          pabrik.fj.bulat,
          pabrik.fj.kode_mk,
          pabrik.fj.retur,
          pabrik.fj.tum,
          pabrik.fj.kode_tum,
          pabrik.fj.koreksi,
          pabrik.fj.referal,
          pabrik.fj.kode_jual,
          pabrik.fj.approval,
          pabrik.fj.apptime,
          pabrik.fj.fdo,
          pabrik.fj.komplit,
          pabrik.fj.fbm,
          pabrik.fj.klaim,
          pabrik.fj.tgl_trxfj,
          pabrik.fj.nama_om,
          pabrik.fj.nama_spv,
          pabrik.fj.tgl_limpahan,
          pabrik.fj.sales_penjual,
          pabrik.fj.cetak_tunai,
          pabrik.fj.kode_termin_cetak_fj,
        ];
        await connection.query(quFJ, valueFJ);
        if (pabrik.fj.detail) {
          for (const detailFJ of pabrik.fj.detail) {
            const valueDetail = [
              kodeFJPabrik,
              detailFJ.id_fj,
              kodeSJPabrik,
              detailFJ.id_sj,
              kodeSPMPabrik,
              detailFJ.id_do,
              kodeSOPabrik,
              detailFJ.id_so,
              detailFJ.kode_item,
              detailFJ.diskripsi,
              detailFJ.satuan,
              detailFJ.qty,
              detailFJ.sat_std,
              detailFJ.qty_std,
              detailFJ.qty_sisa,
              detailFJ.kode_mu,
              detailFJ.kurs,
              detailFJ.kurs_pajak,
              detailFJ.harga_mu,
              detailFJ.diskon,
              detailFJ.diskon_mu,
              detailFJ.potongan_mu,
              detailFJ.kode_pajak,
              detailFJ.pajak,
              detailFJ.include,
              detailFJ.pajak_mu,
              detailFJ.jumlah_mu,
              detailFJ.jumlah_rp,
              detailFJ.berat,
              detailFJ.kode_dept,
              detailFJ.kode_kerja,
              detailFJ.hpp,
              detailFJ.bonus,
              detailFJ.id_bonus,
            ];

            await connection.query(quDetailFJ, valueDetail);
          }
        }
        if (pabrik.fj.jurnal) {
          await jurnalOtomatis(pabrik.fj.jurnal, connection, kodeFJPabrik, 'FJ PABRIK');
        }
        if (pabrik.fj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.fj.audit, connection, uCodeAudit[0]['@pUcode'], kodeFJPabrik);
        }
      }
    }
    if (expedisi) {
      if (expedisi.so) {
        const quSO = `INSERT INTO tb_m_so ( kode_so, no_so, tgl_so, no_reff, kode_sales, kode_cust, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, tutup, keterangan, status, approval, tgl_approval, userid, tgl_update, tgl_jatuh_tempo, tgl_BPB, tgl_dikirim, kirim_langsung, cara_kirim, kode_kirim, kode_jual, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota, keterangan_batal, fdo, komplit, fbm ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSODetail = `INSERT INTO tb_d_so ( kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_sisa_po, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal, kode_fpb, id_fpb, kode_fpac, id_fpac ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeExpedisi] = await getSp_GenerateUcode(body.entitas, 'SO');
        kodeSOExpedisi = pUcodeExpedisi[0]['@pUcode'];
        const value = [
          kodeSOExpedisi,
          expedisi.so.no_so,
          expedisi.so.tgl_so,
          expedisi.so.no_reff,
          expedisi.so.kode_sales,
          expedisi.so.kode_cust,
          expedisi.so.alamat_kirim,
          expedisi.so.via,
          expedisi.so.fob,
          expedisi.so.kode_termin,
          expedisi.so.kode_mu,
          expedisi.so.kurs,
          expedisi.so.kurs_pajak,
          expedisi.so.kena_pajak,
          expedisi.so.diskon_dok,
          expedisi.so.total_mu,
          expedisi.so.diskon_dok_mu,
          expedisi.so.total_diskon_mu,
          expedisi.so.total_pajak_mu,
          expedisi.so.kirim_mu,
          expedisi.so.netto_mu,
          expedisi.so.total_rp,
          expedisi.so.diskon_dok_rp,
          expedisi.so.total_diskon_rp,
          expedisi.so.total_pajak_rp,
          expedisi.so.kirim_rp,
          expedisi.so.netto_rp,
          expedisi.so.total_berat,
          expedisi.so.tutup,
          expedisi.so.keterangan,
          expedisi.so.status,
          expedisi.so.approval,
          expedisi.so.tgl_approval,
          expedisi.so.userid,
          expedisi.so.tgl_update,
          expedisi.so.tgl_jatuh_tempo,
          expedisi.so.tgl_BPB,
          expedisi.so.tgl_dikirim,
          expedisi.so.kirim_langsung,
          expedisi.so.cara_kirim,
          expedisi.so.kode_kirim,
          expedisi.so.kode_jual,
          expedisi.so.status_kirim,
          expedisi.so.no_sjpabrik,
          expedisi.so.tgl_sjpabrik,
          expedisi.so.tgl_sjfax,
          expedisi.so.nota,
          expedisi.so.keterangan_batal,
          expedisi.so.fdo,
          expedisi.so.komplit,
          expedisi.so.fbm,
        ];
        await connection.query(quSO, value);
        if (expedisi.so.detail) {
          for (const detailSO of expedisi.so.detail) {
            const valueDetailSO = [
              kodeSOExpedisi,
              detailSO.id_so,
              detailSO.kode_item,
              detailSO.diskripsi,
              detailSO.satuan,
              detailSO.qty,
              detailSO.sat_std,
              detailSO.qty_std,
              detailSO.qty_sisa,
              detailSO.qty_sisa_po,
              detailSO.kode_mu,
              detailSO.kurs,
              detailSO.kurs_pajak,
              detailSO.harga_mu,
              detailSO.diskon,
              detailSO.diskon_mu,
              detailSO.potongan_mu,
              detailSO.kode_pajak,
              detailSO.pajak,
              detailSO.include,
              detailSO.pajak_mu,
              detailSO.jumlah_mu,
              detailSO.jumlah_rp,
              detailSO.berat,
              detailSO.kode_dept,
              detailSO.kode_kerja,
              detailSO.qty_batal,
              detailSO.kode_fpb,
              detailSO.id_fpb,
              detailSO.kode_fpac,
              detailSO.id_fpac,
            ];
            await connection.query(quSODetail, valueDetailSO);
          }
        }
        if (expedisi.so.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(expedisi.so.audit, connection, uCodeAudit[0]['@pUcode'], kodeSOExpedisi);
        }
      }
      if (expedisi.spm) {
        const quSPM = `INSERT INTO tb_m_do ( kode_do, no_do, tgl_do, tgl_kirim, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual, keterangan_batal, nota, fdo ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailSPM = `INSERT INTO tb_d_do ( kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSPMExpedisi] = await getSp_GenerateUcode(body.entitas, 'SPM');
        kodeSPMExpedisi = pUcodeSPMExpedisi[0]['@pUcode'];
        const valueSPM = [
          kodeSPMExpedisi,
          expedisi.spm.no_do,
          expedisi.spm.tgl_do,
          expedisi.spm.tgl_kirim,
          expedisi.spm.kode_cust,
          expedisi.spm.alamat_kirim,
          expedisi.spm.via,
          expedisi.spm.fob,
          expedisi.spm.pengemudi,
          expedisi.spm.nopol,
          expedisi.spm.total_berat,
          expedisi.spm.keterangan,
          expedisi.spm.status,
          expedisi.spm.userid,
          expedisi.spm.tgl_update,
          expedisi.spm.kode_gudang,
          expedisi.spm.kode_kirim,
          expedisi.spm.kode_jual,
          expedisi.spm.keterangan_batal,
          expedisi.spm.nota,
          expedisi.spm.fdo,
        ];
        await connection.query(quSPM, valueSPM);
        if (expedisi.spm.detail) {
          for (const detailSPM of expedisi.spm.detail) {
            const valueDetailSPM = [
              kodeSPMExpedisi,
              detailSPM.id_do,
              kodeSOExpedisi,
              detailSPM.id_so,
              detailSPM.kode_item,
              detailSPM.diskripsi,
              detailSPM.satuan,
              detailSPM.qty,
              detailSPM.sat_std,
              detailSPM.qty_std,
              detailSPM.qty_sisa,
              detailSPM.kode_mu,
              detailSPM.kurs,
              detailSPM.kurs_pajak,
              detailSPM.harga_mu,
              detailSPM.diskon,
              detailSPM.diskon_mu,
              detailSPM.potongan_mu,
              detailSPM.kode_pajak,
              detailSPM.pajak,
              detailSPM.include,
              detailSPM.pajak_mu,
              detailSPM.jumlah_mu,
              detailSPM.jumlah_rp,
              detailSPM.berat,
              detailSPM.kode_dept,
              detailSPM.kode_kerja,
              detailSPM.qty_batal,
            ];
            await connection.query(quDetailSPM, valueDetailSPM);
          }
        }
        if (expedisi.spm.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(expedisi.spm.audit, connection, uCodeAudit[0]['@pUcode'], kodeSPMExpedisi);
        }
      }
      if (expedisi.sj) {
        const quSJ = `INSERT INTO tb_m_sj ( kode_sj, no_sj, tgl_sj, no_reff, kode_gudang, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, dokumen, kode_jual, kirim, nota, fdo, tgl_trxsj, cetak_tunai ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quSJDetail = `INSERT INTO tb_d_sj ( kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak, harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu, no_kontrak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeSJExpedisi] = await getSp_GenerateUcode(body.entitas, 'SJ');
        kodeSJExpedisi = pUcodeSJExpedisi[0]['@pUcode'];
        const valueSJ = [
          kodeSJExpedisi,
          expedisi.sj.no_sj,
          expedisi.sj.tgl_sj,
          expedisi.sj.no_reff,
          expedisi.sj.kode_gudang,
          expedisi.sj.kode_cust,
          expedisi.sj.alamat_kirim,
          expedisi.sj.via,
          expedisi.sj.fob,
          expedisi.sj.pengemudi,
          expedisi.sj.nopol,
          expedisi.sj.total_rp,
          expedisi.sj.total_diskon_rp,
          expedisi.sj.total_pajak_rp,
          expedisi.sj.netto_rp,
          expedisi.sj.total_berat,
          expedisi.sj.keterangan,
          expedisi.sj.status,
          expedisi.sj.userid,
          expedisi.sj.tgl_update,
          expedisi.sj.dokumen,
          expedisi.sj.kode_jual,
          expedisi.sj.kirim,
          expedisi.sj.nota,
          expedisi.sj.fdo,
          expedisi.sj.tgl_trxsj,
          expedisi.sj.cetak_tunai,
        ];

        await connection.query(quSJ, valueSJ);
        if (expedisi.sj.detail) {
          for (const detailSJ of expedisi.sj.detail) {
            const valueDetailSJ = [
              kodeSJExpedisi,
              detailSJ.id_sj,
              kodeSPMExpedisi,
              detailSJ.id_do,
              kodeSOExpedisi,
              detailSJ.id_so,
              detailSJ.kode_item,
              detailSJ.diskripsi,
              detailSJ.satuan,
              detailSJ.qty,
              detailSJ.sat_std,
              detailSJ.qty_std,
              detailSJ.qty_sisa,
              detailSJ.qty_retur,
              detailSJ.kode_mu,
              detailSJ.kurs,
              detailSJ.kurs_pajak,
              detailSJ.harga_mu,
              detailSJ.hpp,
              detailSJ.diskon,
              detailSJ.diskon_mu,
              detailSJ.potongan_mu,
              detailSJ.kode_pajak,
              detailSJ.pajak,
              detailSJ.include,
              detailSJ.pajak_mu,
              detailSJ.jumlah_mu,
              detailSJ.jumlah_rp,
              detailSJ.kode_dept,
              detailSJ.kode_kerja,
              detailSJ.diskon_dok_mu,
              detailSJ.kirim_mu,
              detailSJ.no_kontrak,
              detailSJ.no_mbref,
            ];
            await connection.query(quSJDetail, valueDetailSJ);
          }
        }
        if (expedisi.sj.jurnal) {
          await jurnalOtomatis(expedisi.sj.jurnal, connection, kodeSJExpedisi, 'SJ EXPEDISI');
        }
        if (expedisi.sj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(expedisi.sj.audit, connection, uCodeAudit[0]['@pUcode'], kodeSJExpedisi);
        }
      }
      if (expedisi.fj) {
        const quFJ = `INSERT INTO tb_m_fj ( kode_fj, no_fj, tgl_fj, tgl_buku, no_reff, kode_sales, kode_cust, kode_akun_piutang, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, uang_Muka_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, dokumen, beban_antar_cabang, kode_tagih, kode_penjual, bd, bayar_mu, tunai, debet, debet_tunai, kredit, kredit_dp, kredit_diskon, kredit_bp, kredit_biaya, voucher, bulat, kode_mk, retur, tum, kode_tum, koreksi, referal, kode_jual, approval, apptime, fdo, komplit, fbm, klaim, tgl_trxfj, nama_om, nama_spv, tgl_limpahan, sales_penjual, cetak_tunai, kode_termin_cetak_fj ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailFJ = `INSERT INTO tb_d_fj ( kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, hpp, bonus, id_bonus ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [pUcodeFJExpedisi] = await getSp_GenerateUcode(body.entitas, 'FJ');
        kodeFJExpedisi = pUcodeFJExpedisi[0]['@pUcode'];
        const valueFJ = [
          kodeFJExpedisi,
          expedisi.fj.no_fj,
          expedisi.fj.tgl_fj,
          expedisi.fj.tgl_buku,
          expedisi.fj.no_reff,
          expedisi.fj.kode_sales,
          expedisi.fj.kode_cust,
          expedisi.fj.kode_akun_piutang,
          expedisi.fj.tgl_kirim,
          expedisi.fj.alamat_kirim,
          expedisi.fj.via,
          expedisi.fj.fob,
          expedisi.fj.kode_termin,
          expedisi.fj.kode_mu,
          expedisi.fj.kurs,
          expedisi.fj.kurs_pajak,
          expedisi.fj.kena_pajak,
          expedisi.fj.no_faktur_pajak,
          expedisi.fj.diskon_dok,
          expedisi.fj.total_mu,
          expedisi.fj.diskon_dok_mu,
          expedisi.fj.total_diskon_mu,
          expedisi.fj.total_pajak_mu,
          expedisi.fj.kirim_mu,
          expedisi.fj.netto_mu,
          expedisi.fj.uang_Muka_mu,
          expedisi.fj.memo_mu,
          expedisi.fj.lunas_mu,
          expedisi.fj.memo_pajak,
          expedisi.fj.lunas_pajak,
          expedisi.fj.total_rp,
          expedisi.fj.diskon_dok_rp,
          expedisi.fj.total_diskon_rp,
          expedisi.fj.total_pajak_rp,
          expedisi.fj.kirim_rp,
          expedisi.fj.netto_rp,
          expedisi.fj.total_berat,
          expedisi.fj.kode_akun_kirim,
          expedisi.fj.kode_akun_diskon_termin,
          expedisi.fj.kode_akun_diskon_dok,
          expedisi.fj.keterangan,
          expedisi.fj.status,
          expedisi.fj.userid,
          expedisi.fj.tgl_update,
          expedisi.fj.dokumen,
          expedisi.fj.beban_antar_cabang,
          expedisi.fj.kode_tagih,
          expedisi.fj.kode_penjual,
          expedisi.fj.bd,
          expedisi.fj.bayar_mu,
          expedisi.fj.tunai,
          expedisi.fj.debet,
          expedisi.fj.debet_tunai,
          expedisi.fj.kredit,
          expedisi.fj.kredit_dp,
          expedisi.fj.kredit_diskon,
          expedisi.fj.kredit_bp,
          expedisi.fj.kredit_biaya,
          expedisi.fj.voucher,
          expedisi.fj.bulat,
          expedisi.fj.kode_mk,
          expedisi.fj.retur,
          expedisi.fj.tum,
          expedisi.fj.kode_tum,
          expedisi.fj.koreksi,
          expedisi.fj.referal,
          expedisi.fj.kode_jual,
          expedisi.fj.approval,
          expedisi.fj.apptime,
          expedisi.fj.fdo,
          expedisi.fj.komplit,
          expedisi.fj.fbm,
          expedisi.fj.klaim,
          expedisi.fj.tgl_trxfj,
          expedisi.fj.nama_om,
          expedisi.fj.nama_spv,
          expedisi.fj.tgl_limpahan,
          expedisi.fj.sales_penjual,
          expedisi.fj.cetak_tunai,
          expedisi.fj.kode_termin_cetak_fj,
        ];
        await connection.query(quFJ, valueFJ);
        if (expedisi.fj.detail) {
          for (const detailFJ of expedisi.fj.detail) {
            const valueDetail = [
              kodeFJExpedisi,
              detailFJ.id_fj,
              kodeSJExpedisi,
              detailFJ.id_sj,
              kodeSPMExpedisi,
              detailFJ.id_do,
              kodeSOExpedisi,
              detailFJ.id_so,
              detailFJ.kode_item,
              detailFJ.diskripsi,
              detailFJ.satuan,
              detailFJ.qty,
              detailFJ.sat_std,
              detailFJ.qty_std,
              detailFJ.qty_sisa,
              detailFJ.kode_mu,
              detailFJ.kurs,
              detailFJ.kurs_pajak,
              detailFJ.harga_mu,
              detailFJ.diskon,
              detailFJ.diskon_mu,
              detailFJ.potongan_mu,
              detailFJ.kode_pajak,
              detailFJ.pajak,
              detailFJ.include,
              detailFJ.pajak_mu,
              detailFJ.jumlah_mu,
              detailFJ.jumlah_rp,
              detailFJ.berat,
              detailFJ.kode_dept,
              detailFJ.kode_kerja,
              detailFJ.hpp,
              detailFJ.bonus,
              detailFJ.id_bonus,
            ];

            await connection.query(quDetailFJ, valueDetail);
          }
        }
        if (expedisi.fj.jurnal) {
          await jurnalOtomatis(expedisi.fj.jurnal, connection, kodeFJExpedisi, 'FJ EXPEDISI');
        }
        if (expedisi.fj.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(expedisi.fj.audit, connection, uCodeAudit[0]['@pUcode'], kodeFJExpedisi);
        }
      }
    }
    const data = {
      kodeMBPatah: kodeMBPatah,
      kodeSPMUtuh: kodeSPMUtuh,
      kodeSJUtuh: kodeSJUtuh,
      kodeFJUtuh: kodeFJUtuh,
      kodeSOExpedisi: kodeSOExpedisi,
      kodeSPMExpedisi: kodeSPMExpedisi,
      kodeSJExpedisi: kodeSJExpedisi,
      kodeFJExpedisi: kodeFJExpedisi,
      kodeSOPabrik: kodeSOPabrik,
      kodeSPMPabrik: kodeSPMPabrik,
      kodeSJPabrik: kodeSJPabrik,
      kodeFJPabrik: kodeFJPabrik,
    };
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

const postBatalApprovalFBM = async (connection, body) => {
  let kodeMBPatah;
  let kodeMBUtuh;
  let kodeTTBPabrik;
  const { utuh, pabrik, patah } = body;
  try {
    const quMB = `INSERT INTO tb_m_mb ( kode_mb, no_mb, tgl_mb, tgl_valuta, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, status, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak, status_export, kode_gudang_cabang, nama_gudang_cabang, fdo, fbm ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDetailMB = `INSERT INTO tb_d_mb ( kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, berat, hpp, no_kontrak, kode_fpb, id_fpb, export, no_refkontrak, fbm_id_so, fbm_kode_so, nota, berat_cetak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    if (utuh) {
      if (utuh.mb) {
        const [pUcodeMBUtuh] = await getSp_GenerateUcode(body.entitas, 'MB');
        kodeMBUtuh = pUcodeMBUtuh[0]['@pUcode'];
        const valueMB = [
          kodeMBUtuh,
          utuh.mb.no_mb,
          utuh.mb.tgl_mb,
          utuh.mb.tgl_valuta,
          utuh.mb.kode_gudang,
          utuh.mb.kode_tujuan,
          utuh.mb.netto_rp,
          utuh.mb.total_berat,
          utuh.mb.keterangan,
          utuh.mb.status,
          utuh.mb.userid,
          utuh.mb.tgl_update,
          utuh.mb.persediaan,
          utuh.mb.no_reff,
          utuh.mb.kode_supp,
          utuh.mb.kode_cust,
          utuh.mb.nopol,
          utuh.mb.via,
          utuh.mb.alamat_kirim,
          utuh.mb.kontrak,
          utuh.mb.status_export,
          utuh.mb.kode_gudang_cabang,
          utuh.mb.nama_gudang_cabang,
          utuh.mb.fdo,
          utuh.mb.fbm,
        ];
        await connection.query(quMB, valueMB);
        if (utuh.mb.detail) {
          for (const detailMB of utuh.mb.detail) {
            const valueDetailMB = [
              kodeMBUtuh,
              detailMB.id_mb,
              detailMB.kode_pmb,
              detailMB.id_pmb,
              detailMB.kode_item,
              detailMB.satuan,
              detailMB.qty,
              detailMB.sat_std,
              detailMB.qty_std,
              detailMB.harga_rp,
              detailMB.jumlah_rp,
              detailMB.berat,
              detailMB.hpp,
              detailMB.no_kontrak,
              detailMB.kode_fpb,
              detailMB.id_fpb,
              detailMB.export,
              detailMB.no_refkontrak,
              detailMB.fbm_id_so,
              detailMB.fbm_kode_so,
              detailMB.nota,
              detailMB.berat_cetak,
              detailMB.no_mbref,
            ];
            await connection.query(quDetailMB, valueDetailMB);
          }
        }
        if (utuh.mb.jurnal) {
          await jurnalOtomatis(utuh.mb.jurnal, connection, kodeMBUtuh, 'MB UTUH');
        }
        if (utuh.mb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(utuh.mb.audit, connection, uCodeAudit[0]['@pUcode'], kodeMBUtuh);
        }
      }
    }
    if (patah) {
      if (patah.mb) {
        const [pUcodeMBPatah] = await getSp_GenerateUcode(body.entitas, 'MB');
        kodeMBPatah = pUcodeMBPatah[0]['@pUcode'];
        const valueMB = [
          kodeMBPatah,
          patah.mb.no_mb,
          patah.mb.tgl_mb,
          patah.mb.tgl_valuta,
          patah.mb.kode_gudang,
          patah.mb.kode_tujuan,
          patah.mb.netto_rp,
          patah.mb.total_berat,
          patah.mb.keterangan,
          patah.mb.status,
          patah.mb.userid,
          patah.mb.tgl_update,
          patah.mb.persediaan,
          patah.mb.no_reff,
          patah.mb.kode_supp,
          patah.mb.kode_cust,
          patah.mb.nopol,
          patah.mb.via,
          patah.mb.alamat_kirim,
          patah.mb.kontrak,
          patah.mb.status_export,
          patah.mb.kode_gudang_cabang,
          patah.mb.nama_gudang_cabang,
          patah.mb.fdo,
          patah.mb.fbm,
        ];
        await connection.query(quMB, valueMB);
        if (patah.mb.detail) {
          for (const detailMB of patah.mb.detail) {
            const valueDetailMB = [
              kodeMBPatah,
              detailMB.id_mb,
              detailMB.kode_pmb,
              detailMB.id_pmb,
              detailMB.kode_item,
              detailMB.satuan,
              detailMB.qty,
              detailMB.sat_std,
              detailMB.qty_std,
              detailMB.harga_rp,
              detailMB.jumlah_rp,
              detailMB.berat,
              detailMB.hpp,
              detailMB.no_kontrak,
              detailMB.kode_fpb,
              detailMB.id_fpb,
              detailMB.export,
              detailMB.no_refkontrak,
              detailMB.fbm_id_so,
              detailMB.fbm_kode_so,
              detailMB.nota,
              detailMB.berat_cetak,
              detailMB.no_mbref,
            ];
            await connection.query(quDetailMB, valueDetailMB);
          }
        }
        if (patah.mb.jurnal) {
          await jurnalOtomatis(patah.mb.jurnal, connection, kodeMBPatah, 'MB PATAH');
        }
        if (patah.mb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(patah.mb.audit, connection, uCodeAudit[0]['@pUcode'], kodeMBPatah);
        }
      }
    }
    if (pabrik) {
      if (pabrik.ttb) {
        const quTTB = `INSERT INTO tb_m_ttb ( kode_ttb, no_ttb, tgl_ttb, tgl_buku, no_reff, dokumen, kode_gudang, kode_cust, via, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, status, userid, tgl_update, kode_jual, alasan, jenis_ttb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailTTB = `INSERT INTO tb_d_ttb ( kode_ttb, id_ttb, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, hpp, qty_sisa_lkb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [kodeTTBPabrikRes] = await getSp_GenerateUcode(body.entitas, 'TB');
        kodeTTBPabrik = kodeTTBPabrikRes[0]['@pUcode'];

        const valueTTB = [
          kodeTTBPabrik,
          pabrik.ttb.no_ttb,
          pabrik.ttb.tgl_ttb,
          pabrik.ttb.tgl_buku,
          pabrik.ttb.no_reff,
          pabrik.ttb.dokumen,
          pabrik.ttb.kode_gudang,
          pabrik.ttb.kode_cust,
          pabrik.ttb.via,
          pabrik.ttb.pengemudi,
          pabrik.ttb.nopol,
          pabrik.ttb.total_rp,
          pabrik.ttb.total_diskon_rp,
          pabrik.ttb.total_pajak_rp,
          pabrik.ttb.netto_rp,
          pabrik.ttb.keterangan,
          pabrik.ttb.status,
          pabrik.ttb.userid,
          pabrik.ttb.tgl_update,
          pabrik.ttb.kode_jual,
          pabrik.ttb.alasan,
          pabrik.ttb.jenis_ttb,
        ];

        await connection.query(quTTB, valueTTB);
        if (pabrik.ttb.detail) {
          for (const detailTTBPabrik of pabrik.ttb.detail) {
            const valuePabrik = [
              kodeTTBPabrik,
              detailTTBPabrik.id_ttb,
              detailTTBPabrik.kode_sj,
              detailTTBPabrik.id_sj,
              detailTTBPabrik.kode_do,
              detailTTBPabrik.id_do,
              detailTTBPabrik.kode_so,
              detailTTBPabrik.id_so,
              detailTTBPabrik.kode_item,
              detailTTBPabrik.diskripsi,
              detailTTBPabrik.satuan,
              detailTTBPabrik.qty,
              detailTTBPabrik.sat_std,
              detailTTBPabrik.qty_std,
              detailTTBPabrik.qty_sisa,
              detailTTBPabrik.kode_mu,
              detailTTBPabrik.kurs,
              detailTTBPabrik.kurs_pajak,
              detailTTBPabrik.harga_mu,
              detailTTBPabrik.diskon,
              detailTTBPabrik.diskon_mu,
              detailTTBPabrik.potongan_mu,
              detailTTBPabrik.kode_pajak,
              detailTTBPabrik.pajak,
              detailTTBPabrik.include,
              detailTTBPabrik.pajak_mu,
              detailTTBPabrik.jumlah_mu,
              detailTTBPabrik.jumlah_rp,
              detailTTBPabrik.ket,
              detailTTBPabrik.kode_dept,
              detailTTBPabrik.kode_kerja,
              detailTTBPabrik.hpp,
              detailTTBPabrik.qty_sisa_lkb,
            ];
            await connection.query(quDetailTTB, valuePabrik);
          }
        }
        if (pabrik.ttb.jurnal) {
          await jurnalOtomatis(pabrik.ttb.jurnal, connection, kodeTTBPabrik, 'TTB PATAH');
        }
        if (pabrik.ttb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.ttb.audit, connection, uCodeAudit[0]['@pUcode'], kodeTTBPabrik);
        }
      }
    }

    const data = {
      kodeMBPatah: kodeMBPatah,
      kodeMBUtuh: kodeMBUtuh,
      kodeTTBPabrik: kodeTTBPabrik,
    };
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};

const postBatalApprovalFBMMKL = async (connection, body) => {
  let kodeTTBPabrik;
  let kodeMBPatah;
  let kodeTTBUtuh;

  const { pabrik, utuh, patah } = body;
  try {
     const quMB = `INSERT INTO tb_m_mb ( kode_mb, no_mb, tgl_mb, tgl_valuta, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, status, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak, status_export, kode_gudang_cabang, nama_gudang_cabang, fdo, fbm ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
     const quDetailMB = `INSERT INTO tb_d_mb ( kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, berat, hpp, no_kontrak, kode_fpb, id_fpb, export, no_refkontrak, fbm_id_so, fbm_kode_so, nota, berat_cetak, no_mbref ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    
    if (pabrik) {
      if (pabrik.ttb) {
        const quTTB = `INSERT INTO tb_m_ttb ( kode_ttb, no_ttb, tgl_ttb, tgl_buku, no_reff, dokumen, kode_gudang, kode_cust, via, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, status, userid, tgl_update, kode_jual, alasan, jenis_ttb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailTTB = `INSERT INTO tb_d_ttb ( kode_ttb, id_ttb, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, hpp, qty_sisa_lkb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [kodeTTBPabrikRes] = await getSp_GenerateUcode(body.entitas, 'TB');
        kodeTTBPabrik = kodeTTBPabrikRes[0]['@pUcode'];

        const valueTTB = [
          kodeTTBPabrik,
          pabrik.ttb.no_ttb,
          pabrik.ttb.tgl_ttb,
          pabrik.ttb.tgl_buku,
          pabrik.ttb.no_reff,
          pabrik.ttb.dokumen,
          pabrik.ttb.kode_gudang,
          pabrik.ttb.kode_cust,
          pabrik.ttb.via,
          pabrik.ttb.pengemudi,
          pabrik.ttb.nopol,
          pabrik.ttb.total_rp,
          pabrik.ttb.total_diskon_rp,
          pabrik.ttb.total_pajak_rp,
          pabrik.ttb.netto_rp,
          pabrik.ttb.keterangan,
          pabrik.ttb.status,
          pabrik.ttb.userid,
          pabrik.ttb.tgl_update,
          pabrik.ttb.kode_jual,
          pabrik.ttb.alasan,
          pabrik.ttb.jenis_ttb,
        ];

        await connection.query(quTTB, valueTTB);
        if (pabrik.ttb.detail) {
          for (const detailTTBPabrik of pabrik.ttb.detail) {
            const valuePabrik = [
              kodeTTBPabrik,
              detailTTBPabrik.id_ttb,
              detailTTBPabrik.kode_sj,
              detailTTBPabrik.id_sj,
              detailTTBPabrik.kode_do,
              detailTTBPabrik.id_do,
              detailTTBPabrik.kode_so,
              detailTTBPabrik.id_so,
              detailTTBPabrik.kode_item,
              detailTTBPabrik.diskripsi,
              detailTTBPabrik.satuan,
              detailTTBPabrik.qty,
              detailTTBPabrik.sat_std,
              detailTTBPabrik.qty_std,
              detailTTBPabrik.qty_sisa,
              detailTTBPabrik.kode_mu,
              detailTTBPabrik.kurs,
              detailTTBPabrik.kurs_pajak,
              detailTTBPabrik.harga_mu,
              detailTTBPabrik.diskon,
              detailTTBPabrik.diskon_mu,
              detailTTBPabrik.potongan_mu,
              detailTTBPabrik.kode_pajak,
              detailTTBPabrik.pajak,
              detailTTBPabrik.include,
              detailTTBPabrik.pajak_mu,
              detailTTBPabrik.jumlah_mu,
              detailTTBPabrik.jumlah_rp,
              detailTTBPabrik.ket,
              detailTTBPabrik.kode_dept,
              detailTTBPabrik.kode_kerja,
              detailTTBPabrik.hpp,
              detailTTBPabrik.qty_sisa_lkb,
            ];
            await connection.query(quDetailTTB, valuePabrik);
          }
        }
        if (pabrik.ttb.jurnal) {
          await jurnalOtomatis(pabrik.ttb.jurnal, connection, kodeTTBPabrik, 'TTB PATAH');
        }
        if (pabrik.ttb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(pabrik.ttb.audit, connection, uCodeAudit[0]['@pUcode'], kodeTTBPabrik);
        }
      }
    }
    if (utuh) {
      if (utuh.ttb) {
        const quTTB = `INSERT INTO tb_m_ttb ( kode_ttb, no_ttb, tgl_ttb, tgl_buku, no_reff, dokumen, kode_gudang, kode_cust, via, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, status, userid, tgl_update, kode_jual, alasan, jenis_ttb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const quDetailTTB = `INSERT INTO tb_d_ttb ( kode_ttb, id_ttb, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, hpp, qty_sisa_lkb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
        const [kodeTTBUtuhRes] = await getSp_GenerateUcode(body.entitas, 'TB');
        kodeTTBUtuh = kodeTTBUtuhRes[0]['@pUcode'];

        const valueTTB = [
          kodeTTBUtuh,
          utuh.ttb.no_ttb,
          utuh.ttb.tgl_ttb,
          utuh.ttb.tgl_buku,
          utuh.ttb.no_reff,
          utuh.ttb.dokumen,
          utuh.ttb.kode_gudang,
          utuh.ttb.kode_cust,
          utuh.ttb.via,
          utuh.ttb.pengemudi,
          utuh.ttb.nopol,
          utuh.ttb.total_rp,
          utuh.ttb.total_diskon_rp,
          utuh.ttb.total_pajak_rp,
          utuh.ttb.netto_rp,
          utuh.ttb.keterangan,
          utuh.ttb.status,
          utuh.ttb.userid,
          utuh.ttb.tgl_update,
          utuh.ttb.kode_jual,
          utuh.ttb.alasan,
          utuh.ttb.jenis_ttb,
        ];

        await connection.query(quTTB, valueTTB);
        if (utuh.ttb.detail) {
          for (const detailTTBUtuh of utuh.ttb.detail) {
            const valueUtuh = [
              kodeTTBUtuh,
              detailTTBUtuh.id_ttb,
              detailTTBUtuh.kode_sj,
              detailTTBUtuh.id_sj,
              detailTTBUtuh.kode_do,
              detailTTBUtuh.id_do,
              detailTTBUtuh.kode_so,
              detailTTBUtuh.id_so,
              detailTTBUtuh.kode_item,
              detailTTBUtuh.diskripsi,
              detailTTBUtuh.satuan,
              detailTTBUtuh.qty,
              detailTTBUtuh.sat_std,
              detailTTBUtuh.qty_std,
              detailTTBUtuh.qty_sisa,
              detailTTBUtuh.kode_mu,
              detailTTBUtuh.kurs,
              detailTTBUtuh.kurs_pajak,
              detailTTBUtuh.harga_mu,
              detailTTBUtuh.diskon,
              detailTTBUtuh.diskon_mu,
              detailTTBUtuh.potongan_mu,
              detailTTBUtuh.kode_pajak,
              detailTTBUtuh.pajak,
              detailTTBUtuh.include,
              detailTTBUtuh.pajak_mu,
              detailTTBUtuh.jumlah_mu,
              detailTTBUtuh.jumlah_rp,
              detailTTBUtuh.ket,
              detailTTBUtuh.kode_dept,
              detailTTBUtuh.kode_kerja,
              detailTTBUtuh.hpp,
              detailTTBUtuh.qty_sisa_lkb,
            ];
            await connection.query(quDetailTTB, valueUtuh);
          }
        }
        if (utuh.ttb.jurnal) {
          await jurnalOtomatis(utuh.ttb.jurnal, connection, kodeTTBUtuh, 'TTB PATAH');
        }
        if (utuh.ttb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(utuh.ttb.audit, connection, uCodeAudit[0]['@pUcode'], kodeTTBUtuh);
        }
      }
    }
    if (patah) {
      if (patah.mb) {
        const [pUcodeMBPatah] = await getSp_GenerateUcode(body.entitas, 'MB');
        kodeMBPatah = pUcodeMBPatah[0]['@pUcode'];
        const valueMB = [
          kodeMBPatah,
          patah.mb.no_mb,
          patah.mb.tgl_mb,
          patah.mb.tgl_valuta,
          patah.mb.kode_gudang,
          patah.mb.kode_tujuan,
          patah.mb.netto_rp,
          patah.mb.total_berat,
          patah.mb.keterangan,
          patah.mb.status,
          patah.mb.userid,
          patah.mb.tgl_update,
          patah.mb.persediaan,
          patah.mb.no_reff,
          patah.mb.kode_supp,
          patah.mb.kode_cust,
          patah.mb.nopol,
          patah.mb.via,
          patah.mb.alamat_kirim,
          patah.mb.kontrak,
          patah.mb.status_export,
          patah.mb.kode_gudang_cabang,
          patah.mb.nama_gudang_cabang,
          patah.mb.fdo,
          patah.mb.fbm,
        ];
        await connection.query(quMB, valueMB);
        if (patah.mb.detail) {
          for (const detailMB of patah.mb.detail) {
            const valueDetailMB = [
              kodeMBPatah,
              detailMB.id_mb,
              detailMB.kode_pmb,
              detailMB.id_pmb,
              detailMB.kode_item,
              detailMB.satuan,
              detailMB.qty,
              detailMB.sat_std,
              detailMB.qty_std,
              detailMB.harga_rp,
              detailMB.jumlah_rp,
              detailMB.berat,
              detailMB.hpp,
              detailMB.no_kontrak,
              detailMB.kode_fpb,
              detailMB.id_fpb,
              detailMB.export,
              detailMB.no_refkontrak,
              detailMB.fbm_id_so,
              detailMB.fbm_kode_so,
              detailMB.nota,
              detailMB.berat_cetak,
              detailMB.no_mbref,
            ];
            await connection.query(quDetailMB, valueDetailMB);
          }
        }
        if (patah.mb.jurnal) {
          await jurnalOtomatis(patah.mb.jurnal, connection, kodeMBPatah, 'MB PATAH');
        }
        if (patah.mb.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
          await auditOtomatis(patah.mb.audit, connection, uCodeAudit[0]['@pUcode'], kodeMBPatah);
        }
      }
    }
    if (body.kode_fbm) {
      const quSelectFBM = `SELECT
        spm.id_do,
        a.*,
        b.no_item,
        b.nama_item,
        udf_berat_item ( a.kode_item, c.toleransi ) AS brtsat,
        CAST(
        udf_berat_item ( a.kode_item, c.toleransi )* a.qty_std AS DECIMAL ( 18, 4 )) AS brt,
        udf_berat_item ( a.kode_item, 0 ) AS bobot,
        ifnull( a.qty_std, 0 ) AS qty_old,
      IF
        ( IFNULL( b.kustom7, "" )= "" OR IFNULL( b.kustom7, "" )<> "BESI", "NON BESI", "BESI" ) AS jenis_produk,
        b.kode_akun_persediaan,
      CASE
          
          WHEN b.nama_cetak IS NULL THEN
          b.nama_item 
          WHEN b.nama_cetak = '' THEN
          b.nama_item ELSE b.nama_cetak 
        END AS nama_cetak 
      FROM
        tb_d_fbm a
        LEFT OUTER JOIN tb_m_fbm c ON c.kode_fbm = a.kode_fbm
        LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
        LEFT OUTER JOIN tb_d_do spm ON spm.kode_do = c.kode_do
        LEFT OUTER JOIN tb_d_insentif_jenis d ON d.grp = b.grp 
        AND d.kelompok = b.kustom10 
      WHERE
        a.kode_fbm = "${body.kode_fbm}"`;
      const [resultFBM] = await connection.query(quSelectFBM);
      const quUpdateFlag = `UPDATE tb_d_do SET qty_batal = ? WHERE kode_do = ? AND id_do = ?`;
      await connection.query(quUpdateFlag, [resultFBM[0].qty_std, resultFBM[0].kode_do, resultFBM[0].id_do]);
    }
    const data = {
      kodeTTBPabrik: kodeTTBPabrik,
      kodeMBPatah: kodeMBPatah,
      kodeTTBUtuh: kodeTTBUtuh,
    };
    return data;
  } catch (error) {
    throw new Error(error.message);
  }
};
const getMKFBM = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
         SELECT 	a.kode_ttb AS kode_mk, 
         a.no_ttb AS no_mk, 
         k.no_reff AS no_reff_so, 
         a.tgl_ttb AS tgl_mk, 
         e.no_fj AS no_reff, 
         e.kode_sales, 
         a.kode_cust, 
         a.kode_ttb, 
         e.kode_fj, 
         e.kode_mu, 
         e.kurs, 
         e.kurs_pajak, 
         e.kena_pajak, 
         e.diskon_dok, 
         e.total_mu, 
         e.diskon_dok_mu, 
         e.total_diskon_mu, 
         e.total_pajak_mu, 
         e.netto_mu, 
         a.total_rp, 
         e.diskon_dok_rp, 
         e.total_diskon_rp, 
         a.total_pajak_rp, 
         a.netto_rp, 
         NULL AS kode_akun_diskon_dok, 
         a.keterangan, 
         "Terbuka" AS STATUS, 
         "${param2}" AS userid, 
         NOW() AS tgl_update, 
         a.kode_jual, 
         f.kode_pajak 
         FROM tb_m_ttb a 
           LEFT JOIN tb_d_ttb b ON b.kode_ttb=a.kode_ttb 
           LEFT JOIN tb_d_fj c ON c.kode_sj=b.kode_sj AND c.id_sj=b.id_sj 
           LEFT JOIN tb_m_fj e ON e.kode_fj=c.kode_fj 
           LEFT JOIN tb_m_cust f ON f.kode_cust=e.kode_cust 
           LEFT JOIN tb_m_sj g ON g.kode_sj = c.kode_sj 
           LEFT JOIN tb_d_sj h ON h.kode_sj = g.kode_sj 
           LEFT JOIN tb_m_do i ON i.kode_do = h.kode_do 
           LEFT JOIN tb_d_do j ON j.kode_do = i.kode_do 
           LEFT JOIN tb_m_so k ON k.kode_so = j.kode_so 
           WHERE h.kode_sj = "${param1}" 
           and a.jenis_ttb = "utuh" 
           GROUP BY a.kode_ttb;
   `;

  if (param2 === 'kurang pabrik') {
    selectSql = `
      SELECT 	a.kode_ttb AS kode_mk, 
        a.no_ttb AS no_mk, 
        k.no_reff AS no_reff_so, 
        a.tgl_ttb AS tgl_mk, 
        e.no_fj AS no_reff, 
        e.kode_sales, 
        a.kode_cust, 
        a.kode_ttb, 
        e.kode_fj, 
        e.kode_mu, 
        e.kurs, 
        e.kurs_pajak, 
        e.kena_pajak, 
        e.diskon_dok, 
        e.total_mu, 
        e.diskon_dok_mu, 
        e.total_diskon_mu, 
        e.total_pajak_mu, 
        e.netto_mu, 
        a.total_rp, 
        e.diskon_dok_rp, 
        e.total_diskon_rp, 
        a.total_pajak_rp, 
        a.netto_rp, 
        NULL AS kode_akun_diskon_dok, 
        a.keterangan, 
        "Terbuka" AS STATUS, 
        "${param2}" AS userid, 
        NOW() AS tgl_update, 
        a.kode_jual, 
        f.kode_pajak 
        FROM tb_m_ttb a 
          LEFT JOIN tb_d_ttb b ON b.kode_ttb=a.kode_ttb 
          LEFT JOIN tb_d_fj c ON c.kode_sj=b.kode_sj AND c.id_sj=b.id_sj 
          LEFT JOIN tb_m_fj e ON e.kode_fj=c.kode_fj '#13+
          LEFT JOIN tb_m_cust f ON f.kode_cust=e.kode_cust 
          LEFT JOIN tb_m_sj g ON g.kode_sj = c.kode_sj 
          LEFT JOIN tb_d_sj h ON h.kode_sj = g.kode_sj 
          LEFT JOIN tb_m_do i ON i.kode_do = h.kode_do 
          LEFT JOIN tb_d_do j ON j.kode_do = i.kode_do 
          LEFT JOIN tb_m_so k ON k.kode_so = j.kode_so 
          WHERE k.fbm = "${param1}"
          AND a.jenis_ttb = "kurang pabrik" 
          GROUP BY a.kode_ttb
   `;
  } else if (param2 === 'kurang pabrik2') {
    selectSql = `
      SELECT 	a.kode_ttb AS kode_mk, 
        a.no_ttb AS no_mk, 
        k.no_reff AS no_reff_so, 
        a.tgl_ttb AS tgl_mk, 
        e.no_fj AS no_reff, 
        e.kode_sales, 
        a.kode_cust, 
        a.kode_ttb, 
        e.kode_fj, 
        e.kode_mu, 
        e.kurs, 
        e.kurs_pajak, 
        e.kena_pajak, 
        e.diskon_dok, 
        e.total_mu, 
        e.diskon_dok_mu, 
        e.total_diskon_mu, 
        e.total_pajak_mu, 
        e.netto_mu, 
        a.total_rp, 
        e.diskon_dok_rp, 
        e.total_diskon_rp, 
        a.total_pajak_rp, 
        a.netto_rp, 
        NULL AS kode_akun_diskon_dok, 
        a.keterangan, 
        "Terbuka" AS STATUS, 
        "${param2}" AS userid, 
        NOW() AS tgl_update, 
        a.kode_jual, 
        f.kode_pajak 
        FROM tb_m_ttb a 
          LEFT JOIN tb_d_ttb b ON b.kode_ttb=a.kode_ttb 
          LEFT JOIN tb_d_fj c ON c.kode_sj=b.kode_sj AND c.id_sj=b.id_sj 
          LEFT JOIN tb_m_fj e ON e.kode_fj=c.kode_fj '#13+
          LEFT JOIN tb_m_cust f ON f.kode_cust=e.kode_cust 
          LEFT JOIN tb_m_sj g ON g.kode_sj = c.kode_sj 
          LEFT JOIN tb_d_sj h ON h.kode_sj = g.kode_sj 
          LEFT JOIN tb_m_do i ON i.kode_do = h.kode_do 
          LEFT JOIN tb_d_do j ON j.kode_do = i.kode_do 
          LEFT JOIN tb_m_so k ON k.kode_so = j.kode_so 
          WHERE k.fbm = "${param1}"
          GROUP BY a.kode_ttb
   `;
  }
  return dbEnt.query(selectSql);
};

const getMKDFBM = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
          SELECT a.kode_ttb AS kode_mk, 
          a.id_ttb AS id_mk, 
          a.kode_ttb, 
          a.id_ttb, 
          b.kode_fj, 
          b.id_fj, 
          b.kode_sj, 
          b.id_sj, 
          b.kode_do, 
          b.id_do, 
          b.kode_so, 
          b.id_so, 
          b.kode_item, 
          b.diskripsi, 
          b.satuan, 
          b.qty, 
          b.sat_std, 
          b.qty_std, 
          b.kode_mu, 
          b.kurs, 
          b.kurs_pajak, 
          b.harga_mu, 
          b.diskon, 
          b.diskon_mu, 
          b.potongan_mu, 
          b.kode_pajak, 
          b.pajak, 
          b.include, 
          b.pajak_mu, 
          b.jumlah_mu, 
          b.jumlah_rp, 
          b.kode_dept, 
          b.kode_kerja, 
          b.hpp, 
          b.qty_std qty_fj, 
          b.pajak_mu pajak_fj, 
          CONVERT((IFNULL(c.diskon_dok_mu,0)*(IFNULL(b.jumlah_mu,0)/IFNULL(c.total_mu,0))), 
          DECIMAL(8,4)) disc_per_item 
          FROM tb_d_ttb a 
      LEFT JOIN tb_m_ttb ttb ON ttb.kode_ttb = a.kode_ttb 
      LEFT JOIN tb_d_fj b ON b.kode_sj=a.kode_sj AND b.id_sj=a.id_sj 
      LEFT JOIN tb_m_fj c ON c.kode_fj=b.kode_fj 
      LEFT JOIN tb_m_sj g ON g.kode_sj = b.kode_sj 
      LEFT JOIN tb_d_sj h ON h.kode_sj = g.kode_sj 
      LEFT JOIN tb_m_do i ON i.kode_do = h.kode_do 
      LEFT JOIN tb_d_do j ON j.kode_do = i.kode_do 
      LEFT JOIN tb_m_so k ON k.kode_so = j.kode_so 
      WHERE h.kode_sj = "${param1}" 
      AND ttb.jenis_ttb = "utuh" 
      GROUP BY a.kode_ttb,a.id_ttb
   `;

  if (param2 === 'kurang pabrik') {
    selectSql = `
     SELECT a.kode_ttb AS kode_mk, 
          a.id_ttb AS id_mk, 
          a.kode_ttb, 
          a.id_ttb, 
          b.kode_fj, 
          b.id_fj, 
          a.kode_sj, 
          a.id_sj, 
          a.kode_do, 
          a.id_do, 
          a.kode_so, 
          a.id_so, 
          a.kode_item, 
          a.diskripsi, 
          a.satuan, 
          a.qty, 
          a.sat_std, 
          a.qty_std, 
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
          a.kode_dept, 
          a.kode_kerja, 
          a.hpp, 
          b.qty_std qty_fj, 
          b.pajak_mu pajak_fj, 
          CONVERT((IFNULL(c.diskon_dok_mu,0)*(IFNULL(b.jumlah_mu,0)/IFNULL(c.total_mu,0))), 
          DECIMAL(8,4)) disc_per_item 
          FROM tb_d_ttb a 
      LEFT JOIN tb_m_ttb ttb ON ttb.kode_ttb = a.kode_ttb 
      LEFT JOIN tb_d_fj b ON b.kode_sj=a.kode_sj AND b.id_sj=a.id_sj 
      LEFT JOIN tb_m_fj c ON c.kode_fj=b.kode_fj 
      LEFT JOIN tb_m_sj g ON g.kode_sj = b.kode_sj 
      LEFT JOIN tb_d_sj h ON h.kode_sj = g.kode_sj 
      LEFT JOIN tb_m_do i ON i.kode_do = h.kode_do 
      LEFT JOIN tb_d_do j ON j.kode_do = i.kode_do 
      LEFT JOIN tb_m_so k ON k.kode_so = j.kode_so 
      WHERE k.fbm = "${param1}"  
      AND ttb.jenis_ttb = "kurang pabrik"
      GROUP BY a.kode_ttb,a.id_ttb
   `;
  } else if (param2 === 'kurang pabrik2') {
    selectSql = `
     SELECT a.kode_ttb AS kode_mk, 
          a.id_ttb AS id_mk, 
          a.kode_ttb, 
          a.id_ttb, 
          b.kode_fj, 
          b.id_fj, 
          a.kode_sj, 
          a.id_sj, 
          a.kode_do, 
          a.id_do, 
          a.kode_so, 
          a.id_so, 
          a.kode_item, 
          a.diskripsi, 
          a.satuan, 
          a.qty, 
          a.sat_std, 
          a.qty_std, 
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
          a.kode_dept, 
          a.kode_kerja, 
          a.hpp, 
          b.qty_std qty_fj, 
          b.pajak_mu pajak_fj, 
          CONVERT((IFNULL(c.diskon_dok_mu,0)*(IFNULL(b.jumlah_mu,0)/IFNULL(c.total_mu,0))), 
          DECIMAL(8,4)) disc_per_item 
          FROM tb_d_ttb a 
      LEFT JOIN tb_m_ttb ttb ON ttb.kode_ttb = a.kode_ttb 
      LEFT JOIN tb_d_fj b ON b.kode_sj=a.kode_sj AND b.id_sj=a.id_sj 
      LEFT JOIN tb_m_fj c ON c.kode_fj=b.kode_fj 
      LEFT JOIN tb_m_sj g ON g.kode_sj = b.kode_sj 
      LEFT JOIN tb_d_sj h ON h.kode_sj = g.kode_sj 
      LEFT JOIN tb_m_do i ON i.kode_do = h.kode_do 
      LEFT JOIN tb_d_do j ON j.kode_do = i.kode_do 
      LEFT JOIN tb_m_so k ON k.kode_so = j.kode_so 
      WHERE k.fbm = "${param1}"  
      GROUP BY a.kode_ttb,a.id_ttb
   `;
  }
  return dbEnt.query(selectSql);
};
module.exports = {
  getListFBM,
  getListFBMB,
  getListCustFBM,
  getListTimbangFBM,
  getMasterFBM_KG,
  getMasterFBM_KL,
  getDetailFBM_KG,
  getDetailFBM_KL,
  postSimpanFBMKL,
  postSimpanFBMMBLKL,
  patchEditSimpanFBM,
  getRencekFBM,
  getCetakBaNonPKPFBM,
  getKodeAkunPiutangFBM,
  getKodeAkunPajakJualFBM,
  getKodePajakFBM,
  getCekPSFBM,
  getTtbItem,
  getTTBFBMPusat,
  getTTBFBMDetailPusat,
  postApprovalFBMMKG,
  postApprovalFBMMKL,
  postApprovalFBMKG,
  postApprovalFBMKL,
  postBatalApprovalFBM,
  getMKFBM,
  getMKDFBM,
  postBatalApprovalFBMMKL,
};
