# API Implementation

This document explains how the frontend communicates with the Python backend and the local AI agent route.

## Architecture

The frontend has two API communication paths:

1. **Backend REST API** — Browser code calls `http://localhost:8000/api` through helpers in `app/lib/api.ts`.
2. **Next.js AI route** — React chat code calls `/api/agent`, implemented by `app/api/agent/route.ts`. The route retrieves backend context, adds it to a system prompt, and streams a Gemini response.

```text
React page/component
        |
        |  authApi / complaintsApi / adminApi / analyticsApi
        v
app/lib/api.ts
        |
        v
Python backend: http://localhost:8000/api

Chat page
        |
        v
Next.js route: /api/agent
        |--------------> Python backend for complaint context
        |
        v
Google Gemini through the AI SDK
```

## REST API Client

The shared REST client is implemented in `app/lib/api.ts`.

### Base URL

```typescript
const API_BASE_URL = 'http://localhost:8000/api';
```

All backend endpoint names are relative to this URL. For example, `/complaints/list` becomes:

```text
http://localhost:8000/api/complaints/list
```

### `apiRequest`

`apiRequest(endpoint, options)` is the central wrapper for every REST API call.

```typescript
export async function apiRequest(endpoint: string, options: RequestInit = {})
```

Its responsibilities are:

1. Read `auth_token` from `localStorage`.
2. Set `Content-Type: application/json`.
3. Merge any caller-provided headers.
4. Add `Authorization: Bearer <token>` when a token exists.
5. Send the request with `fetch`.
6. Parse and throw a useful error for unsuccessful responses.
7. Parse and return successful JSON responses.

### Request construction

The request URL is created by concatenating `API_BASE_URL` and the endpoint:

```typescript
fetch(`${API_BASE_URL}${endpoint}`, {
  ...options,
  headers,
});
```

Custom options such as `method` and `body` are spread into the Fetch configuration. Headers supplied by the caller are merged before the authorization header is applied.

Example:

```typescript
complaintsApi.submit({ subject: 'Air conditioning' });
```

This becomes an HTTP POST request equivalent to:

```text
POST http://localhost:8000/api/complaints/submit
Authorization: Bearer <token>
Content-Type: application/json

{
  "subject": "Air conditioning"
}
```

### Authentication headers

The client reads the token from:

```text
localStorage.auth_token
```

If it exists, the client sends:

```text
Authorization: Bearer <token>
```

This is normally populated after login in `app/lib/auth.tsx`. On login, the response token and user are saved to local storage. On logout, both values are removed and a logout request is sent to the backend.

### JSON request and response bodies

For POST and PUT operations, objects are serialized using `JSON.stringify(data)`.

The client expects successful responses to contain JSON and automatically calls:

```typescript
return response.json();
```

Callers therefore receive the parsed JavaScript object or array instead of a `Response` object.

### Error handling

When `response.ok` is false, the client attempts to parse the backend error body:

```typescript
const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
```

If `error.detail` is a string, it is used as the error message. If it is another value, it is converted to JSON text.

The caller receives a JavaScript `Error`:

```typescript
throw new Error(errorMessage || 'An error occurred');
```

UI components generally catch this error and display it through a toast or local error state.

## Authentication API

The `authApi` wrapper exposes authentication operations.

| Method | HTTP request | Purpose |
|---|---|---|
| `signup(email, password, student_id, name)` | `POST /auth/signup` | Creates an account |
| `login(email, password)` | `POST /auth/login` | Authenticates and returns a token and user |
| `logout()` | `POST /auth/logout` | Logs out from the backend |
| `me()` | `GET /auth/me` | Returns the authenticated user |

Signup and login send credentials as a JSON body. Successful login responses are handled by `AuthProvider`:

```typescript
setToken(response.token);
setUser(response.user);
localStorage.setItem('auth_token', response.token);
localStorage.setItem('auth_user', JSON.stringify(response.user));
```

