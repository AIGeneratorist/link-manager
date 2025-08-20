"use client";

import Link from "next/link";
import {useState} from "react";
import {toast} from "react-toastify";
import {getRandomLinkFromClient} from "@/db/links.js";
import LinkListItem from "../link-list-item.jsx";

export default function LinkRandomizer() {
	const [link, setLink] = useState(null);

	async function handleRefresh() {
		setLink(null);

		const dbRes = await getRandomLinkFromClient();
		if (dbRes.error) {
			toast.error(`Failed to fetch random link: ${dbRes.error}`);
		} else {
			setLink(dbRes.data);
		}
	}

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>Link Randomizer</h1>
			<ul className="link-list">
				{link && <LinkListItem link={link} />}
			</ul>

			<button onClick={handleRefresh}>Refresh</button>
		</>
	);
}
