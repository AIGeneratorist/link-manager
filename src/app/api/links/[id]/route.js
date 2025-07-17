import {deleteLink, getLink, updateLink} from "@/db/links.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const GET = async (req, {params}) => {
	const {id} = await params;
	const dbRes = await getLink(id);
	return dbResultToResponse(dbRes);
};

export const PATCH = async (req, {params}) => {
	const {id} = await params;

	let body;
	try {
		body = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	const dbRes = await updateLink(id, body);
	return dbResultToResponse(dbRes);
};

export const DELETE = async (req, {params}) => {
	const {id} = await params;
	const dbRes = await deleteLink(id);
	return dbResultToResponse(dbRes);
};
