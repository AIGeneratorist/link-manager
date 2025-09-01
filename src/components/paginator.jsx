"use client";

import {useRouter, useSearchParams} from "next/navigation";
import {useState} from "react";
import {toast} from "react-toastify";
import {getViewURL} from "@/utils/client-utils.js";

export default function Paginator({page = 1, count, limit = 25, prefix = "/"}) {
	const [inputPage, setInputPage] = useState(page);
	const router = useRouter();
	const searchParams = useSearchParams();

	const totalPages = Math.ceil(count / limit);
	const hasPreviousPage = page > 1 && totalPages > 0;
	const hasNextPage = page < totalPages && totalPages > 0;

	function handlePageChange(newPage) {
		router.push(getViewURL(prefix, searchParams, {page: newPage}));
	}

	function handlePageInputBlur() {
		const parsedPage = parseInt(inputPage);
		if (isNaN(parsedPage)) {
			toast.error("Invalid page");
			return;
		}
		if (parsedPage < 1 || parsedPage > totalPages) {
			toast.error("Page out of range");
			return;
		}

		if (parsedPage != page) {
			handlePageChange(parsedPage);
		}
	}

	return (
		<div className="paginator">
			<button disabled={!hasPreviousPage} onClick={() => handlePageChange(1)}>
				&lt;&lt;
			</button>
			<button disabled={!hasPreviousPage} onClick={() => handlePageChange(page - 1)}>
				&lt;
			</button>

			{" "}
			<input
				type="text"
				name="page"
				value={inputPage}
				autoComplete="off"
				disabled={!hasPreviousPage && !hasNextPage}
				size={Math.max(Math.floor(Math.log10(totalPages)) + 1, 1)}
				className="paginator-input"
				onBlur={handlePageInputBlur}
				onChange={ev => setInputPage(ev.target.value)}
			/>{" "}
			/ {totalPages}
			{" "}

			<button disabled={!hasNextPage} onClick={() => handlePageChange(page + 1)}>
				&gt;
			</button>
			<button disabled={!hasNextPage} onClick={() => handlePageChange(totalPages)}>
				&gt;&gt;
			</button>

			<div>
				{
					totalPages > 0 && page <= totalPages ?
						`(Showing ${(page - 1) * limit + 1} - ${Math.min(page * limit, count)} of ${count})` :
						`(${count} results)`
				}
			</div>
		</div>
	);
}
