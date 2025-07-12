import Sequelize from "sequelize";
import {Links, Tags} from "@/db/db.js";
import {errorToResponse, parseQueryParams} from "@/utils/utils.js";

function parseSearchQuery(query, model) {
	const attributes = model.getAttributes();

	const filters = {};
	const defaultFilterWords = [];

	const queryRegex = /(\w+):(?:"(.+?)"|(\S+))|(\S+)/g;
	let match;
	while (match = queryRegex.exec(query)) { // eslint-disable-line no-cond-assign
		const operator = match[1];
		if (operator) {
			const foundAttribute = attributes[operator];
			if (foundAttribute) {
				if (match[3] == "null") {
					filters[operator] = {[Sequelize.Op.is]: null};
				} else {
					const keywords = match[2] || match[3];
					if (foundAttribute.type instanceof Sequelize.BOOLEAN) {
						filters[operator] = !(["0", "false", "no"].includes(keywords.toLowerCase()));
					} else if (foundAttribute.type instanceof Sequelize.DATE) {
						filters[operator] = new Date(keywords);
					} else if (foundAttribute.type instanceof Sequelize.INTEGER) {
						filters[operator] = parseInt(keywords);
					} else if (
						foundAttribute.type instanceof Sequelize.STRING ||
						foundAttribute.type instanceof Sequelize.TEXT
					) {
						filters[operator] = {
							[Sequelize.Op.iLike]: `%${keywords.replace(/([%_])/g, "\\$1")}%`
						};
					}
				}
			}
		} else {
			defaultFilterWords.push(match[4].replace(/([%_])/g, "\\$1"));
		}
	}

	return {filters, defaultFilterWords};
}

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
