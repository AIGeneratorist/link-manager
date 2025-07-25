const config = require("../../../config.json");

module.exports = {
	development: {
		username: config.postgresUsername,
		password: config.postgresPassword,
		database: config.postgresDatabase,
		host: config.postgresHost,
		dialect: "postgres"
	},
	test: {
		username: config.postgresUsername,
		password: config.postgresPassword,
		database: config.postgresDatabase,
		host: config.postgresHost,
		dialect: "postgres"
	},
	production: {
		username: config.postgresUsername,
		password: config.postgresPassword,
		database: config.postgresDatabase,
		host: config.postgresHost,
		dialect: "postgres"
	}
};
