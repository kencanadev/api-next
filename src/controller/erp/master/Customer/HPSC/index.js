const { initializeBranchConnections } = require('../../../../../config/orm');
const { ListHistory, Salesman, UpdateSalesmanInCust, UpdateTargetPenjualanBaru } = require('../../../../../models/erp/master/Customer/HPSC');

const getListHistory = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListHistory(ent, params);

    res.json({
      status: true,
      message: 'Get ListHistory Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSalesman = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await Salesman(ent, params);

    res.json({
      status: true,
      message: 'Get Salesman Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const generateGlobalDetail = async (body, dbEnt) => {
  try {
    const [quTargetJual] = await dbEnt.query(
      `
                SELECT m.*
                FROM tb_m_targetjual m
                LEFT JOIN tb_m_kategori k ON k.kategori=m.kategori
                WHERE m.tahun= ?
                ORDER BY m.kategori,m.kelompok
            `,
      {
        replacements: [body.tahun],
      },
    );
    const [quLists] = await dbEnt.query(
      ` SELECT kode_tgtdetail_sale FROM tb_m_targetdetail WHERE tahun= ?  AND bulan= ?`,
      {
        replacements: [body.tahun, body.bulan],
      },
    );

    for (const quList of quLists) {
      await dbEnt.query(`delete from tb_d_targetbarang where kode_tgtdetail_sale= ? `, {
        replacements: [quList.kode_tgtdetail_sale],
      });
      await dbEnt.query(`delete from tb_d_targetdetail where kode_tgtdetail_sale=?`, {
        replacements: [quList.kode_tgtdetail_sale],
      });
    }
    await dbEnt.query(`delete from tb_m_targetdetail where tahun= ? AND bulan= ? `, {
      replacements: [body.tahun, body.bulan],
    });
    await dbEnt.query(
      `update tb_m_targetglobal set 
                b${body.bulan}=0, 
                target_b${body.bulan}=0,
                harga_b${body.bulan}=0  where tahun = ?`,
      {
        replacements: [body.tahun],
      },
    );
    for (const quTargetJualItem of quTargetJual) {
      const tahunValue = body.tahun;
      const grp_itemValue = quTargetJualItem.kategori;
      const kel_itemValue = quTargetJualItem.kelompok;

      const [quGlobal] = await dbEnt.query(
        `SELECT * FROM tb_m_targetglobal WHERE tahun= ? AND grp_item= ? AND kel_item= ? ORDER BY tahun,grp_item,kel_item`,
        {
          replacements: [tahunValue, grp_itemValue, kel_itemValue],
        },
      );

      // Initialize objects to hold the monthly values
      let b = {};
      let target_b = {};
      let harga_b = {};

      if (!quGlobal.length) {
        // If no existing data in quGlobal, initialize the fields
        for (let i = 1; i <= 12; i++) {
          if (i == body.bulan) {
            b[`b${i}`] = quTargetJualItem[`qtyfi${i}`] || 0;
            target_b[`target_b${i}`] = 0;
            harga_b[`harga_b${i}`] = quTargetJualItem[`harga${i}`] || 0;
          } else {
            b[`b${i}`] = 0;
            target_b[`target_b${i}`] = 0;
            harga_b[`harga_b${i}`] = 0;
          }
        }

        const userid = 'System';
        const tgl_update = new Date();
        const target_edit = 0;

        // Insert the new target global
        await dbEnt.query(
          `INSERT INTO tb_m_targetglobal (tahun, grp_item, kel_item, qty, harga_1, harga, userid, tgl_update, target_edit, ${Object.keys(
            b,
          ).join(', ')}, ${Object.keys(target_b).join(', ')}, ${Object.keys(harga_b).join(', ')})
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ${Object.values(b)
                       .map(() => '?')
                       .join(', ')}, ${Object.values(target_b)
            .map(() => '?')
            .join(', ')}, ${Object.values(harga_b)
            .map(() => '?')
            .join(', ')})`,
          {
            replacements: [
              tahunValue,
              grp_itemValue,
              kel_itemValue,
              quTargetJualItem.total_qty,
              quTargetJualItem.harga,
              quTargetJualItem.total_nilai,
              userid,
              tgl_update,
              target_edit,
              ...Object.values(b),
              ...Object.values(target_b),
              ...Object.values(harga_b),
            ],
          },
        );
      } else {
        // If data exists, update the specific month
        const bulan = body.bulan;
        b[`b${bulan}`] = quTargetJualItem[`qtyfi${bulan}`] || 0;
        target_b[`target_b${bulan}`] = 0;
        harga_b[`harga_b${bulan}`] = quTargetJualItem[`harga${bulan}`] || 0;

        await dbEnt.query(
          `UPDATE tb_m_targetglobal SET ${Object.keys(b)
            .map((key) => `${key} = ?`)
            .join(', ')}, ${Object.keys(target_b)
            .map((key) => `${key} = ?`)
            .join(', ')}, ${Object.keys(harga_b)
            .map((key) => `${key} = ?`)
            .join(', ')}
                     WHERE tahun = ? AND grp_item = ? AND kel_item = ?`,
          {
            replacements: [
              ...Object.values(b),
              ...Object.values(target_b),
              ...Object.values(harga_b),
              tahunValue,
              grp_itemValue,
              kel_itemValue,
            ],
          },
        );
      }

      const [quDetails] = await dbEnt.query(
        `SELECT * FROM tb_m_targetdetail d WHERE tahun= ? AND bulan= ? AND grp_item= ? AND kel_item= ? ORDER BY tahun,bulan,grp_item,kel_item,kode_sales`,
        {
          replacements: [tahunValue, body.bulan, grp_itemValue, kel_itemValue],
        },
      );
      const [quListData] = await dbEnt.query(
        `SELECT a.tahun,a.bulan,a.kategori,a.kelompok,a.kode_sales,SUM(a.qty) AS qty, (CASE WHEN a.bulan="1" THEN b.harga1 WHEN a.bulan="2" THEN b.harga2 WHEN a.bulan="3" THEN b.harga3 WHEN a.bulan="4" THEN b.harga4 WHEN a.bulan="5" THEN b.harga5 WHEN a.bulan="6" THEN b.harga6 WHEN a.bulan="7" THEN b.harga7 WHEN a.bulan="8" THEN b.harga8 WHEN a.bulan="9" THEN b.harga9 WHEN a.bulan="10" THEN b.harga10 WHEN a.bulan="11" THEN b.harga11 WHEN a.bulan="12" THEN b.harga12 END) AS harga FROM tb_m_targetjual_item a LEFT JOIN tb_m_targetjual b ON b.tahun=a.tahun AND b.kategori=a.kategori AND b.kelompok=a.kelompok WHERE a.qty>0 AND a.jenis="F" AND a.tahun=? AND a.bulan= ? AND a.kategori= ? AND a.kelompok= ? GROUP BY a.tahun,a.bulan,a.kategori,a.kelompok,a.kode_sales;`,
        {
          replacements: [tahunValue, body.bulan, grp_itemValue, kel_itemValue],
        },
      );

      for (const quListItem of quListData) {
        const [pUcode] = await globalModels.getSp_GenerateUcode(body.entitas, 'TD');
        console.log(pUcode);
        const kode_tgtdetail_sale = pUcode[0]['@pUcode'];
        const tahun = tahunValue;
        const bulan = body.bulan;
        const grp_item = grp_itemValue;
        const kel_item = kel_itemValue;
        const kode_sales = quListItem.kode_sales;
        const qty = quListItem.qty;
        const userid = 'System';
        const tgl_update = new Date();
        const status = 'Terbuka';
        const harga = quListItem.harga;
        const app = '2';

        await dbEnt.query(
          `INSERT INTO tb_m_targetdetail (kode_tgtdetail_sale, tahun, bulan, grp_item, kel_item, kode_sales, qty, userid, tgl_update, status, harga, app) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          {
            replacements: [
              kode_tgtdetail_sale,
              tahun,
              bulan,
              grp_item,
              kel_item,
              kode_sales,
              qty,
              userid,
              tgl_update,
              status,
              harga,
              app,
            ],
          },
        );
      }

      for (const quDetail of quDetails) {
        const [quCD] = await dbEnt.query(
          `SELECT * FROM tb_d_targetdetail WHERE kode_tgtdetail_sale= ? ORDER BY kode_tgtdetail_sale,kode_cust `,
          {
            replacements: [quDetail.kode_tgtdetail_sale],
          },
        );

        const [quListData2] = await dbEnt.query(
          `SELECT tahun,bulan,kategori,kelompok,kode_sales,kode_cust,SUM(qty) AS qty FROM tb_m_targetjual_item WHERE qty>0 AND jenis="F" AND tahun= ? AND bulan= ? AND kategori= ? AND kelompok= ? AND kode_sales= ? GROUP BY tahun,bulan,kategori,kelompok,kode_sales,kode_cust ORDER BY kode_cust`,
          {
            replacements: [tahunValue, body.bulan, grp_itemValue, kel_itemValue, quDetail.kode_sales],
          },
        );

        for (const quListItem of quListData2) {
          const kode_tgtdetail_sale = quDetail.kode_tgtdetail_sale;
          const kode_cust = quListItem.kode_cust;
          const qty = quListItem.qty;

          await dbEnt.query(`INSERT INTO tb_d_targetdetail (kode_tgtdetail_sale, kode_cust, qty) VALUES (?, ?, ?)`, {
            replacements: [kode_tgtdetail_sale, kode_cust, qty],
          });
        }

        const [quCiData] = await dbEnt.query(
          `SELECT * FROM tb_d_targetbarang WHERE kode_tgtdetail_sale= ? ORDER BY kode_tgtdetail_sale,kode_item`,
          {
            replacements: [quDetail.kode_tgtdetail_sale],
          },
        );

        const [quListData3] = await dbEnt.query(
          `SELECT tahun,bulan,kategori,kelompok,kode_sales,kode_item,SUM(qty) AS qty FROM tb_m_targetjual_item WHERE qty>0 AND jenis="F" AND tahun= ? AND bulan= ? AND kategori= ? AND kelompok= ? AND kode_sales= ? GROUP BY tahun,bulan,kategori,kelompok,kode_sales,kode_item ORDER BY kode_item`,
          {
            replacements: [tahunValue, body.bulan, grp_itemValue, kel_itemValue, quDetail.kode_sales],
          },
        );

        for (quListItem3 of quListData3) {
          const kode_tgtdetail_sale = quDetail.kode_tgtdetail_sale;
          const kode_item = quListItem3.kode_item;
          const qty = quListItem3.qty;
          const tonase = 0;

          await dbEnt.query(
            `INSERT INTO tb_d_targetbarang (kode_tgtdetail_sale, kode_item, qty, tonase) VALUES (?, ?, ?, ?) `,
            {
              replacements: [kode_tgtdetail_sale, kode_item, qty, tonase],
            },
          );
        }
      }
    }

    await dbEnt.query(
      `update tb_m_targetglobal set qty=ifnull(b1,0)+ifnull(b2,0)+ifnull(b3,0)+ifnull(b4,0)+ ifnull(b5,0)+ifnull(b6,0)+ifnull(b7,0)+ifnull(b8,0)+ ifnull(b9,0)+ifnull(b10,0)+ifnull(b11,0)+ifnull(b12,0)
            where tahun= ?`,
      {
        replacements: [body.tahun],
      },
    );
    await dbEnt.query(`update tb_m_targetglobal set harga=ifnull(qty,0)*ifnull(harga_1,0) where tahun=?`, {
      replacements: [body.tahun],
    });
    await dbEnt.query(`delete from tb_m_targetglobal where tahun = ? AND ifnull(qty,0)=0`, {
      replacements: [body.tahun],
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const postPembatalanPeralihan = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    ///////////        UPDATE SAlESMAN Di MASTER CUST   ////////////////////
    await dbEnt.transaction(async (t) => {
      const resPost = await UpdateSalesmanInCust(body, dbEnt, t);
      return resPost;
    });
    /////////////        UPDATE TARGET PENJUALAN BARU  ////////////////////
    await dbEnt.transaction(async (t) => {
      const resPost = await UpdateTargetPenjualanBaru(body, dbEnt, t);
      return resPost;
    });
    /////////////        UPDATE TARGET PENJUALAN LAMA  ////////////////////
    if (body.checkedBulan === 'Y') {
      await generateGlobalDetail(body, dbEnt);
    }

    res.status(200).json({
      status: true,
      message: 'Pembatalan Peralihan Salesman Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Pembatalan Peralihan Salesman Gagal',
      error: error.message,
    });
  }
};
module.exports = { getListHistory, getSalesman, postPembatalanPeralihan };
