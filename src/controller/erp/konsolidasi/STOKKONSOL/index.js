const { initializeBranchConnections } = require('../../../../config/orm');
const { vtLocate } = require('../../../../lib');
const {
  RefreshRekap,
  RefreshPabrik,
  buTahunClick,
  refreshInternal,
  refreshEksternal,
  AnaliasStokKonsol,
  buRefreshStokClick,
  buRefreshRekapMBClick,
  UpdateMb,
} = require('../../../../models/erp/konsolidasi/STOKKONSOL');

const getListRekapStokKonsol = async (req, res) => {
  const params = req.query;
  const entitasField = params.entitas.split(';');
  const ent = entitasField[0];
  const chEntitas = entitasField.slice(1);
  let data;
  let vtStok = [];

  try {
    if (params.param1 === 'REKAP') {
      await RefreshRekap(ent, params).then(([result]) => {
        if (result.length > 0) {
          for (const item of result) {
            const itemVT = {
              ...item,
              qty_pusat: item.stok_pabrik,
              tonase_pusat: item.stok_pabrik * parseFloat(item.berat),
              qty_cabang: 0,
              tonase_cabang: 0,
              qty_internal: item.stok_internal,
              tonase_internal: item.stok_internal * parseFloat(item.berat),
              qty_ekternal: item.stok_ekternal,
              tonase_ekternal: item.stok_ekternal * parseFloat(item.berat),
            };
            itemVT.qty_total = itemVT.qty_pusat + itemVT.qty_cabang + itemVT.qty_internal + itemVT.qty_ekternal;
            itemVT.tonase_total =
              itemVT.tonase_pusat + itemVT.tonase_cabang + itemVT.tonase_internal + itemVT.tonase_ekternal;
            vtStok.push(itemVT);
          }
        }
      });
      if (chEntitas.length > 0) {
        for (const entitas of chEntitas) {
          const [quStok] = await RefreshRekap(entitas, params);

          if (quStok.length > 0) {
            for (const item of quStok) {
              const existing = vtLocate(vtStok, 'nama_item', [item.nama_item]);
              const newItem = {
                ...item,
              };
              if (!existing) {
                newItem.qty_pusat = item.stok_pabrik;
                newItem.tonase_pusat = item.stok_pabrik * parseFloat(item.berat);
                newItem.qty_cabang = 0;
                newItem.tonase_cabang = 0;
                newItem.qty_internal = item.stok_internal;
                newItem.tonase_internal = item.stok_internal * parseFloat(item.berat);
                newItem.qty_ekternal = item.stok_ekternal;
                newItem.tonase_ekternal = item.stok_ekternal * parseFloat(item.berat);
                newItem.qty_total =
                  newItem.qty_pusat + newItem.qty_cabang + newItem.qty_internal + newItem.qty_ekternal;
                newItem.tonase_total =
                  newItem.tonase_pusat + newItem.tonase_cabang + newItem.tonase_internal + newItem.tonase_ekternal;
                vtStok.push(newItem);
              } else {
                existing.qty_cabang += item.stok_pabrik;
                existing.tonase_cabang = existing.qty_cabang * parseFloat(existing.berat);
                existing.qty_internal += item.stok_internal;
                existing.tonase_internal = existing.qty_internal * parseFloat(existing.berat);
                existing.qty_ekternal += item.stok_ekternal;
                existing.tonase_ekternal = existing.qty_ekternal * parseFloat(existing.berat);
                existing.qty_total =
                  existing.qty_pusat + existing.qty_cabang + existing.qty_internal + existing.qty_ekternal;
                existing.tonase_total =
                  existing.tonase_pusat + existing.tonase_cabang + existing.tonase_internal + existing.tonase_ekternal;
              }
            }
          }
        }
      }
      data = vtStok;
    } else if (params.param1 === 'PABRIK') {
      if (params.param2 == 3) {
        data = await buTahunClick(entitasField, params, chEntitas);
      } else {
        data = await RefreshPabrik(entitasField, params, chEntitas);
      }
    } else if (params.param1 === 'INTERNAL') {
      data = await refreshInternal(entitasField, params, chEntitas);
    } else if (params.param1 === 'EKSTERNAL') {
      data = await refreshEksternal(entitasField, params, chEntitas);
    }
    res.json({
      status: true,
      message: 'Get getListRekapStokKonsol Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getAnaliasStokKonsol = async (req, res) => {
  const params = req.query;
  const entitasField = params.entitas.split(';');
  const ent = entitasField[0];
  const chEntitas = entitasField.slice(1);
  try {
    const data = await AnaliasStokKonsol(entitasField, params, chEntitas);
    const modifiedData = await Promise.all(
      data.map(async (item) => {
        const [dataCatatan] = await buRefreshStokClick(ent, { param1: item.kode_item }, 'getCatatanItem', '');
        return {
          ...item,
          catatan_item: dataCatatan,
        };
      }),
    );
    res.json({
      status: true,
      message: 'Get AnaliasStokKonsol Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getRekapHarianMutasiBarang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await buRefreshRekapMBClick(ent, params);

    res.json({
      status: true,
      message: 'Get getRekapHarianMutasiBarang Succes',
      length: data.length,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postUpdateMb = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await UpdateMb(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update MB Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update MB Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListRekapStokKonsol,
  getAnaliasStokKonsol,
  getRekapHarianMutasiBarang,postUpdateMb
};
