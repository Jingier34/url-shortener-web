# URL Shortener Web

![CI](https://github.com/Jingier34/url-shortener-web/actions/workflows/ci.yml/badge.svg)

A React and TypeScript frontend for my [url-shortener](https://github.com/Jingier34/url-shortener) API. It replaces the API's original hand-written HTML page with a component-based interface for creating, browsing, inspecting, and deleting short links.

## Features

- Create short links with an optional custom code and expiration date
- See every link with its click count and expiration, sorted by popularity
- Open a stats panel for any link, with a chart of clicks per day
- Delete links, with a confirmation step
- Readable error messages from the backend, such as a custom code that is already taken or too many requests

## Tech Stack

React, TypeScript, Vite, Vitest, React Testing Library, ESLint, GitHub Actions

## Architecture

The frontend is a separate repository from the backend and talks to it only through its REST API.

- **One typed API client.** All requests go through `src/api.ts`, which defines TypeScript types for every response and turns backend error responses into readable messages. Components never call `fetch` directly.
- **Small components.** `App` loads data and handles actions, while `CreateLinkForm`, `LinkTable`, and `StatsPanel` each handle one part of the page. The table only reports which button was clicked; `App` decides what happens.
- **Development proxy.** The frontend and backend run on different ports, which browsers treat as different sites. In development, Vite forwards requests under `/api` to the backend, so the browser only ever talks to one origin.

## Design Decisions

- **Out-of-order responses are ignored.** If a user switches between links quickly, an older stats request can finish after a newer one. The stats panel discards any response for a link that is no longer selected.
- **Every request has loading, error, and empty states,** not only a success state.
- **User input is rendered as text.** React escapes values by default, so a submitted URL cannot inject HTML into the page. The API's original hand-written frontend needed manual escaping to fix this.
- **Older clicks are explained, not hidden.** Clicks recorded before the backend added daily tracking appear in a link's total but not in its daily chart, and the stats panel says so.
- **Browser validation is only a convenience.** The form checks input before sending it, but the backend remains responsible for validation.

## Running Locally

This requires Node.js (LTS) and the [url-shortener](https://github.com/Jingier34/url-shortener) backend.

Start the backend in one terminal:

    cd url-shortener
    source venv/bin/activate
    uvicorn main:app --reload

Start the frontend in another:

    cd url-shortener-web
    npm install
    npm run dev

Then open http://localhost:5173.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE` | `/api` | Where API requests are sent. The default uses the development proxy. |
| `VITE_SHORT_LINK_BASE` | `http://127.0.0.1:8000` | The base URL that short links redirect through. |

To change them, copy `.env.example` to `.env.local` and edit the values. For a deployment, either serve the frontend and backend from the same origin, or enable CORS on the backend and set `VITE_API_BASE` to the backend's URL.

## Testing

    npm test         # 14 tests with Vitest and React Testing Library
    npm run lint     # ESLint
    npm run build    # type check and production build

The tests replace network calls with fakes, so they run without the backend. They cover the API client's requests and error handling, each component's behavior, and the stats panel's handling of responses that arrive out of order. GitHub Actions runs linting, type checking, and the tests on every push.

## Project Structure

| File | Purpose |
|---|---|
| `src/api.ts` | Typed API client |
| `src/App.tsx` | Page layout, data loading, and actions |
| `src/components/CreateLinkForm.tsx` | Form for creating links |
| `src/components/LinkTable.tsx` | Table of all links |
| `src/components/StatsPanel.tsx` | Per-link stats and daily click chart |
| `src/format.ts` | Shared date formatting |
| `*.test.ts`, `*.test.tsx` | Tests, next to the code they cover |