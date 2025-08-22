import {addLinksFromAPI, deleteLinks, updateLinks} from "@/db/links.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const POST = async req => {
	let body;
	try {
		body = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	const {urls, data = {}} = body;
	if (!urls) {
		return Response.json({error: "Missing property \"urls\""}, {status: 400});
	}
	if (!Array.isArray(urls)) {
		return Response.json({error: "Property \"urls\" must be an array"}, {status: 400});
	}
	if (urls.length == 0) {
		return Response.json({error: "Property \"urls\" cannot be empty"}, {status: 400});
	}

	const dbRes = await addLinksFromAPI(urls, data);
	return dbResultToResponse(dbRes);
};

export const PATCH = async req => {
	let body;
	try {
		body = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	const {ids, data} = body;
	if (!ids) {
		return Response.json({error: "Missing property \"ids\""}, {status: 400});
	}
	if (!Array.isArray(ids)) {
		return Response.json({error: "Property \"ids\" must be an array"}, {status: 400});
	}
	if (ids.length == 0) {
		return Response.json({error: "Property \"ids\" cannot be empty"}, {status: 400});
	}

	if (!data) {
		return Response.json({error: "Missing property \"data\""}, {status: 400});
	}

	const dbRes = await updateLinks(ids, data);
	return dbResultToResponse(dbRes);
};

export const DELETE = async req => {
	let ids;
	try {
		ids = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	if (!Array.isArray(ids)) {
		return Response.json({error: "Request body must be an array"}, {status: 400});
	}
	if (ids.length == 0) {
		return Response.json({error: "Request body cannot be empty"}, {status: 400});
	}

	const dbRes = await deleteLinks(ids);
	return dbResultToResponse(dbRes);
};
