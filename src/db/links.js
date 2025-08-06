"use server";

import {Op} from "sequelize";
import {Folders, Links, LinksTags, Tags} from "@/db/db.js";
import {getOrAddFolder} from "@/db/folders.js";
import {getOrAddTags} from "@/db/tags.js";
import {errorToDbResult, parseQueryParams, parseSearchQuery} from "@/utils/utils.js";

export async function addLink(data) {
	let folder;
	if (data.folder) {
		const folderRes = await getOrAddFolder(data.folder);
		if (folderRes.error) {
			return folderRes;
		}
		folder = folderRes.data;
	} else {
		folder = null;
	}

	let tags;
	if (data.tags) {
		const tagRes = await getOrAddTags(data.tags);
		if (tagRes.error) {
			return tagRes;
		}
		tags = tagRes.data;
	} else {
		tags = [];
	}

	try {
		const link = await Links.create({
			...data,
			folderId: folder?.folderId || data.folderId || null
		});

		await LinksTags.bulkCreate(
			tags.map(tag => {
				return {linkId: link.linkId, tagId: tag.tagId};
			})
		);

		link.folder = folder;
		link.tags = tags;

		return {data: link};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getLinks(options) {
	const parseRes = parseQueryParams(options, Links);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	try {
		const [results, count] = await Promise.all([
			Links.findAll({
				...parseRes.data,
				include: [Folders, Tags]
			}),
			Links.count()
		]);
		return {data: {results, count}};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getLink(id) {
	const parsedId = parseInt(id);
	if (isNaN(parsedId)) {
		return {error: "Invalid ID", status: 404};
	}

	try {
		const link = await Links.findByPk(parsedId, {
			include: [Folders, Tags]
		});
		if (!link) {
			return {error: "Link not found", status: 404};
		}
		return {data: link};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function searchLinks(query, options) {
	const {filters, defaultFilterWords} = parseSearchQuery(query, Links);
	if (Object.keys(filters).length == 0 && defaultFilterWords.length == 0) {
		return {data: {results: [], count: 0}};
	}

	const parseRes = parseQueryParams(options, Links);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	const whereOptions = {
		...filters,
		url: {
			[Op.iLike]: `%${defaultFilterWords.join("_")}%`
		}
	};

	try {
		const [results, count] = await Promise.all([
			Links.findAll({
				...parseRes.data,
				where: whereOptions,
				include: [Folders, Tags]
			}),
			Links.count({where: whereOptions})
		]);
		return {data: {results, count}};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function updateLink(id, data) {
	const parsedId = parseInt(id);
	if (isNaN(parsedId)) {
		return {error: "Invalid ID", status: 404};
	}

	try {
		const link = await Links.findByPk(parsedId, {include: Tags});
		if (!link) {
			return {error: "Link not found", status: 404};
		}

		if (data.folder) {
			const folderRes = await getOrAddFolder(data.folder);
			if (folderRes.error) {
				return folderRes;
			}
			link.folderId = folderRes.data.folderId;
		} else if (data.folder === null) {
			link.folderId = null;
		}

		for (const key in data) {
			if (key != "folder" && key != "tags") {
				link[key] = data[key];
			}
		}

		if (data.tags) {
			const tagRes = await getOrAddTags(data.tags);
			if (tagRes.error) {
				return tagRes;
			}
			const tags = tagRes.data;

			const tagsToAdd = tags.filter(tag => {
				return !link.tags.some(existingTag => existingTag.tagId == tag.tagId);
			});
			const tagsToRemove = link.tags.filter(existingTag => {
				return !tags.some(tag => tag.tagId == existingTag.tagId);
			});

			await LinksTags.bulkCreate(
				tagsToAdd.map(tag => {
					return {linkId: parsedId, tagId: tag.tagId};
				})
			);
			await LinksTags.destroy({
				where: {
					linkId: parsedId,
					tagId: {[Op.in]: tagsToRemove.map(tag => tag.tagId)}
				}
			});
		} else if (!link.changed()) {
			return {error: "No changes detected or invalid field name(s)", status: 400};
		}

		await link.save();

		return {error: null};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function deleteLink(id) {
	const parsedId = parseInt(id);
	if (isNaN(parsedId)) {
		return {error: "Invalid ID", status: 404};
	}

	try {
		const deletedCount = await Links.destroy({where: {linkId: parsedId}});
		if (deletedCount == 0) {
			return {error: "Link not found", status: 404};
		}
		return {error: null};
	} catch (err) {
		return errorToDbResult(err);
	}
}

// Functions for client
export async function addLinkFromClient(data) {
	const dbRes = await addLink(data);
	if (dbRes.error) {
		return dbRes;
	}

	return {data: dbRes.data.toJSON()};
}

// Functions for API
export async function addLinkFromAPI(data) {
	const dbRes = await addLink(data);
	if (dbRes.error) {
		return dbRes;
	}

	return {
		data: {
			...dbRes.data.toJSON(),
			folder: dbRes.data.folder,
			tags: dbRes.data.tags
		}
	};
}
