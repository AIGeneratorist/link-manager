/** @type {import("sequelize-cli").Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.createTable("links_tags", {
			linkId: {
				type: Sequelize.INTEGER,
				primaryKey: true,
				field: "link_id",
				references: {model: "links", key: "link_id"},
				onDelete: "CASCADE"
			},
			tagId: {
				type: Sequelize.INTEGER,
				primaryKey: true,
				field: "tag_id",
				references: {model: "tags", key: "tag_id"},
				onDelete: "CASCADE"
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
		await queryInterface.dropTable("links_tags");
	}
};
