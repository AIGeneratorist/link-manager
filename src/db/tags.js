"use server";

import {literal, Op} from "sequelize";
import {Categories, Folders, Links, LinksTags, Tags} from "@/db/db.js";
import {convertToSlug, errorToDbResult, mergeOptions, parseQueryParams} from "@/utils/utils.js";

export async function getOrAddTags(tags) {
	if (!Array.isArray(tags)) {
		return {error: "Tags must be an array", status: 400};
	}

	const tagSet = new Set(tags);
	tagSet.delete("");

	const parsedInputTagNames = [...tagSet];

	try {
		const existingTags = await Tags.findAll({
			where: {
				name: {[Op.in]: parsedInputTagNames}
			}
		});
		const uniqueTagNames = parsedInputTagNames.filter(tagName => {
			return !existingTags.some(et => et.name == tagName);
		});
		const tagData = uniqueTagNames.map(tagName => {
			return {
				name: tagName,
				slug: convertToSlug(tagName) || "tag"
			};
		});

		const tagsWithExistingSlugs = await Tags.findAll({
			where: {
				slug: {[Op.in]: tagData.map(td => td.slug)}
			}
		});
		const existingSlugs = tagsWithExistingSlugs.map(tag => tag.slug);

		let slugNum = Date.now();
		for (const td of tagData) {
			if (existingSlugs.includes(td.slug)) {
				td.slug += "-" + slugNum++;
			}
			existingSlugs.push(td.slug);
		}

		const newTags = await Tags.bulkCreate(tagData);

		return {
			data: [...existingTags, ...newTags]
		};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getTags(options) {
	const parseRes = parseQueryParams(options, Tags);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	try {
		const [results, count] = await Promise.all([
			Tags.findAll(parseRes.data),
			Tags.count()
		]);
		return {data: {results, count}};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getTag(slug, options) {
	const parseRes = parseQueryParams(options, Links);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	try {
		const tag = await Tags.findOne({where: {slug}});
		if (!tag) {
			return {error: "Tag not found", status: 404};
		}

		let linkPromise;
		if (parseRes.data.order[0].length > 2) {
			linkPromise = (async () => {
				const linksWithIds = await Links.findAll(
					mergeOptions([
						parseRes.data,
						{
							attributes: ["linkId"],
							where: literal(`
								EXISTS (
									SELECT 1 FROM links_tags
									WHERE links_tags.link_id = links.link_id AND links_tags.tag_id = ${tag.tagId}
								)
							`)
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
					parseRes.data,
					{
						where: literal(`
							EXISTS (
								SELECT 1 FROM links_tags
								WHERE links_tags.link_id = links.link_id AND links_tags.tag_id = ${tag.tagId}
							)
						`),
						include: [
							{model: Folders},
							{model: Categories},
							{model: Tags}
						]
					}
				])
			);
		}

		const [results, count] = await Promise.all([
			linkPromise,
			LinksTags.count({
				where: {tagId: tag.tagId}
			})
		]);

		return {data: {tag, results, count}};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function deleteTag(slug) {
	try {
		const deletedCount = await Tags.destroy({where: {slug}});
		if (deletedCount == 0) {
			return {error: "Tag not found", status: 404};
		}
		return {error: null};
	} catch (err) {
		return errorToDbResult(err);
	}
}
