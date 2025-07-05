import {literal} from "sequelize";
import {Links, LinksTags, Tags} from "@/db/db.js";
import {errorToResponse, parseQueryParams} from "@/utils/utils.js";

export const GET = async (req, {params}) => {
	const {slug} = await params;

	const parseRes = parseQueryParams(req, Links);
	if (parseRes.error) {
		return Response.json(parseRes, {status: 400});
	}

	try {
		const tag = await Tags.findOne({where: {slug}});
		if (!tag) {
			return Response.json({error: "Tag not found"}, {status: 404});
		}

		const [results, count] = await Promise.all([
			Links.findAll({
				...parseRes.data,
				where: literal(`
					EXISTS (
						SELECT 1 FROM links_tags
						WHERE links_tags.link_id = links.link_id AND links_tags.tag_id = ${tag.tagId}
					)
				`),
				include: Tags
			}),
			LinksTags.count({
				where: {tagId: tag.tagId}
			})
		]);

		return Response.json({tag, results, count});
	} catch (err) {
		return errorToResponse(err);
	}
};

export const DELETE = async (req, {params}) => {
	const {slug} = await params;
	try {
		const deletedCount = await Tags.destroy({where: {slug}});
		if (deletedCount == 0) {
			return Response.json({error: "Tag not found"}, {status: 404});
		}
		return new Response();
	} catch (err) {
		return errorToResponse(err);
	}
};
