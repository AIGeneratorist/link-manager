"use server";

import {fn, Op} from "sequelize";
import {Categories, Folders, Links, LinksTags, Tags} from "@/db/db.js";
import {getOrAddCategories, getOrAddCategory} from "@/db/categories.js";
import {getOrAddFolder, getOrAddFolders} from "@/db/folders.js";
import {getOrAddTags} from "@/db/tags.js";
import {errorToDbResult, mergeOptions, parseQueryParams, parseSearchQuery} from "@/utils/utils.js";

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

	let category;
	if (data.category) {
		const categoryRes = await getOrAddCategory(data.category);
		if (categoryRes.error) {
			return categoryRes;
		}
		category = categoryRes.data;
	} else {
		category = null;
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
			folderId: folder?.folderId || data.folderId || null,
			categoryId: category?.categoryId || data.categoryId || null
		});

		await LinksTags.bulkCreate(
			tags.map(tag => {
				return {linkId: link.linkId, tagId: tag.tagId};
			})
		);

		link.folder = folder;
		link.category = category;
		link.tags = tags;

		return {data: link};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function addLinks(urls, data) {
	delete data.url;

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

	let category;
	if (data.category) {
		const categoryRes = await getOrAddCategory(data.category);
		if (categoryRes.error) {
			return categoryRes;
		}
		category = categoryRes.data;
	} else {
		category = null;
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

	const tempLink = Links.build(data);

	try {
		await tempLink.validate({skip: ["url"]});

		const duplicateLinks = await Links.findAll({
			attributes: ["url"],
			where: {
				url: {[Op.in]: urls}
			}
		});

		const uniqueURLs = [];
		const duplicateURLs = [];
		const invalidURLs = [];
		const linkDataArray = [];

		for (const url of urls) {
			tempLink.set("url", url);
			try {
				await tempLink.validate({fields: ["url"]});
			} catch {
				invalidURLs.push(url);
				continue;
			}

			if (!duplicateLinks.some(link => link.url == url) && !uniqueURLs.includes(url)) {
				uniqueURLs.push(url);
				linkDataArray.push({
					...data,
					url,
					folderId: folder?.folderId || data.folderId || null,
					categoryId: category?.categoryId || data.categoryId || null
				});
			} else {
				duplicateURLs.push(url);
			}
		}

		const links = await Links.bulkCreate(linkDataArray);

		await LinksTags.bulkCreate(
			tags.map(tag => {
				return links.map(link => {
					return {linkId: link.linkId, tagId: tag.tagId};
				});
			})
				.flat()
		);

		for (const link of links) {
			link.folder = folder;
			link.category = category;
			link.tags = tags;
		}

		return {
			data: {
				uniqueLinkData: links,
				uniqueURLs,
				duplicateURLs,
				invalidURLs
			}
		};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function addLinksBatch(data) {
	const urls = [];
	const folderNames = [];
	const categoryNames = [];
	const tagNames = [];

	for (const link of data) {
		urls.push(link.url);

		if (link.folder) {
			folderNames.push(link.folder);
		}
		if (link.category) {
			categoryNames.push(link.category);
		}
		if (Array.isArray(link.tags)) {
			tagNames.push(...link.tags);
		}
	}

	const folderRes = await getOrAddFolders(folderNames);
	if (folderRes.error) {
		return folderRes;
	}
	const folders = folderRes.data;

	const categoryRes = await getOrAddCategories(categoryNames);
	if (categoryRes.error) {
		return categoryRes;
	}
	const categories = categoryRes.data;

	const tagRes = await getOrAddTags(tagNames);
	if (tagRes.error) {
		return tagRes;
	}
	const tags = tagRes.data;

	const uniqueURLs = new Set();
	const results = [];

	try {
		const duplicateLinks = await Links.findAll({
			attributes: ["url"],
			where: {
				url: {[Op.in]: urls}
			}
		});

		for (const linkData of data) {
			const url = linkData.url;

			if (duplicateLinks.some(link => link.url == url) || uniqueURLs.has(url)) {
				results.push({url, status: "duplicate"});
				continue;
			}

			if (linkData.tags && !Array.isArray(linkData.tags)) {
				results.push({
					url,
					status: "error",
					error: "Property \"tags\" must be an array"
				});
				continue;
			}

			const linkFolder = folders.find(folder => folder.name == linkData.folder) || null;
			const linkCategory = categories.find(category => category.name == linkData.category) || null;
			try {
				const link = await Links.create({
					...linkData,
					folderId: linkFolder?.folderId || linkData.folderId || null,
					categoryId: linkCategory?.categoryId || linkData.categoryId || null
				});

				const linkTagNames = linkData.tags || [];
				const linkTags = tags.filter(tag => linkTagNames.includes(tag.name));

				await LinksTags.bulkCreate(
					linkTags.map(tag => {
						return {
							linkId: link.linkId,
							tagId: tag.tagId
						};
					})
				);

				link.folder = linkFolder;
				link.category = linkCategory;
				link.tags = linkTags;

				uniqueURLs.add(url);

				results.push({
					url,
					status: "success",
					data: link
				});
			} catch (err) {
				results.push({
					url: url || null,
					status: "error",
					error: errorToDbResult(err).error
				});
			}
		}

		return {data: results};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getLinks(options) {
	const parseRes = parseQueryParams(options, Links);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	let linkPromise;
	if (parseRes.data.order[0].length > 2) {
		linkPromise = (async () => {
			const linksWithIds = await Links.findAll(
				mergeOptions([
					parseRes.data,
					{attributes: ["linkId"]}
				])
			);

			const unsortedLinks = await Links.findAll({
				where: {
					linkId: {
						[Op.in]: linksWithIds.map(link => link.linkId)
					}
				},
				include: [Folders, Categories, Tags]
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
					include: [
						{model: Folders},
						{model: Categories},
						{model: Tags}
					]
				}
			])
		);
	}

	try {
		const [results, count] = await Promise.all([linkPromise, Links.count()]);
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
			include: [
				Folders,
				Categories,
				Tags,
				{model: Links, as: "parentLink"}
			]
		});
		if (!link) {
			return {error: "Link not found", status: 404};
		}
		return {data: link};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getRandomLink() {
	try {
		const link = await Links.findOne({
			order: [fn("RANDOM")],
			include: [Folders, Categories, Tags]
		});
		if (!link) {
			return {error: "No links found", status: 404};
		}
		return {data: link};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function searchLinks(query, options) {
	const {searchOptions, defaultFilterWords} = parseSearchQuery(query, Links);
	if (
		Object.keys(searchOptions.where).length == 0 &&
		!searchOptions.where[Op.and] &&
		!searchOptions.include?.some(option => option.where) &&
		defaultFilterWords.length == 0
	) {
		return {data: {results: [], count: 0}};
	}

	const parseRes = parseQueryParams(options, Links);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	let linkPromise;
	if (parseRes.data.order[0].length > 2) {
		linkPromise = (async () => {
			const linksWithIds = await Links.findAll(
				mergeOptions([
					searchOptions,
					parseRes.data,
					{
						attributes: ["linkId"],
						where: {
							url: {
								[Op.iLike]: `%${defaultFilterWords.join("_")}%`
							}
						}
					}
				])
			);

			const unsortedLinks = await Links.findAll({
				where: {
					linkId: {
						[Op.in]: linksWithIds.map(link => link.linkId)
					}
				},
				include: [Folders, Categories, Tags]
			});

			return linksWithIds.map(link => {
				return unsortedLinks.find(link2 => link2.linkId == link.linkId);
			});
		})();
	} else {
		linkPromise = Links.findAll(
			mergeOptions([
				searchOptions,
				parseRes.data,
				{
					where: {
						url: {
							[Op.iLike]: `%${defaultFilterWords.join("_")}%`
						}
					},
					include: [
						{model: Folders},
						{model: Categories},
						{model: Tags}
					]
				}
			])
		);
	}

	try {
		const [results, count] = await Promise.all([
			linkPromise,
			Links.count(
				mergeOptions([
					searchOptions,
					{
						where: {
							url: {
								[Op.iLike]: `%${defaultFilterWords.join("_")}%`
							}
						},
						distinct: true
					}
				])
			)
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

		if (data.category) {
			const categoryRes = await getOrAddCategory(data.category);
			if (categoryRes.error) {
				return categoryRes;
			}
			link.categoryId = categoryRes.data.categoryId;
		} else if (data.category === null) {
			link.categoryId = null;
		}

		for (const key in data) {
			if (key != "folder" && key != "category" && key != "tags") {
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

export async function updateLinks(ids, data) {
	if (!Array.isArray(ids)) {
		return {error: "IDs must be an array", status: 400};
	}

	delete data.url;

	const parsedData = {...data};

	if (data.folder) {
		const folderRes = await getOrAddFolder(data.folder);
		if (folderRes.error) {
			return folderRes;
		}
		parsedData.folderId = folderRes.data.folderId;
	} else if (data.folder === null) {
		parsedData.folderId = null;
	}

	if (data.category) {
		const categoryRes = await getOrAddCategory(data.category);
		if (categoryRes.error) {
			return categoryRes;
		}
		parsedData.categoryId = categoryRes.data.categoryId;
	} else if (data.category === null) {
		parsedData.categoryId = null;
	}

	const tempLink = Links.build(parsedData);
	if (!tempLink.changed()) {
		return {error: "Invalid field name(s)", status: 400};
	}

	try {
		await tempLink.validate({skip: ["url"]});

		const parsedIds = ids.map(id => parseInt(id)).filter(id => !isNaN(id));
		const [updatedCount] = await Links.update(parsedData, {
			where: {
				linkId: {[Op.in]: parsedIds}
			}
		});

		return {
			data: {
				successes: updatedCount,
				failures: ids.length - updatedCount
			}
		};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function updateLinksBatch(data) {
	const results = [];
	for (const linkData of data) {
		if (!linkData.id) {
			results.push({
				id: null,
				status: "error",
				error: "Missing property \"id\""
			});
			continue;
		}

		const id = parseInt(linkData.id);
		if (isNaN(id)) {
			results.push({
				id: linkData.id,
				status: "error",
				error: "Invalid ID"
			});
			continue;
		}

		if (!linkData.data) {
			results.push({
				id,
				status: "error",
				error: "Missing property \"data\""
			});
			continue;
		}

		try {
			const tempLink = Links.build(linkData.data);
			if (!tempLink.changed()) {
				results.push({
					id,
					status: "error",
					error: "Invalid field name(s)"
				});
				continue;
			}

			await tempLink.validate({skip: ["url"]});

			const [updatedCount] = await Links.update(linkData.data, {where: {linkId: id}});
			if (updatedCount > 0) {
				results.push({id, status: "success"});
			} else {
				results.push({
					id,
					status: "error",
					error: "Link not found"
				});
			}
		} catch (err) {
			results.push({
				id,
				status: "error",
				error: errorToDbResult(err).error
			});
		}
	}

	return {data: results};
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

export async function deleteLinks(ids) {
	if (!Array.isArray(ids)) {
		return {error: "IDs must be an array", status: 400};
	}

	const parsedIds = ids.map(id => parseInt(id)).filter(id => !isNaN(id));
	try {
		const deletedCount = await Links.destroy({
			where: {
				linkId: {[Op.in]: parsedIds}
			}
		});
		return {
			data: {
				successes: deletedCount,
				failures: ids.length - deletedCount
			}
		};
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

export async function addLinksFromClient(urls, data) {
	const dbRes = await addLinks(urls, data);
	if (dbRes.error) {
		return dbRes;
	}

	return {
		data: {
			...dbRes.data,
			uniqueLinkData: dbRes.data.uniqueLinkData.map(link => link.toJSON())
		}
	};
}

export async function getRandomLinkFromClient() {
	const dbRes = await getRandomLink();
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
			category: dbRes.data.category,
			tags: dbRes.data.tags
		}
	};
}

export async function addLinksFromAPI(urls, data) {
	const dbRes = await addLinks(urls, data);
	if (dbRes.error) {
		return dbRes;
	}

	return {
		data: {
			...dbRes.data,
			uniqueLinkData: dbRes.data.uniqueLinkData.map(link => {
				return {
					...link.toJSON(),
					folder: link.folder,
					category: link.category,
					tags: link.tags
				};
			})
		}
	};
}

export async function addLinksBatchFromAPI(data) {
	const dbRes = await addLinksBatch(data);
	if (dbRes.error) {
		return dbRes;
	}

	return {
		data: dbRes.data.map(result => {
			if (result.data) {
				return {
					...result,
					data: {
						...result.data.toJSON(),
						folder: result.data.folder,
						category: result.data.category,
						tags: result.data.tags
					}
				};
			}
			return result;
		})
	};
}
