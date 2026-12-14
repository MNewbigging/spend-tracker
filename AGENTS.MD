# AGENTS.md

## Project context

This repository contains a personal household spending tracker.

Before making changes, read `PROJECT_BRIEF.md` to understand the project's purpose, requirements, architecture and development roadmap.

The brief describes the intended application. Always inspect the actual codebase before assuming a feature has been implemented.

## Development approach

Work incrementally and explain architectural decisions.

Prioritise working functionality over premature visual polish.

Before making substantial changes, inspect the existing codebase and identify what is already available.

Avoid introducing unnecessary dependencies or infrastructure.

Keep the application straightforward to maintain, with clear separation between:
- UI components.
- Business logic.
- Database operations.
- CSV parsing and import processing.
- Transaction categorisation.

The immediate objective is to establish a working application that can accept real CSV transaction data, store it persistently, categorise it and display monthly spending.

## Architecture and separation of concerns

The application must follow a strict separation between the React presentation layer and the business logic layer.

The developer prefers an architecture built around a central application singleton (TypeScript class), which exposes dedicated business-logic services through sub-classes.

This is a core architectural preference and should be followed consistently throughout the project.

### Application singleton

The singleton is found in src/app-state.ts. The class is called AppState, the singleton reference is named appState.

Since it is a singleton, any component can access it and therefore appState should not be passed around components.

- Use a central application singleton as the primary entry point to application functionality.
- The singleton should expose dedicated service instances through clearly named properties.
- Business logic should be organised into focused TypeScript classes rather than consolidated into one large class.
- Services should be responsible for their own domain of functionality.
- Avoid creating multiple instances of application-wide services unnecessarily.
- The singleton should coordinate services where appropriate, but should not become a dumping ground for business logic.

Example conceptual structure:

```typescript
class AppState {
  readonly transactions: TransactionService;
  readonly categories: CategoryService;
  readonly imports: ImportService;
  readonly budgets: BudgetService;

  constructor() {
    this.transactions = new TransactionService();
    this.categories = new CategoryService();
    this.imports = new ImportService();
    this.budgets = new BudgetService();
  }
}

export const appState = new AppState();
```

This is illustrative; adapt construction and dependency injection to the actual project requirements.

### Business logic layer

- All application business logic belongs in TypeScript classes or standalone utility functions.
- Services should encapsulate their own business rules, calculations, validation and workflows.
- Services should not depend on React.
- Never import React hooks, components or other presentation-layer dependencies into business services.
- Keep services independently testable.
- Use dependency injection where appropriate to avoid tightly coupling business logic to infrastructure.
- Database access should be encapsulated in appropriate data-access classes or repositories rather than scattered throughout React components.
- Prefer domain-specific methods over exposing raw implementation details to the UI.

### React presentation layer

React components should be as lightweight and presentation-focused as possible.

- Components should primarily render data and respond to user interactions.
- Components should delegate business operations to the application singleton or its services.
- Do not implement business rules, calculations, categorisation logic or transaction processing inside components.
- Avoid placing business logic in custom React hooks.
- Do not use React Context as a substitute for the application service layer.
- React hooks should primarily manage presentation state and subscribe to or retrieve application data.
- Components should not directly communicate with Supabase or other external services.
- Keep UI-specific state in React where appropriate (e.g. modal visibility, selected tabs, temporary form input).
- React components should live within the src/components folder

### Utilities

- Use standalone TypeScript utility functions for generic operations that do not naturally belong to a service.
- Avoid introducing utility functions that duplicate existing service functionality.
- Keep utilities pure and independently testable wherever possible.

### Example of preferred usage

Prefer:

```typescript
// React component
import { appState } from "../app-state";

const transactions = await appState.transactions.getAll();
```

Over:

```typescript
// React component
const { data } = await supabase
  .from("transactions")
  .select("*");

// Business calculations implemented here
const total = data.reduce(...);
```

The React layer should not need to understand how transactions are retrieved, processed, categorised or stored.

### Architectural consistency

- Follow the established architecture when introducing new features.
- Before introducing a new service, inspect existing services and determine whether the functionality belongs in one of them.
- Do not move business logic into React simply because it is more convenient.
- Avoid unnecessary abstraction, inheritance or service proliferation.
- When an architectural change is genuinely necessary, explain the reasoning before implementing it.

### Event-driven communication and React updates

The application uses a central event system to communicate changes from the business logic layer to the React presentation layer.

This is the preferred mechanism for notifying React components when application data changes.

#### Event system


- Found in src/event-updater
- Defines available application events in a dedicated type named UpdateEvent.
- Events are strings only; no data is passed with events, any data should be retrieved from appState as required by the component
- Business services should fire events when changes occur that the UI needs to know about.
- Services should not import or depend on React.
- Ensure event subscriptions are cleaned up appropriately to prevent memory leaks.

#### React integration

