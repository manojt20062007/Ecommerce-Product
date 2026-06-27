const dotenv = require('dotenv');
dotenv.config();
const mongoose = require('mongoose');

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('DB_CONNECTED');
    await mongoose.disconnect();
  } catch (err) {
    console.error('DB_ERROR');
    console.error(err.message);
    process.exit(1);
  }
}

main();
