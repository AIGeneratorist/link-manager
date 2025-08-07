import {getCategories, getOrAddCategory} from "@/db/categories.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const GET = async () => {
	const dbRes = await getCategories();
	return dbResultToResponse(dbRes);
};

export const POST = async req => {
	let body;
	try {
		body = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	const dbRes = await getOrAddCategory(body.name);
	return dbResultToResponse(dbRes);
};
