import Sequelize from "sequelize";
import {Links, Tags} from "@/db/db.js";
import {errorToResponse, parseQueryParams, parseSearchQuery} from "@/utils/utils.js";

export const GET = async (req, {params}) => {
	const {query} = await params;
	const {filters, defaultFilterWords} = parseSearchQuery(query, Links);
	if (Object.keys(filters).length == 0 && defaultFilterWords.length == 0) {
		return Response.json({results: [], count: 0});
	}

	const parseRes = parseQueryParams(req, Links);
	if (parseRes.error) {
		return Response.json(parseRes, {status: 400});
	}

	const whereOptions = {
		...filters,
		url: {
			[Sequelize.Op.iLike]: `%${defaultFilterWords.join("_")}%`
		}
	};

	try {
		const [results, count] = await Promise.all([
			Links.findAll({
				...parseRes.data,
				where: whereOptions,
				include: Tags
			}),
			Links.count({where: whereOptions})
		]);
		return Response.json({results, count});
	} catch (err) {
		return errorToResponse(err);
	}
};
