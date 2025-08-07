/** @type {import("sequelize-cli").Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		const links = await queryInterface.sequelize.query(
			`
				SELECT DISTINCT category
				FROM links
				WHERE category IS NOT NULL AND NOT EXISTS (
					SELECT 1 FROM categories WHERE name = links.category
				)
			`,
			{type: Sequelize.QueryTypes.SELECT}
		);

		const migrationDate = new Date();
		const categoryData = links.map(link => {
			return {
				name: link.category,
				slug: link.category.toLowerCase().replace(/[^0-9a-z]+/g, "-").replace(/^-|-$/g, "") || "category",
				createdAt: migrationDate,
				updatedAt: migrationDate
			};
		});

		const categoriesWithExistingSlugs = await queryInterface.select(
			null,
			"categories",
			{
				where: {
					slug: {
						[Sequelize.Op.in]: categoryData.map(cd => cd.slug)
					}
				}
			}
		);
		const existingSlugs = categoriesWithExistingSlugs.map(category => category.slug);

		let slugNum = migrationDate.getTime();
		for (const cd of categoryData) {
			if (existingSlugs.includes(cd.slug)) {
				cd.slug += "-" + slugNum++;
			}
			existingSlugs.push(cd.slug);
		}

		const transaction = await queryInterface.sequelize.transaction();
		try {
			if (categoryData.length > 0) {
				await queryInterface.bulkInsert("categories", categoryData, {transaction});
			}

			await queryInterface.addColumn(
				"links",
				"category_id",
				{
					type: Sequelize.INTEGER,
					references: {model: "categories", key: "category_id"},
					onDelete: "SET NULL"
				},
				{transaction}
			);

			await queryInterface.bulkUpdate(
				"links",
				{
					category_id: Sequelize.literal(`
						(
							SELECT category_id
							FROM categories
							WHERE name = links.category
						)
					`)
				},
				null,
				{transaction}
			);

			await queryInterface.removeColumn("links", "category", {transaction});

			await transaction.commit();
		} catch (err) {
			await transaction.rollback();
			throw err;
		}
	},

	async down(queryInterface, Sequelize) {
		const transaction = await queryInterface.sequelize.transaction();
		try {
			await queryInterface.addColumn(
				"links",
				"category",
				{type: Sequelize.STRING},
				{transaction}
			);

			await queryInterface.bulkUpdate(
				"links",
				{
					category: Sequelize.literal(`
						(
							SELECT name
							FROM categories
							WHERE category_id = links.category_id
						)
					`)
				},
				null,
				{transaction}
			);

			await queryInterface.removeColumn("links", "category_id", {transaction});

			await transaction.commit();
		} catch (err) {
			await transaction.rollback();
			throw err;
		}
	}
};