The `AuthProvider` restores the session on page reload by reading `auth_token` and `auth_user` from local storage.

## Complaints API

The `complaintsApi` wrapper covers complaint submission, retrieval, editing, responses, and duplicate/similarity search.

| Method | HTTP request | Purpose |
|---|---|---|
| `submit(data)` | `POST /complaints/submit` | Submit a complaint |
| `list(params?)` | `GET /complaints/list` or `GET /complaints/list?params` | List complaints visible to the role |
| `my(params?)` | `GET /complaints/my` or `GET /complaints/my?params` | List complaints belonging to the student |
| `getById(id)` | `GET /complaints/{id}` | Get one complaint |
| `update(id, data)` | `PUT /complaints/{id}` | Update complaint fields or status |
| `addResponse(id, message)` | `POST /complaints/{id}/response` | Add a staff response |
| `getSimilar(id)` | `GET /complaints/{id}/similar` | Retrieve similar complaints |

The optional `params` argument is a preformatted query-string fragment. For example:

```typescript
complaintsApi.list('limit=5&status=overdue')
```

creates:

```text
GET /api/complaints/list?limit=5&status=overdue
```

Callers are responsible for URL encoding values. Existing pages use `encodeURIComponent()` for user-entered search text.

## Admin API

The `adminApi` wrapper manages users, departments, categories, and category keywords.

### Users

| Method | HTTP request |
|---|---|
| `getUsers()` | `GET /admin/users` |
| `createUser(data)` | `POST /admin/users` |
| `updateUser(id, data)` | `PUT /admin/users/{id}` |
| `deleteUser(id)` | `DELETE /admin/users/{id}` |

### Departments

| Method | HTTP request |
|---|---|
| `getDepartments()` | `GET /admin/departments` |
| `createDepartment(name)` | `POST /admin/departments` |
| `updateDepartment(id, name)` | `PUT /admin/departments/{id}` |
| `deleteDepartment(id)` | `DELETE /admin/departments/{id}` |

### Categories

| Method | HTTP request |
|---|---|
| `getCategories()` | `GET /admin/categories` |
| `createCategory(name)` | `POST /admin/categories` |
| `updateCategory(id, name)` | `PUT /admin/categories/{id}` |
| `deleteCategory(id)` | `DELETE /admin/categories/{id}` |

### Category keywords

| Method | HTTP request |
|---|---|
| `getCategoryKeywords(categoryId)` | `GET /admin/categories/{categoryId}/keywords` |
| `addCategoryKeyword(categoryId, keyword)` | `POST /admin/categories/{categoryId}/keywords` |
| `deleteKeyword(id)` | `DELETE /admin/keywords/{id}` |

Create operations send only the fields needed by the backend. Update operations also send data in JSON format.

## Analytics API

The `analyticsApi` wrapper retrieves dashboard statistics and exports analytics data.

| Method | HTTP request | Purpose |
|---|---|---|
| `getStats(params?)` | `GET /analytics/stats` | Overall complaint statistics |
| `getDepartments(params?)` | `GET /analytics/departments` | Department metrics |
| `getCategories(params?)` | `GET /analytics/categories` | Category metrics |
| `getTopTerms(params?)` | `GET /analytics/top-terms` | Frequently used terms |
| `getTopPhrases(params?)` | `GET /analytics/top-phrases` | Frequently used phrases |
| `getTimeline(params?)` | `GET /analytics/timeline` | Complaint activity over time |
| `getAvgResolutionTime(params?)` | `GET /analytics/avg-resolution-time` | Average resolution duration |
| `export(params?)` | `GET /analytics/export` | Return export data |

The dashboard loads several analytics calls concurrently using `Promise.all`. The analytics page uses the results to populate summary cards and charts.

The analytics export is also implemented with a direct `fetch` call in `app/admin/analytics/page.tsx`, allowing the response to be converted into an export file in the browser.

## Page Usage

