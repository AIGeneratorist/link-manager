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
	{name: "Oldest", value: "createdAtAsc"},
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

			<p>
				You can view folders <Link href="/folders">here</Link> and
				tags <Link href="/tags">here</Link>.
			</p>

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
