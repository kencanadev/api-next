const loginModels = require('../../../models/erp/login/index');
const jwt = require('jsonwebtoken'); // Json Web Token
const moment = require('moment');
// const getLogin = async (req, res) => {
//   const ent = req.query.entitas;
//   const user = req.query.user;
//   const pwd = req.query.pwd;

//   if (ent.trim() === "") {
//     res.status(400).json({
//       status: false,
//       message: "Get Login Bad Request",
//       data: "Entitas Tidak Boleh Kosong",
//     });
//   } else if (user.trim() === "") {
//     res.status(400).json({
//       status: false,
//       message: "Get Login Bad Request",
//       data: "User Tidak Boleh Kosong",
//     });
//   } else {
//     try {
//       const user12 = user.replace("!", " ");
//       let S = pwd;
//       let len = S.length;
//       let odd = "";
//       let even = "";
//       for (let x = 0; x < len; x++) {
//         let ch = String.fromCharCode(S.charCodeAt(x) + len);
//         if (x % 2 === 0) {
//           odd += ch;
//         } else {
//           even += ch;
//         }
//       }
//       const pwd12 = odd + even;

//       console.log(pwd12 + " " + user12);

//       const [data] = await loginModels.getLogin(ent, user12, pwd12);

//       res.json({
//         status: true,
//         message: "Get Login Success",
//         data: data,
//       });
//     } catch (error) {
//       res.status(500).json({
//         status: false,
//         message: "Server Error",
//         serverMessage: error,
//       });
//     }
//   }
// };

const getLogin = async (req, res) => {
  let expire = '32400';
  const now = moment();
  const futureTime = now.add(expire, 'seconds');
  // const formattedDatetime = futureTime.format("YYYY-MM-DD HH:mm:ss");
  const formattedDatetime = futureTime.format();

  try {
    const ent = req.query.entitas;
    const user = req.query.user;
    const pwd = req.query.pwd;
    const tipe = req.query.tipe ?? 'ERP';

    if (ent === undefined || user === undefined || pwd === undefined) {
      res.status(400).json({
        status: false,
        message: 'Get Login Bad Request',
        data: 'Query parameters are missing',
      });
    } else if (ent.trim() === '') {
      res.status(400).json({
        status: false,
        message: 'Get Login Bad Request',
        data: 'Entitas Tidak Boleh Kosong',
      });
    } else if (user.trim() === '') {
      res.status(400).json({
        status: false,
        message: 'Get Login Bad Request',
        data: 'User Tidak Boleh Kosong',
      });
    } else {
      const user12 = user.replace('!', ' ');
      let S = pwd;
      let len = S.length;
      let odd = '';
      let even = '';
      for (let x = 0; x < len; x++) {
        let ch = String.fromCharCode(S.charCodeAt(x) + len);
        if (x % 2 === 0) {
          odd += ch;
        } else {
          even += ch;
        }
      }
      const pwd12 = odd + even;

      // console.log(pwd12 + " " + user12);

      const [data] = await loginModels.getLogin(ent, user12, pwd12, tipe);

      if (tipe === 'MODUL') {
        if (data[0].modul !== 'Y') {
          return res.status(401).json({
            status: false,
            message: 'Server Error',
            serverMessage: 'Akun Anda tidak memiliki akses ke Modul Pelatihan', // Use error.message to get the error message
          });
        }
      } else if (tipe === 'ERP' || tipe === 'FNB') {
        if (data[0].erp !== 'Y') {
          return res.status(401).json({
            status: false,
            message: 'Server Error',
            serverMessage: `Akun Anda tidak memiliki akses ke ERP ${tipe === 'ERP' ? 'NEXT' : tipe}`, // Use error.message to get the error message
          });
        }
      }
      const modifiedData = data.map((item) => {
        const token = jwt.sign({ ...item, tokenValidUntil: formattedDatetime }, process.env.JWT_SECRET_TOKEN, {
          expiresIn: expire + 's',
        });

        res.cookie('access_token', token, {
          httpOnly: true,
          maxAge: 24 * 60 * 60 * 1000,
        });
        return {
          ...item,
          token: token,
          tokenValidUntil: formattedDatetime,
        };
      });
      // console.log(modifiedData);
      res.json({
        status: true,
        message: 'Get Login Success',
        data: modifiedData,
      });
    }
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Server Error',
      serverMessage: error.message, // Use error.message to get the error message
    });
  }
};

module.exports = {
  getLogin,
};
