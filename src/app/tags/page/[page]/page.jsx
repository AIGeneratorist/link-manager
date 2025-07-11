import Link from "next/link";
import Paginator from "@/components/paginator.jsx";
import ViewOptions from "@/components/view-options.jsx";
import TagListItem from "../../tag-list-item.jsx";

const sorts = [
	{name: "Name (A-Z)", value: "nameAsc"},
	{name: "Name (Z-A)", value: "nameDesc"},
	{name: "Newest", value: "createdAtDesc"},
	{name: "Oldest", value: "createdAtAsc"}
];

async function getTags(page, {sort = "createdAtDesc", limit = 25}) {
	const res = await fetch(`http://localhost:3000/api/links/tags?page=${page}&sort=${sort}&limit=${limit}`);
	if (!res.ok) {
		throw new Error("Failed to fetch tags");
	}
	return res.json();
}

export default async function TagsPageView({params, searchParams}) {
	const {page} = await params;
	const {sort, limit} = await searchParams;

	const parsedPage = parseInt(page);
	const parsedLimit = limit && parseInt(limit);

	const res = await getTags(parsedPage, {sort, limit: parsedLimit});
	const tags = res.results;
	const count = res.count;

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>Tags</h1>
			<ul className="tag-list">
				{tags.map(tag => (
					<TagListItem tag={tag} key={tag.tagId} />
				))}
			</ul>
			<Paginator page={parsedPage} count={count} limit={parsedLimit} prefix="/tags" />

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={parsedLimit} prefix="/tags" />
		</>
	);
}
