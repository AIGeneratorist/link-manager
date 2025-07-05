import {Tags} from "@/db/db.js";
import {errorToResponse, parseQueryParams} from "@/utils/utils.js";

export const GET = async req => {
	const parseRes = parseQueryParams(req, Tags);
	if (parseRes.error) {
		return Response.json(parseRes, {status: 400});
	}

	try {
		const {rows, count} = await Tags.findAndCountAll(parseRes.data);
		return Response.json({results: rows, count});
	} catch (err) {
		return errorToResponse(err);
	}
};
