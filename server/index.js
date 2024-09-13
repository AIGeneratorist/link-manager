const express = require("express");
const {sequelize} = require("./db.js");

const app = express();
const PORT = 3000;

sequelize.sync()
	.then(() => {
		app.listen(PORT, () => {
			console.log(`Server is running on port ${PORT}`);
		});
	});
