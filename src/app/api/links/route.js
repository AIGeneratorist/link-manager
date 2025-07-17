import {addLinkFromAPI, getLinks} from "@/db/links.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const GET = async req => {
	const dbRes = await getLinks({
		page: req.nextUrl.searchParams.get("page"),
		limit: req.nextUrl.searchParams.get("limit"),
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

	const dbRes = await addLinkFromAPI(body);
	return dbResultToResponse(dbRes);
};
