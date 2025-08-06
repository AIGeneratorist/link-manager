/** @type {import("sequelize-cli").Migration} */
module.exports = {
	async up(queryInterface, Sequelize) {
		const links = await queryInterface.sequelize.query(
			`
				SELECT DISTINCT folder
				FROM links
				WHERE folder IS NOT NULL AND NOT EXISTS (
					SELECT 1 FROM folders WHERE name = links.folder
				)
			`,
			{type: Sequelize.QueryTypes.SELECT}
		);

		const migrationDate = new Date();
		const folderData = links.map(link => {
			return {
				name: link.folder,
				slug: link.folder.toLowerCase().replace(/[^0-9a-z]+/g, "-").replace(/^-|-$/g, "") || "folder",
				createdAt: migrationDate,
				updatedAt: migrationDate
			};
		});

		const foldersWithExistingSlugs = await queryInterface.select(
			null,
			"folders",
			{
				where: {
					slug: {
						[Sequelize.Op.in]: folderData.map(fd => fd.slug)
					}
				}
			}
		);
		const existingSlugs = foldersWithExistingSlugs.map(folder => folder.slug);

		let slugNum = migrationDate.getTime();
		for (const fd of folderData) {
			if (existingSlugs.includes(fd.slug)) {
				fd.slug += "-" + slugNum++;
			}
			existingSlugs.push(fd.slug);
		}

		const transaction = await queryInterface.sequelize.transaction();
		try {
			if (folderData.length > 0) {
				await queryInterface.bulkInsert("folders", folderData, {transaction});
			}

			await queryInterface.addColumn(
				"links",
				"folder_id",
				{
					type: Sequelize.INTEGER,
					references: {model: "folders", key: "folder_id"},
					onDelete: "SET NULL"
				},
				{transaction}
			);

			await queryInterface.bulkUpdate(
				"links",
				{
					folder_id: Sequelize.literal(`
						(
							SELECT folder_id
							FROM folders
							WHERE name = links.folder
						)
					`)
				},
				null,
				{transaction}
			);

			await queryInterface.removeColumn("links", "folder", {transaction});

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
				"folder",
				{type: Sequelize.STRING},
				{transaction}
			);

			await queryInterface.bulkUpdate(
				"links",
				{
					folder: Sequelize.literal(`
						(
							SELECT name
							FROM folders
							WHERE folder_id = links.folder_id
						)
					`)
				},
				null,
				{transaction}
			);

			await queryInterface.removeColumn("links", "folder_id", {transaction});

			await transaction.commit();
		} catch (err) {
			await transaction.rollback();
			throw err;
		}
	}
};
