"use server";

import {Categories, Folders, Links, Tags} from "@/db/db.js";
import {convertToSlug, errorToDbResult, parseQueryParams} from "@/utils/utils.js";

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

export async function getFolders() {
	try {
		const folders = await Folders.findAll({
			order: [["name", "ASC"]]
		});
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

		const [results, count] = await Promise.all([
			Links.findAll({
				...parseRes.data,
				where: {folderId: folder.folderId},
				include: [Categories, Tags]
			}),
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
