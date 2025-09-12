import Sequelize, {DatabaseError, ForeignKeyConstraintError, UniqueConstraintError, ValidationError} from "sequelize";

export function parseQueryParams({page: rawPage, limit: rawLimit, sort: rawSort}, model) {
	let options = {};

	let page;
	if (rawPage != undefined) {
		page = parseInt(rawPage);
		if (isNaN(page) || page < 1) {
			return {error: "Invalid page"};
		}
	} else {
		page = 1;
	}

	let limit;
	if (rawLimit != undefined) {
		limit = parseInt(rawLimit);
		if (isNaN(limit) || limit < 1) {
			return {error: "Invalid limit"};
		}
	} else {
		limit = rawLimit !== null ? 25 : null;
	}

	if (rawSort) {
		let sortField;
		let sortOrder;
		if (rawSort.endsWith("Desc")) {
			sortField = rawSort.slice(0, -4);
			sortOrder = "DESC";
		} else if (rawSort.endsWith("Asc")) {
			sortField = rawSort.slice(0, -3);
			sortOrder = "ASC";
		} else {
			sortField = rawSort;
			sortOrder = "ASC";
		}

		const attributes = model.getAttributes();
		let sortProps = attributes[sortField];
		if (sortProps) {
			options.order = [[sortField, sortOrder]];
		} else {
			const specialSort = model.specialSorts?.find(ss => ss.name == sortField);
			if (!specialSort) {
				return {error: "Invalid sort field"};
			}

			sortProps = specialSort;
			options = specialSort.getOptions(sortOrder);
		}

		if (
			options.order[0][options.order[0].length - 1] == "DESC" &&
			!sortProps.primaryKey &&
			sortProps.allowNull != false
		) {
			options.order[0][options.order[0].length - 1] = "DESC NULLS LAST";
		}
	} else {
		options.order = [["createdAt", "DESC"]];
	}

	return {
		data: {
			...options,
			limit,
			offset: (page - 1) * limit
		}
	};
}

export function parseSearchQuery(query, model) {
	const attributes = model.getAttributes();

	const options = {where: {}};
	const defaultFilterWords = [];

	const queryRegex = /(\w+):(?:"(.+?)"|(\S+))|(\S+)/g;
	let match;
	while (match = queryRegex.exec(query)) { // eslint-disable-line no-cond-assign
		const operator = match[1];
		if (operator) {
			const foundAttribute = attributes[operator];
			const keywords = match[2] || match[3];
			if (foundAttribute) {
				if (match[3] == "null") {
					options.where[operator] = {[Sequelize.Op.is]: null};
				} else {
					if (foundAttribute.type instanceof Sequelize.BOOLEAN) {
						options.where[operator] = !(["0", "false", "no"].includes(keywords.toLowerCase()));
					} else if (foundAttribute.type instanceof Sequelize.DATE) {
						options.where[operator] = new Date(keywords);
					} else if (foundAttribute.type instanceof Sequelize.INTEGER) {
						options.where[operator] = parseInt(keywords);
					} else if (
						foundAttribute.type instanceof Sequelize.STRING ||
						foundAttribute.type instanceof Sequelize.TEXT
					) {
						options.where[operator] = {
							[Sequelize.Op.iLike]: `%${keywords.replace(/([%_])/g, "\\$1")}%`
						};
					}
				}
			} else {
				const specialOperator = model.specialSearchOperators?.find(sso => sso.name == operator);
				if (specialOperator) {
					mergeObjects(options, specialOperator.getOptions(keywords));
				}
			}
		} else {
			defaultFilterWords.push(match[4].replace(/([%_])/g, "\\$1"));
		}
	}

	return {searchOptions: options, defaultFilterWords};
}

export function errorToDbResult(err) {
	if (err instanceof UniqueConstraintError) {
		return {
			error: `Unique constraint error: ${err.errors[0].message}`,
			status: 400
		};
	}
	if (err instanceof ForeignKeyConstraintError) {
		return {error: `Foreign key constraint error: ${err}`, status: 400};
	}
	if (err instanceof DatabaseError && err.message.startsWith("invalid input syntax")) {
		return {error: `Invalid field value: ${err}`, status: 400};
	}
	if (err instanceof ValidationError) {
		return {error: `Invalid field value(s):\n${err.message}`, status: 400};
	}
	return {error: `Server error: ${err}`, status: 500};
}

export function dbResultToResponse(dbRes) {
	if (dbRes.data) {
		return Response.json(dbRes.data);
	}
	if (dbRes.error) {
		return Response.json({error: dbRes.error}, {status: dbRes.status});
	}
	return new Response();
}

export function convertToSlug(name) {
	return name.toLowerCase().replace(/[^0-9a-z]+/g, "-").replace(/^-|-$/g, "");
}

function mergeObjects(obj1, obj2) {
	for (const key in obj2) {
		const value2 = obj2[key];
		if (Array.isArray(value2)) {
			if (obj1[key]) {
				let matchFn;
				if (key == "include") {
					matchFn = (a, b) => a.model == b.model;
				} else {
					matchFn = (a, b) => a == b;
				}

				for (const item2 of value2) {
					const item1 = obj1[key].find(item => matchFn(item, item2));
					if (item1) {
						Object.assign(item1, item2);
					} else {
						obj1[key].push(item2);
					}
				}
			} else {
				obj1[key] = [...value2];
			}
		} else if (value2?.toString() == "[object Object]") {
			if (key == "where") {
				obj1[key] = {
					[Sequelize.Op.and]: [obj1[key], value2]
				};
			} else {
				obj1[key] = mergeObjects(obj1[key] || {}, value2);
			}
		} else {
			obj1[key] = value2;
		}
	}

	for (const symbol of Object.getOwnPropertySymbols(obj2)) {
		obj1[symbol] = obj2[symbol];
	}

	return obj1;
}

export function mergeOptions(optionsArray) {
	const newOptions = {...optionsArray[0]};
	for (let i = 1; i < optionsArray.length; i++) {
		mergeObjects(newOptions, optionsArray[i]);
	}
	return newOptions;
}
