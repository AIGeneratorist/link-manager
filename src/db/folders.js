"use server";

import {Op} from "sequelize";
import {Categories, Folders, Links, Tags} from "@/db/db.js";
import {convertToSlug, errorToDbResult, mergeOptions, parseQueryParams} from "@/utils/utils.js";

export async function getOrAddFolder(name) {
	if (!name) {
		return {error: "Missing name", status: 400};
	}

	try {
		const folderWithName = await Folders.findOne({where: {name}});
		if (!folderWithName) {
			const rawSlug = convertToSlug(name) || "folder";
			const folderWithSlug = await Folders.findOne({where: {slug: rawSlug}});

			const folder = await Folders.create({
				name,
				slug: folderWithSlug ? `${rawSlug}-${Date.now()}` : rawSlug
			});
			return {data: folder};
		}

		return {data: folderWithName};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getOrAddFolders(folders) {
	if (!Array.isArray(folders)) {
		return {error: "Folders must be an array", status: 400};
	}

	const folderSet = new Set(folders);
	folderSet.delete("");

	const parsedInputFolderNames = [...folderSet];

	try {
		const existingFolders = await Folders.findAll({
			where: {
				name: {[Op.in]: parsedInputFolderNames}
			}
		});
		const uniqueFolderNames = parsedInputFolderNames.filter(folderName => {
			return !existingFolders.some(ef => ef.name == folderName);
		});
		const folderData = uniqueFolderNames.map(folderName => {
			return {
				name: folderName,
				slug: convertToSlug(folderName) || "folder"
			};
		});

		const foldersWithExistingSlugs = await Folders.findAll({
			where: {
				slug: {[Op.in]: folderData.map(fd => fd.slug)}
			}
		});
		const existingSlugs = foldersWithExistingSlugs.map(folder => folder.slug);

		let slugNum = Date.now();
		for (const fd of folderData) {
			if (existingSlugs.includes(fd.slug)) {
				fd.slug += "-" + slugNum++;
			}
			existingSlugs.push(fd.slug);
		}

		const newFolders = await Folders.bulkCreate(folderData);

		return {
			data: [...existingFolders, ...newFolders]
		};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getFolders(options) {
	const parseRes = parseQueryParams(options, Folders);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	try {
		const folders = await Folders.findAll(parseRes.data);
		return {data: folders};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getFolder(slug, options) {
	const parseRes = parseQueryParams(options, Links);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	try {
		const folder = await Folders.findOne({where: {slug}});
		if (!folder) {
			return {error: "Folder not found", status: 404};
		}

		let linkPromise;
		if (parseRes.data.order[0].length > 2) {
			linkPromise = (async () => {
				const linksWithIds = await Links.findAll(
					mergeOptions([
						parseRes.data,
						{
							attributes: ["linkId"],
							where: {folderId: folder.folderId}
						}
					])
				);

				const unsortedLinks = await Links.findAll({
					where: {
						linkId: {
							[Op.in]: linksWithIds.map(link => link.linkId)
						}
					},
					include: [Categories, Tags]
				});

				return linksWithIds.map(link => {
					return unsortedLinks.find(link2 => link2.linkId == link.linkId);
				});
			})();
		} else {
			linkPromise = Links.findAll(
				mergeOptions([
					parseRes.data,
					{
						where: {folderId: folder.folderId},
						include: [
							{model: Categories},
							{model: Tags}
						]
					}
				])
			);
		}

		const [results, count] = await Promise.all([
			linkPromise,
			Links.count({
				where: {folderId: folder.folderId}
			})
		]);

		return {data: {folder, results, count}};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function deleteFolder(slug) {
	try {
		const deletedCount = await Folders.destroy({where: {slug}});
		if (deletedCount == 0) {
			return {error: "Folder not found", status: 404};
		}
		return {error: null};
	} catch (err) {
		return errorToDbResult(err);
	}
}
