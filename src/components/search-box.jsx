"use client";

import {useRouter} from "next/navigation";
import {useState} from "react";
import {toast} from "react-toastify";

export default function SearchBox({query: rawQuery = ""}) {
	const [query, setQuery] = useState(rawQuery);
	const router = useRouter();

	function handleSubmit(ev) {
		ev.preventDefault();

		if (query.length == 0) {
			toast.error("Query cannot be empty");
			return;
		};

		router.push(`/search/${encodeURIComponent(query)}`);
	}

	return (
		<form onSubmit={handleSubmit}>
			<input type="text" name="query" value={query} onChange={ev => setQuery(ev.target.value)} />
			<button type="submit">Search</button>
		</form>
	);
}
