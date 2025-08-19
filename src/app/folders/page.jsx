import Link from "next/link";
import ErrorFallback from "@/components/error-fallback.jsx";
import {getFolders} from "@/db/folders.js";
import FolderListItem from "./folder-list-item.jsx";

export default async function Folders() {
	const dbRes = await getFolders();
	if (dbRes.error) {
		return (
			<>
				<div><Link href="/">&larr; Back</Link></div>
				<h1>Folders</h1>
				<ErrorFallback message={`Failed to fetch folders: ${dbRes.error}`} />
			</>
		);
	}

	const folders = dbRes.data;

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>Folders</h1>
			<ul className="folder-list">
				{folders.map(folder => (
					<FolderListItem folder={folder} key={folder.folderId} />
				))}
			</ul>
		</>
	);
}
