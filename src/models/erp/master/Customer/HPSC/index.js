const moment = require('moment');
const { initializeBranchConnections } = require('../../../../../config/orm');
const ListHistory = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `select * from tb_history_peralihan_salescust`;
  if (params.param1 !== 'all') {
    conditions.push(`tgl_peralihan BETWEEN '${params.param1}'`);
    if (params.param2 !== 'all') {
      conditions.push(`'${params.param2} 23:59:59'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD')} 23:59:59'`);
    }
  }
  if (params.param3 !== 'all') {
    conditions.push(`nama_cust LIKE '${params.param3}%'`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`kode_sales_lama LIKE '${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`kode_sales_baru LIKE '${params.param5}%'`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`userid LIKE '${params.param6}%'`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`tahun_peralihan LIKE '${params.param7}%'`);
  }
  if (params.param8 !== 'all') {
    const chBulan = params.param8.split(';');
    conditions.push(`bulan_peralihan IN (${chBulan.join(',')})`);
  }
  if (params.param9 == 0) {
    conditions.push(`status_batal = "Y"`);
  } else if (params.param9 == 1) {
    conditions.push(`status_batal <> "Y"`);
  }
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` order by tgl_peralihan`;
  return dbEnt.query(selectSql);
};
const Salesman = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql;
  if (params.param1 === 'ADMINISTRATOR') {
    selectSql = `select distinct kode_sales,nama_sales from tb_m_sales 
          where kode_sales not in (select kode_sales from tb_users_sales where kode_user="${params.param2}")
           and aktif="Y" order by nama_sales`;
  } else {
    selectSql = ` select distinct kode_sales,nama_sales,jabatan from tb_m_sales 
          where aktif="Y" 
          order by nama_sales`;
  }

  return dbEnt.query(selectSql);
};
const UpdateSalesmanInCust = async (body, dbEnt, t) => {
  try {
    await dbEnt.query(
      `UPDATE tb_m_cust SET 
    kode_sales_lama= :kode_sales_baru, 
    tgl_sales= NOW(), 
    kode_sales= :kode_sales_lama, 
    kode_area= :kode_area_lama 
WHERE kode_cust =:kode_cust AND kode_sales = :kode_sales_baru`,
      {
        replacements: {
          kode_sales_baru: body.kode_sales_baru,
          kode_sales_lama: body.kode_sales_lama,
          kode_area_lama: body.kode_area_lama,
          kode_cust: body.kode_cust,
        },
        transaction: t,
      },
    );
    await dbEnt.query(
      `UPDATE tb_history_peralihan_salescust SET 
    tgl_batal=NOW(), 
    status_batal="Y" 
WHERE id= :id`,
      {
        replacements: {
          id: body.id,
        },
        transaction: t,
      },
    );
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdateTargetPenjualanBaru = async (body, dbEnt, t) => {
  try {
    // Update detail barang
    await dbEnt.query(
      `UPDATE tb_m_targetjual_item a 
          LEFT JOIN tb_m_cust c ON c.kode_cust=a.kode_cust 
          SET a.kode_sales=c.kode_sales 
          WHERE a.tahun= :tahun AND a.bulan>= :bulan  AND a.kode_sales<>c.kode_sales`,
      {
        replacements: {
          tahun: body.tahun,
          bulan: body.bulan,
        },
        transaction: t,
      },
    );
    // Update detail customer
    await dbEnt.query(`DELETE FROM tb_m_targetjual_cust WHERE tahun= :tahun AND bulan >= :bulan`, {
      replacements: {
        tahun: body.tahun,
        bulan: body.bulan,
      },
      transaction: t,
    });
    await dbEnt.query(
      `INSERT INTO tb_m_targetjual_cust 
          SELECT tahun,bulan,kategori,kelompok,kode_sales,kode_cust, 
            SUM(qty) AS qty,jenis,"A" AS transaksi,SUM(qty) AS jml_item 
          FROM tb_m_targetjual_item 
          WHERE tahun= :tahun  AND bulan>= :bulan  
          GROUP BY tahun,bulan,kategori,kelompok,kode_sales,kode_cust,jenis 
          ORDER BY tahun,bulan,kategori,kelompok,kode_sales,kode_cust,jenis`,
      {
        replacements: {
          tahun: body.tahun,
          bulan: body.bulan,
        },
        transaction: t,
      },
    );
    // Update detail salesman
    await dbEnt.query(`DELETE FROM tb_m_targetjual_sales WHERE tahun= :tahun AND bulan >= :bulan`, {
      replacements: {
        tahun: body.tahun,
        bulan: body.bulan,
      },
      transaction: t,
    });
    await dbEnt.query(
      `INSERT INTO tb_m_targetjual_sales 
          SELECT tahun,bulan,kategori,kelompok,kode_sales,SUM(qty) AS qty,jenis 
          FROM tb_m_targetjual_item 
          WHERE tahun= :tahun  AND bulan>= :bulan 
          GROUP BY tahun,bulan,kategori,kelompok,kode_sales,jenis 
          ORDER BY tahun,bulan,kategori,kelompok,kode_sales,jenis`,
      {
        replacements: {
          tahun: body.tahun,
          bulan: body.bulan,
        },
        transaction: t,
      },
    );
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

module.exports = { ListHistory, Salesman, UpdateSalesmanInCust, UpdateTargetPenjualanBaru };
