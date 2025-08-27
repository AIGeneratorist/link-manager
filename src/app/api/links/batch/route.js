import {addLinksBatchFromAPI, updateLinksBatch} from "@/db/links.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const POST = async req => {
	let data;
	try {
		data = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	if (!Array.isArray(data)) {
		return Response.json({error: "Request body must be an array"}, {status: 400});
	}
	if (data.length == 0) {
		return Response.json({error: "Request body cannot be empty"}, {status: 400});
	}

	const dbRes = await addLinksBatchFromAPI(data);
	return dbResultToResponse(dbRes);
};

export const PATCH = async req => {
	let data;
	try {
		data = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	if (!Array.isArray(data)) {
		return Response.json({error: "Request body must be an array"}, {status: 400});
	}
	if (data.length == 0) {
		return Response.json({error: "Request body cannot be empty"}, {status: 400});
	}

	const dbRes = await updateLinksBatch(data);
	return dbResultToResponse(dbRes);
};
