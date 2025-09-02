import Link from "next/link";
import ErrorFallback from "@/components/error-fallback.jsx";
import ViewOptions from "@/components/view-options.jsx";
import {getFolders} from "@/db/folders.js";
import FolderListItem from "./folder-list-item.jsx";

const sorts = [
	{name: "Name (A-Z)", value: "nameAsc"},
	{name: "Name (Z-A)", value: "nameDesc"},
	{name: "Newest", value: "folderIdDesc"},
	{name: "Oldest", value: "folderIdAsc"},
	{name: "Slug (A-Z)", value: "slugAsc"},
	{name: "Slug (Z-A)", value: "slugDesc"}
];

export default async function Folders({searchParams}) {
	const {sort = "nameAsc"} = await searchParams;

	const dbRes = await getFolders({sort, limit: null});
	let dbOutput;
	if (dbRes.error) {
		dbOutput = <ErrorFallback message={`Failed to fetch folders: ${dbRes.error}`} />;
	} else {
		const folders = dbRes.data;
		dbOutput = (
			<ul className="folder-list">
				{folders.map(folder => (
					<FolderListItem folder={folder} key={folder.folderId} />
				))}
			</ul>
		);
	}

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>Folders</h1>
			{dbOutput}

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={null} prefix="/folders" />
		</>
	);
}
