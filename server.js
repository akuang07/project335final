"use strict";
const path = require("path");
require("dotenv").config({
    path: path.resolve(__dirname, ".env"),
    quiet: true
});

const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.set("views", path.resolve(__dirname, "templates"));
app.set("view engine", "ejs");
app.use(express.urlencoded({extended:false}));
app.use(express.static(path.resolve(__dirname, "public")));

const schema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    ingredients: {
        type: [String],
        required: true
    },
    instructions: {
        type: String,
        required: true
    },
    time: {
        type: Number
    },
    servings: {
        type: Number
    },
    category: {
        type: String,
        required: true
    },
    added: {
        type: Date,
        default: Date.now
    }
});

mongoose.model("recipe", schema);

const reciperoutes = require("./routes/recipes");
app.use("/recipes", reciperoutes);

app.get("/", (req, res) => {
    res.render("home");
});

async function start() {
    await mongoose.connect(process.env.MONGO_CONNECTION_STRING, {dbName: "CMSC335DB"});
    const port = process.env.PORT || 3000
    app.listen(port);
}
start();