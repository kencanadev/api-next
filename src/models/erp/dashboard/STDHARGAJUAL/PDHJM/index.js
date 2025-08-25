const { initializeBranchConnections } = require('../../../../../config/orm');
const { whereStr, ansiReplaceText } = require('../../../../../lib');

const queryPDHJM = () => {
  const quItemList = `SELECT 
  m.kode_item,
  m.no_item,
  m.nama_item,
  m.satuan, 
  m.grp, 
  m.kustom10,
  m.kustom8,
  m.berat,
  m.harga5,
  m.margin,
  m.ambil1,
  m.ambil2,
  m.min_qty,
  m.pot_qty,
  m.potkg_qty,
  m.min_qty2,
  m.pot_qty2,
  m.potkg_qty2,
  m.berlaku_ms,
  m.bunga,
  m.min_tunai,
  m.min_kredit,
  m.harga1,
  m.harga2,
  m.harga3,
  m.franco,
  m.tempo_supp,
  m.marginonly,

  IFNULL(( 
    SELECT 
      (a.jumlah_mu/a.qty_std) AS harga 
    FROM tb_d_lpb a
    LEFT JOIN tb_m_lpb b ON (b.kode_lpb=a.kode_lpb)
    WHERE a.kode_item=m.kode_item
    ORDER BY b.tgl_lpb DESC LIMIT 1
  ),0) AS hargabeliakhir,

  udf_hppgudang(m.kode_item,NOW(),'%') AS hpp_hitung,

  m.hpp hpp,
  m.harga_kontrak,
  m.harga_kontrak2,
  m.harga_kontrak_lama,
  m.tebal,
  m.panjang,
  m.rumus_berat,
  m.minto1,
  m.mami1,
  m.minto2,
  m.mami2,
  m.minto3,
  m.mami3,
  m.tgl_hms,
  m.userid_hms,
  m.ppn_kontrak, 
  IF(m.rumus_berat='1' AND POSITION('TARIKAN' IN m.grp)=0,udf_gethms_harga(m.tebal),0.00) AS struktur_harga,
  m.berat_kontrak AS bp_kontrak,   
  m.kali,  
  CAST("N" AS CHAR(1)) cek,

  ROUND(
    IFNULL(
     (SELECT SUM(IFNULL(s.awal,0)+IFNULL(s.pb,0)+IFNULL(s.psb,0)+IFNULL(s.kb,0)+
                 IFNULL(s.mb,0)+IFNULL(s.tb,0)+IFNULL(s.sj,0)+IFNULL(s.rbb,0)+IFNULL(s.ps,0))
      FROM tb_stok  s
      LEFT JOIN tb_m_gudang g ON g.kode_gudang=s.kode_gudang
      WHERE (s.periode=@_periode) AND (s.kode_item=m.kode_item) 
        AND (LEFT(g.nama_gudang,2)='GD' OR LEFT(g.nama_gudang,2)='GU' OR LEFT(g.nama_gudang,2)='GV')
     ),0) +
     IFNULL(pb.qty,0) + IFNULL(kb.qty,0) + IFNULL(mb.qty,0) + IFNULL(mbp.qty,0) +
     IFNULL(sb.qty,0) + IFNULL(sj.qty,0) + IFNULL(mpb.qty,0) + IFNULL(tb.qty,0) + IFNULL(ps.qty,0)      
   ,2) AS stok  

FROM
(
SELECT 
    i.kode_item,
    i.no_item,
    i.nama_item,
    i.satuan, 
    i.grp, 
    i.kustom10,
    i.kustom8,
    i.berat,
    i.harga5,
    i.margin,
    i.ambil1,
    i.ambil2,
    i.min_qty,
    i.pot_qty,
    i.potkg_qty,
    i.min_qty2,
    i.pot_qty2,
    i.potkg_qty2,
    i.berlaku_ms,
    i.bunga,
    i.min_tunai,
    i.min_kredit,
    i.harga1,
    i.harga2,
    i.harga3,
    i.franco,
    i.tempo_supp,
    i.marginonly,
    i.hpp,    
    i.harga_kontrak,
    i.harga_kontrak2,
    i.harga5 AS harga_kontrak_lama,
    i.tebal,
    i.panjang,
    i.rumus_berat,
    i.minto1,
    i.mami1,
    i.minto2,
    i.mami2,
    i.minto3,
    i.mami3,
    i.tgl_hms,
    i.userid_hms,
    i.ppn_kontrak,
    udf_berat_item(i.kode_item,-1) AS berat_kontrak,
    IFNULL(i.kali_harga,'N') AS kali               
FROM tb_m_item i 
WHERE i.kode_item LIKE '%%' #PI# 
) m
LEFT JOIN
 #Penerimaan Barang
 (SELECT d.kode_item,SUM(IFNULL(d.qty_std,0)) AS qty               
                FROM tb_d_lpb d
		LEFT JOIN tb_m_lpb m ON m.kode_lpb=d.kode_lpb
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
		WHERE (m.tgl_lpb BETWEEN @_awal AND @_akhir)
		  AND (LEFT(g.nama_gudang,2)='GD' OR LEFT(g.nama_gudang,2)='GU' OR LEFT(g.nama_gudang,2)='GV')
                GROUP BY d.kode_item   
 ) pb ON pb.kode_item=m.kode_item 
LEFT JOIN 
 #Kerusakan Barang                   
 (SELECT d.kode_item,SUM(IFNULL(d.qty_std,0)*-1) AS qty                   
                FROM tb_d_lkb d
		LEFT JOIN tb_m_lkb m ON m.kode_lkb=d.kode_lkb
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
		WHERE (m.tgl_lkb BETWEEN @_awal AND @_akhir)
		  AND (LEFT(g.nama_gudang,2)='GD' OR LEFT(g.nama_gudang,2)='GU' OR LEFT(g.nama_gudang,2)='GV')
                GROUP BY d.kode_item   
 ) kb ON kb.kode_item=m.kode_item 
LEFT JOIN 
 #Mutasi Barang Keluar -                   
 (SELECT d.kode_item,SUM(IFNULL(d.qty_std,0)*-1) AS qty 
                FROM tb_d_mb d
	        LEFT JOIN tb_m_mb m ON m.kode_mb=d.kode_mb
	        LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
	        WHERE (m.tgl_mb  BETWEEN @_awal AND @_akhir)
	          AND (LEFT(g.nama_gudang,2)='GD' OR LEFT(g.nama_gudang,2)='GU' OR LEFT(g.nama_gudang,2)='GV')
                GROUP BY d.kode_item
 ) mb ON mb.kode_item=m.kode_item 
LEFT JOIN 
 #Mutasi Barang Masuk +
 (SELECT d.kode_item,SUM(IFNULL(d.qty_std,0)) AS qty 
                FROM tb_d_mb d
	        LEFT JOIN tb_m_mb m ON m.kode_mb=d.kode_mb
	        LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_tujuan
	        WHERE (m.tgl_mb  BETWEEN @_awal AND @_akhir)
	          AND (LEFT(g.nama_gudang,2)='GD' OR LEFT(g.nama_gudang,2)='GU' OR LEFT(g.nama_gudang,2)='GV')
                GROUP BY d.kode_item 
 ) mbp ON mbp.kode_item=m.kode_item 
LEFT JOIN 
 #Perubahan Status Barang
 (SELECT d.kode_item,SUM(IFNULL(d.qty_std,0)) AS qty                      
                FROM tb_d_lpsb d
		LEFT JOIN tb_m_lpsb m ON m.kode_lpsb=d.kode_lpsb
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
		WHERE (m.tgl_lpsb BETWEEN @_awal AND @_akhir)
		  AND (LEFT(g.nama_gudang,2)='GD' OR LEFT(g.nama_gudang,2)='GU' OR LEFT(g.nama_gudang,2)='GV')
                GROUP BY d.kode_item  
 ) sb ON sb.kode_item=m.kode_item 
LEFT JOIN 
 #Surat Jalan
 (SELECT d.kode_item,SUM(IFNULL(d.qty_std,0)*-1) AS qty                            
                FROM tb_d_sj d
		LEFT JOIN tb_m_sj m ON m.kode_sj=d.kode_sj
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang		
		WHERE (m.tgl_sj BETWEEN @_awal AND @_akhir)
		  AND (LEFT(g.nama_gudang,2)='GD' OR LEFT(g.nama_gudang,2)='GU' OR LEFT(g.nama_gudang,2)='GV')
                GROUP BY d.kode_item  
 ) sj ON sj.kode_item=m.kode_item 
LEFT JOIN 
 #Memo Pengembalian Barang
 (SELECT d.kode_item,SUM(IFNULL(d.qty_std,0)*-1) AS qty                 
                FROM tb_d_mpb d
		LEFT JOIN tb_m_mpb m ON m.kode_mpb=d.kode_mpb
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
		WHERE (m.tgl_mpb BETWEEN @_awal AND @_akhir)
		  AND (LEFT(g.nama_gudang,2)='GD' OR LEFT(g.nama_gudang,2)='GU' OR LEFT(g.nama_gudang,2)='GV')
                GROUP BY d.kode_item 
 ) mpb ON mpb.kode_item=m.kode_item 
LEFT JOIN 
 #Tanda Terima Barang
 (SELECT d.kode_item,SUM(IFNULL(d.qty_std,0)) AS qty                  
                FROM tb_d_ttb d
		LEFT JOIN tb_m_ttb m ON m.kode_ttb=d.kode_ttb
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
		WHERE (m.tgl_ttb BETWEEN @_awal AND @_akhir)
		  AND (LEFT(g.nama_gudang,2)='GD' OR LEFT(g.nama_gudang,2)='GU' OR LEFT(g.nama_gudang,2)='GV')
                GROUP BY d.kode_item 
 ) tb ON tb.kode_item=m.kode_item 
LEFT JOIN 
 #Penyesuaian Stok
 (SELECT d.kode_item,SUM(IFNULL(d.qty_std,0)) AS qty 
                FROM tb_d_ps d
		LEFT JOIN tb_m_ps m ON m.kode_ps=d.kode_ps
		LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
		WHERE (m.tgl_ps BETWEEN @_awal AND @_akhir)
		  AND (LEFT(g.nama_gudang,2)='GD' OR LEFT(g.nama_gudang,2)='GU' OR LEFT(g.nama_gudang,2)='GV')
                GROUP BY d.kode_item 
 ) ps ON ps.kode_item=m.kode_item    
`;
  const quKategoriList = `select * from tb_hms_harga order by ach`;
  const quSimpanKategori = `INSERT INTO tb_hms_harga (ach, harga, keterangan) VALUES (?, ?, ?)`;
  const quDeleteKategori = `DELETE FROM tb_hms_harga`;
  const quAfterUpdateKategori = `UPDATE tb_m_item i SET i.harga5 = IF(i.kali_harga="N",IFNULL(i.harga_kontrak,0), IF(IFNULL(i.harga_kontrak,0)=0,0, ( IFNULL(i.harga_kontrak,0)+ IF(i.rumus_berat="1" AND POSITION("TARIKAN" IN i.grp)=0,udf_gethms_harga(i.tebal),0.00) ) * IF(i.kali_harga="B",udf_berat_item(i.kode_item,-1),i.panjang) )), i.harga_kontrak2 = IF(i.kali_harga="N",IFNULL(i.harga_kontrak,0), IF(IFNULL(i.harga_kontrak,0)=0,0, ( IFNULL(i.harga_kontrak,0)+ IF(i.rumus_berat="1" AND POSITION("TARIKAN" IN i.grp)=0,udf_gethms_harga(i.tebal),0.00) ) )), i.tgl_hms=NOW(), i.userid_hms= ? WHERE IFNULL(i.harga_kontrak,0)>0;`;
  const quAfterUpdateKategori1 = `INSERT INTO tb_hms_hargakontrak SELECT i.no_item,NOW() AS tgl_revisi, ? AS userid_revisi,i.harga5 AS harga FROM tb_m_item i WHERE IFNULL(i.harga_kontrak,0)>0;`;
  const quKetegoriMember = `select * from tb_hms_member order by ach`;
  const quSimpanKetegoriMember = `INSERT INTO tb_hms_member (ach, potongan, jenis) VALUES (?, ?, ?) `;
  const quDeleteKetegoriMember = `DELETE FROM tb_hms_member`;
  const quTabKategoriSelect = `SELECT *, EXISTS (SELECT grp FROM tb_m_item WHERE grp = kategori) AS ada FROM tb_m_kategori ORDER BY kategori`;
  const quTabKategoriSimpan = `INSERT INTO tb_m_kategori (kategori, userid, tgl_update, prioritas, rumus, kali) VALUES (?, ?, ?, ?, ?, ?)`;
  const quTabKategoriUpdate = `UPDATE tb_m_kategori SET kategori = ?, userid = ?, tgl_update = ?, prioritas = ?, rumus = ?, kali = ? WHERE kategori = ?`;
  const quTabKategoriDelete = `DELETE FROM tb_m_kategori WHERE kategori = ?`;
  const quListHistoryHKP = `SELECT * FROM tb_hms_hargakontrak WHERE no_item = :no_item ORDER BY tgl_revisi DESC `;
  const quUpdateItem = `UPDATE tb_m_item set harga5 = ?, margin = ?, ambil1 = ?, ambil2 = ?, min_qty = ?, pot_qty = ?, potkg_qty = ?, min_qty2 = ?, pot_qty2 = ?, potkg_qty2 = ?, berlaku_ms = ?, bunga = ?, min_tunai = ?, min_kredit = ?, franco = ?, ppn_kontrak = ?, marginonly = ?, tempo_supp = ?, harga_kontrak = ?, harga_kontrak2 = ?, minto1 = ?, mami1 = ?, minto2 = ?, mami2 = ?, minto3 = ?, mami3 = ?, tgl_hms = ?, userid_hms = ? Where kode_item = ?;`;
  const quInsertTB_HMS_HARGAKONTRAK = `INSERT INTO tb_hms_hargakontrak (no_item, tgl_revisi, userid_revisi, harga) VALUES (?, ?, ?, ?)`;
  return {
    quItemList,
    quKategoriList,
    quSimpanKategori,
    quDeleteKategori,
    quAfterUpdateKategori,
    quAfterUpdateKategori1,
    quKetegoriMember,
    quSimpanKetegoriMember,
    quDeleteKetegoriMember,
    quTabKategoriSelect,
    quTabKategoriSimpan,
    quTabKategoriUpdate,
    quTabKategoriDelete,
    quListHistoryHKP,
    quUpdateItem,
    quInsertTB_HMS_HARGAKONTRAK,
  };
};
const ListPerhitunganHargaDasarMinimal = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const ketegoriField = params.param5.split(';');
  const kategori = ketegoriField.map((code) => `i.grp = "${code}"`).join(' OR ');
  const kelompokField = params.param6.split(';');
  const kelompok = kelompokField.map((code) => `i.kustom10 = "${code}"`).join(' OR ');
  const setkodegudang = `SET @kodegudang = "%";`;
  const set_tanggal = `SET @_tanggal = CURDATE();`;
  const set_periode = `SET @_periode = udf_getperiode(@_tanggal);`;
  const set_awal = `SET @_awal    = (SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@_periode LIMIT 1);`;
  const set_akhir = `SET @_akhir   = @_tanggal; `;
  let conditions = [
    `i.status like '${params.param11}'`,
    `i.ppn_kontrak like '${params.param10}'`,
    `i.status_item like '${params.param12}'`,
  ];
  let selectSql;
  if (params.param1 !== 'all') {
    conditions.push(`i.no_item LIKE "${params.param1}%"`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`i.nama_item LIKE "${params.param2}%"`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`i.nama_grp LIKE "${params.param3}%"`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`i.kustom7 = "${params.param4}"`);
  }
  if (params.param5 !== 'all') {
    // conditions.push(whereStr(params.param5, 'i.grp'));
    conditions.push(`(${kategori})`);
  }
  if (params.param6 !== 'all') {
    // conditions.push(whereStr(params.param6, 'i.kustom10'));
    conditions.push(`(${kelompok})`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`i.kustom4 = "${params.param7}"`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`ifnull(i.kustom9,"") = "${params.param8}"`);
  }
  // Stok Skip Dulu Tapi

  if (params.param13 == 1) {
    conditions.push(
      `( IFNULL(i.harga_kontrak,0)=0 OR IFNULL(i.harga_kontrak2,0)=0 OR IFNULL(i.harga5,0)=0 OR IFNULL(i.margin,0)=0 OR IFNULL(i.minto1,0)=0 OR IFNULL(i.mami1,0)=0 OR IFNULL(i.minto2,0)=0 OR IFNULL(i.mami2,0)=0 OR IFNULL(i.minto3,0)=0 OR IFNULL(i.mami3,0)=0 OR IFNULL(i.bunga,0)=0 OR IFNULL(i.ambil1,0)=0 OR IFNULL(i.ambil2,0)=0 )`,
    );
  }
  if (conditions.length > 0) {
    const whereString = conditions.join(' AND ');
    selectSql = ansiReplaceText(queryPDHJM().quItemList, '#PI#', 'AND ' + whereString);
  } else {
    selectSql = ansiReplaceText(queryPDHJM().quItemList, '#PI#', '1');
  }
  if (params.param9 === 'Y') {
    selectSql += `HAVING stok > 0`;
  } else if (params.param9 === 'Y') {
    selectSql += `HAVING stok <= 0`;
  }
  return dbEnt
    .query(setkodegudang)
    .then(() => dbEnt.query(set_tanggal))
    .then(() => dbEnt.query(set_periode))
    .then(() => dbEnt.query(set_awal))
    .then(() => dbEnt.query(set_akhir))
    .then(() => dbEnt.query(selectSql));
};
const StrukturHargaHargaDasarMinimal = async (body, dbEnt, t) => {
  try {
    if (body.request === 'GET') {
      const [result] = await dbEnt.query(queryPDHJM().quKategoriList);
      return result;
    } else {
      await dbEnt.query(queryPDHJM().quDeleteKategori, {
        transaction: t,
      });

      for (const kategori of body.kategori) {
        const value = [kategori.ach, kategori.harga, kategori.keterangan];
        await dbEnt.query(queryPDHJM().quSimpanKategori, {
          transaction: t,
          replacements: value,
        });
      }

      await dbEnt.query(queryPDHJM().quAfterUpdateKategori, {
        transaction: t,
        replacements: [body.userid],
      });
      await dbEnt.query(queryPDHJM().quAfterUpdateKategori1, {
        transaction: t,
        replacements: [body.userid],
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const MembershipHargaDasarMinimal = async (body, dbEnt, t) => {
  try {
    if (body.request === 'GET') {
      const [result] = await dbEnt.query(queryPDHJM().quKetegoriMember);
      return result;
    } else {
      await dbEnt.query(queryPDHJM().quDeleteKetegoriMember, {
        transaction: t,
      });

      for (const kategori of body.kategori) {
        const value = [kategori.ach, kategori.potongan, kategori.jenis];
        await dbEnt.query(queryPDHJM().quSimpanKetegoriMember, {
          transaction: t,
          replacements: value,
        });
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const KategoriHargaDasarMinimal = async (body, dbEnt, t) => {
  try {
    if (body.request === 'GET') {
      const [result] = await dbEnt.query(queryPDHJM().quTabKategoriSelect);
      return result;
    } else if (body.request === 'SAVE') {
      for (const kategori of body.kategori) {
        const value = [
          kategori.kategori,
          kategori.userid,
          kategori.tgl_update,
          kategori.prioritas,
          kategori.rumus,
          kategori.kali,
        ];
        await dbEnt.query(queryPDHJM().quTabKategoriSimpan, {
          transaction: t,
          replacements: value,
        });
      }
    } else if (body.request === 'DELETE') {
      for (const kategori of body.kategori) {
        const value = [kategori.kategori];
        await dbEnt.query(queryPDHJM().quTabKategoriDelete, {
          transaction: t,
          replacements: value,
        });
      }
    } else if (body.request === 'UPDATE') {
      for (const kategori of body.kategori) {
        const value = [
          kategori.kategori,
          kategori.userid,
          kategori.tgl_update,
          kategori.prioritas,
          kategori.rumus,
          kategori.kali,
          kategori.Old_kategori,
        ];
        await dbEnt.query(queryPDHJM().quTabKategoriUpdate, {
          transaction: t,
          replacements: value,
        });
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const ListHistoryHKPHargaDasarMinimal = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(queryPDHJM().quListHistoryHKP, {
    replacements: {
      no_item: params.param1,
    },
  });
};

const PerubahanHargaDasarMinimal = async (body, dbEnt, t) => {
  try {
    for (const item of body.item) {
      const value = [
        item.harga5,
        item.margin,
        item.ambil1,
        item.ambil2,
        item.min_qty,
        item.pot_qty,
        item.potkg_qty,
        item.min_qty2,
        item.pot_qty2,
        item.potkg_qty2,
        item.berlaku_ms,
        item.bunga,
        item.min_tunai,
        item.min_kredit,
        item.franco,
        item.ppn_kontrak,
        item.marginonly,
        item.tempo_supp,
        item.harga_kontrak,
        item.harga_kontrak2,
        item.minto1,
        item.mami1,
        item.minto2,
        item.mami2,
        item.minto3,
        item.mami3,
        item.tgl_hms,
        item.userid_hms,
        item.kode_item,
      ];
      console.log(value);
      await dbEnt.query(queryPDHJM().quUpdateItem, {
        transaction: t,
        replacements: value,
      });
      if (item.harga5 !== item.harga_kontrak_lama) {
        const valueHMS = [item.no_item, new Date(), body.userid, item.harga5];
        await dbEnt.query(queryPDHJM().quInsertTB_HMS_HARGAKONTRAK, {
          transaction: t,
          replacements: valueHMS,
        });
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListPerhitunganHargaDasarMinimal,
  StrukturHargaHargaDasarMinimal,
  MembershipHargaDasarMinimal,
  KategoriHargaDasarMinimal,
  ListHistoryHKPHargaDasarMinimal,
  PerubahanHargaDasarMinimal,
};
