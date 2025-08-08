/** @type {import("sequelize-cli").Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.addColumn(
			"links",
			"parent_link_id",
			{
				type: Sequelize.INTEGER,
				references: {model: "links", key: "link_id"},
				onDelete: "SET NULL"
			}
		);
	},

	async down(queryInterface) {
		await queryInterface.removeColumn("links", "parent_link_id");
	}
};
