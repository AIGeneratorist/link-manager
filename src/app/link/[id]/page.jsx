import Link from "next/link";
import {Fragment} from "react";
import ErrorFallback from "@/components/error-fallback.jsx";
import {getLink} from "@/db/links.js";
import LinkDeleteContainer from "./link-delete-container.jsx";
import LinkEditContainer from "./link-edit-container.jsx";

const priorities = [null, "Very Low", "Low", "Medium", "High", "Very High"];

export default async function LinkView({params}) {
	const {id} = await params;

	const dbRes = await getLink(id);
	if (dbRes.error) {
		return (
			<>
				<div><Link href="/">&larr; Back</Link></div>
				<h1>View Link</h1>
				<ErrorFallback message={`Failed to fetch link: ${dbRes.error}`} />
			</>
		);
	}

	// The DB object cannot be sent directly to the client, so transforming is required
	const link = dbRes.data.toJSON();

	const tagOutput = link.tags.length > 0 ?
		link.tags.map((tag, i) => {
			const prefix = i > 0 ? ", " : "";
			return (
				<Fragment key={tag.tagId}>
					{prefix}
					<Link href={`/tag/${tag.slug}`}>{tag.name}</Link>
				</Fragment>
			);
		}) : (
			<i>No tags</i>
		);

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>View Link</h1>

			<p><a href={link.url} target="_blank">{link.url}</a></p>

			<p>ID: {link.linkId}</p>
			<p>Title: {link.title || <i>No title</i>}</p>
			<p>
				Folder:{" "}
				{link.folder ? (
					<Link href={`/folder/${link.folder.slug}`}>{link.folder.name}</Link>
				) : (
					<i>No folder</i>
				)}
			</p>
			<p>
				Category:{" "}
				{link.category ? (
					<Link href={`/category/${link.category.slug}`}>{link.category.name}</Link>
				) : (
					<i>No category</i>
				)}
			</p>
			<p>Type: {link.type || <i>No type</i>}</p>
			<p>Found Date: {link.foundAt ? new Date(link.foundAt).toString() : <i>No found date</i>}</p>
			<p>Read Date: {link.readAt ? new Date(link.readAt).toString() : <i>No read date</i>}</p>
			<p>Priority: {priorities[link.priority] || <i>No priority</i>}</p>
			<p>Favorite: {link.favorited ? "Yes" : "No"}</p>
			<p>Comments: {link.comments || <i>No comments</i>}</p>
			<p>
				Parent Link:{" "}
				{link.parentLink ? (
					<Link href={`/link/${link.parentLinkId}`}>{link.parentLink.url}</Link>
				) : (
					<i>No parent link</i>
				)}
			</p>
			<p>Tags: {tagOutput}</p>

			<h2>Manage Link</h2>
			<LinkEditContainer link={link} /><br />
			<LinkDeleteContainer linkId={link.linkId} />
		</>
	);
}
