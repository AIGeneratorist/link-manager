import {Op} from "sequelize";
import {Links, LinksTags, Tags} from "@/db/db.js";
import {convertToSlug, errorToResponse, parseQueryParams} from "@/utils/utils.js";

export const GET = async req => {
	const parseRes = parseQueryParams(req, Links);
	if (parseRes.error) {
		return Response.json(parseRes, {status: 400});
	}

	try {
		const [results, count] = await Promise.all([
			Links.findAll({...parseRes.data, include: Tags}),
			Links.count()
		]);
		return Response.json({results, count});
	} catch (err) {
		return errorToResponse(err);
	}
};

export const POST = async req => {
	try {
		const body = await req.json();

		let tags;
		if (body.tags) {
			if (!Array.isArray(body.tags)) {
				return Response.json({error: "Tags must be an array"}, {status: 400});
			}

			const tagSet = new Set(body.tags);
			tagSet.delete("");

			const parsedInputTagNames = [...tagSet];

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

			tags = [...existingTags, ...newTags];
		} else {
			tags = [];
		}

		const link = await Links.create(body);

		await LinksTags.bulkCreate(
			tags.map(tag => {
				return {linkId: link.linkId, tagId: tag.tagId};
			})
		);

		return Response.json({...link.toJSON(), tags});
	} catch (err) {
		return errorToResponse(err);
	}
};
