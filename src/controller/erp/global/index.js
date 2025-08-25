const globalModels = require('../../../models/erp/global/index');
const axios = require('axios');
const moment = require('moment');
const AdmZip = require('adm-zip');
const cheerio = require('cheerio');
const schedule = require('node-schedule');
const https = require('https');
const { createBranchDBPools } = require('../../../config/fasdbs');
const jwt = require('jsonwebtoken');
const ftp = require('ftp');
const fs = require('fs').promises;
const fsonly = require('fs');
const path = require('path');
const winston = require('winston');
const { v4: uuidv4 } = require('uuid');
const redis = require('../../../redisClient');

require('dotenv').config();
const getNU_sp_generatedokumen = async (req, res) => {
  const ent = req.query.entitas;
  const last_num = req.query.last_num;
  const id = req.query.id;
  const period = req.query.period;
  try {
    const [data] = await globalModels.getNU_sp_generatedokumen(ent, last_num, id, period);

    const modifiedData = data.map((item) => ({
      ...item,
      pNewnum: parseInt(parseFloat(item.pNewnum), 10),
    }));

    res.json({
      status: true,
      message: 'getNU_sp_generatedokumen Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message + 'Controller',
    });
  }
};

const getInfo = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getInfo(ent);

    res.json({
      status: true,
      message: 'getInfo Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDept = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getDept(ent);

    res.json({
      status: true,
      message: 'getDept Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getListGudangForFilter = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getListGudangForFilter(ent, param1);

    res.json({
      status: true,
      message: 'getListGudangForFilter Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getListEkspedisi = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getListEkspedisi(ent);

    res.json({
      status: true,
      message: 'getListEkspedisi Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const get_ListBarang = async (req, res) => {
  try {
    // Masukkan request parameter
    const [data] = await globalModels.get_ListBarang(
      req.query.entitas,
      req.query.kode,
      req.query.nama,
      req.query.limit,
    );

    res.json({
      status: true,
      message: 'GET get_ListBarang Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const get_ListBarangFilter = async (req, res) => {
  try {
    // Masukkan request parameter
    const [data] = await globalModels.get_ListBarangFilter(
      req.query.entitas,
      req.query.kode,
      req.query.nama,
      req.query.limit,
      req.query.tipe,
    );

    res.json({
      status: true,
      message: 'GET get_ListBarangFilter Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const get_ListViaPengiriman = async (req, res) => {
  try {
    // Masukkan request parameter
    const [data] = await globalModels.get_ListViaPengiriman(req.query.entitas);

    res.json({
      status: true,
      message: 'GET get_ListViaPengiriman Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSp_GenerateUcode = async (req, res) => {
  const ent = req.query.entitas;
  const pid = req.query.pid;
  try {
    const [data] = await globalModels.getSp_GenerateUcode(ent, pid);
    // const modiefiedData = data.map((item) => {
    //   return {
    //     ...item,
    //     "@pUcode": Buffer.isBuffer(item['@pUcode']) ?item['@pUcode'].toString('utf8') : item['@pUcode'].toString('utf8'),
    //   }
    // })
    res.json({
      status: true,
      message: 'Get getSp_GenerateUcode Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getPreferensi = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getPreferensi(ent);

    res.json({
      status: true,
      message: 'Get getPreferensi Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getKategori = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getKategori(ent);

    res.json({
      status: true,
      message: 'Get getKategori Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getKelompok = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getKelompok(ent);

    res.json({
      status: true,
      message: 'Get getKelompok Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getMerk = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getMerk(ent);

    res.json({
      status: true,
      message: 'Get getMerk Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getNilaiPajak = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getNilaiPajak(ent);

    res.json({
      status: true,
      message: 'Get getNilaiPajak Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getLoadImages = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getLoadImages(ent, param1);

    res.json({
      status: true,
      message: 'Get getLoadImages Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getAkunJurnal = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getAkunJurnal(ent, param1);

    res.json({
      status: true,
      message: 'Get getAkunJurnal Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getAkunJurnalbyID = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  try {
    const [data] = await globalModels.getAkunJurnalbyID(ent, param1, param2, param3);

    res.json({
      status: true,
      message: 'Get getAkunJurnalbyID Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const postSimpanAudit = async (req, res) => {
  const dbPools = await createBranchDBPools();
  let connection; // Variabel untuk koneksi MySQL2

  const { body } = req;
  const ent = body.entitas;
  const dbEnt = dbPools.pools[ent]; // Dapatkan dbEnt berdasarkan entitas
  let pUcode;
  try {
    if (!dbEnt) {
      throw new Error('Entitas tidak valid');
    }

    connection = await dbEnt.getConnection();

    // Begin a transaction by executing a SQL statement
    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      const [result] = await globalModels.getSp_GenerateUcodeAudit(ent, 'AU');

      pUcode = result[0]['@pUcode'];
      // Simpan data header
      [headerResult] = await globalModels.postSimpanAudit(body, dbEnt, pUcode);

      // Commit the transaction if everything is successful
      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      // Rollback the transaction if there's an error in header or detail
      await connection.query('ROLLBACK');

      return res.json({
        status: false,
        message: 'Server Error POST',
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Simpan Audit Success',
      pUcode: pUcode,
      data: headerResult,
    });
  } catch (error) {
    console.error(error);

    return res.json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  } finally {
    // Always ensure to release the connection back to the pool after usage
    if (connection) {
      connection.release();
    }
  }
};

const postSimpanTBImages = async (req, res) => {
  let connection;
  const dbPools = await createBranchDBPools();
  const { body } = req;
  const ent = body.entitas || (Array.isArray(body) && body.length > 0 ? body[0].entitas : null);
  const dbEnt = dbPools.pools[ent];

  try {
    if (!dbEnt) {
      throw new Error('Entitas tidak valid');
    }

    connection = await dbEnt.getConnection();

    // Begin a transaction by executing a SQL statement
    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      headerResult = await globalModels.postSimpanTBImages(body, dbEnt);

      // Commit the transaction if everything is successful
      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      // Rollback the transaction if there's an error in header or detail
      await connection.query('ROLLBACK');

      return res.json({
        status: false,
        message: 'Server Error POST',
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Simpan TB Images Success',
      data: body,
    });
  } catch (error) {
    console.error(error);

    return res.json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getIPAddress = async (req, res) => {
  const clientIp = getClientIp(req);
  try {
    res.json({
      status: true,
      message: 'Get getIPAddress Succses',
      data: clientIp,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

function getClientIp(req) {
  const forwardedFor = req.headers['x-forwarded-for'];
  if (forwardedFor) {
    const ips = forwardedFor.split(',');
    return ips[0].trim();
  }
  const remoteAddress = req.socket.remoteAddress;
  return remoteAddress;
}

const getKodeJual = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getKodeJual(ent);

    res.json({
      status: true,
      message: 'Get getKodeJual Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getListCustSO = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  try {
    const [data] = await globalModels.getListCustSO(ent, param1, param2, param3);

    const modifiedData = data.map((item) => {
      if (Buffer.isBuffer(item.alamat_kirim1)) {
        const alamat_kirim1 = item.alamat_kirim1.toString('utf8');
        return {
          ...item,
          alamat_kirim1: alamat_kirim1,
        };
      }
      return item;
    });

    res.json({
      status: true,
      message: 'Get getListCustSO Success',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getQty2QtyStd = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getQty2QtyStd(ent, param1);

    res.json({
      status: true,
      message: 'Get getQty2QtyStd Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getSalesman = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;

  try {
    const [data] = await globalModels.getSalesman(ent, param1, param2, param3, param4, param5);

    res.json({
      status: true,
      message: 'Get getSalesman Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getSupervisor = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await globalModels.getSupervisor(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getSupervisor Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getCekSubledger = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getCekSubledger(ent, param1);

    res.json({
      status: true,
      message: 'Get getCekSubledger Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getListSubledger = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getListSubledger(ent);

    res.json({
      status: true,
      message: 'Get getListSubledger Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getLoadFileGambar = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  try {
    const [data] = await globalModels.getLoadFileGambar(ent, param1);

    let entitas;
    if (ent === '99999') {
      entitas = '999';
    } else {
      entitas = ent;
    }

    const adaID999 = data.some((item) => item.id_dokumen == 999); //ZIP

    let modifiedData;

    if (adaID999 && param2 !== 'fpmb') {
      modifiedData = await Promise.all(
        data
          .filter((item) => item.id_dokumen == 999)
          .map(async (item) => {
            const base64String = Buffer.from(item.filegambar).toString('base64');
            const decryptedData = Buffer.from(base64String, 'base64').toString('utf-8');
            const url = process.env.API_URL_UPLOAD;

            const imageUrl = `${url}/${entitas}/${decryptedData}`;
            const response = await axios.get(imageUrl, {
              responseType: 'arraybuffer',
            });
            const imageData = Buffer.from(response.data, 'binary').toString('base64');
            const base64Image = `data:${response.headers['content-type']};base64,${imageData}`;

            return {
              ...item,
              base64_string: base64String,
              decodeBase64_string: base64Image,
            };
          }),
      );
    } else {
      modifiedData = await Promise.all(
        data.map(async (item) => {
          const base64String = Buffer.from(item.filegambar).toString('base64');
          const decryptedData = Buffer.from(base64String, 'base64').toString('utf-8');
          const url = process.env.API_URL_UPLOAD;

          const imageUrl = `${url}/${entitas}/${decryptedData}`;
          const response = await axios.get(imageUrl, {
            responseType: 'arraybuffer',
          });
          const imageData = Buffer.from(response.data, 'binary').toString('base64');
          const base64Image = `data:${response.headers['content-type']};base64,${imageData}`;

          return {
            ...item,
            base64_string: base64String,
            decodeBase64_string: base64Image,
          };
        }),
      );
    }

    res.json({
      status: true,
      message: 'Get getLoadFileGambar Succses',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getLoadGambarByName = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  try {
    const [data] = await globalModels.getLoadGambarByName(ent, param1, param2);

    let entitas;
    if (ent === '99999') {
      entitas = '999';
    } else {
      entitas = ent;
    }

    const adaID999 = data.some((item) => item.id_dokumen == 999); //ZIP

    let modifiedData;

    if (adaID999) {
      modifiedData = await Promise.all(
        data
          .filter((item) => item.id_dokumen == 999)
          .map(async (item) => {
            const base64String = Buffer.from(item.filegambar).toString('base64');
            const decryptedData = Buffer.from(base64String, 'base64').toString('utf-8');
            const url = process.env.API_URL_UPLOAD;

            const imageUrl = `${url}/${entitas}/${decryptedData}`;
            const response = await axios.get(imageUrl, {
              responseType: 'arraybuffer',
            });
            const imageData = Buffer.from(response.data, 'binary').toString('base64');
            const base64Image = `data:${response.headers['content-type']};base64,${imageData}`;
            // const base64Image = `data:image/jpg;base64,${imageData}`;

            return {
              ...item,
              base64_string: base64String,
              decodeBase64_string: base64Image,
            };
          }),
      );
    } else {
      modifiedData = await Promise.all(
        data.map(async (item) => {
          const base64String = Buffer.from(item.filegambar).toString('base64');
          const decryptedData = Buffer.from(base64String, 'base64').toString('utf-8');
          const url = process.env.API_URL_UPLOAD;

          const imageUrl = `${url}/${entitas}/${decryptedData}`;
          const response = await axios.get(imageUrl, {
            responseType: 'arraybuffer',
          });
          const imageData = Buffer.from(response.data, 'binary').toString('base64');
          const base64Image = `data:${response.headers['content-type']};base64,${imageData}`;
          // const base64Image = `data:image/jpg;base64,${imageData}`;

          return {
            ...item,
            base64_string: base64String,
            decodeBase64_string: base64Image,
          };
        }),
      );
    }

    res.json({
      status: true,
      message: 'Get getLoadGambarByName Succses',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getWilayah = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getWilayah(ent);

    res.json({
      status: true,
      message: 'Get getWilayah Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};
const getWilayahByKode = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  try {
    const [data] = await globalModels.getWilayahByKode(ent, params);

    res.json({
      status: true,
      message: 'Get getWilayahByKode Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getLoadFileGambarById = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  try {
    const [data] = await globalModels.getLoadFileGambarById(param3 ? param3 : ent, param1, param2);

    let entitas;
    if (ent === '99999') {
      entitas = '999';
    } else {
      entitas = ent;
    }

    const modifiedData = await Promise.all(
      data.map(async (item) => {
        const base64String = Buffer.from(item.filegambar).toString('base64');
        const decryptedData = Buffer.from(base64String, 'base64').toString('utf-8');
        const url = process.env.API_URL_UPLOAD;

        const imageUrl = `${url}/${entitas}/${decryptedData}`;
        const response = await axios.get(imageUrl, {
          responseType: 'arraybuffer',
        });
        const imageData = Buffer.from(response.data, 'binary').toString('base64');
        const base64Image = `data:${response.headers['content-type']};base64,${imageData}`;

        return {
          ...item,
          base64_string: base64String,
          decodeBase64_string: base64Image,
        };
      }),
    );

    res.json({
      status: true,
      message: 'Get getLoadFileGambar Succses',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getAreaKirim = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  try {
    const [data] = await globalModels.getAreaKirim(ent, params);

    res.json({
      status: true,
      message: 'Get getAreaKirim Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getTerbilang = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getTerbilang(ent, param1);

    res.json({
      status: true,
      message: 'Get getTerbilang Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const delHapusFilePendukung = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1; // Kode SP
  const param2 = req.query.param2; // Id Dokumen
  try {
    const [data] = await globalModels.delHapusFilePendukung(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get delHapusFilePendukung Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const deleteFileFromFTP = async (req, res) => {
  try {
    const ent = req.query.entitas;
    const fileName = req.query.param1; // nama_file

    // Memastikan entitas dan nama_file telah disediakan
    if (!ent || !fileName) {
      return res.status(400).json({
        status: false,
        message: 'Bad Request',
        serverMessage: 'Parameter entitas atau nama_file tidak ditemukan.',
      });
    }

    // Memanggil fungsi deleteFileFromFTP dari globalModels
    await globalModels.deleteFileFromFTP(ent, fileName);

    res.json({
      status: true,
      message: 'Delete file from FTP Success',
      fileName: fileName,
    });
  } catch (error) {
    console.error('Internal Server Error:', error);
    res.status(500).json({
      status: false,
      message: 'Internal Server Error',
      serverMessage: error.message,
    });
  }
};

const getPreviewPdf = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1; // Id Dokumen
  const url = process.env.API_URL_UPLOAD;

  let entitas;
  if (ent === '99999') {
    entitas = '999';
  } else {
    entitas = ent;
  }

  try {
    const pdfUrl = `${url}/${entitas}/${param1}`;

    // Lakukan pengunduhan file PDF dari URL
    const response = await axios.get(pdfUrl, { responseType: 'stream' });

    // Simpan file PDF sementara pada server
    const filePath = path.join(__dirname, 'temp.pdf');
    const fileStream = fsonly.createWriteStream(filePath);
    response.data.pipe(fileStream);

    fileStream.on('finish', () => {
      // Kirim file PDF yang telah diunduh sebagai respons
      res.sendFile(filePath, () => {
        // Hapus file sementara setelah dikirim
        fsonly.unlinkSync(filePath);
      });
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekPlafondDebet = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getCekPlafondDebet(ent, param1);

    res.json({
      status: true,
      message: 'Get getCekPlafondDebet Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getCekBatasPembelian = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  // const param3 = req.query.param3;
  try {
    const [dataGrpKelompok] = await globalModels.cekGrpKelompok(ent, param1);
    const [data] = await globalModels.getCekBatasPembelian(
      ent,
      dataGrpKelompok[0].grp,
      dataGrpKelompok[0].kustom10,
      param2,
    );

    res.json({
      status: true,
      message: 'Get getCekBatasPembelian Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getQTYSTOCKALL = async (req, res) => {
  //param1 = kodeGudang, param2 = KodeItem, param3 = date, param4 = kodeDokumen
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  try {
    const [data] = await globalModels.getQTYSTOCKALL(ent, param1, param2, param3, param4, param5);

    res.json({
      status: true,
      message: 'Get getOverQTY2s Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getEntitasPajak = async (req, res) => {
  const ent = req.query.entitas; // default
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getEntitasPajak(ent, param1);

    res.json({
      status: true,
      message: 'Get getEntitasPajak Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getUsersApp = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getUsersApp(ent, param1);

    res.json({
      status: true,
      message: 'Get getUsersApp Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getUsersMenu = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  try {
    const [data] = await globalModels.getUsersMenu(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getUsersMenu Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getNonAktifCust = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getNonAktifCust(ent, param1);

    res.json({
      status: true,
      message: 'Get getNonAktifCust Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getTerminByNama = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getTerminByNama(ent, param1);

    res.json({
      status: true,
      message: 'Get getTerminByNama Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getTerminByTempo = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getTerminByTempo(ent, param1);

    res.json({
      status: true,
      message: 'Get getTerminByTempo Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getSaldoUangMukaJual = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  try {
    const [data] = await globalModels.getSaldoUangMukaJual(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getSaldoUangMukaJual Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getDefaultWilayah = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getDefaultWilayah(ent, param1);

    res.json({
      status: true,
      message: 'Get getDefaultWilayah Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getCustTunai = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getCustTunai(ent, param1);

    res.json({
      status: true,
      message: 'Get getCustTunai Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getJurnalByKodeDokumen = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getJurnalByKodeDokumen(ent, param1);

    res.json({
      status: true,
      message: 'Get getJurnalByKodeDokumen Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getTerminByWhere = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getTerminByWhere(ent, param1);

    res.json({
      status: true,
      message: 'Get getTerminByWhere Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getAlamatPengiriman = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getAlamatPengiriman(ent, param1);

    const modifiedData = data.map((item) => {
      if (Buffer.isBuffer(item.alamat_lengkap)) {
        const alamat_lengkap = item.alamat_lengkap.toString('utf8');
        return {
          ...item,
          alamat_lengkap: alamat_lengkap,
        };
      }
      return item;
    });

    res.json({
      status: true,
      message: 'Get getAlamatPengiriman Succses',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterAlasan = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getMasterAlasan(ent);

    res.json({
      status: true,
      message: 'Get getMasterAlasan Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};
const getCekHargaMinimal = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.getCekHargaMinimal(ent, param1);

    res.json({
      status: true,
      message: 'Get getCekHargaMinimal Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};
const backTime = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await globalModels.backTime(ent, param1);
    const modifiedData = data.map((item) => {
      const pDateFormattedDate = moment(item.pDate).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        pDate: pDateFormattedDate,
      };
    });
    res.json({
      status: true,
      message: 'Get getBackTime Succses',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};
const updateHPPStandar = async (req, res) => {
  let connection;
  const dbPools = await createBranchDBPools();
  const { body } = req;
  const ent = body.entitas;
  const dbEnt = dbPools.pools[ent];

  try {
    if (!dbEnt) {
      throw new Error('Entitas tidak valid');
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      headerResult = await globalModels.patchUpdateHPPStandar(body, dbEnt);

      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      await connection.query('ROLLBACK');

      return res.json({
        status: false,
        message: 'Server Error POST',
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Update HPP Standar Success',
      data: body,
    });
  } catch (error) {
    console.error(error);

    return res.json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getGudangSuratJalan = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  try {
    const [data] = await globalModels.getGudangSuratJalan(ent, param1, param2, param3);

    res.json({
      status: true,
      message: 'getGudangSuratJalan Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getPajak = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getPajak(ent);

    res.json({
      status: true,
      message: 'getPajak Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getKendaraanKirim = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  try {
    const [data] = await globalModels.getKendaraanKirim(ent, param1, param2);

    res.json({
      status: true,
      message: 'getKendaraanKirim Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getPengemudi = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getPengemudi(ent);

    res.json({
      status: true,
      message: 'getPengemudi Success',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getHargaMinimalStandar = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;
  const param7 = req.query.param7;
  const param8 = req.query.param8;

  try {
    const [data] = await globalModels.getHargaMinimalStandar(
      ent,
      param1,
      param2,
      param3,
      param4,
      param5,
      param6,
      param7,
      param8,
    );

    res.json({
      status: true,
      message: 'Get getHargaMinimalStandar Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getUsersAkses = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getUsersAkses(ent, param1);

    res.json({
      status: true,
      message: 'Get usersAkses Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekFakturWarkatOD = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getCekFakturWarkatOD(ent, param1);

    res.json({
      status: true,
      message: 'Get getCekFakturWarkatOD Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getIsCetak = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await globalModels.getIsCetak(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getIsCetak Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDefaultWilayahBpb = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  try {
    const [data] = await globalModels.getDefaultWilayahBpb(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getDefaultWilayahBpb Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};
const getDownloadZip = async (req, res) => {
  const param1 = req.query.param1;
  const zipFilePath = `${param1}`; // Ganti dengan path lengkap dari file ZIP di server FTP
  const ftpClient = new ftp();
  ftpClient.on('ready', () => {
    // Mengunduh file ZIP dari server FTP
    ftpClient.get(zipFilePath, (err, stream) => {
      if (err) {
        console.error('Gagal mengunduh file ZIP:', err);
        res.status(500).send('Gagal mengunduh file ZIP');
        return;
      }
      // Mengirimkan file ZIP kepada pengguna
      res.attachment(zipFilePath);
      stream.pipe(res);
    });
  });
  // Koneksi ke server FTP
  ftpClient.connect({
    host: '10.10.1.115',
    user: 'fasdbs',
    password: 'password@1',
  });
};
const patchUpdateCetakPrinter = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;

  try {
    const [data] = await globalModels.patchUpdateCetakPrinter(ent, param1, param2, param3);

    res.json({
      status: true,
      message: 'Get patchUpdateCetakPrinter Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getMasterWilayah = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await globalModels.getMasterWilayah(ent);
    const modifiedData = data.map((item) => {
      const tgl_updateFormattedDate =
        item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_update: tgl_updateFormattedDate,
      };
    });
    res.json({
      status: true,
      message: 'Get getMasterWilayah Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getExtrakZip = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.nama_zip; // Id Dokumen
  const url = process.env.API_URL_UPLOAD;

  let entitas;
  if (ent === '99999') {
    entitas = '999';
  } else {
    entitas = ent;
  }

  try {
    const fileUrl = `${url}/${entitas}/${param1}`;

    console.log(fileUrl);
    // Lakukan pengunduhan file dari URL
    const response = await axios.get(fileUrl, { responseType: 'arraybuffer' });
    // Simpan file sementara pada server
    const tempFilePath = path.join(__dirname, 'temp.zip');
    fsonly.writeFileSync(tempFilePath, response.data);

    // Ekstrak file ZIP
    const zip = new AdmZip(tempFilePath);
    const zipEntries = zip.getEntries();
    const extractedImages = [];

    zipEntries.forEach((zipEntry) => {
      const entryName = zipEntry.entryName;
      const extension = path.extname(entryName).toLowerCase();

      // Cek apakah file merupakan gambar (dapat menyesuaikan dengan ekstensi yang Anda perlukan)
      if (
        extension === '.pdf' ||
        extension === '.jpg' ||
        extension === '.jpeg' ||
        extension === '.png' ||
        extension === '.mp4' ||
        extension === '.webm'
      ) {
        // Baca konten gambar dari file ZIP
        const imageData = zipEntry.getData().toString('base64');
        let imageUrl;
        if (extension === '.mp4' || extension === '.webm') {
          imageUrl = `data:video/${extension.slice(1)};base64,${imageData}`;
        } else if (extension === '.pdf') {
          imageUrl = `data:application/pdf;base64,${imageData}`;
        } else {
          imageUrl = `data:image/${extension.slice(1)};base64,${imageData}`;
        }
        // Tambahkan URL gambar ke dalam array
        extractedImages.push({
          fileName: entryName,
          imageUrl: imageUrl,
        });
      }
    });

    // Hapus file ZIP sementara
    fsonly.unlinkSync(tempFilePath);

    // Kirim array URL gambar yang diekstrak sebagai respons JSON
    res.json({ status: true, images: extractedImages });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getCekPlafondCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await globalModels.getCekPlafondCustomer(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getCekPlafondCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListSubledgerByKodeAkun = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getListSubledgerByKodeAkun(ent, param1);

    res.json({
      status: true,
      message: 'Get getListSubledgerByKodeAkun Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListGudangPabrik = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getListGudangPabrik(ent, param1);

    res.json({
      status: true,
      message: 'Get getListGudangPabrik Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getKodeKerja = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await globalModels.getKodeKerja(ent);

    res.json({
      status: true,
      message: 'Get getKodeKerja Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getRumusBerat = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getRumusBerat(ent, param1);
    const modifiedData = data.map((item) => {
      const tebalModified = item.tebal === null ? null : Math.round(item.tebal * 100) / 100; // Hasilnya akan menjadi 6.68
      return {
        ...item,
        tebal: tebalModified,
      };
    });
    res.json({
      status: true,
      message: 'Get getRumusBerat Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
// const getScrappingHariLibur = async (req, res) => {
//     const ent = req.query.entitas;
//     const dbPools = await createBranchDBPools();
//     const dbEnt = dbPools.pools[ent];

//     if (!dbEnt) {
//         return res.status(400).json({
//             status: false,
//             message: "Entitas tidak valid",
//         });
//     }

//     try {
//         const data = await globalModels.getScrappingHariLibur(cheerio, https, fs, dbEnt);
//         res.json({
//             status: true,
//             message: "Success melakukan scraping data dan menyimpan ke Database",
//             data: data,
//         });
//     } catch (error) {
//         console.error(error);
//         return res.json({
//             status: false,
//             message: "Server Error",
//             serverMessage: error.message,
//         });
//     }
// };

const getScrappingHariLibur = async (req, res) => {
  const ent = req.query.entitas;
  const year = new Date().getFullYear();
  const filePath = './src/middleware/HariLibur';
  const data = fsonly.existsSync(`${filePath}/${year}.json`, 'utf8');
  try {
    if (!data) {
      await globalModels.getScrappingHariLibur(cheerio, https, fsonly);
      console.log('Data Belum Ada Memulai Scrapping');
      return;
    }
    const dataJson = fsonly.readFileSync(`${filePath}/${year}.json`, 'utf8');
    const jsonData = JSON.parse(dataJson);
    const result = await globalModels.postSimpanHariLibur(jsonData, ent);
    res.json({
      status: true,
      message: 'Get getScrappingHariLibur Succes',
      data: result,
    });
  } catch (error) {
    res.json({
      status: true,
      message: 'Get getScrappingHariLibur Succes',
      serverMessage: error.message,
    });
  }
};

const getHargaEkspedisi = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;

  try {
    const [data] = await globalModels.getHargaEkspedisi(ent, param1, param2, param3);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getHargaEkspedisi Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getAppTime = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getAppTime(ent, param1);
    const modifiedData = data.map((item) => {
      const pDateFormattedDate = moment(item.pDate).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        pDate: pDateFormattedDate,
      };
    });
    res.json({
      status: true,
      message: 'Get AppTime Succses',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

// Create Verify Token JWT
const verifyToken = async (req, res) => {
  const authorizationHeader = req.header('Authorization');
  const token = authorizationHeader.replace('Bearer ', '');

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_TOKEN);

    let modifiedDecoded = {};
    // Sisipkan properti baru (misalnya A) di atas properti yang sudah ada (misalnya B)
    for (const key in decoded) {
      if (key === 'tokenValidUntil') {
        modifiedDecoded['token'] = token; // Sisipkan A sebelum B
      }
      modifiedDecoded[key] = decoded[key];
    }
    return res.status(200).json({
      status: true,
      message: 'Verifikasi Token Berhasil',
      data: [modifiedDecoded],
    });
  } catch (err) {
    console.error(err);
    return res.status(401).json({ status: true, message: 'Token Tidak Valid Lagi', data: [] });
  }
};
const getTbImages = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getTbImages(ent, param1);

    res.json({
      status: true,
      message: 'Get getTbImages Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getKaryawan = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await globalModels.getKaryawan(ent);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getKaryawan Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekSubledgerByAkunID = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  let result = false;
  try {
    const [data] = await globalModels.getCekSubledgerByAkunID(ent, param1);
    if (data.length != 0) {
      result = true;
    } else {
      const [data2] = await globalModels.getCekTipeSubledger(ent, param1);
      if (data2.length != 0) {
        result = true;
      } else {
        result = false;
      }
    }
    res.json({
      status: true,
      message: 'Get getCekSubledgerByAkunID Succes',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterDivisi = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await globalModels.getMasterDivisi(ent);

    res.json({
      status: true,
      message: 'Get getMasterDivisi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getSubledgerByKodeAkun = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getSubledgerByKodeAkun(ent, param1);

    res.json({
      status: true,
      message: 'Get getSubledgerByKodeAkun Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListAkunGlobal = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'SQLAkunKasHutang') {
      [data] = await globalModels.SQLAkunKasHutang(ent, params);
    } else if (params.param1 === 'SQLAkunKas') {
      [data] = await globalModels.SQLAkunKas(ent, params);
    } else if (params.param1 === 'SQLAkunMPpiJabatan') {
      [data] = await globalModels.SQLAkunMPpiJabatan(ent, params);
    } else if (params.param1 === 'SQLAkunMBkkJabatan') {
      [data] = await globalModels.SQLAkunMBkkJabatan(ent, params);
    } else if (params.param1 === 'SQLAkunMBkmJabatan') {
      [data] = await globalModels.SQLAkunMBkmJabatan(ent, params);
    } else if (params.param1 === 'SQLAkunKasBank') {
      [data] = await globalModels.SQLAkunKasBank(ent, params);
    } else if (params.param1 === 'SQLAkunTransaksiKas') {
      [data] = await globalModels.SQLAkunTransaksiKas(ent, params);
    } else if (params.param1 === 'SQLAkunSubledger') {
      [data] = await globalModels.SQLAkunSubledger(ent, params);
    } else if (params.param1 === 'SQLAkunBiaya') {
      [data] = await globalModels.SQLAkunBiaya(ent, params);
    } else if (params.param1 === 'SQLAkunPendapatan') {
      [data] = await globalModels.SQLAkunPendapatan(ent, params);
    } else if (params.param1 === 'SQLAkunInvestasi') {
      [data] = await globalModels.SQLAkunInvestasi(ent, params);
    } else if (params.param1 === 'SqlAkunPreferensi') {
      [data] = await globalModels.SqlAkunPreferensi(ent, params);
    } else if (params.param1 === 'SQLAkunPPI') {
      [data] = await globalModels.SQLAkunPPI(ent, params);
    } else if (params.param1 === 'SQLAkunTransaksiBkk') {
      [data] = await globalModels.SQLAkunTransaksiBkk(ent, params);
    } else if (params.param1 === 'SQLAkunDBkkJabatan') {
      [data] = await globalModels.SQLAkunDBkkJabatan(ent, params);
    } else if (params.param1 === 'SQLAkunDBkmJabatan') {
      [data] = await globalModels.SQLAkunDBkmJabatan(ent, params);
    } else if (params.param1 === 'SQLAkunDBkmDefault') {
      [data] = await globalModels.SQLAkunDBkmDefault(ent, params);
    } else if (params.param1 === 'SQLAkunDPPIJabatan') {
      [data] = await globalModels.SQLAkunDPPIJabatan(ent, params);
    } else if (params.param1 === 'SQLAkunBebanAnggaranAkun') {
      [data] = await globalModels.SQLAkunBebanAnggaranAkun(ent, params);
    }
    res.json({
      status: true,
      message: 'Get getListAkunKasBM Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMU = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await globalModels.getMU(ent);

    res.json({
      status: true,
      message: 'Get getMU Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const cekSaldoBukuBesar = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.cekSaldoBukuBesar(ent, param1);

    res.json({
      status: true,
      message: 'Get cekSaldoBukuBesar Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekKodeAkun = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await globalModels.getCekKodeAkun(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getCekKodeAkun Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListPPH = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await globalModels.getListPPH(ent);

    res.json({
      status: true,
      message: 'Get getListPPH Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSetting = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await globalModels.getSetting(ent);

    res.json({
      status: true,
      message: 'Get getSetting Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSuppMapping = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getSuppMapping(ent, param1);

    res.json({
      status: true,
      message: 'Get getSuppMapping Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getEntitasUser = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getEntitasUser(ent, param1);

    res.json({
      status: true,
      message: 'Get getEntitasUser Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getEntitasPusat = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getEntitasPusat(ent, param1);

    res.json({
      status: true,
      message: 'Get getEntitasPusat Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSatuan = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getSatuan(ent, param1);

    res.json({
      status: true,
      message: 'Get getSatuan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getAllEntitas = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await globalModels.getAllEntitas();
    const mergeData = [];
    for (const item of data) {
      const [detailCabang] = await globalModels.getDetailCabang(ent, item.Kode);
      mergeData.push({
        ...item,
        ...detailCabang[0],
      });
    }
    res.json({
      status: true,
      message: 'Get getAllEntitas Succes',
      data: mergeData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCustomerMapping = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getCustomerMapping(ent, param1);

    res.json({
      status: true,
      message: 'Get getCustomerMapping Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getAllSatuan = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await globalModels.getAllSatuan(ent);

    res.json({
      status: true,
      message: 'Get getAllSatuan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListDaftarBank = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getListDaftarBank(ent, param1);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListDaftarBank Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListRekeningBank = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getListRekeningBank(ent, param1);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD'),
        tgl_buka_rek: item.tgl_buka_rek === null ? null : moment(item.tgl_buka_rek).format('YYYY-MM-DD'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListRekeningBank Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSettingAC = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await globalModels.getSettingAC(ent);

    res.json({
      status: true,
      message: 'Get getSettingAC Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getHargaKontrak = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await globalModels.getHargaKontrak(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getHargaKontrak Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getMasterGrupBarang = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getMasterGrupBarang(ent, param1);

    res.json({
      status: true,
      message: 'Get getMasterGrupBarang Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getWA_Akunting = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getWA_Akunting(ent, param1);

    res.json({
      status: true,
      message: 'Get getWA_Akunting Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getWA_GW_Server = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await globalModels.getWA_GW_Server(ent);

    res.json({
      status: true,
      message: 'Get getWA_GW_Server Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getHP2Cust = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getHP2Cust(ent, param1);

    res.json({
      status: true,
      message: 'Get getHP2Cust Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getCheckGVCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await globalModels.getCheckGVCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getCheckGVCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSettingTele = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.getSettingTele(ent, params);

    res.json({
      status: true,
      message: 'Get getSettingTele Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const validasiJurnal = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  try {
    const [data] = await globalModels.validasiJurnal(ent, params);

    res.json({
      status: true,
      message: 'Get validasiJurnal Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getNamaRek = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.getNamaRek(ent, params);

    res.json({
      status: true,
      message: 'Get getNamaRek Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postPembatalanBKBM = async (req, res) => {
  let connection;
  const { body } = req;
  let entitas = body.entitas;
  try {
    const dbPools = await createBranchDBPools();

    const dbEnt = dbPools.pools[entitas];
    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }

    connection = await dbEnt.getConnection();

    await connection.query('START TRANSACTION');

    const resultpostPembatalanBKBM = await globalModels.postPembatalanBKBM(body, connection);

    await connection.query('COMMIT');

    res.status(200).json({
      status: true,
      message: 'Pembatalan Berhasil',
      data: resultpostPembatalanBKBM,
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    // Kirimkan pesan error
    res.status(500).json({
      status: false,
      message: 'Pembatalan Gagal',
      error: error.message,
    });
  } finally {
    // Pastikan koneksi ditutup
    if (connection) {
      connection.release();
    }
  }
};

const getCekNoDokumen = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.getCekNoDokumen(ent, params);

    res.json({
      status: true,
      message: 'Get getCekNoDokumen Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getUDFSaldoBalanceGLMU = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await globalModels.UDFSaldoBalanceGLMU(ent, params);

    res.json({
      status: true,
      message: 'Get getUDFSaldoBalanceGLMU Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getUDFSaldoBalanceGLMU2 = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await globalModels.UDFSaldoBalanceGLMU2(ent, params);

    res.json({
      status: true,
      message: 'Get getUDFSaldoBalanceGLMU Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekLastNum = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.getCekLastNum(ent, params);

    res.json({
      status: true,
      message: 'Get getCekLastNum Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getBankeks = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.getBankeks(ent, params);

    res.json({
      status: true,
      message: 'Get getBankeks Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekTglTransaksi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.CekTglTransaksi(ent, params);

    res.json({
      status: true,
      message: 'Get getCekTglTransaksi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListNoRekCabang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.ListNoRekCabang(ent, params);

    res.json({
      status: true,
      message: 'Get getListNoRekCabang Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getItemKustom = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.ItemKustom(ent, params);

    res.json({
      status: true,
      message: 'Get ItemKustom Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSettingPrinter = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.quAksesPrint(ent, params);

    res.json({
      status: true,
      message: 'Get SettingPrinter Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getMemberHMS = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.quMemberHMS(ent);

    res.json({
      status: true,
      message: 'Get ItemKustom Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getPeminta = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.getPeminta(ent);

    res.json({
      status: true,
      message: 'Get getPeminta Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getFilterLaporan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.FilterLaporan(ent, params);

    res.json({
      status: true,
      message: 'Get FilterLaporan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getCheckOpname = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.getCheckOpname(ent, params);

    res.json({
      status: true,
      message: 'Get getCheckOpname Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getPemilikBarang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.getPemilikBarang(ent, params);

    res.json({
      status: true,
      message: 'Get PemilikBarang Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const logger = winston.createLogger({
  level: 'error',
  format: winston.format.json(),
  transports: [new winston.transports.File({ filename: 'error.log' })],
});

// FTP configuration from environment variables
const ftpConfig = {
  host: process.env.FTP_HOST || '10.10.1.115',
  user: process.env.FTP_USER || 'fasdbs',
  password: process.env.FTP_PASSWORD || 'password@1',
};

// Validate file type
const validateFileType = (file, type) => {
  const mimeTypes = {
    image: ['image/jpeg', 'image/png', 'image/gif'],
    zip: ['application/zip', 'application/x-zip-compressed'],
  };
  return mimeTypes[type].includes(file.mimetype);
};

// Sanitize file path to prevent path traversal
const sanitizePath = (input) => {
  return path.basename(input.replace(/[^a-zA-Z0-9._-]/g, ''));
};

const postUploadImages = async (req, res) => {
  const client = new ftp();
  try {
    // Validate request body
    const { ets, nama_file_image, nama_file_zip, id_dokumen, dokumen, kode_dokumen } = req.body;
    if (!ets || (!nama_file_image && !nama_file_zip)) {
      return res
        .status(400)
        .json({ status: false, message: 'Missing required fields: ets and at least one file name.' });
    }

    // Validate uploaded files
    if (!req.files || (!req.files['myimage'] && !req.files['myzip'])) {
      return res.status(400).json({ status: false, message: 'No file uploaded.' });
    }

    // Prepare files for upload
    const uploadedFiles = [];
    if (req.files['myimage']) {
      for (const file of req.files['myimage']) {
        if (!validateFileType(file, 'image')) {
          throw new Error(`Invalid image file type: ${file.originalname}`);
        }
        uploadedFiles.push({ type: 'image', path: file.path, originalname: file.originalname });
      }
    }
    if (req.files['myzip']) {
      const file = req.files['myzip'][0];
      if (!validateFileType(file, 'zip')) {
        throw new Error(`Invalid zip file type: ${file.originalname}`);
      }
      uploadedFiles.push({ type: 'zip', path: file.path, originalname: file.originalname });
    }

    // Convert nama_file_image to array if it's a string
    const imageNames = Array.isArray(nama_file_image) ? nama_file_image : [nama_file_image].filter(Boolean);

    // Validate file name counts
    const imageCount = uploadedFiles.filter((f) => f.type === 'image').length;
    if (imageNames.length !== imageCount) {
      throw new Error('Mismatch between provided image names and uploaded images.');
    }

    // Connect to FTP
    await new Promise((resolve, reject) => {
      client.on('ready', resolve);
      client.on('error', reject);
      client.connect(ftpConfig);
    });

    // Upload files to FTP
    const uploadPromises = uploadedFiles.map(async (file, index) => {
      const isImage = file.type === 'image';
      const fileName = isImage ? imageNames[index] : nama_file_zip;
      if (!fileName) {
        throw new Error(`No file name provided for ${file.type} file: ${file.originalname}`);
      }

      const remotePath = `/Images/${sanitizePath(ets)}/${sanitizePath(fileName)}`;
      await new Promise((resolve, reject) => {
        client.put(file.path, remotePath, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });

      // Delete local file
      try {
        await fs.unlink(file.path);
      } catch (unlinkErr) {
        logger.error(`Failed to delete local file ${file.path}: ${unlinkErr.message}`);
      }

      return { remotePath, fileoriginal: file.originalname };
    });

    const uploadedFilesInfo = await Promise.all(uploadPromises);

    // Send response
    res.json({
      status: true,
      message: 'Files uploaded to FTP server successfully.',
      ets,
      filesinfo: uploadedFilesInfo,
      nama_file_image: imageNames,
      nama_file_zip,
      id_dokumen,
      dokumen,
      kode_dokumen,
    });
  } catch (error) {
    logger.error(`Upload error: ${error.message}`);
    res.status(500).json({
      status: false,
      message: 'Error uploading files',
      error: error.message,
    });
  } finally {
    client.end();
  }
};

const getAkun = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.Akun(ent, params);

    res.json({
      status: true,
      message: 'Get Akun Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListSupplierPabrik = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.ListSupplierPabrik(ent, params);

    res.json({
      status: true,
      message: 'Get Suplier / Pabrik Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getTokenUuid = async (req, res) => {
  try {
    const token = uuidv4();
    await redis.set(`token:${token}`, 'valid', { EX: 3000 }); // expired 5 menit
    res.json({ token });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListAreaMembershipCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.getListAreaMembershipCustomer(ent, params);

    res.json({
      status: true,
      message: 'Get ListAreaMembershipCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getSubArea = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.getSubArea(ent, params);

    res.json({
      status: true,
      message: 'Get SubArea Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getSettingModel8 = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.SettingModel8(ent, params);

    res.json({
      status: true,
      message: 'Get Setting Model 8 Succes',
      data: data.map((item) => {
        return {
          ...item,
          shari_overdue2: item.shari_overdue2.toString('utf8'),
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getSnapToRoute = async (req, res) => {
  const { start, destination } = req.body;

  if (!start || !destination || !start.lat || !start.lng || !destination.lat || !destination.lng) {
    return res.status(400).json({ error: 'Start and destination coordinates are required' });
  }
  if (
    start.lat < -90 ||
    start.lat > 90 ||
    start.lng < -180 ||
    start.lng > 180 ||
    destination.lat < -90 ||
    destination.lat > 90 ||
    destination.lng < -180 ||
    destination.lng > 180
  ) {
    return res.status(400).json({ error: 'Invalid latitude or longitude values' });
  }

  const coordinates = [start, destination];
  const osrmBaseUrl = 'http://router.project-osrm.org';

  try {
    const snappedPoints = [];
    for (const coord of coordinates) {
      const nearestUrl = `${osrmBaseUrl}/nearest/v1/driving/${coord.lng},${coord.lat}`;
      const response = await axios.get(nearestUrl);
      const waypoint = response.data.waypoints[0];
      snappedPoints.push({
        location: {
          latitude: waypoint.location[1],
          longitude: waypoint.location[0],
        },
        role: coordinates.indexOf(coord) === 0 ? 'start' : 'destination',
        name: waypoint.name || 'Unknown road',
        snappingDistance: waypoint.distance,
      });
    }

    const routeCoords = snappedPoints
      .map((point) => `${point.location.longitude},${point.location.latitude}`)
      .join(';');
    const routeUrl = `${osrmBaseUrl}/route/v1/driving/${routeCoords}?overview=full&alternatives=true&steps=true`;
    const routeResponse = await axios.get(routeUrl);

    if (!routeResponse.data.routes || routeResponse.data.routes.length === 0) {
      return res.status(404).json({ error: 'No route found' });
    }

    const routes = routeResponse.data.routes.map((route) => ({
      distance: (route.distance / 1000).toFixed(2) + ' km',
      duration: (route.duration / 60).toFixed(2) + ' minutes',
      geometry: route.geometry,
      steps: route.legs[0].steps.map((step) => {
        return {
          instruction: step.maneuver.instruction || 'Continue',
          distance: (step.distance / 1000).toFixed(2) + ' km',
          duration: (step.duration / 60).toFixed(2) + ' minutes',
          road: step.name || 'Unknown road',
          maneuver: {
            type: step.maneuver.type || 'unknown',
            modifier: step.maneuver.modifier || 'none',
            bearingBefore: step.maneuver.bearing_before || 0,
            bearingAfter: step.maneuver.bearing_after || 0,
            location: step.maneuver.location ? [step.maneuver.location[1], step.maneuver.location[0]] : null, // [lat, lng]
          },
        };
      }),
    }));

    const shortestRoute = routes.reduce((prev, curr) =>
      parseFloat(prev.distance) < parseFloat(curr.distance) ? prev : curr,
    );

    res.json({
      snappedPoints,
      shortestDistance: shortestRoute.distance,
      alternativeDistance: routes.filter((route) => route !== shortestRoute)[0]?.distance ?? null,
      shortestRoute: {
        distance: shortestRoute.distance,
        duration: shortestRoute.duration,
        geometry: shortestRoute.geometry,
        steps: shortestRoute.steps,
      },
      alternativeRoutes: routes.filter((route) => route !== shortestRoute),
      timestamp: new Date().toISOString(), // Waktu pemrosesan
    });
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.message || 'Failed to snap to route',
    });
  }
};

const getCalculateDistance = async (req, res) => {
  const { start, destination } = req.body;
  const R = 6371; // Radius of the earth in km
  const deg2rad = angle => angle * (Math.PI / 180);
  const dLat = deg2rad(destination.lat - start.lat); // deg to rad
  const dLon = deg2rad(destination.lng - start.lng); // deg to rad
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(start.lat)) * Math.cos(deg2rad(destination.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in km
  res.json({ distance: distance.toFixed(2) });
}

const getSnapRoute = async (locations, config) => {
  const { start, destination } = locations;

  try {
    const valhallaUrl = 'http://10.10.1.30/route';

    const query = {
      locations: [start, ...destination],
      ...config
    };

    const response = await axios.get(valhallaUrl, {
      params: {
        json: JSON.stringify(query)
      }
    });

    return response;

  } catch (error) {
    console.error(error.response?.data || error.message);
  }
}

const getSnapToRoadValhalla = async (req, res) => {
  const { body } = req;
  try {
    
    const nearestUrl = 'http://10.10.1.30/sources_to_targets';
    const startPoint = body.start
    const destinationPoint = body.destination
    
    let locations = { start: startPoint, destination: destinationPoint };
    if (body.sorting || body.sorting === 'nearest' || body.sorting === 'terdekat') {
      
      const query = {
        sources: [startPoint],
        targets: destinationPoint,
        costing: 'auto',
        // costing_options: {
        //   auto: {
        //     use_tolls: 0.0
        //   },
        // },
      };
      
      const response = await axios.post(nearestUrl, query);
      const sortedDestinations = response.data.sources_to_targets[0]
        .map(({ to_index, distance, time }) => ({
          ...destinationPoint[to_index],
          distance,
          time
        }))
        .sort((a, b) => a.distance - b.distance);
        
        locations = { start: startPoint, destination: sortedDestinations };
    }

    const routes = await getSnapRoute(locations);

    res.json(routes.data);

  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.message || 'Failed to snap to route',
    });    
  }
};

const getNearestDestination = async (req, res) => {
  const params = req.query;
    
  try {
    const nearestUrl = 'http://10.10.1.30/sources_to_targets';
    const splitStart = params.param1.split(',');
    const startPoint = { lat: splitStart[0], lon: splitStart[1] };
    const destinationPoint = params.param2.split(';').map((item) => ({ lat: item.split(',')[0], lon: item.split(',')[1] }));
    
    let locations = { start: startPoint, destination: destinationPoint };
    if (params.param3 || params.param3 === 'nearest' || params.param3 === 'terdekat') {
      
      const query = {
        sources: [startPoint],
        targets: destinationPoint,
        costing: 'auto'
      };
      
      const response = await axios.post(nearestUrl, query);
      const sortedDestinations = response.data.sources_to_targets[0]
        .map(({ to_index, distance, time }) => ({
          ...destinationPoint[to_index],
          distance,
          time
        }))
        .sort((a, b) => a.distance - b.distance);
        
        locations = { start: startPoint, destination: sortedDestinations };
    }
    const config = {
      costing: 'auto',
      costing_options: {
        auto: {
          use_tolls: (params.param4 && params.param4 === 'N') ? parseFloat(0.0) : parseFloat(1.0)
        },
      },
      language: 'id-ID'
    }
    const routes = await getSnapRoute(locations, config);

    res.json({first_destination: locations.destination[0], last_destination: locations.destination[locations.destination.length - 1], ...routes.data});

  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.message || 'Failed to query Valhalla',
    });
  }
};

const getSnapToRouteGoogle = async (req, res) => {
  const { from, to } = req.query;

  if (!from || !to) {
    return res.status(400).json({ error: 'Missing "from" or "to" query parameters.' });
  }

  try {
    const response = await axios.get('https://maps.googleapis.com/maps/api/distancematrix/json', {
      params: {
        origins: from,
        destinations: to,
        key: 'AIzaSyDmnPGAUBzeIpb_K1KAQs5JmEGM8mxCPHs',
        travelMode: 'driving',
        unitSystem: 'metric',
        avoidHighways: false,
        avoidTolls: false,
      },
    });

    const data = response.data;

    if (data.status !== 'OK') {
      return res.status(500).json({ error: 'Google API error', details: data });
    }

    const element = data.rows[0].elements[0];

    if (element.status !== 'OK') {
      return res.status(400).json({ error: 'Invalid location input', details: element.status });
    }

    const distance_km = element.distance.value / 1000;
    const duration_min = element.duration.value / 60;

    res.json({
      distance_km: Number(distance_km.toFixed(2)),
      duration_min: Math.round(duration_min),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

const getUserJabatan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await globalModels.getUserJabatan(ent, params);

    res.json({
      status: true,
      message: 'Get getUserJabatan Succes',
      data: data,
    });
  } catch (error) {
    const errorMessage =
      error.message === 'Query timeout exceeded'
        ? 'Timeout: Get Jabatan User gagal karena waktu proses terlalu lama'
        : 'Get Jabatan User Gagal';
    
    res.json({
      status: false,
      message: errorMessage,
      error: error.message,
    });
  }
}
module.exports = {
  getTokenUuid,
  get_ListBarangFilter,
  getLoadGambarByName,
  getNU_sp_generatedokumen,
  getInfo,
  getDept,
  getListGudangForFilter,
  getListEkspedisi,
  get_ListBarang,
  get_ListViaPengiriman,
  getSp_GenerateUcode,
  getPreferensi,
  getKategori,
  getKelompok,
  getMerk,
  getNilaiPajak,
  getLoadImages,
  getAkunJurnal,
  getAkunJurnalbyID,
  postSimpanAudit,
  postSimpanTBImages,
  getIPAddress,
  getKodeJual,
  getListCustSO,
  getQty2QtyStd,
  getSalesman,
  getCekSubledger,
  getListSubledger,
  getLoadFileGambar,
  getWilayah,
  getLoadFileGambarById,
  getAreaKirim,
  getTerbilang,
  delHapusFilePendukung,
  deleteFileFromFTP,
  getPreviewPdf,
  getCekPlafondDebet,
  getCekBatasPembelian,
  getQTYSTOCKALL,
  getEntitasPajak,
  getUsersApp,
  getUsersMenu,
  getNonAktifCust,
  getTerminByNama,
  getTerminByTempo,
  getSaldoUangMukaJual,
  getDefaultWilayah,
  getCustTunai,
  getJurnalByKodeDokumen,
  getTerminByWhere,
  getAlamatPengiriman,
  getMasterAlasan,
  getCekHargaMinimal,
  backTime,
  updateHPPStandar,
  getGudangSuratJalan,
  getPajak,
  getKendaraanKirim,
  getPengemudi,
  getHargaMinimalStandar,
  getUsersAkses,
  getCekFakturWarkatOD,
  getIsCetak,
  getDefaultWilayahBpb,
  getDownloadZip,
  patchUpdateCetakPrinter,
  getMasterWilayah,
  getExtrakZip,
  getCekPlafondCustomer,
  getListSubledgerByKodeAkun,
  getListGudangPabrik,
  getKodeKerja,
  getRumusBerat,
  getScrappingHariLibur,
  getHargaEkspedisi,
  getAppTime,
  verifyToken,
  getTbImages,
  getKaryawan,
  getCekSubledgerByAkunID,
  getMasterDivisi,
  getSubledgerByKodeAkun,
  getListAkunGlobal,
  getMU,
  cekSaldoBukuBesar,
  getCekKodeAkun,
  getListPPH,
  getSetting,
  getSupervisor,
  getSuppMapping,
  getEntitasUser,
  getEntitasPusat,
  getSatuan,
  getAllEntitas,
  getCustomerMapping,
  getAllSatuan,
  getListDaftarBank,
  getListRekeningBank,
  getSettingAC,
  getHargaKontrak,
  getMasterGrupBarang,
  getWA_Akunting,
  getWA_GW_Server,
  getHP2Cust,
  getCheckGVCustomer,
  getSettingTele,
  validasiJurnal,
  getNamaRek,
  postPembatalanBKBM,
  getCekNoDokumen,
  getUDFSaldoBalanceGLMU,
  getUDFSaldoBalanceGLMU2,
  getCekLastNum,
  getBankeks,
  getCekTglTransaksi,
  getListNoRekCabang,
  getItemKustom,
  getSettingPrinter,
  getMemberHMS,
  getWilayahByKode,
  getPeminta,
  getFilterLaporan,
  getCheckOpname,
  getPemilikBarang,
  postUploadImages,
  getAkun,
  getListSupplierPabrik,
  getListAreaMembershipCustomer,
  getSubArea,
  getSettingModel8,
  getSnapToRoute,
  getSnapToRouteGoogle,
  getCalculateDistance,
  getSnapToRoadValhalla,
  getNearestDestination,
  getUserJabatan,
};
