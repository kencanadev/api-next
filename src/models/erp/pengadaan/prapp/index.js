const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode } = require('../../global');
const moment = require('moment');
const getDlgItemPreOrderCabang = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT DISTINCT a.kode_item,a.no_item, a.diskripsi,a.berat, 
CAST("" AS CHAR(25)) diskon,CAST(0 AS DECIMAL) potongan_mu,
CAST(0 AS DECIMAL) harga_akhir, a.harga1,a.harga2,a.harga3,
a.harga4,a.harga5,a.nama_item,a.satuan,a.satuan2,a.satuan3,
a.std2, a.konversi2,a.std3,a.konversi3,a.tipe,a.grp,a.kustom10,
a.status,a.margin,a.ambil1,a.ambil2, a.min_qty,a.pot_qty,
a.potkg_qty,a.min_qty2,a.pot_qty2,a.potkg_qty2,a.berlaku_ms,
a.bunga,a.min_tunai,a.min_kredit,a.kustom2,a.kustom3, a.franco, 
a.tempo_supp, a.marginonly 
FROM (  
	SELECT a.*,c.no_item,b.tgl_preorder,b.no_preorder, "N" AS pilih,
	a.berat_sisa AS berat_acc,udf_berat_item(a.kode_item,-1) AS berat, 
	c.harga1,c.harga2,c.harga3,c.harga4,c.harga5,c.nama_item,c.satuan,
	c.satuan2,c.satuan3,c.std2, c.konversi2,c.std3,c.konversi3,c.tipe,
	c.grp,c.kustom10,c.status,c.margin,c.ambil1,c.ambil2, c.min_qty,
	c.pot_qty,c.potkg_qty,c.min_qty2,c.pot_qty2,c.potkg_qty2,c.berlaku_ms, 
	c.bunga,c.min_tunai,c.min_kredit,c.kustom2,c.kustom3, c.franco, c.tempo_supp, 
	c.marginonly 
	FROM tb_d_preorder a  
	LEFT OUTER JOIN tb_m_preorder b ON b.entitas=a.entitas AND b.kode_preorder=a.kode_preorder 
	LEFT OUTER JOIN tb_m_item c ON c.kode_item=a.kode_item 
	WHERE a.berat_sisa<>0 AND tolak<>"Y" AND a.jenis_preorder="BESI" )a
   `;
  return dbEnt.query(selectSql);
};

const getListPreOrder = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
		select a.*,c.no_item,b.tgl_preorder,b.no_preorder, 'N' as pilih,a.berat_sisa as berat_acc,udf_berat_item(a.kode_item,-1) as berat,
 cast(
       case a.bulan_po
         when 1 then 'Januari'
         when 2 then 'Februari'
         when 3 then 'Maret'
         when 4 then 'April'
         when 5 then 'Mei'
         when 6 then 'Juni'
         when 7 then 'Juli'
         when 8 then 'Agustus'
         when 9 then 'September'
         when 10 then 'Oktober'
         when 11 then 'November'
         when 12 then 'Desember'
       end as char(10) 
       ) nama_bulan
from tb_d_preorder a
left outer join tb_m_preorder b on b.entitas=a.entitas and b.kode_preorder=a.kode_preorder
left outer join tb_m_item c on c.kode_item=a.kode_item
where a.berat_sisa<>0 and tolak<>'Y' and a.jenis_preorder='BESI'
   `;
  return dbEnt.query(selectSql);
};

const getListPraPPApp = async (ent, param1, param2, param3, param4, param5) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
  SELECT a.*,
  ROUND(a.qty_fdo*a.berat) AS berat_fdo,
  ROUND(a.qty_sp*a.berat) AS berat_sp 
