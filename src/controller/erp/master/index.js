const masterModels = require('../../../models/erp/master/index');
const axios = require('axios');
const globalModels = require('../../../models/erp/global/index');
const { createBranchDBPools } = require('../../../config/fasdbs');

// const aktifasiOpenBlModels = require("../../models/erp/master/index");
const moment = require('moment');
const { initializeBranchConnections } = require('../../../config/orm');

const getMasterGudang = async (req, res) => {
  // console.log(req.query.entitas);
  const ent = req.query.entitas;
  try {
    const [data] = await masterModels.getMasterGudang(ent);

    res.json({
      status: true,
      message: 'Get Master Gudang Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getIdMasterGudang = async (req, res) => {
  const ent = req.query.entitas;
  const kode_gudang = req.query.kode_gudang;
  try {
    const [data] = await masterModels.getIdMasterGudang(ent, kode_gudang);

    res.json({
      status: true,
      message: 'Get by ID Master Gudang Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const postSimpanMasterGudang = async (req, res) => {
  try {
    const { body } = req;
    const ent = body.entitas;

    const [result] = await masterModels.getSp_GenerateUcode(ent);

    const pUcode = result[0]['@pUcode'];

    await masterModels.postSimpanMasterGudang(body, pUcode);

    return res.status(201).json({
      status: true,
      message: 'Simpan Master Gudang Success',
      data: body,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  }
};

const patchUpdateMasterGudang = async (req, res) => {
  try {
    const { body } = req;
    await masterModels.patchUpdateMasterGudang(body);

    return res.status(201).json({
      status: true,
      message: 'Update Master Gudang Success',
      data: body,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: false,
      message: 'Server Error PATCH',
      serverMessage: error.message,
    });
  }
};

const deleteMasterGudang = async (req, res) => {
  try {
    const ent = req.query.entitas;
    const kode_gudang = req.query.kode_gudang;

    await masterModels.deleteMasterGudang(ent, kode_gudang);

    return res.status(201).json({
      status: true,
      message: 'Delete Master Gudang Success',
      data: { kode_gudang },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: false,
      message: 'Server Error DELETE',
      serverMessage: error.message,
    });
  }
};

// TELEGRAM
const gesStatusAndSendText = async (req, res) => {
  const chatid = req.query.chatid;
  try {
    const { data } = await axios.get(`http://10.10.1.109/api/v1/telegram/status_telegram?id_telegram=${chatid}`);
    // console.log(data.data);
    if (data.data.length > 0) {
      const TOKEN = req.query.key;
      const pesan = req.query.pesan;
      const parse_mode = req.query.parse_mode;

      const method = 'sendMessage';
      const url = `https://api.telegram.org/bot${TOKEN}/${method}`;
      const post = {
        chat_id: chatid,
        text: pesan,
        parse_mode: parse_mode,
      };

      const header = {
        'X-Requested-With': 'XMLHttpRequest',
        'User-Agent':
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/51.0.2704.84 Safari/537.36',
      };

      const { data: responseData, status } = await axios.post(url, post, {
        headers: header,
      });

      const resp = {
        status: 'true',
        kode: status,
        data: responseData,
      };

      res.json(resp);
    } else {
      // res.json({
      //   status: "false",
      //   kode: 400,
      //   message: "Chat ID telegram karyawan non aktif",
      //   data: data.data,
      // });
      res.status(400).json({
        status: 'false',
        message: 'Chat ID telegram karyawan non aktif',
        kode: 400,
        // serverMessage: error.message,
        data: data,
      });
    }
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const gesStatusAndSendTextOtp = async (req, res) => {
  const chatid = req.query.chatid;
  try {
      const TOKEN = req.query.key;
      const pesan = req.query.pesan;
      const parse_mode = req.query.parse_mode;

      const method = 'sendMessage';
      const url = `https://api.telegram.org/bot${TOKEN}/${method}`;
      const post = {
        chat_id: chatid,
        text: pesan,
        parse_mode: parse_mode,
      };

      const header = {
        'X-Requested-With': 'XMLHttpRequest',
        'User-Agent':
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/51.0.2704.84 Safari/537.36',
      };

      const { data: responseData, status } = await axios.post(url, post, {
        headers: header,
      });

      const resp = {
        status: 'true',
        kode: status,
        data: responseData,
      };

      res.json(resp);

  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const gesStatusAndSendImage = async (req, res) => {
  try {
    const objReceiver = req.body.objReceiver;
    const chatid = req.query.chatid;
    const key = req.query.key;

    const response = {};
    for (const obj of objReceiver) {
      const pesan = obj.pesan;
      const tipe = obj.tipe;
      const file = obj.file;

      const { data } = await axios.get(`http://10.10.1.109/api/v1/telegram/status_telegram?id_telegram=${chatid}`);

      if (data.data.length > 0) {
        let method, post;
        if (tipe === 'image') {
          method = 'sendPhoto';
          post = {
            chat_id: chatid,
            photo: 'http://kcnwarehouse.co.id/cdn/img/ODWA/' + file,
            caption: pesan,
          };
        } else if (tipe === 'video') {
          method = 'sendVideo';
          post = {
            chat_id: chatid,
            video: 'http://kcnwarehouse.co.id/cdn/img/ODWA/' + file,
          };
        } else {
          method = 'sendDocument';
          post = {
            chat_id: chatid,
            document: 'http://kcnwarehouse.co.id/cdn/img/ODWA/' + file,
            caption: pesan,
          };
        }

        const TOKEN = key;

        const url = `https://api.telegram.org/bot${TOKEN}/${method}`;

        const header = {
          'X-Requested-With': 'XMLHttpRequest',
          'User-Agent':
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/51.0.2704.84 Safari/537.36',
        };

        const { status, data: responseData } = await axios.post(url, post, {
          headers: header,
        });

        response['data'] = {
          status: status === 200 ? 'true' : 'false',
          kode: status,
          responseData,
        };
      } else {
        response['data'] = {
          status: 'false',
          kode: 400,
          message: 'Chat ID telegram karyawan non aktif',
        };
      }
    }

    res.json(response.data);
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

// WA
const postStatusAndSendTextWa = async (req, res) => {
  try {
    const { body } = req;

    const payload = {
      data: [
        {
          phone: body.phone,
          message: body.message,
          secret: false, // or true
          priority: false, // or true
        },
      ],
    };

    const headers = {
      Authorization: body.token,
      'Content-Type': 'application/json',
    };

    const response = await axios.post('https://solo.wablas.com/api/v2/send-message', payload, {
      headers: headers,
    });

    // Mengirim respons ke klien
    res.status(200).json(response.data);
  } catch (error) {
    // Mengirim respons error ke klien
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSendTextInsertMysql = async (req, res) => {
  try {
    const { body } = req;

    await masterModels.postSendTextInsertMysql(body);

    return res.status(201).json({
      status: true,
      message: 'Simpan Text Out WA Success',
      data: body,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  }
};

const postSendFileInsertMysql = async (req, res) => {
  try {
    const { body } = req;

    await masterModels.postSendFileInsertMysql(body);

    return res.status(201).json({
      status: true,
      message: 'Simpan File Out WA Success',
      data: body,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: false,
      message: 'Server Error POST',
      serverMessage: error.message,
    });
  }
};

const postSendImageWa = async (req, res) => {
  try {
    const { phone, image, caption, token } = req.body;

    const data = {
      data: [
        {
          phone,
          image: `http://202.138.230.124/upload/wa/images/${image}`,
          caption,
          secret: false,
          retry: false,
          isGroup: false,
        },
      ],
    };

    const axiosConfig = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: token,
      },
    };

    const response = await axios.post('https://solo.wablas.com/api/v2/send-image', data, axiosConfig);
    res.status(200).send(response.data);
  } catch (error) {
    // Mengirim respons error ke klien
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSendDocWa = async (req, res) => {
  try {
    const { phone, document, caption, token } = req.body;

    const data = {
      data: [
        {
          phone,
          caption,
          document: `http://202.138.230.124/upload/wa/images/${document}`,
          secret: false,
          retry: false,
          isGroup: false,
        },
      ],
    };

    const axiosConfig = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: token,
      },
    };

    const response = await axios.post('https://solo.wablas.com/api/v2/send-document', data, axiosConfig);
    res.status(200).send(response.data);
  } catch (error) {
    console.error('Error:', error.message);
    res.status(500).send('Internal Server Error');
  }
};

const getUserMenu = async (req, res) => {
  // console.log(req.query.entitas);
  const ent = req.query.entitas;
  const kode = req.query.kode;
  try {
    const [data] = await masterModels.getUserMenu(ent, kode);

    res.json({
      status: true,
      message: 'Get User Menu Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getUserMenuHeader = async (req, res) => {
  // console.log(req.query.entitas);
  const ent = req.query.entitas;
  const kode = req.query.kode;
  try {
    const [data] = await masterModels.getUserMenuHeader(ent, kode);

    res.json({
      status: true,
      message: 'Get User Menu Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterUser = async (req, res) => {
  // console.log(req.query.entitas);
  const { body } = req;
  try {
    const [data] = await masterModels.getMasterUser(body);

    res.json({
      status: true,
      message: 'Get User Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanUser = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2

  const dbPools = await createBranchDBPools();

  const { body } = req;
  const ent = body.entitas;
  // const dbImage = entitasToDbPool[body.ent]; /// ini nanti mengambil ke body.ent ini yang bener
  const dbEnt = dbPools.pools[ent]; // Dapatkan dbEnt berdasarkan entitas

  try {
    if (!dbEnt) {
      throw new Error('Entitas tidak valid');
    }

    connection = await dbEnt.getConnection();

    // Begin a transaction by executing a SQL statement
    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      // Simpan data header
      headerResult = await masterModels.postSimpanUser(body, dbEnt);

      // Commit the transaction if everything is successful
      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      // Rollback the transaction if there's an error in header or detail
      await connection.query('ROLLBACK');

      return res.status(500).json({
        status: false,
        message: 'Server Error POST',
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Simpan Master User Success',
      data: body,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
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

const getDaftarJabatan = async (req, res) => {
  try {
    const [data] = await masterModels.getDaftarJabatan();

    res.json({
      status: true,
      message: 'Get Daftar Jabatan Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListEmployeeDlg = async (req, res) => {
  const kodeKaryawan = req.query.param1;
  const entitas = req.query.param2;
  const fullName = req.query.param3;
  const nip = req.query.param4;

  const url = `http://10.10.1.109/api/v1/hris/list_employee_dlg?param1=${kodeKaryawan}&param2=${entitas}&param3=${fullName}&param4=${nip}`;

  try {
    const list_employee_dlg = await axios.post(`${url}`);
    const listEmployeeDlg = list_employee_dlg.data.data;

    res.json({
      status: true,
      message: 'Get List Employee Dialog Succses',
      data: listEmployeeDlg,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};

const getMasterUserById = async (req, res) => {
  // console.log(req.query.entitas);
  const ent = req.query.entitas;
  const kode_user = req.query.kode_user;

  try {
    // console.log(ent, kode_user);
    const [header] = await masterModels.getMasterUserById(ent, kode_user);
    const [detail] = await masterModels.getMasterUserMenuById(ent, kode_user);

    res.json({
      status: true,
      message: 'Get Users By Id Succses',
      header: header,
      detail: detail,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const patchUpdateMasterUser = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2

  const dbPools = await createBranchDBPools();

  const { body } = req;
  const ent = body.entitas;
  const dbEnt = dbPools.pools[ent];
  console.log(dbEnt);

  try {
    if (!dbEnt) {
      throw new Error(`Setting database untuk entitas ${ent} tidak ditemukan`);
    }

    connection = await dbEnt.getConnection();

    // Begin a transaction by executing a SQL statement
    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      // Simpan data header
      headerResult = await masterModels.patchUpdateMasterUser(body, dbEnt);

      // Commit the transaction if everything is successful
      await connection.query('COMMIT');
    } catch (error) {
      console.error(error);

      // Rollback the transaction if there's an error in header or detail
      await connection.query('ROLLBACK');

      return res.status(500).json({
        status: false,
        message: 'Server Error POST',
        serverMessage: error.message,
      });
    }

    return res.status(201).json({
      status: true,
      message: 'Update Master User Success',
      data: body,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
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

const getListUserKms = async (req, res) => {
  // console.log(req.query.entitas);
  // const { body } = req;
  try {
    const [data] = await masterModels.getListUserKms();

    res.json({
      status: true,
      message: 'Get getListUserKms Succses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error,
    });
  }
};
const getListMasterDaftarRelasi = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const paramLimit = req.query.paramLimit;

  try {
    const [data] = await masterModels.getListMasterDaftarRelasi(ent, param1, param2, param3, paramLimit);
    const modifiedData = data.map((item) => {
      const tgl_relasiFormattedDate = moment(item.tgl_relasi).format('YYYY-MM-DD HH:mm:ss');
      const tgl_updateFormattedDate2 = moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss');
      return {
        ...item,
        tgl_relasi: tgl_relasiFormattedDate,
        tgl_update: tgl_updateFormattedDate2,
      };
    });
    res.json({
      status: true,
      message: 'Get getListDaftar Relasi Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListWilayahDaftarRelasi = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await masterModels.getListWilayahDaftarRelasi(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getListDaftar Relasi Succes',
      data: data,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListDetailDaftarRelasi = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getListDetailDaftarRelasi(ent, param1);

    res.json({
      status: true,
      message: 'Get getListDetailDaftarRelasi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanRelasi = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2
  let pUcode;
  const dbPools = await createBranchDBPools();
  const { body } = req;
  const ent = body.entitas;
  const dbEnt = dbPools.pools[ent]; // Dapatkan dbEnt berdasarkan entitas
  try {
    if (!dbEnt) {
      throw new Error('Entitas tidak valid');
    }

    connection = await dbEnt.getConnection();

    // Begin a transaction by executing a SQL statement
    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      const [result] = await globalModels.getSp_GenerateUcode(ent, 'RR');

      pUcode = result[0]['@pUcode'];
      // Simpan data header
      headerResult = await masterModels.postSimpanRelasi(
        body,
        dbEnt,
        // dbPoolSales,
        pUcode,
      );
      // Commit the transaction if everything is successful
      await connection.query('COMMIT');
    } catch (error) {
      console.error(error.message);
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
      message: 'Simpan Header Detail Relasi Success',
      kode_dokumen: pUcode,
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
    // Always ensure to release the connection back to the pool after usage
    if (connection) {
      connection.release();
    }
  }
};
const patchEditRelasi = async (req, res) => {
  let connection; // Variabel untuk koneksi MySQL2
  let pUcode;
  const dbPools = await createBranchDBPools();
  const { body } = req;
  const ent = body.entitas;
  const dbEnt = dbPools.pools[ent]; // Dapatkan dbEnt berdasarkan entitas

  try {
    if (!dbEnt) {
      throw new Error('Entitas tidak valid');
    }

    connection = await dbEnt.getConnection();

    // Begin a transaction by executing a SQL statement
    await connection.query('START TRANSACTION');

    let headerResult;
    try {
      // Simpan data header
      headerResult = await masterModels.patchEditRelasi(body, dbEnt);
      // Commit the transaction if everything is successful
      await connection.query('COMMIT');
    } catch (error) {
      console.error(error.message);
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
      message: 'Edit Header Detail Relasi Success',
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
    // Always ensure to release the connection back to the pool after usage
    if (connection) {
      connection.release();
    }
  }
};
const getListMasterCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;
  const param7 = req.query.param7;
  const param8 = req.query.param8;
  const param9 = req.query.param9;
  const param10 = req.query.param10;
  const param11 = req.query.param11;
  const param12 = req.query.param12;
  const param13 = req.query.param13;
  const param14 = req.query.param14;
  const param15 = req.query.param15;
  const param16 = req.query.param16;
  const param17 = req.query.param17;
  const param18 = req.query.param18;
  const param19 = req.query.param19;
  const param20 = req.query.param20;
  const param21 = req.query.param21;
  const param22 = req.query.param22;
  const param23 = req.query.param23;
  const param24 = req.query.param24;

  try {
    const [data] = await masterModels.getListMasterCustomer(
      ent,
      param1,
      param2,
      param3,
      param4,
      param5,
      param6,
      param7,
      param8,
      param9,
      param10,
      param11,
      param12,
      param13,
      param14,
      param15,
      param16,
      param17,
      param18,
      param19,
      param20,
      param21,
      param22,
      param23,
      param24,
    );
    const modifiedData = data.map((item) => {
      const tgl_registerFormaattedDate =
        item.tgl_register === null ? null : moment(item.tgl_register).format('YYYY-MM-DD');
      return {
        ...item,
        tgl_register: tgl_registerFormaattedDate,
      };
    });
    res.json({
      status: true,
      message: 'Get getListMasterCustomer Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListKlasifikasiCustomer = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await masterModels.getListKlasifikasiCustomer(ent);

    res.json({
      status: true,
      message: 'Get getListKlasifikasiCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getInfoDetailCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const data = await masterModels.getInfoDetailCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getInfoDetailCustomer Succes',
      data: data[0],
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getPersonDetailCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await masterModels.getPersonDetailCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getPersonDetailCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getJamOpsCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await masterModels.getJamOpsCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getJamOpsCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getHistoryPlafondCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  try {
    const [data] = await masterModels.getHistoryPlafondCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getHistoryPlafondCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getDetailCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getDetailCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListCustomerDlg = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  try {
    const [data] = await masterModels.getListCustomerDlg(ent, param1, param2, param3);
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
      message: 'Get getListCustomerDlg Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListPersonCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getListPersonCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getListPersonCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListDetailOutstandingPesananCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getListDetailOutstandingPesananCustomer(ent, param1);
    const modifiedData = data.map((item) => {
      const tanggalModified = moment(item.tanggal).format('DD-MM-YYYY');
      return {
        ...item,
        tanggal: tanggalModified,
      };
    });
    res.json({
      status: true,
      message: 'Get getListDetailOutstandingPesananCustomer Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getPotensialProdukCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getPotensialProdukCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getPotensialProdukCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getFasmapCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getFasmapCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getFasmapCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListInfoKirimCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getListInfoKirimCustomer(ent, param1);
    const modifiedData = data.map((item) => {
      const alamatLengkapBuffer = Buffer.isBuffer(item.alamat_lengkap) ? item.alamat_lengkap.toString('utf8') : '';

      return {
        ...item,
        alamat_lengkap: alamatLengkapBuffer,
      };
    });
    res.json({
      status: true,
      message: 'Get getListInfoKirimCustomer Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListHistoryPlafond = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getListHistoryPlafond(ent, param1);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_lama: item.tgl_lama === null ? null : moment(item.tgl_lama).format('YYYY-MM-DD HH:mm:ss'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('YYYY-MM-DD HH:mm:ss'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListHistoryPlafond Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getVtFile = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await masterModels.getVtFile(ent);

    res.json({
      status: true,
      message: 'Get getVtFile Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListFilePendukungCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getListFilePendukungCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getListFilePendukungCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getRekeningCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getRekeningCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getRekeningCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListHistoryFollowupAR = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getListHistoryFollowupAR(ent, param1);
    const modifiedData = await data.map((item) => {
      return {
        ...item,
        tgl_buat: item.tgl_buat === null ? null : moment(item.tgl_buat).format('DD-MM-YYYY'),
        tgl_update: item.tgl_update === null ? null : moment(item.tgl_update).format('DD-MM-YYYY'),
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('DD-MM-YYYY'),
        tgl_followup: item.tgl_followup === null ? null : moment(item.tgl_followup).format('DD-MM-YYYY'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListHistoryFollowupAR Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListHistoryKunjunganSales = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;

  try {
    const [data] = await masterModels.getListHistoryKunjunganSales(ent, param1, param2, param3);
    const modifiedData = data.map((item) => {
      return {
        ...item,
        tgl_validasi: item.tgl_validasi === null ? null : moment(item.tgl_validasi).format('DD-MM-YYYY'),
        tgl_app1: item.tgl_app1 === null ? null : moment(item.tgl_app1).format('DD-MM-YYYY'),
        tgl_app2: item.tgl_app2 === null ? null : moment(item.tgl_app2).format('DD-MM-YYYY'),
        tgl_masuk: item.tgl_masuk === null ? null : moment(item.tgl_masuk).format('DD-MM-YYYY'),
        tgl_app3: item.tgl_app3 === null ? null : moment(item.tgl_app3).format('DD-MM-YYYY'),
        tgl_app4: item.tgl_app4 === null ? null : moment(item.tgl_app4).format('DD-MM-YYYY'),
        tgl_tolak_app1_lat:
          item.tgl_tolak_app1_lat === null ? null : moment(item.tgl_tolak_app1_lat).format('DD-MM-YYYY'),
        tgl_tolak_app2_lat:
          item.tgl_tolak_app2_lat === null ? null : moment(item.tgl_tolak_app2_lat).format('DD-MM-YYYY'),
        tgl_koreksi: item.tgl_koreksi === null ? null : moment(item.tgl_koreksi).format('DD-MM-YYYY'),
        tgl_upd_koreksi: item.tgl_upd_koreksi === null ? null : moment(item.tgl_upd_koreksi).format('DD-MM-YYYY'),
        tanggal: item.tanggal === null ? null : moment(item.tanggal).format('DD-MM-YYYY'),
        jam_masuk: item.jam_masuk === null ? null : moment(item.jam_masuk, 'HH:mm:ss').format('HH:mm'),
        jam_keluar: item.jam_keluar === null ? null : moment(item.jam_masuk, 'HH:mm:ss').format('HH:mm'),
      };
    });
    res.json({
      status: true,
      message: 'Get getListHistoryKunjunganSales Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListDetailTransaksiCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1; // Kode Sales
  const param2 = req.query.param2; // Kode Cust
  const orderDetailData = [];
  try {
    const [orderData] = await masterModels.getOrderTransaksiCustomer(ent, param1, param2);
    // Looping ini berdasarkan banyaknya dari data Order Data
    // Mengiterasi orderData dan mendapatkan detail untuk setiap order
    for (const order of orderData) {
      const [detailData] = await masterModels.getOrderDetailTransaksiCustomer(ent, order.kode_so);

      const modiefiedData = detailData.map((item) => {
        return {
          ...item,
          qty_std:
            item.qty_std % 1 !== 0
              ? item.qty_std.toLocaleString('en-US', { maximumFractionDigits: 2 })
              : item.qty_std.toLocaleString('en-US'),
          sat_std:
            item.sat_std % 1 !== 0
              ? item.sat_std.toLocaleString('en-US', { maximumFractionDigits: 2 })
              : item.sat_std.toLocaleString('en-US'),
          harga_mu:
            item.harga_mu % 1 >= 0.5
              ? new Intl.NumberFormat('en-US', {
                  maximumFractionDigits: 2,
                  minimumFractionDigits: 2,
                }).format(item.harga_mu)
              : new Intl.NumberFormat('en-US', {
                  maximumFractionDigits: 2,
                }).format(item.harga_mu),
          jumlah_mu:
            item.jumlah_mu % 1 >= 0.5
              ? new Intl.NumberFormat('en-US', {
                  maximumFractionDigits: 2,
                  minimumFractionDigits: 2,
                }).format(item.jumlah_mu)
              : new Intl.NumberFormat('en-US', {
                  maximumFractionDigits: 2,
                }).format(item.jumlah_mu),
          potongan_mu: item.potongan_mu % 1 >= 0.5 ? Math.ceil(item.potongan_mu) : Math.floor(item.potongan_mu),
        };
      });
      orderDetailData.push(modiefiedData);
    }
    const [fakturData] = await masterModels.getFakturTransaksiCustomer(ent, param2);
    const modiefiedFakturData = fakturData.map((item) => {
      return {
        ...item,
        tgl_fj: item.tgl_fj === null ? null : moment(item.tgl_fj).format('DD-MM-YYYY'),
        jatuh_tempo: item.jatuh_tempo === null ? null : moment(item.jatuh_tempo).format('DD-MM-YYYY'),
        bg_tempo: item.bg_tempo === null ? null : moment(item.bg_tempo).format('DD-MM-YYYY'),
        sisa_piutang:
          item.sisa_piutang % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.sisa_piutang)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.sisa_piutang),
        sisa_warkat:
          item.sisa_warkat % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.sisa_warkat)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.sisa_warkat),
      };
    });
    const [targetData] = await masterModels.getTargetTransaksiCustomer(ent, param1, param2);
    const mergeOrderData = orderData.map((order, index) => {
      return {
        ...order,
        tanggal: order.tanggal === null ? null : moment(order.tanggal, 'YYYY-MM-DD').format('DD-MM-YYYY'),
        netto_rp:
          order.netto_rp % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(order.netto_rp)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(order.netto_rp),
        detailData: orderDetailData[index],
      };
    });
    const mergeData = {
      orderData: mergeOrderData,
      fakturData: modiefiedFakturData,
      targetData: targetData,
    };
    res.json({
      status: true,
      message: 'Get getListDetailTransaksiCustomer Succes',
      data: mergeData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListSalesman = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await masterModels.getListSalesman(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getListSalesman Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListRelasiDlg = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;

  try {
    const [data] = await masterModels.getListRelasiDlg(ent, param1, param2);

    res.json({
      status: true,
      message: 'Get getListRelasiDlg Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const generateNoCustomer = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [data] = await masterModels.generateNoCustomer(ent);
    if (data.length > 0) {
      let S = data[0].strnum.trim(); // Mengakses data dengan benar
      let C = '';

      for (let n = 0; n < S.length; n++) {
        const char = S[S.length - 1 - n];
        if (char >= '0' && char <= '9') {
          C = char + C;
        } else {
          break;
        }
      }

      if (C !== '') {
        S = S.slice(0, S.length - C.length);
        const newC = (parseInt(C) + 1).toString().padStart(C.length, '0');
        C = newC;
      } else {
        C = '0001';
      }

      const newNoCust = S + C; // Simpan nilai no_cust baru

      // Lakukan sesuatu dengan nilai S + C, misalnya menyimpan ke database atau digunakan lebih lanjut

      res.json({
        status: true,
        message: 'Get generateNoCustomer Success',
        data: newNoCust, // Kembalikan nilai no_cust baru dalam respon JSON
      });
    } else {
      res.json({
        status: false,
        message: 'No data found',
      });
    }
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanCustomer = async (req, res) => {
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
      const resPost = await masterModels.postSimpanCustomer(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Customer Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Customer Gagal',
      error: error.message,
    });
  }
};

const patchUpdateCustomer = async (req, res) => {
  let dbPools;
  let connection;
  let pUcode;
  const { body } = req;
  const ent = body.entitas;

  try {
    dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();
    await connection.beginTransaction();
    // Insert customer data
    await masterModels.patchUpdateCustomer(body, dbEnt);

    // Commit the transaction
    await connection.commit();

    return res.status(201).json({
      status: true,
      message: 'Update Data Customer Success',
    });
  } catch (error) {
    console.error(error);
    if (connection) {
      await connection.rollback();
    }
    return res.status(500).json({
      status: false,
      message: 'Update Data Customer Failed',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      await connection.release();
    }
  }
};
const getListAkunPiutang = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await masterModels.getListAkunPiutang(ent);

    res.json({
      status: true,
      message: 'Get getListAkunPiutang Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getMasterCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getMasterCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getPlafondCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getPlafondCustomer(ent, param1);

    res.json({
      status: true,
      message: 'Get getPlafondCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListProdukPotensial = async (req, res) => {
  const ent = req.query.entitas;

  try {
    const [kategori] = await masterModels.getListKategoriProduk(ent);
    const [kelompok] = await masterModels.getListKelompokProduk(ent);
    const data = {
      kategori: kategori,
      kelompok: kelompok,
    };

    res.json({
      status: true,
      message: 'Get getListProdukPotensial Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const cekTargetJualApp = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.cekTargetJualApp(ent, param1);

    res.json({
      status: true,
      message: 'Get cekTargetJualApp Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListFakturLimpahan = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;

  try {
    const [data] = await masterModels.getListFakturLimpahan(ent, param1, param2, param3, param4, param5);

    res.json({
      status: true,
      message: 'Get getListFakturLimpahan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const updateDataSalesman = async (req, res) => {
  let dbPools;
  let connection;
  let pUcode;
  const { body } = req;
  const ent = body.entitas;

  try {
    dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();
    await connection.beginTransaction();
    // Insert customer data
    await masterModels.updateDataSalesman(body, dbEnt);

    // Commit the transaction
    await connection.commit();

    return res.status(201).json({
      status: true,
      message: 'Update Data Salesman Success',
    });
  } catch (error) {
    console.error(error);
    if (connection) {
      await connection.rollback();
    }
    return res.status(500).json({
      status: false,
      message: 'Update Data Salesman Failed',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      await connection.release();
    }
  }
};
const patchUpdateSalesmanCustomer = async (req, res) => {
  let dbPools;
  let connection;
  let pUcode;
  const { body } = req;
  const ent = body.entitas;

  try {
    dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();
    await connection.beginTransaction();
    // Insert customer data
    const header = await masterModels.patchUpdateSalesmanCustomer(body, dbEnt);

    // Commit the transaction
    await connection.commit();

    return res.status(201).json({
      status: true,
      message: 'Update Data Salesman Customer Success',
      data: header,
    });
  } catch (error) {
    console.error(error);
    if (connection) {
      await connection.rollback();
    }
    return res.status(500).json({
      status: false,
      message: 'Update Data Salesman Customer Failed',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      await connection.release();
    }
  }
};
const patchUpdateTargetPenjualanBaru = async (req, res) => {
  let dbPools;
  let connection;
  let pUcode;
  const { body } = req;
  const ent = body.entitas;

  try {
    dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();
    await connection.beginTransaction();
    // Insert customer data
    await masterModels.patchUpdateTargetPenjualanBaru(body, dbEnt);

    // Commit the transaction
    await connection.commit();

    return res.status(201).json({
      status: true,
      message: 'Update Target Penjualan Baru Success',
    });
  } catch (error) {
    console.error(error);
    if (connection) {
      await connection.rollback();
    }
    return res.status(500).json({
      status: false,
      message: 'Update Target Penjualan Baru Failed',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      await connection.release();
    }
  }
};
const generateGlobalDetail = async (req, res) => {
  let dbPools;
  let connection;
  const { body } = req;
  const ent = body.entitas;

  try {
    dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();
    await connection.beginTransaction();
    // Insert customer data
    await masterModels.generateGlobalDetail(body, dbEnt);

    // Commit the transaction
    await connection.commit();

    return res.status(201).json({
      status: true,
      message: 'generateGlobalDetail Success',
    });
  } catch (error) {
    console.error(error);
    if (connection) {
      await connection.rollback();
    }
    return res.status(500).json({
      status: false,
      message: 'generateGlobalDetail Failed',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      await connection.release();
    }
  }
};

const getListCustomerSalesman = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getListCustomerSalesman(ent, param1);

    res.json({
      status: true,
      message: 'Get getListCustomerSalesman Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postHistoryPeralihan = async (req, res) => {
  let dbPools;
  let connection;
  let pUcode;
  const { body } = req;
  const ent = body.entitas;

  try {
    dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();
    await connection.beginTransaction();
    // Insert customer data
    await masterModels.postHistoryPeralihan(body, dbEnt);

    // Commit the transaction
    await connection.commit();

    return res.status(201).json({
      status: true,
      message: 'Simpan History Peralihan Sukses',
    });
  } catch (error) {
    console.error(error);
    if (connection) {
      await connection.rollback();
    }
    return res.status(500).json({
      status: false,
      message: 'Simpan History Peralihan Sukses',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      await connection.release();
    }
  }
};

const getCekBlacklistApp = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;

  try {
    const [data] = await masterModels.getCekBlacklistApp(ent, param1);

    res.json({
      status: true,
      message: 'Get getCekBlacklistApp Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postUpdateKlasifikasi = async (req, res) => {
  let dbPools;
  let connection;
  const { body } = req;
  const ent = body.entitas;

  try {
    dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }

    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    // Insert customer data
    const [resultUpdateKlasifikasi] = await masterModels.postUpdateKlasifikasi(body, dbEnt);

    // Commit the transaction
    await connection.commit();

    return res.status(201).json({
      status: true,
      message: 'Update Klasifikasi Customer Success',
      data: resultUpdateKlasifikasi,
    });
  } catch (error) {
    console.error(error);
    if (connection) {
      await connection.rollback();
    }
    return res.status(500).json({
      status: false,
      message: 'Update Klasifikasi Customer Failed',
      serverMessage: error.message,
    });
  } finally {
    if (connection) {
      await connection.release();
    }
  }
};
const getMonitorFilePendukung = async (req, res) => {
  const ent = req.query.entitas;
  const param1 = req.query.param1;
  const param2 = req.query.param2;
  const param3 = req.query.param3;
  const param4 = req.query.param4;
  const param5 = req.query.param5;
  const param6 = req.query.param6;
  const param7 = req.query.param7;
  const param8 = req.query.param8;
  const param9 = req.query.param9;
  const param10 = req.query.param10;
  const param11 = req.query.param11;
  const param12 = req.query.param12;
  const param13 = req.query.param13;
  const param14 = req.query.param14;
  const param15 = req.query.param15;
  const param16 = req.query.param16;
  const param17 = req.query.param17;
  const param18 = req.query.param18;
  const param19 = req.query.param19;
  const param20 = req.query.param20;

  try {
    const [data] = await masterModels.getMonitorFilePendukung(
      ent,
      param1,
      param2,
      param3,
      param4,
      param5,
      param6,
      param7,
      param8,
      param9,
      param10,
      param11,
      param12,
      param13,
      param14,
      param15,
      param16,
      param17,
      param18,
      param19,
      param20,
    );
    const modifiedResponse = data.map((item) => {
      return {
        ...item,
        tgl_register: item.tgl_register ? moment(item.tgl_register).format('DD-MM-YYYY') : '',
        plafond:
          item.plafond % 1 >= 0.5
            ? new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }).format(item.plafond)
            : new Intl.NumberFormat('en-US', {
                maximumFractionDigits: 2,
              }).format(item.plafond),
      };
    });
    res.json({
      status: true,
      message: 'Get getMonitorFilePendukung Succes',
      data: modifiedResponse,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getPreparingDataBlacklist = async (req, res) => {
  const ent = req.query.entitas;
  let iOD;
  let iODFaktur;
  let iODWarkat;
  let iBL;
  let iNA;
  let iKodeCustomer;
  let iKelas;
  let iKodeTermnin;
  let iKodeNet1;
  let quList = [];
  try {
    iBL = 0;
    iNA = 0;

    const [quList1] = await masterModels.getPreparingDataBlacklist(
      ent,
      'SELECT kode_termin FROM tb_m_termin WHERE tempo = 1 ORDER BY kode_termin LIMIT 1;',
    );
    iKodeNet1 = quList1[0].kode_termin;
    const [quList2] = await masterModels.getPreparingDataBlacklist(
      ent,
      'SELECT m.kode_cust, m.kode_termin FROM tb_m_cust m LEFT JOIN tb_m_relasi r ON r.kode_relasi = m.kode_relasi WHERE m.kelas <> "H" ORDER BY r.nama_relasi;',
    );

    quList = quList2;
    for (customer of quList) {
      iKodeCustomer = customer.kode_cust;
      if (iKodeNet1 === '') {
        iKodeTermnin = customer.kode_termin;
      } else {
        iKodeTermnin = iKodeNet1;
      }

      const [quOD] = await masterModels.getPreparingDataBlacklist(
        ent,
        `SELECT a.*, b.kelas, b.kode_termin, c.kode_net1 FROM ( SELECT MAX( umur ) AS od, MAX( umur_faktur ) AS od_faktur, MAX( umur_warkat ) AS od_warkat FROM ( SELECT m.kode_fj, m.no_fj, m.tgl_fj, m.kode_cust, ( IFNULL( m.netto_mu, 0 ) - IFNULL( m.uang_muka_mu, 0 ) - IFNULL( m.memo_mu, 0 ) - IFNULL( m.lunas_mu, 0 )) * m.kurs AS sisa, TIMESTAMPDIFF( DAY, DATE ( NOW()), DATE ( m.tgl_fj )) * - 1 AS umur, TIMESTAMPDIFF( DAY, DATE ( NOW()), DATE ( m.tgl_trxfj )) * - 1 AS umur_faktur, 0 AS umur_warkat FROM tb_m_fj m LEFT JOIN tb_m_cust s ON s.kode_cust = m.kode_cust WHERE ( s.kelas <> "H" ) AND ( m.kode_cust = "${customer.kode_cust}" ) HAVING sisa > 0 AND ( umur > 0 OR umur_faktur > 0 OR umur_warkat > 0 ) UNION ALL SELECT c.kode_fj, c.no_fj, c.tgl_trxfj AS tgl_fj, c.kode_cust,IF ( DATEDIFF( NOW(), c.tgl_trxfj ) >= 0, IFNULL( b.bayar_mu, 0 ), 0 ) AS sisa, 0 AS umur, 0 AS umur_faktur, TIMESTAMPDIFF( DAY, DATE ( a.tgl_valuta ), DATE ( c.tgl_trxfj )) * - 1 AS umur_warkat FROM tb_m_keuangan a LEFT JOIN tb_d_penerimaan b ON ( b.kode_dokumen = a.kode_dokumen ) LEFT JOIN tb_m_fj c ON ( c.kode_fj = b.kode_fj ) LEFT JOIN tb_m_cust s ON s.kode_cust = c.kode_cust WHERE ( s.kelas <> "H" ) AND ( a.dokumen = "PU" ) AND ( c.kode_cust = "${customer.kode_cust}" ) AND ( a.kosong = "B" OR ( a.kosong = "T" AND tgl_pengakuan > NOW()) OR ( a.kosong = "C" AND tgl_pengakuan > NOW())) AND a.tgl_dokumen <= NOW() HAVING sisa > 0 AND ( umur > 0 OR umur_faktur > 0 OR umur_warkat > 0 ) ) a ) a LEFT JOIN ( SELECT kelas, kode_termin FROM tb_m_cust WHERE kode_cust = "${customer.kode_cust}" LIMIT 1 ) b ON TRUE LEFT JOIN ( SELECT kode_termin AS kode_net1 FROM tb_m_termin WHERE tempo = 1 ORDER BY kode_termin LIMIT 1 ) c ON TRUE`,
      );
      if (quOD.length > 0) {
        iOD = quOD[0].od;
        iODFaktur = quOD[0].od_faktur;
        iODWarkat = quOD[0].od_warkat;
        iKelas = quOD[0].kelas;
      } else {
        iOD = 0;
        iODFaktur = 0;
        iODWarkat = 0;
        iKelas = '';
      }
      if (iKelas === '' || iKelas === 'G' || iKelas === 'L' || iKelas === 'M' || iKelas === 'N') {
      } else {
        const [quSetting] = await globalModels.getSetting(ent);
        if (
          (quSetting[0].hari_blacklist > 0 && iODFaktur > quSetting[0].hari_blacklist) ||
          iODWarkat > quSetting[0].hari_blacklist
        ) {
          await masterModels.getPreparingDataBlacklist(
            ent,
            `UPDATE tb_m_cust SET alasan = CONCAT( IFNULL(alasan, ''), IF(IFNULL(alasan, '') <> '', CHAR(10), ''), IF(IFNULL(alasan, '') <> '', CHAR(10), ''), 'Blacklist otomatis by System karena umur piutang > ', ${
              quSetting[0].hari_blacklist
            }, ' hari tgl ', '${moment().format(
              'DD-MM-YYYY HH:mm:ss',
            )}', ' sebelumnya ', kelas, ' menjadi G' ), kelas_lama = IF(kelas = 'G', kelas_lama, kelas), kelas = 'G', aktif = 'Y', kode_termin = '${iKodeTermnin}' WHERE kode_cust = '${iKodeCustomer}' AND kelas <> 'H';`,
          );
          iBL = iBL + 1;
        } else if (
          (quSetting[0].hari_nonaktif > 0 && iOD > quSetting[0].hari_nonaktif) ||
          iODWarkat > quSetting[0].hari_nonaktif
        ) {
          await masterModels.getPreparingDataBlacklist(
            ent,
            `UPDATE tb_m_cust SET aktif = IF(kelas = 'G', 'Y', 'N'), alasan = CONCAT( IFNULL(alasan, ''), IF(IFNULL(alasan, '') <> '', CHAR(10), ''), IF(IFNULL(alasan, '') <> '', CHAR(10), ''), 'Non Aktif otomatis by System karena umur piutang > ', ${
              quSetting[0].hari_nonaktif
            }, ' hari tgl ', '${moment().format(
              'DD-MM-YYYY HH:mm:ss',
            )}' ) WHERE kode_cust = '${iKodeCustomer}' AND kelas <> 'H' AND aktif <> 'N';`,
          );
          iNA = iNA + 1;
        }
      }
    }
    res.json({
      status: true,
      message: 'Get getPreparingDataBlacklist Succes',
      data: iBL + iNA,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListGudangUtama = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await masterModels.getListGudangUtama(ent);
    res.json({
      status: true,
      message: 'Get getListGudangUtama Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const testingQuery = async (req, res) => {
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
      const resPost = await masterModels.testingQuery(body, dbEnt, t);

      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Testing Query Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Testing Query Gagal',
      error: error.message,
    });
  }
};
// const testingQuery = async (req, res) => {
//   const ent = req.query.entitas;
//   const params = req.query;

//   try {
//     const [data] = await masterModels.testingQuery(ent, params);

//     res.json({
//       status: true,
//       message: 'Get testingQuery Succes',
//       data: data,
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: 'Server Error',
//       serverMessage: error.message,
//     });
//   }
// };

const execCommand = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await masterModels.quExecCommand(ent, params);

    res.json({
      status: true,
      message: 'execCommand Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDataKirimWaCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await masterModels.getDataKirimWaCustomer(ent, params);

    res.json({
      status: true,
      message: 'Get DataKirimWaCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = {
  getMasterGudang,
  getIdMasterGudang,
  postSimpanMasterGudang,
  patchUpdateMasterGudang,
  deleteMasterGudang,
  gesStatusAndSendText,
  gesStatusAndSendImage,
  postStatusAndSendTextWa,
  postSendTextInsertMysql,
  postSendFileInsertMysql,
  postSendImageWa,
  postSendDocWa,
  getUserMenu,
  getMasterUser,
  postSimpanUser,
  getDaftarJabatan,
  getListEmployeeDlg,
  getMasterUserById,
  patchUpdateMasterUser,
  getListUserKms,
  getListMasterDaftarRelasi,
  getListWilayahDaftarRelasi,
  getListDetailDaftarRelasi,
  postSimpanRelasi,
  patchEditRelasi,
  getListMasterCustomer,
  getListKlasifikasiCustomer,
  getInfoDetailCustomer,
  getPersonDetailCustomer,
  getJamOpsCustomer,
  getHistoryPlafondCustomer,
  getDetailCustomer,
  getListCustomerDlg,
  getListPersonCustomer,
  getListDetailOutstandingPesananCustomer,
  getPotensialProdukCustomer,
  getFasmapCustomer,
  getListInfoKirimCustomer,
  getListHistoryPlafond,
  getVtFile,
  getListFilePendukungCustomer,
  getRekeningCustomer,
  getListHistoryFollowupAR,
  getListHistoryKunjunganSales,
  getListDetailTransaksiCustomer,
  getListSalesman,
  getListRelasiDlg,
  generateNoCustomer,
  postSimpanCustomer,
  getListAkunPiutang,
  getMasterCustomer,
  getPlafondCustomer,
  getListProdukPotensial,
  patchUpdateCustomer,
  cekTargetJualApp,
  getListFakturLimpahan,
  updateDataSalesman,
  patchUpdateSalesmanCustomer,
  patchUpdateTargetPenjualanBaru,
  generateGlobalDetail,
  getListCustomerSalesman,
  postHistoryPeralihan,
  getCekBlacklistApp,
  postUpdateKlasifikasi,
  getMonitorFilePendukung,
  getPreparingDataBlacklist,
  getListGudangUtama,
  testingQuery,
  execCommand,
  getDataKirimWaCustomer,
  gesStatusAndSendTextOtp,
  getUserMenuHeader,
};
