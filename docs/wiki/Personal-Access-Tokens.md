# Personal Access Tokens

A Personal Access Token (PAT) is optional. Without one, GitHub allows 60 requests per hour from an IP address. With a token, the limit rises to 5,000 requests per hour and authenticated `304 Not Modified` responses do not count against the quota. WhoDisGit reads public data only and never writes to GitHub.

## Creating a safe token

In the token field, the link **Create Token (no scopes needed)** opens `https://github.com/settings/tokens/new?description=WhoDisGit`. Leave all scopes unchecked. The app only needs to identify your request to GitHub for a higher quota; public read endpoints do not need extra permissions.

Choose an expiration that suits you and revoke the token on GitHub when you no longer need it.

## Entering a token

The token field is available in two places:

- **Token and options** on the start page and in the workspace header, next to the username field and recent searches.
- The direct token prompt in the rate-limit banner, with an **Apply and start** action.

The field is masked by default and has a show or hide button. The value is trimmed and a leading `Bearer ` or `token ` prefix is removed before use. An empty field means an anonymous request.

## How the token is used

When a token is present, the API client adds `Authorization: Bearer {token}` to requests sent to `https://api.github.com`. One client is created per token, so its ETag cache and quota state do not cross identities. The token is used only by that client.

## Where the token is kept

The token lives in React state for the open page. It is never written to:

- `localStorage` or session storage (the exception is a legacy token from older releases, which is deleted, not kept),
- the address bar or generated links,
- error messages or logs,
- exports or snapshot files.

On startup, `src/main.tsx` removes any `whodisgit_pat` key left by releases up to 1.1 and shows a notice. It also scrubs `pat`, `token` and `access_token` query parameters from the address bar and history without using them, then warns that the token may already have been logged by the host and should be revoked on GitHub.

## What a token cannot protect against

- A malicious browser extension or compromised device can read page memory while the token is in use.
- If a token was pasted into a URL, it may already be in server logs, browser history or the referrer of earlier requests before WhoDisGit loads. Revoke it.
- Storage encryption would not help for a token in storage, because any script running on the page could read the key. Keeping tokens in memory is the deliberate control.

## When to use one

Use a token when:

- The analyzed account has large follower or following lists that need many pages,
- You have already hit the anonymous rate limit and do not want to wait for the reset window,
- You repeat analyses within the same hour and want authenticated ETag revalidation.

For small profiles, anonymous requests are usually enough. If the quota runs out, the app shows a reset countdown. See [Rate Limits](Rate-Limits.md).

## Error states

| Situation | Behavior |
| :--- | :--- |
| 401 unauthorized | Analysis stops with an invalid token message. The client does not retry. |
| 403 forbidden | Analysis stops. Check token organization or SSO restrictions. |
| Quota exhausted | Countdown banner appears, with an option to apply a different token. |
| Secondary limit | The client may wait up to 60 seconds automatically; longer waits are handed to the user. |

## Related pages

[Rate Limits](Rate-Limits.md) | [GitHub API Integration](GitHub-API-Integration.md) | [Security](Security.md) | [Privacy and Local Data](Privacy-and-Local-Data.md)