FROM 
(
select a.*,c.no_item,c.tebal,udf_berat_item(a.kode_item,-1) as berat,b.tgl_prapp,b.no_prapp,b.status,
  cast(case b.approval
              when 'Y' then 'Disetujui'
              when 'N' then 'Ditolak'
              when 'C' then 'Koreksi'
              else 'Baru'
            end
         as char(10)) app1,
  b.approval,
  IFNULL(d.qty_fdo,0) AS qty_fdo,
  IFNULL(e.qty_sp,0) AS qty_sp,
  ifnull(g.no_pp,'') as no_pp
   
from tb_d_prapp a
left outer join tb_m_prapp b on b.kode_prapp=a.kode_prapp 
left outer join tb_m_item c on c.kode_item=a.kode_item
LEFT OUTER JOIN (SELECT kode_prapp,id_prapp,SUM(IFNULL(qty_fdo,0)) AS qty_fdo 
                FROM tb_d_prapp_fdo GROUP BY kode_prapp,id_prapp) d 
                ON d.kode_prapp=a.kode_prapp AND d.id_prapp=a.id_prapp 
LEFT OUTER JOIN (SELECT kode_prapp,id_prapp,SUM(IFNULL(qty_sp,0)) AS qty_sp 
                FROM tb_d_prapp_alokasi GROUP BY kode_prapp,id_prapp) e 
                ON e.kode_prapp=a.kode_prapp AND e.id_prapp=a.id_prapp 
LEFT OUTER JOIN tb_d_pp f on f.kode_prapp=a.kode_prapp and f.id_prapp=a.id_prapp
LEFT OUTER JOIN tb_m_pp g on g.kode_pp=f.kode_pp
)a
   
 where  (app="Y") AND
   `;
  if (param1 !== 'all') {
    conditions.push(`no_prapp like '${param1}%'`);
  }

  if (param2 !== 'all') {
    conditions.push(`tgl_prapp between '${param2}'`);
    if (param3 !== 'all') {
      conditions.push(`"${param3} 23:59:59"`);
    } else {
      conditions.push(`${moment().format('YYYY-MM-DD HH:mm:ss')}`);
    }
  }

  if (param4 !== 'all') {
    conditions.push(`diskripsi like '${param4}%'`);
  }

  if (param5 === 'Y') {
    conditions.push(`(a.berat_order > ROUND(a.qty_fdo*a.berat)) and (a.omit="N")`);
  } else if (param5 === 'N') {
    conditions.push(`((a.berat_order <= ROUND(a.qty_fdo*a.berat)) or (a.omit="Y"))`);
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += `
     order by kode_prapp,id_prapp asc;
    `;

  return dbEnt.query(selectSql);
};

const getListPraPP = async (ent, param1, param2, param3, param4, param5) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];

  selectSql = `
  SELECT
  a.*,
  ROUND( a.qty_fdo * a.berat ) AS berat_fdo,
  ROUND( a.qty_sp * a.berat ) AS berat_sp 
FROM
  (
  SELECT
    "N" AS pilih,
    a.*,
    c.no_item,
    c.tebal,
    udf_berat_item ( a.kode_item,- 1 ) AS berat,
    b.tgl_prapp,
    b.no_prapp,
    b.STATUS,
    b.keterangan,
    cast(
    CASE
        b.approval 
        WHEN 'Y' THEN
        'Disetujui' 
        WHEN 'N' THEN
        'Ditolak' 
        WHEN 'C' THEN
        'Koreksi' ELSE 'Baru' 
      END AS CHAR ( 10 )) app1,
    b.approval,
    c.satuan,
    IFNULL( d.qty_fdo, 0 ) AS qty_fdo,
    IFNULL( e.qty_sp, 0 ) AS qty_sp 
  FROM
    tb_d_prapp a
    LEFT OUTER JOIN tb_m_prapp b ON b.kode_prapp = a.kode_prapp
    LEFT OUTER JOIN tb_m_item c ON c.kode_item = a.kode_item
    LEFT OUTER JOIN ( SELECT kode_prapp, id_prapp, SUM( IFNULL( qty_fdo, 0 )) AS qty_fdo FROM tb_d_prapp_fdo GROUP BY kode_prapp, id_prapp ) d ON d.kode_prapp = a.kode_prapp 
    AND d.id_prapp = a.id_prapp
    LEFT OUTER JOIN ( SELECT kode_prapp, id_prapp, SUM( IFNULL( qty_sp, 0 )) AS qty_sp FROM tb_d_prapp_alokasi GROUP BY kode_prapp, id_prapp ) e ON e.kode_prapp = a.kode_prapp 
  AND e.id_prapp = a.id_prapp 
  ) a WHERE (app IS NULL OR app<>"Y") AND
   `;
  if (param1 !== 'all') {
    conditions.push(`no_prapp like '${param1}%'`);
  }
  if (param2 !== 'all') {
    conditions.push(`tgl_prapp between "${param2}"`);
    if (param3 !== 'all') {
      conditions.push(`"${param3} 23:59:59"`);
    } else {
      conditions.push(`${moment().format('YYYY-MM-DD HH:mm:ss')}`);
    }
  }

  if (param4 !== 'all') {
    conditions.push(`diskripsi like '${param4}%'`);
  }
  if (param5 === 'Y') {
    conditions.push(`not(ROUND(a.qty_sp*a.berat)<=0)`);
  } else if (param5 === 'N') {
    conditions.push(`(ROUND(a.qty_sp*a.berat)<=0)`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by  kode_prapp,id_prapp asc`;

  return dbEnt.query(selectSql);
};

