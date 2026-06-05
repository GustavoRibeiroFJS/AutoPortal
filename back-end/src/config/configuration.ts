import 'dotenv/config';
export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  jwtSecret: process.env.JWT_SECRET,
  seqUrl: process.env.SEQ_URL,
  seqApi: process.env.SEQ_API,
  database: {
    trn: {
      host: process.env.hostMVTRN,
      user: process.env.userMVTRN,
      password: process.env.passwordMVTRN,
    },
    prd: {
      host: process.env.hostMVPRD,
      user: process.env.userMVPRD,
      password: process.env.passwordMVPRD,
    },
  },
});
