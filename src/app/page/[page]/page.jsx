import Link from "next/link";
import Paginator from "@/components/paginator.jsx";
import SearchBox from "@/components/search-box.jsx";
import ViewOptions from "@/components/view-options.jsx";
import {getLinks} from "@/db/links.js";
import LinkAddForm from "../../link-add-form.jsx";
import LinkListItem from "../../link-list-item.jsx";

const sorts = [
	{name: "URL (A-Z)", value: "urlAsc"},
	{name: "URL (Z-A)", value: "urlDesc"},
	{name: "Newest", value: "createdAtDesc"},
	{name: "Oldest", value: "createdAtAsc"}
];

export default async function LinksPageView({params, searchParams}) {
	const {page} = await params;
	const {sort, limit} = await searchParams;

	const parsedPage = parseInt(page);
	const parsedLimit = limit && parseInt(limit);

	const dbRes = await getLinks({page: parsedPage, sort, limit: parsedLimit});
	if (dbRes.error) {
		throw new Error("Failed to fetch links");
	}

	const links = dbRes.data.results;
	const count = dbRes.data.count;

	return (
		<>
			<h1>Link Manager</h1>
			<SearchBox />

			<p>You can view tags <Link href="/tags">here</Link>.</p>

			<ul className="link-list">
				{links.map(link => (
					<LinkListItem link={link} key={link.linkId} />
				))}
			</ul>
			<Paginator page={parsedPage} count={count} limit={parsedLimit} prefix="/" />

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={parsedLimit} prefix="/" />

			<h2>Add New Link</h2>
			<LinkAddForm />
		</>
	);
}