const getListPreOrderPraPP = async (ent, param1, param2, param3, param4, param5, param6) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
        select a.*,c.no_item,c.tebal,udf_berat_item(a.kode_item,-1) as berat,b.tgl_preorder,b.no_preorder,b.status
  
from tb_d_preorder a
left outer join tb_m_preorder b on b.kode_preorder=a.kode_preorder and b.entitas=a.entitas
left outer join tb_m_item c on c.kode_item=a.kode_item
   
 where  tolak="Y" AND
   `;
  if (param1 !== 'all') {
    conditions.push(`no_preorder like '${param1}%'`);
  }
  if (param2 !== 'all') {
    conditions.push(`tgl_update_tolak between '${param2}'`);
    if (param3 !== 'all') {
      conditions.push(`${param3}`);
    } else {
      conditions.push(`${moment().format('YYYY-MM-DD HH:mm:ss')}`);
    }
  }
  if (param4 !== 'all') {
    conditions.push(`tgl_preorder between '${param4}'`);
    if (param5 !== 'all') {
      conditions.push(`${param5}`);
    } else {
      conditions.push(`${moment().format('YYYY-MM-DD HH:mm:ss')}`);
    }
  }
  if (param6 !== 'all') {
    conditions.push(`diskripsi like '${param6}%'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by kode_preorder,id_preorder asc`;
  return dbEnt.query(selectSql);
};
const postGenerateTolakPraPP = async (connection, body) => {
  let result = [];

  try {
    const queryGenerateTolak = `Update tb_d_preorder set tolak="Y", userid_tolak=?, tgl_update_tolak= ?, alasan_tolak = ? where entitas=? and kode_preorder= ? and id_preorder= ?`;
    for (const itemTolak of body.data) {
      const dbPoolsTarget = await createBranchDBPools();
      const dbEntTarget = dbPoolsTarget.pools[itemTolak.entitas];
      if (!dbEntTarget) {
        throw new Error("Invalid 'ent' Value");
      }
      const valueTolak = [
        itemTolak.userid_tolak,
        itemTolak.tgl_update_tolak,
        itemTolak.alasan_tolak,
        itemTolak.entitas,
        itemTolak.kode_preorder,
        itemTolak.id_preorder,
      ];
      const proses = await dbEntTarget.query(queryGenerateTolak, valueTolak);
      await connection.query(queryGenerateTolak, valueTolak);
      result.push(proses);
    }
    return result;
  } catch (error) {
    throw new Error(error.message);
  }
};

const postGeneratePraPP = async (connection, body) => {
  let kodePraPP;
  const data = body.data;
  try {
    const quPraPP = `INSERT INTO tb_m_prapp ( kode_prapp, no_prapp, tgl_prapp, total_berat, keterangan, STATUS, userid, tgl_update ) VALUES (?,?,?,?,?,?,?,?)`;
    const quPraPPDetail = `INSERT INTO tb_d_prapp ( kode_prapp, id_prapp, kode_item, diskripsi, berat_order, berat_sisa, qty, qty_sisa, qty_batal ) VALUES (?,?,?, ?,?,?,?,?,? );`;
    const quPraPPBreak = `INSERT INTO tb_d_prapp_break ( kode_prapp, id_prapp, entitas, kode_preorder, id_preorder, kode_item, berat_order, berat_sisa, berat_acc, export ) VALUES (?,?,?,?,?,?, ?,?,?,? );`;
    const quUpdateTolakan = `UPDATE tb_d_preorder SET tolak = "Y", userid_tolak = ?, tgl_update_tolak = ?, alasan_tolak = ? WHERE entitas = ? AND kode_preorder = ? AND id_preorder = ?`;
    if (data) {
      const [generateUcode] = await getSp_GenerateUcode(body.entitas, 'RP');
      kodePraPP = generateUcode[0]['@pUcode'];

      const valueQuPraPP = [
        kodePraPP,
        data.no_prapp,
        data.tgl_prapp,
        data.total_berat,
        data.keterangan,
        data.status,
        data.userid,
        moment().format('YYYY-MM-DD HH:mm:ss'),
      ];
      console.log(valueQuPraPP);

      await connection.query(quPraPP, valueQuPraPP);
    }
    if (data.detail) {
      for (const itemDetail of data.detail) {
        const valueQuPraPPDetail = [
          kodePraPP,
          itemDetail.id_prapp,
          itemDetail.kode_item,
          itemDetail.diskripsi,
          itemDetail.berat_order,
          itemDetail.berat_sisa,
          itemDetail.qty,
          itemDetail.qty_sisa,
          itemDetail.qty_batal,
        ];
        await connection.query(quPraPPDetail, valueQuPraPPDetail);
      }
    }
    if (data.break) {
      for (const itemBreak of data.break) {
        const valueQuPraPPBreak = [
          kodePraPP,
          itemBreak.id_prapp,
          itemBreak.entitas,
          itemBreak.kode_preorder,
          itemBreak.id_preorder,
          itemBreak.kode_item,
          itemBreak.berat_order,
          itemBreak.berat_sisa,
          itemBreak.berat_acc,
          itemBreak.export,
        ];
        await connection.query(quPraPPBreak, valueQuPraPPBreak);
      }
    }
    if (data.tolakan) {
      for (const itemTolak of data.tolakan) {
        const valueQuUpdateTolakan = [
          itemTolak.userid_tolak,
          itemTolak.tgl_update_tolak,
          itemTolak.alasan_tolak,
          itemTolak.entitas,
          itemTolak.kode_preorder,
          itemTolak.id_preorder,
        ];
        await connection.query(quUpdateTolakan, valueQuUpdateTolakan);
      }
    }
    const result = {
      kodePraPP: kodePraPP,
    };
    return result;
  } catch (error) {
    throw new Error(error.message);
  }
};

const postExportToCabangPraPP = async (connection, body) => {
  let result = [];
  try {
    const dbPoolsCabang = await createBranchDBPools();

    const detail = body.detail;
    const breakData = body.break;
    const tolakanData = body.tolakan;

    const quUpdateDetail = `UPDATE tb_d_preorder SET berat_sisa = IF(? > berat_sisa, 0, berat_sisa - ?) WHERE entitas = ? AND kode_preorder = ? AND id_preorder = ?;`;
    const quBreak = `Update tb_d_prapp_break set export="Y" where entitas = ? AND kode_preorder = ? AND id_preorder = ?;`;
    const quTolakan = `UPDATE tb_d_preorder SET tolak =?, userid_tolak = ?, tgl_update_tolak = ?, alasan_tolak = ? WHERE entitas = ? AND kode_preorder = ? AND id_preorder = ?`;
    if (detail) {
      for (const itemDetail of detail) {
        const conCabang = dbPoolsCabang.pools[itemDetail.entitas];
        console.log(conCabang);

        const valueQuUpdateDetail = [
          itemDetail.berat_sisa,
          itemDetail.berat_sisa,
          itemDetail.entitas,
          itemDetail.kode_preorder,
          itemDetail.id_preorder,
        ];
        const proses1 = await conCabang.query(quUpdateDetail, valueQuUpdateDetail);
        if (!proses1) {
          throw new Error('Gagal menyimpan');
        } else {
          result.push([proses1]);
        }
      }
    }

    if (breakData) {
      for (const itemBreak of breakData) {
        const valueQuBreak = [itemBreak.entitas, itemBreak.kode_preorder, itemBreak.id_preorder];
        const proses2 = await connection.query(quBreak, valueQuBreak);
        if (!proses2) {
          throw new Error('Gagal menyimpan');
        } else {
          result.push([proses2]);
        }
      }
    }
    if (tolakanData) {
      for (const itemTolak of tolakanData) {
        const conCabangTolak = dbPoolsCabang.pools[itemTolak.entitas];
        const valueQuTolakan = [
          itemTolak.tolak,
          itemTolak.userid_tolak,
          itemTolak.tgl_update_tolak,
          itemTolak.alasan_tolak,
          itemTolak.entitas,
          itemTolak.kode_preorder,
          itemTolak.id_preorder,
        ];
        const proses3 = await conCabangTolak.query(quTolakan, valueQuTolakan);
        if (!proses3) {
          throw new Error('Gagal menyimpan');
        } else {
          result.push([proses3]);
        }
      }
    }
    return result;
  } catch (error) {
    throw new Error(error.message);
  }
};

const postGroupingPraPP = async (ent, body) => {
  let connection;
  const dbPools = await createBranchDBPools();
  const dbEnt = dbPools.pools[ent];

  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  connection = await dbEnt.getConnection();
  try {
    const { records } = body;
    let sTotalBeratAcc = 0;
    let sCek = 0;
    let sKodeprapp = '';
    let sIdprapp = 0;
    let sKet = '';

    for (const record of records) {
      if (record.pilih === 'Y') {
        sCek = sCek + 1;
        sKet = sKet += record.no_prapp + '(' + record.no_item + '),';
      }
      if (sCek == 1) {
        sKodeprapp = record.kode_prapp;
        sIdprapp = record.id_prapp;
      } else {
        if (sCek > 1 && record.pilih === 'Y') {
          const queryTemp = 'select * from tb_d_prapp_break where kode_prapp= ? and id_prapp= ?';
          const [quTemp] = await connection.query(queryTemp, [record.kode_prapp, record.id_prapp]);

          if (quTemp.length) {
            for (const quTempItem of quTemp) {
              const queryTemp7 = `select * from tb_d_prapp_break where kode_prapp= ? and id_prapp= ? and entitas= ? and kode_preorder= ? and id_preorder= ?`;
              const [quTemp7] = await connection.query(queryTemp7, [
                sKodeprapp,
                sIdprapp,
                quTempItem.entitas,
                quTempItem.kode_preorder,
                quTempItem.id_preorder,
              ]);
              if (quTemp7.length) {
                const quUpdatePraPPBreak = `update tb_d_prapp_break set berat_acc = berat_acc +  ? where kode_prapp= ? and id_prapp= ? and entitas = ? and kode_preorder= ? and id_preorder= ?;`;
                await connection.query(quUpdatePraPPBreak, [
                  quTempItem.berat_acc,
                  sKodeprapp,
                  sIdprapp,
                  quTempItem.entitas,
                  quTempItem.kode_preorder,
                  quTempItem.id_preorder,
                ]);
              } else {
                const quInsertPraPPBreak = `INSERT INTO tb_d_prapp_break (kode_prapp,id_prapp,entitas, kode_preorder,id_preorder,kode_item,berat_order,berat_sisa,berat_acc,export) VALUES (?,?,?,?,?,?, ?,?,?,?)`;
                await connection.query(quInsertPraPPBreak, [
                  sKodeprapp,
                  sIdprapp,
                  quTempItem.entitas,
                  quTempItem.kode_preorder,
                  quTempItem.id_preorder,
                  quTempItem.kode_item,
                  quTempItem.berat_order,
                  quTempItem.berat_sisa,
                  quTempItem.berat_acc,
                  quTempItem.export,
                ]);
                s;
              }
              sTotalBeratAcc = sTotalBeratAcc + quTempItem.berat_acc;
            }
            const queryTemp2 = 'DELETE FROM tb_d_prapp_break where kode_prapp= ? and id_prapp= ?';
            await connection.query(queryTemp2, [record.kode_prapp, record.id_prapp]);
          }

          const queryTemp3 = 'select * from tb_d_prapp_break where kode_prapp= ?';
          const [quTemp3] = await connection.query(queryTemp3, [record.kode_prapp]);

          if (!quTemp3.length) {
            const queryTemp4 = 'DELETE FROM tb_d_prapp where kode_prapp= ?';
            await connection.query(queryTemp4, [record.kode_prapp]);
          }

          const queryTemp5 = 'select * from tb_d_prapp where kode_prapp= ?';
          const [quTemp5] = await connection.query(queryTemp5, [record.kode_prapp]);
          if (!quTemp5.length) {
            const queryTemp6 = 'DELETE FROM tb_m_prapp where kode_prapp= ?';
            await connection.query(queryTemp6, [record.kode_prapp]);
          }
        }
      }
    }

    const queryDPraPP = `update tb_d_prapp set berat_order=? + berat_order,berat_sisa=? + berat_sisa, qty=round((berat_order )/udf_berat_item(kode_item,-1) ) ,qty_sisa=round((berat_sisa) / udf_berat_item(kode_item,-1)) where kode_prapp=? and id_prapp=? `;
    await connection.query(queryDPraPP, [sTotalBeratAcc, sTotalBeratAcc, sKodeprapp, sIdprapp]);
    const queryMPraPP = `update tb_m_prapp set total_berat=total_berat + ? ,keterangan= concat(keterangan,?), userid = ?, tgl_update= ? where kode_prapp=?`;
    await connection.query(queryMPraPP, [
      sTotalBeratAcc,
      `GROUP [ '${sKet}' ]`,
      body.userid,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      sKodeprapp,
    ]);

    return 'Data PraPP Berhasil Di-Grouping';
  } catch (error) {
    await connection.rollback();
    console.error(error);
    throw new Error(error);
  } finally {
    connection.release();
  }
};

const postApprovalPraPP = async (connection, body) => {
  try {
    const [resultKodePP] = await getSp_GenerateUcode(body.entitas, 'PP');
    kodePP = resultKodePP[0]['@pUcode'];
    const quInsertPP = `INSERT INTO tb_m_pp (kode_pp, no_pp, tgl_pp, dokumen, peminta, kode_dept, keterangan, status, userid, tgl_update, produksi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ;`;
    const quInsertDetail = `INSERT INTO tb_d_pp (kode_pp, id_pp, id, id_ket, stok, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, tgl_butuh, kode_prapp, id_prapp,fpp_qty,fpp_diameter,fpp_kg,fpp_btg) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?,?) ;`;
    const quFlagingPrapp = `UPDATE tb_d_prapp SET app="Y", tgl_app=? WHERE kode_prapp= ? AND id_prapp= ?`;
    const quInsertValue = [
      kodePP,
      body.no_pp,
      body.tgl_pp,
      body.dokumen,
      body.peminta,
      body.kode_dept,
      body.keterangan,
      body.status,
      body.userid,
      body.tgl_update,
      body.produksi,
    ];
    const result = await connection.query(quInsertPP, quInsertValue);
    for (const detailItem of body.detail) {
      const detailValue = [
        kodePP,
        detailItem.id_pp,
        detailItem.id,
        detailItem.id_ket,
        detailItem.stok,
        detailItem.kode_item,
        detailItem.diskripsi,
        detailItem.satuan,
        detailItem.qty,
        detailItem.sat_std,
        detailItem.qty_std,
        detailItem.qty_sisa,
        detailItem.qty_batal,
        detailItem.tgl_butuh,
        detailItem.kode_prapp,
        detailItem.id_prapp,
        detailItem.fpp_qty,
        detailItem.fpp_diameter,
        detailItem.fpp_kg,
        detailItem.fpp_btg,
      ];
      const flagItem = [moment().format('YYYY-MM-DD HH:mm:ss'), detailItem.kode_prapp, detailItem.id_prapp];
      await connection.query(quInsertDetail, detailValue);
      await connection.query(quFlagingPrapp, flagItem);
    }
    return result;
  } catch (error) {
    console.error(error);
    throw new Error(error);
  }
};

const postBatalOTDFDO = async (connection, body) => {
  try {
    const quUpdateBatal = `UPDATE tb_d_prapp SET omit="Y" WHERE kode_prapp= ? AND id_prapp= ?;`;
    const result = await connection.query(quUpdateBatal, [body.kode_prapp, body.id_prapp]);
    return result;
  } catch (error) {
    console.error(error);
    throw new Error(error);
  }
};
const getDetailDokPraPP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        SELECT a.*,
  ROUND(a.qty_fdo*a.berat) AS berat_fdo,
  a.berat_acc-ROUND(a.qty_fdo*a.berat) as berat_ost
FROM
(SELECT a.*,udf_berat_item(a.kode_item,-1) AS berat,d.qty_fdo,
       b.no_item,b.nama_item,c.tgl_preorder,0.00 as berat_split,
        cast(
       case f.bulan_po
         when 1 then 'Januari'
         when 2 then 'Februari'
         when 3 then 'Maret'
         when 4 then 'April'
         when 5 then 'Mei'
         when 6 then 'Juni'
         when 7 then 'Juli'
         when 8 then 'Agustus'
         when 9 then 'September'
         when 10 then 'Oktober'
         when 11 then 'November'
         when 12 then 'Desember'
       end as char(10) 
       ) nama_bulan,e.no_prapp  
FROM tb_d_prapp_break a
     LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
     LEFT OUTER JOIN tb_m_preorder c ON c.kode_preorder=a.kode_preorder and c.entitas=a.entitas 
     LEFT OUTER JOIN (SELECT kode_prapp,id_prapp,entitas,SUM(IFNULL(qty_fdo,0)) AS qty_fdo 
                FROM tb_d_prapp_fdo GROUP BY kode_prapp,id_prapp,entitas) d 
                ON d.kode_prapp=a.kode_prapp AND d.id_prapp=a.id_prapp AND d.entitas=a.entitas
     LEFT OUTER JOIN tb_m_prapp e ON e.kode_prapp = a.kode_prapp
     LEFT OUTER JOIN tb_d_preorder f ON f.kode_preorder=a.kode_preorder AND f.id_preorder=a.id_preorder AND f.entitas=a.entitas 
)a


 where a.kode_prapp = ? and a.id_prapp= ?
 order by a.id_prapp
   `;
  return dbEnt.query(selectSql, [params.param1, params.param2]);
};

