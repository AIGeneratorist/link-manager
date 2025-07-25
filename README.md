# Link Manager

A full-stack application in Next.js and PostgreSQL that stores and manages links from the web.

## Installation

1. Install Node.js, [PostgreSQL](https://postgresql.org), and Git if necessary
2. Clone this repository by running `git clone https://github.com/AIGeneratorist/link-manager.git`
3. Navigate to the repository's root directory by running `cd link-manager`
4. Install dependencies by running `npm install`
5. Create a file `config.json` with the following content, while changing values as necessary:

```json
{
	"postgresHost": "localhost",
	"postgresPort": 5432,
	"postgresUsername": "postgres",
	"postgresPassword": "...",
	"postgresDatabase": "postgres"
}
```

6. Apply database migrations by running `npx sequelize db:migrate`

## Usage

1. Navigate to the repository's root directory
2. Start the Next.js development server by running `npm run dev`
3. Go to `http://localhost:3000`

## Updating

1. Get the latest changes by running `git pull`
2. Apply new database migrations by running `npx sequelize db:migrate`
