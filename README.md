# Dorm Messaging Web

A web version of the Dorm Messaging App. Students who live in the same dorm can
create an account, choose their dorm, post messages and reply to each other.

## Run locally

Requires Node.js 22 or later.

```
npm install
npm start
```

Open http://localhost:3000. Set the `PORT` environment variable to use another port.

## Checks

```
npm run build   # confirms all code compiles (no syntax errors)
npm test        # runs the test suite (Node's built-in test runner)
```

CI runs both on every push and pull request to `dev` and `release`.

## Workflow

- `dev` is the default branch; `release` holds finished work.
- Create feature branches from `dev` (`feature/<name>`) and merge back by pull request.
- Direct pushes to `dev` and `release` are blocked by branch protection.

## Documentation

- [Product backlog](docs/product-backlog.md)
- [Sprint backlog](docs/sprint-backlog.md)

## AI use

Parts of this project were written with AI assistance (I Claude by Anthropic, and
Astra by Openai ). 