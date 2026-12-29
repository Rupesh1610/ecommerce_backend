const mongoose = require("mongoose");

const connectDatabase = () => {
  mongoose
    .connect(process.env.MONGO_URI)
    .then((data) => console.log(`DB connnected`))
    .catch(err => console.log(`Database connection error: ${err}`))
};

module.exports = connectDatabase;
