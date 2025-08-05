import {deleteFolder, getFolder} from "@/db/folders.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const GET = async (req, {params}) => {
	const {slug} = await params;
	const dbRes = await getFolder(slug, {
		page: req.nextUrl.searchParams.get("page"),
		limit: req.nextUrl.searchParams.get("limit"),
		sort: req.nextUrl.searchParams.get("sort")
	});
	return dbResultToResponse(dbRes);
};

export const DELETE = async (req, {params}) => {
	const {slug} = await params;
	const dbRes = await deleteFolder(slug);
	return dbResultToResponse(dbRes);
};
