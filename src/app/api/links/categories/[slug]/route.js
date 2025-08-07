import {deleteCategory, getCategory} from "@/db/categories.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const GET = async (req, {params}) => {
	const {slug} = await params;
	const dbRes = await getCategory(slug, {
		page: req.nextUrl.searchParams.get("page"),
		limit: req.nextUrl.searchParams.get("limit"),
		sort: req.nextUrl.searchParams.get("sort")
	});
	return dbResultToResponse(dbRes);
};

export const DELETE = async (req, {params}) => {
	const {slug} = await params;
	const dbRes = await deleteCategory(slug);
	return dbResultToResponse(dbRes);
};
