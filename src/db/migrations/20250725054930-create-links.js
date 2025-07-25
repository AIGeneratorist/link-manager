/** @type {import("sequelize-cli").Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.createTable("links", {
			linkId: {
				type: Sequelize.INTEGER,
				primaryKey: true,
				autoIncrement: true,
				field: "link_id"
			},
			url: {
				type: Sequelize.TEXT,
				allowNull: false,
				unique: true,
				validate: {isUrl: true}
			},
			title: {
				type: Sequelize.STRING
			},
			folder: {
				type: Sequelize.STRING
			},
			category: {
				type: Sequelize.STRING
			},
			type: {
				type: Sequelize.STRING
			},
			foundAt: {
				type: Sequelize.DATE,
				field: "found_at"
			},
			readAt: {
				type: Sequelize.DATE,
				field: "read_at"
			},
			priority: {
				type: Sequelize.INTEGER,
				validate: {isIn: [[1, 2, 3]]}
			},
			favorited: {
				type: Sequelize.BOOLEAN
			},
			comments: {
				type: Sequelize.STRING
			},
			createdAt: {
				type: Sequelize.DATE,
				allowNull: false
			},
			updatedAt: {
				type: Sequelize.DATE,
				allowNull: false
			}
		});
	},

	async down(queryInterface) {
		await queryInterface.dropTable("links");
	}
};
