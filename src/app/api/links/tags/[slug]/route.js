import {deleteTag, getTag} from "@/db/tags.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const GET = async (req, {params}) => {
	const {slug} = await params;
	const dbRes = await getTag(slug, {
		page: req.nextUrl.searchParams.get("page"),
		limit: req.nextUrl.searchParams.get("limit"),
		sort: req.nextUrl.searchParams.get("sort")
	});
	return dbResultToResponse(dbRes);
};

export const DELETE = async (req, {params}) => {
	const {slug} = await params;
	const dbRes = await deleteTag(slug);
	return dbResultToResponse(dbRes);
};
