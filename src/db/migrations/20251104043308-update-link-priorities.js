/** @type {import("sequelize-cli").Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		await queryInterface.bulkUpdate(
			"links",
			{priority: Sequelize.literal("priority + 1")}
		);
	},

	async down(queryInterface, Sequelize) {
		const transaction = await queryInterface.sequelize.transaction();
		try {
			await queryInterface.bulkUpdate(
				"links",
				{priority: 1},
				{
					priority: {[Sequelize.Op.in]: [1, 2]}
				},
				{transaction}
			);
			await queryInterface.bulkUpdate(
				"links",
				{priority: 2},
				{priority: 3},
				{transaction}
			);
			await queryInterface.bulkUpdate(
				"links",
				{priority: 3},
				{
					priority: {[Sequelize.Op.in]: [4, 5]}
				},
				{transaction}
			);

			await transaction.commit();
		} catch (err) {
			await transaction.rollback();
			throw err;
		}
	}
};
