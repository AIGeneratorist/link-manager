import Link from "next/link";
import ErrorFallback from "@/components/error-fallback.jsx";
import Paginator from "@/components/paginator.jsx";
import ViewOptions from "@/components/view-options.jsx";
import {getTags} from "@/db/tags.js";
import TagListItem from "../../tag-list-item.jsx";

const sorts = [
	{name: "Name (A-Z)", value: "nameAsc"},
	{name: "Name (Z-A)", value: "nameDesc"},
	{name: "Newest", value: "tagIdDesc"},
	{name: "Oldest", value: "tagIdAsc"},
	{name: "Slug (A-Z)", value: "slugAsc"},
	{name: "Slug (Z-A)", value: "slugDesc"},
	{name: "Most Used", value: "linkCount"},
	{name: "Recently Used", value: "recentlyUsed"}
];

export default async function TagsPageView({params, searchParams}) {
	const {page} = await params;
	const {sort = "tagIdDesc", limit} = await searchParams;

	const parsedPage = parseInt(page);
	const parsedLimit = limit && parseInt(limit);

	const dbRes = await getTags({page: parsedPage, sort, limit: parsedLimit});
	let dbOutput;
	if (dbRes.error) {
		dbOutput = <ErrorFallback message={`Failed to fetch tags: ${dbRes.error}`} />;
	} else {
		const tags = dbRes.data.results;
		const count = dbRes.data.count;
		dbOutput = (
			<>
				<ul className="tag-list">
					{tags.map(tag => (
						<TagListItem tag={tag} key={tag.tagId} />
					))}
				</ul>
				<Paginator page={parsedPage} count={count} limit={parsedLimit} prefix="/tags" />
			</>
		);
	}

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>Tags</h1>
			{dbOutput}

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={parsedLimit} prefix="/tags" />
		</>
	);
}