- src/components/hooks/use-event-updater provides a reusable react hook for components to subscribe to events
- The hook subscribes to the specified event name and triggers a component re-render when that event fires.
- Components should subscribe only to events relevant to the data they display.
- Event subscriptions should be established and cleaned up using appropriate React lifecycle mechanisms.
- Components should retrieve their data from the application singleton/services; never through event payloads

#### Event flow

The intended flow is:

1. A React component calls a method on an application service.
2. The service performs the business operation.
3. The service updates its internal state or persisted data.
4. The service emits an appropriate typed event.
5. The event manager notifies subscribed components.
6. The React hook triggers a re-render.
7. The component retrieves the latest data from the relevant service.

#### Architectural constraints

- Never import React into the event manager or business services.
- Avoid using events as a replacement for direct service method calls.
- Events are notifications that something has changed, not commands to perform business operations.
- Prefer specific, descriptive event names over generic events such as "update".
- Avoid firing events when no meaningful application state has changed.
- Avoid introducing a second state-management system without a clear justification.

## General development principles

- Prioritise simplicity, maintainability and readability.
- Avoid unnecessary dependencies and over-engineering.
- Prefer straightforward solutions over introducing complex abstractions.
- Use TypeScript throughout. Avoid `any` unless there is a clear justification.
- Keep components focused and reusable.
- Separate presentation, business logic and data access.
- Avoid duplicating business logic across components.
- Use descriptive names for variables, functions and components.
- Add comments where they clarify non-obvious decisions, not to describe obvious code.

## React and TypeScript

- Follow established React conventions and hooks best practices.
- Prefer functional components.
- Use explicit TypeScript interfaces/types for application data.
- Keep database models and frontend types consistent.
- Avoid unnecessary global state.
- Handle loading, empty and error states in the UI.
- Ensure forms provide sensible validation and feedback.
- Keep components scoped and small; each component should have its own folder with the .tsx and .scss files
- Use scss modules to keep styles scoped to each component

## Database and security

- Supabase is the intended backend and persistent data store.
- Never expose service-role keys, private API keys, passwords or other secrets in frontend code.
- Use environment variables for configuration.
- Ensure Row Level Security is enabled and correctly configured for user data.
- Never assume frontend authentication alone provides database security.
- Use database constraints where appropriate to protect data integrity.
- Monetary values must be stored as integer pence, not floating-point pounds.

## Transaction handling

- Transactions must use a consistent underlying data model regardless of their source.
- Supported sources are CSV, manual entry and (eventually) Monzo.
- Preserve original transaction descriptions and source information.
- Do not silently discard potential duplicate transactions.
- Treat duplicate detection as a review process where uncertain matches require user confirmation.
- Be careful with date handling, currency conversions and negative/positive transaction amounts.
- Avoid accidentally changing or deleting existing transaction records when modifying categorisation or import logic.

## CSV imports

- Keep CSV parsing separate from UI components.
- Support different CSV formats through reusable parsing/mapping logic.
- Validate imported data before database insertion.
- Provide useful feedback for invalid or incomplete rows.
- Make imports safe to retry without blindly creating duplicate transactions.
- Preserve import batch information for traceability.

## UI and accessibility

- Aim for a clean, modern and practical interface.
- Prioritise clarity of financial information over decorative elements.
- Ensure the application works on desktop, tablet and mobile.
- Use consistent spacing, typography and component styling.
- Make important financial figures easy to read.
- Provide clear confirmation for destructive actions.
- Do not rely on colour alone to communicate transaction status or financial information.

## Testing and quality

- Add tests for important business logic, especially:
  - CSV parsing.
  - Transaction normalisation.
  - Duplicate detection.
  - Categorisation rules.
  - Financial calculations.
- Run the available linting, type-checking and build commands after making changes.
- Fix any errors introduced by your changes.
- Do not claim tests have passed unless they have actually been run.
- Avoid modifying unrelated files.

## Working practices

- Before making substantial changes, inspect the existing implementation.
- For significant features, briefly explain the proposed approach before implementing it.
- Prefer small, logical changes over large rewrites.
- If requirements are ambiguous, ask for clarification rather than making assumptions about financial behaviour.
- Explain important architectural decisions and any trade-offs.
- Update relevant documentation when functionality or architecture changes.
- Keep `PROJECT_BRIEF.md` and the implementation aligned as the project evolves.

## Git practices

- Do not commit changes unless explicitly asked.
- Do not overwrite or discard existing user changes.
- Avoid committing environment files, credentials or personal financial data.
- Keep commits focused and descriptive when asked to commit.


## Charting

Use Recharts for data visualisation.
- Build reusable chart components rather than embedding chart logic throughout pages.
- Keep financial calculations and data preparation in the business/service layer, not React components.
- Use consistent styling, responsive layouts, readable labels and custom tooltips.
- Format monetary values in GBP (£).
- Include accessible labels and meaningful text summaries; don't rely on colour alone to communicate information.
- Prioritise monthly spending trends, category breakdowns, budget progress and income-versus-expenditure comparisons.