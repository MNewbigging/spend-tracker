# Household Spending Tracker – Project Brief

## Project overview

Build a personal household spending tracker as a web application.

The purpose is to track, categorise and analyse spending from a shared household bank account throughout each month.

The existing RBS and Monzo banking apps aren't flexible enough for our requirements, so we want our own application with custom categories, budgets, transaction management and reporting.

This is a personal project. It must be free to develop, host and run, using free hosting and database tiers.

## Technology stack

Agreed stack:

- **Frontend:** React + TypeScript
- **Hosting:** GitHub Pages
- **Database/backend:** Supabase
- **Authentication:** Supabase Auth
- **Charts:** Recharts
- **Bank integration:** Monzo API, potentially at a later stage


## Users and access

The application will be used by two people.

- A single shared login is sufficient.
- Both users need to access the same data.
- Access is required across multiple devices.
- Data must persist and synchronise between devices.

Supabase will provide authentication and persistent storage.

Database security must be configured properly using Row Level Security (RLS). Never expose service-role keys or other secrets in frontend code.

## Transaction sources

The application should ultimately support three transaction sources:

1. CSV imports (initial implementation).
2. Manual transaction entry (initial implementation).
3. Automatic bank integration (future implementation).

The intended primary source bank account is in Monzo.

Automatic bank integration is desirable, but CSV and manual entry must remain available.

The architecture should be source-independent: regardless of where a transaction originates, it should use the same underlying transaction model.

## CSV importing

CSV importing is the initial priority because it allows real household spending data to be used immediately.

Requirements:

- Upload CSV files from banking applications.
- Parse transaction dates, descriptions and amounts.
- Allow column mapping if different CSV formats are encountered.
- Validate imported data before committing it.
- Display an import preview.
- Retain the original transaction source and import batch.
- Prevent accidental duplicate transactions.

Do not assume all CSV exports use the same column names or date formats.

Ideally, create a reusable import architecture that can support different bank formats through separate parsers.

## Duplicate detection

This is an important requirement.

Transactions may enter the system through multiple sources, potentially resulting in duplicates.

For example, a transaction might first be manually entered and subsequently imported through CSV.

Implement two levels of duplicate detection:

**Exact matches**
- Compare transaction identifiers where available.
- Otherwise compare date, amount, account and merchant/description.

**Potential matches**
- Identify transactions with similar descriptions, dates and amounts.
- Account for slight differences in merchant descriptions between sources.

Do not automatically discard potential duplicates.

Instead, display them during an import review process and allow the user to:
- Import anyway.
- Skip the duplicate.
- Review the existing transaction.

Duplicate detection should be extensible for future Monzo API imports.

## Initial database structure

Proposed tables:

- `transactions`
- `categories`
- `budgets`
- `import_batches`
- `merchant_rules`

The transaction model should include:

- Unique internal ID.
- Transaction date.
- Original description.
- Normalised merchant name.
- Amount.
- Category ID.
- Source (CSV, manual or Monzo).
- External transaction ID (nullable).
- Import batch ID (nullable).
- Creation timestamp.
- Account identifier.
- Optional notes.

Store monetary amounts as integer pence rather than floating-point pounds.

Categories should be user-configurable rather than hardcoded.

## Initial application features

### Transaction management
- View transactions.
- Add transactions manually.
- Edit and delete transactions.
- Assign and change categories.
- Search and filter transactions.
- Identify income, expenditure, transfers and refunds.

### Categorisation
- Create custom categories.
- Automatically categorise transactions using merchant rules.
- Allow manual overrides.
- Preserve categorisation when importing subsequent transactions from the same merchant.

### Monthly dashboard
- Total expenditure.
- Monthly budget.
- Spending by category.
- Remaining budget.
- Category-level budget tracking.
- Comparison with previous months.
- Show charts to visualise data

### Future enhancements
- Monzo API integration.
- Recurring transaction detection.
- Historical reporting.
- Improved visualisations.
- Data export and backup.

### Device layouts

The app should have a mobile-first approach, though it should still look and function well on desktop.

Prefer swipe gestures on mobile and drag on desktop.

## Hosting and cost constraints

The application must remain free to operate.

Preferred services:
- GitHub Pages for frontend hosting.
- Supabase free tier for database and authentication.

Potentially investigate Cloudflare Workers for future server-side integrations.

GitHub Pages is static hosting and must not be treated as a secure backend or database.

Never expose GitHub access tokens, bank credentials or private API secrets in frontend JavaScript.

## Development roadmap

Build incrementally:

1. Inspect existing React/TypeScript template.
2. Establish application structure and dependencies.
3. Configure Supabase and authentication.
4. Design and implement database schema.
5. Build transaction listing and manual entry.
6. Implement CSV importing.
7. Implement duplicate detection and import review.
8. Implement categories and merchant rules.
9. Build dashboard and reporting.
10. Investigate Monzo integration.

