const express = require("express");
var bodyParser = require("body-parser");
var cookieParser = require("cookie-parser");
var cors = require("cors");

//Get environment variables
const dotenv = require("dotenv");
var env_file_path = ".env";
if (process.env.ENV == "PROD") env_file_path = ".env.prod";
else if (process.env.ENV == "DEV") env_file_path = ".env.dev";
else if (process.env.ENV == "STAGE")
  env_file_path = ".env.stage";
dotenv.config({
  path: __dirname + `/${env_file_path}`,
});

//Connect to database
const mongoose = require("mongoose");
mongoose.connect(
  process.env.MONGO_URI,
  { useNewUrlParser: true, useUnifiedTopology: true },
  () => {
    console.log("Connected to MongoDB :)");
  }
);

const app = express();

var corsOptions = {
  origin: [
    "http://127.0.0.1:5173",
    "http://localhost:5173",
    "http://192.168.10.25:5173",
    "http://af83-153-33-34-166.ngrok.io",
    "http://localhost:8080",
    "172.29.0.1"
  ],
  optionsSuccessStatus: 200, // some legacy browsers (IE11, various SmartTVs) choke on 204
  credentials: true,
};
app.use(cors(corsOptions));
// app.use(cors())
app.use(bodyParser.json());
app.use(cookieParser());

app.get("/", (req, res) => res.json({ lets: "park" }));

const controllers = require("./controllers");
console.log(controllers);
const router = express.Router();

router.get("/properties", controllers.GetProperties);
router.post("/new-booking", controllers.NewBooking)
app.use("/api", router);

const port = process.env.PORT;
app.listen(port, () => {
  console.log(
    `Reading environment variables from: ${process.env.ENV}`
  );
  console.log(`Listening on port ${port}`);
});
