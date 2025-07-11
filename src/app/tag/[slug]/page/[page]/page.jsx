import Link from "next/link";
import Paginator from "@/components/paginator.jsx";
import ViewOptions from "@/components/view-options.jsx";
import LinkListItem from "../../../../link-list-item.jsx";

const sorts = [
	{name: "URL (A-Z)", value: "urlAsc"},
	{name: "URL (Z-A)", value: "urlDesc"},
	{name: "Newest", value: "createdAtDesc"},
	{name: "Oldest", value: "createdAtAsc"}
];

async function getTag(slug, page, {sort = "createdAtDesc", limit = 25}) {
	const res = await fetch(`http://localhost:3000/api/links/tags/${slug}` +
		`?page=${page}&sort=${sort}&limit=${limit}`);
	if (!res.ok) {
		throw new Error("Failed to fetch tag");
	}
	return res.json();
}

export default async function TagPageView({params, searchParams}) {
	const {slug, page} = await params;
	const {sort, limit} = await searchParams;

	const parsedPage = parseInt(page);
	const parsedLimit = limit && parseInt(limit);
	const prefix = `/tag/${slug}`;

	const res = await getTag(slug, parsedPage, {sort, limit: parsedLimit});
	const tag = res.tag;
	const links = res.results;
	const count = res.count;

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
