import Link from "next/link";
import ErrorFallback from "@/components/error-fallback.jsx";
import Paginator from "@/components/paginator.jsx";
import ViewOptions from "@/components/view-options.jsx";
import {getTag} from "@/db/tags.js";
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

export default async function TagPageView({params, searchParams}) {
	const {slug, page} = await params;
	const {sort = "linkIdDesc", limit} = await searchParams;

	const parsedPage = parseInt(page);
	const parsedLimit = limit && parseInt(limit);
	const prefix = `/tag/${slug}`;

	const dbRes = await getTag(slug, {page: parsedPage, sort, limit: parsedLimit});
	if (dbRes.error) {
		return (
			<>
				<div><Link href="/tags">&larr; Back</Link></div>
				<h1>View Tag</h1>
				<ErrorFallback message={`Failed to fetch tag: ${dbRes.error}`} />
			</>
		);
	}

	const tag = dbRes.data.tag;
	const links = dbRes.data.results;
	const count = dbRes.data.count;

	return (
		<>
			<div><Link href="/tags">&larr; Back</Link></div>

			<h1>Tag: {tag.name}</h1>

			<p>ID: {tag.tagId}</p>
			<p>Slug: {tag.slug}</p>

			<h2>Links</h2>
			<ul className="link-list">
				{links.map(link => (
					<LinkListItem link={link} key={link.linkId} />
				))}
			</ul>
			<Paginator page={parsedPage} count={count} limit={parsedLimit} prefix={prefix} />

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={parsedLimit} prefix={prefix} />
		</>
	);
}
