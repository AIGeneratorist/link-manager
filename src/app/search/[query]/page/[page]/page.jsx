import Link from "next/link";
import ErrorFallback from "@/components/error-fallback.jsx";
import Paginator from "@/components/paginator.jsx";
import SearchBox from "@/components/search-box.jsx";
import ViewOptions from "@/components/view-options.jsx";
import {searchLinks} from "@/db/links.js";
import LinkListItem from "../../../../link-list-item.jsx";

const sorts = [
	{name: "URL (A-Z)", value: "urlAsc"},
	{name: "URL (Z-A)", value: "urlDesc"},
	{name: "Newest", value: "linkIdDesc"},
	{name: "Oldest", value: "linkIdAsc"},
	{name: "Title (A-Z)", value: "titleAsc"},
	{name: "Title (Z-A)", value: "titleDesc"},
	{name: "Folder (A-Z)", value: "folderAsc"},
	{name: "Folder (Z-A)", value: "folderDesc"},
	{name: "Category (A-Z)", value: "categoryAsc"},
	{name: "Category (Z-A)", value: "categoryDesc"},
	{name: "Type (A-Z)", value: "typeAsc"},
	{name: "Type (Z-A)", value: "typeDesc"},
	{name: "Found Date (Latest)", value: "foundAtDesc"},
	{name: "Found Date (Earliest)", value: "foundAtAsc"},
	{name: "Read Date (Latest)", value: "readAtDesc"},
	{name: "Read Date (Earliest)", value: "readAtAsc"},
	{name: "Priority (Highest)", value: "priorityDesc"},
	{name: "Priority (Lowest)", value: "priorityAsc"}
];

export default async function LinkSearchPageView({params, searchParams}) {
	const {query, page} = await params;
	const {sort = "linkIdDesc", limit} = await searchParams;

	const parsedQuery = decodeURIComponent(query);
	const parsedPage = parseInt(page);
	const parsedLimit = limit && parseInt(limit);
	const prefix = `/search/${query}`;

	const dbRes = await searchLinks(parsedQuery, {page: parsedPage, sort, limit: parsedLimit});
	let dbOutput;
	if (dbRes.error) {
		dbOutput = <ErrorFallback message={`Failed to search links: ${dbRes.error}`} />;
	} else {
		const links = dbRes.data.results;
		const count = dbRes.data.count;
		dbOutput = (
			<>
				<ul className="link-list">
					{links.map(link => (
						<LinkListItem link={link} key={link.linkId} />
					))}
				</ul>
				<Paginator page={parsedPage} count={count} limit={parsedLimit} prefix={prefix} />
			</>
		);
	}

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>Search: {parsedQuery}</h1>
			<SearchBox query={parsedQuery} />

			{dbOutput}

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={parsedLimit} prefix={prefix} />
		</>
	);
}