const getDetailPraPPApp = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        SELECT a.*,
  ROUND(a.qty_fdo*a.berat) AS berat_fdo,
  a.berat_acc-ROUND(a.qty_fdo*a.berat) AS berat_ost 
FROM
#(SELECT a.*,udf_berat_item(a.kode_item,-1) AS berat,IF(d.qty_fdo>0,d.qty_fdo,g.qty_fdo) AS qty_fdo ,
(SELECT a.*,udf_berat_item(a.kode_item,-1) AS berat,IF(d.qty_fdo>0,d.qty_fdo,0) AS qty_fdo ,
       b.no_item,b.nama_item,c.tgl_preorder,d.kode_fdo,f.bulan_po AS bulan_pre,d.bulan_fdo,
        CAST(
       CASE f.bulan_po
         WHEN 1 THEN 'Januari'
         WHEN 2 THEN 'Februari'
         WHEN 3 THEN 'Maret'
         WHEN 4 THEN 'April'
         WHEN 5 THEN 'Mei'
         WHEN 6 THEN 'Juni'
         WHEN 7 THEN 'Juli'
         WHEN 8 THEN 'Agustus'
         WHEN 9 THEN 'September'
         WHEN 10 THEN 'Oktober'
         WHEN 11 THEN 'November'
         WHEN 12 THEN 'Desember'
       END AS CHAR(10) 
       ) nama_bulan  
FROM tb_d_prapp_break a
     LEFT OUTER JOIN tb_m_item b ON b.kode_item = a.kode_item
     LEFT OUTER JOIN tb_m_preorder c ON c.kode_preorder=a.kode_preorder AND c.entitas=a.entitas 
     LEFT OUTER JOIN tb_d_preorder f ON f.kode_preorder=a.kode_preorder AND f.id_preorder=a.id_preorder AND f.entitas=a.entitas  
     LEFT OUTER JOIN 
                (SELECT a.kode_prapp,a.id_prapp,a.entitas,SUM(IFNULL(a.qty_fdo,0)) AS qty_fdo,a.kode_fdo,a.id_fdo,
                 b.bulan_po AS bulan_fdo 
                FROM tb_d_prapp_fdo a 
                LEFT OUTER JOIN tb_m_fdo b ON b.kode_fdo=a.kode_fdo   
                GROUP BY a.kode_prapp,a.id_prapp,a.entitas,b.bulan_po) d 
                ON d.kode_prapp=a.kode_prapp AND d.id_prapp=a.id_prapp AND d.entitas=a.entitas AND d.bulan_fdo=f.bulan_po
    LEFT OUTER JOIN 
                (SELECT a.kode_prapp,a.id_prapp,a.entitas,SUM(IFNULL(a.qty_fdo,0)) AS qty_fdo,a.kode_fdo,a.id_fdo
                FROM tb_d_prapp_fdo a 
                GROUP BY a.kode_prapp,a.id_prapp,a.entitas) g 
                ON g.kode_prapp=a.kode_prapp AND g.id_prapp=a.id_prapp AND g.entitas=a.entitas
)a

 WHERE a.kode_prapp = ? AND a.id_prapp= ?
 ORDER BY a.id_prapp
 ;

   `;
  return dbEnt.query(selectSql, [params.param1, params.param2]);
};

const postSplitDetailPraPPApp = async (connection, body) => {
  let sTotalBerat = 0;
  let sDTotalBerat = 0;
  try {
    const quMPraPP = `INSERT INTO tb_m_prapp (kode_prapp,no_prapp, tgl_prapp,total_berat,keterangan,status,userid,tgl_update ) VALUES (?,?,?,?,?,?, ?,?);`;
    const quTemp1D = `delete from tb_d_prapp_break where entitas=? and kode_preorder= ? and id_preorder= ? and kode_prapp=? and id_prapp=?; `;
    const quTemp1U = `Update tb_d_prapp_break set berat_order=?, berat_sisa=?, berat_acc= ? where entitas=? and kode_prapp= ? and id_prapp= ? ;`;
    const quTemp2 = `Update tb_d_prapp set berat_order=?, berat_sisa= ?, qty= ?, qty_sisa=? where  kode_prapp= ? and id_prapp= ?;`;
    const quTemp3 = `Update tb_m_prapp set total_berat = ? where  kode_prapp= ?;`;
    const quDPraPP = `INSERT INTO tb_d_prapp (kode_prapp, id_prapp,kode_item,diskripsi, berat_order,berat_sisa,qty,qty_sisa,qty_batal) VALUES (?,?,?, ?,?,?,?,?,?);`;
    const quDPraPPBreak = `INSERT INTO tb_d_prapp_break (kode_prapp,id_prapp,entitas, kode_preorder,id_preorder,kode_item,berat_order,berat_sisa,berat_acc,export) VALUES (?,?,?,?,?,?, ?,?,?,?);`;

    for (const item of body.data) {
      if (item.berat_split > 0) {
        sTotalBerat += item.berat_split;
      }
      sDTotalBerat += item.berat_acc;
    }
    const [sKodePraPP] = await getSp_GenerateUcode(body.entitas, 'RP');
    sNoPraPP = body.newNoDok;
    const quMPraPPValue = [
      sKodePraPP[0]['@pUcode'],
      sNoPraPP,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      sTotalBerat,
      '[Split No Pra PP : ' + body.no_dokumen + ']',
      'Terbuka',
      body.userid.toUpperCase(),
      moment().format('YYYY-MM-DD HH:mm:ss'),
    ];

    await connection.query(quMPraPP, quMPraPPValue);
    await connection.query(quTemp3, [sTotalBerat - sDTotalBerat, body.data[0].kode_prapp]);
    await connection.query(quDPraPP, [
      sKodePraPP[0]['@pUcode'],
      1,
      body.data[0].kode_item,
      body.data[0].nama_item,
      sTotalBerat,
      sTotalBerat,
      Math.round(sTotalBerat / body.data[0].berat),
      Math.round(sTotalBerat / body.data[0].berat),
      0,
    ]);

    await connection.query(quTemp2, [
      sDTotalBerat - sTotalBerat,
      sDTotalBerat - sTotalBerat,
      Math.round((sDTotalBerat - sTotalBerat) / body.data[0].berat),
      Math.round((sDTotalBerat - sTotalBerat) / body.data[0].berat),
      body.data[0].kode_prapp,
      body.data[0].id_prapp,
    ]);
    for (const item of body.data) {
      if (item.berat_split > 0) {

        if ((item.berat_split == item.berat_acc)) {
          await connection.query(quDPraPPBreak, [
            sKodePraPP[0]['@pUcode'],
            1,
            item.entitas,
            item.kode_preorder,
            item.id_preorder,
            item.kode_item,
            item.berat_order,
            item.berat_sisa,
            item.berat_split,
            'N',
          ]);
          await connection.query(quTemp1D, [
            item.entitas,
            item.kode_preorder,
            item.id_preorder,
            item.kode_prapp,
            item.id_prapp,
          ]);
        } else if (item.berat_split < item.berat_acc) {

          await connection.query(quDPraPPBreak, [
            sKodePraPP[0]['@pUcode'],
            1,
            item.entitas,
            item.kode_preorder,
            item.id_preorder,
            item.kode_item,
            item.berat_order,
            item.berat_sisa,
            item.berat_split,
            'N',
          ]);

          await connection.query(quTemp1U, [
            item.berat_acc,
            item.berat_sisa,
            item.berat_acc - item.berat_split,
            item.entitas,
            item.kode_prapp,
            item.id_prapp,
          ]);
        }
      }
    }
    return sKodePraPP[0]['@pUcode'];
  } catch (error) {
    console.error(error);
    throw new Error(error);
  }
};
module.exports = {
  getDlgItemPreOrderCabang,
  getListPreOrder,
  getListPraPPApp,
  getListPraPP,
  getListPreOrderPraPP,
  postGenerateTolakPraPP,
  postGeneratePraPP,
  postExportToCabangPraPP,
  postGroupingPraPP,
  postApprovalPraPP,
  getDetailDokPraPP,
  postBatalOTDFDO,
  getDetailPraPPApp,
  postSplitDetailPraPPApp,
};