### Student submission

`app/student/submit/page.tsx` loads departments/categories and submits complaint data with:

```typescript
complaintsApi.submit(data)
```

### Student complaint history

`app/student/my-complaints/page.tsx` uses:

- `complaintsApi.my()` or `complaintsApi.my('search=...')` to list complaints
- `complaintsApi.getById(id)` to load details

### Staff complaint management

`app/staff/complaints/page.tsx` uses:

- `complaintsApi.list(params)` to filter and paginate complaints
- `complaintsApi.getById(id)` to show a selected complaint
- `complaintsApi.update(id, data)` to change status
- `complaintsApi.addResponse(id, message)` to respond
- `adminApi.getDepartments()` for department filters

### Dashboard

`app/components/Dashboard.tsx` uses analytics and complaint APIs to display totals, charts, and recent complaint summaries for staff and administrators.

### Admin analytics

`app/admin/analytics/page.tsx` uses all major API groups to manage users, departments, categories, keywords, analytics, and exports.

## AI Agent Route

The chat interface uses `useChat` from `@ai-sdk/react`. It connects to:

```text
/api/agent
```

The transport supplies the saved authentication token as an authorization header:

```typescript
new DefaultChatTransport({
  api: '/api/agent',
  headers: () => {
    const token = localStorage.getItem('auth_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  },
});
```

This is not a direct call to the Python backend. It is a Next.js App Router API route located at `app/api/agent/route.ts`.

### Request handling

The route:

1. Parses `messages` from the request body.
2. Reads `Authorization: Bearer <token>` from the request header.
3. Returns `401 Unauthorized` if the token is missing.
4. Requests recent complaints and analytics from the Python backend.
5. Builds a system prompt containing the backend context.
6. Sends the prompt and chat history to Gemini.
7. Returns a streamed UI message response.

### Backend context

The route fetches:

```text
GET http://localhost:8000/api/complaints/list?limit=20
GET http://localhost:8000/api/analytics/stats
```

Both requests include the user's bearer token.

If both calls succeed, the route extracts:

- Total, resolved, pending, and overdue complaint counts
- Average resolution time
- Up to 10 recent complaints
- Reference number, subject, status, department, and category

This context is inserted into the Gemini system prompt so answers are grounded in current project data.

### Streaming

The route uses the Vercel AI SDK:

- `streamText()` generates the model response.
- `google('gemini-2.5-flash')` selects the Gemini model.
- `convertToModelMessages()` converts UI chat messages.
- `createUIMessageStreamResponse()` converts the result into a streaming HTTP response.
- `toUIMessageStream()` adapts the model stream to the chat UI format.

The route declares:

```typescript
export const maxDuration = 30;
```

This controls its maximum server-side execution duration where supported by the Next.js deployment platform.

### Route authorization

The route verifies only that an authorization header is present. It then forwards the token to the Python backend. Actual complaint and analytics permissions are enforced by the Python backend based on the token.

### Route errors

If context or model generation throws an exception, the route logs the error and returns:

```text
500 Failed to generate response
```

## Security and Implementation Considerations

- The JWT or bearer token is stored in browser local storage. This is convenient for an SPA, but local-storage contents can be read by application scripts.
- The REST base URL is hard-coded to localhost, so it must be replaced or environment-controlled for deployment.
- The AI route also hard-codes the backend URL to localhost.
- API methods do not include shared timeout or cancellation configuration.
- Successful REST responses are assumed to be JSON. Non-JSON downloads need direct `fetch` handling.
- Error parsing assumes a FastAPI-style `detail` field. If the backend uses a different error structure, parsing should be expanded.
- Query parameters are passed as strings rather than as typed objects. A typed query builder would reduce malformed URL construction.
- The API module does not include response types or runtime validation. TypeScript infers no detailed schemas from the backend payloads.
- Authentication state is restored from local storage, but the frontend currently does not validate that token by calling `/auth/me` during startup.
