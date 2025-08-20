import {getRandomLink} from "@/db/links.js";
import {dbResultToResponse} from "@/utils/utils.js";

export const GET = async () => {
	const dbRes = await getRandomLink();
	return dbResultToResponse(dbRes);
};
