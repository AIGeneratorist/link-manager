import {getFolders, getOrAddFolder} from "@/db/folders.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const GET = async req => {
	const dbRes = await getFolders({
		sort: req.nextUrl.searchParams.get("sort")
	});
	return dbResultToResponse(dbRes);
};

export const POST = async req => {
	let body;
	try {
		body = await req.json();
	} catch (err) {
		return Response.json({error: `Invalid request body: ${err}`}, {status: 400});
	}

	const dbRes = await getOrAddFolder(body.name);
	return dbResultToResponse(dbRes);
};
