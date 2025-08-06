/** @type {import("sequelize-cli").Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.createTable("categories", {
			categoryId: {
				type: Sequelize.INTEGER,
				primaryKey: true,
				autoIncrement: true,
				field: "category_id"
			},
			name: {
				type: Sequelize.STRING,
				allowNull: false,
				unique: true
			},
			slug: {
				type: Sequelize.STRING,
				allowNull: false,
				unique: true,
				validate: {is: /^[0-9a-z]+(?:-[0-9a-z]+)*$/}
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
		await queryInterface.dropTable("categories");
	}
};
