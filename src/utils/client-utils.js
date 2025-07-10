export function getViewURL(prefix, searchParams, {page, newSearchParams = {}}) {
	let pathName;
	if (page == 1) {
		pathName = prefix;
	} else {
		pathName = prefix == "/" ? `/page/${page}` : `${prefix}/page/${page}`;
	}

	const parsedSearchParams = new URLSearchParams(searchParams);
	for (const paramName in newSearchParams) {
		parsedSearchParams.set(paramName, newSearchParams[paramName]);
	}

	return `${pathName}?${parsedSearchParams.toString()}`;
}

export function getDateInputValue(rawDate) {
	const date = new Date(rawDate);
	date.setTime(date.getTime() - date.getTimezoneOffset() * 60 * 1000);

	const dateStr = date.toISOString();
	return dateStr.slice(0, dateStr.length - 5);
}
