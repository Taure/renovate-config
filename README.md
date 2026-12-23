# renovate-config

Shared [Renovate](https://docs.renovatebot.com/) preset for Taure repos. It keeps OTP, rebar3, Hex deps, Taure/erlang-ci, GitHub Actions and Docker images up to date.

## Opt in

Add `renovate.json` to the repo root:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>Taure/renovate-config"]
}
```

The Renovate GitHub App must be installed on the repo.

## What it updates

| Source | Manager | Grouping |
| --- | --- | --- |
| `.tool-versions` / `mise.toml`: `erlang` | asdf / mise | `OTP` |
| Workflow inputs `otp-version`, `audit-otp-version` | custom regex | `OTP` |
| Last entry of `otp-matrix` | custom regex | `OTP` |
| `FROM erlang:x.y.z[-suffix][@sha256:...]` | dockerfile | `OTP` |
| `.tool-versions` / `mise.toml`: `rebar` | asdf / mise | `rebar3` |
| Workflow input `rebar3-version` | custom regex | `rebar3` |
| `Taure/erlang-ci/...@vX.Y.Z` | github-actions | `erlang-ci` |
| Other GitHub Actions | github-actions | per action |
| `rebar.config` Hex and git deps | rebar | per dep |
| Other Docker images | dockerfile / docker-compose | per image |

OTP pins move together: one PR per repo bumps `.tool-versions`, the workflow inputs and the Dockerfile base image. All `Taure/erlang-ci` refs move together to the same exact tag.

OTP values are tracked when they are `x.y` or `x.y.z`. OTP minor releases are tagged `x.y` (`OTP-29.2`), so an `x.y.z` pin can become `x.y`. Majors-only values (`'28'`) are left alone, and in `otp-matrix` only the last entry is bumped; earlier entries are intentional older majors. Four-part maintenance releases (`28.5.0.11`) are ignored. Matrix `include` list items (`- otp-version: '26.0'`) are not touched.

## Policy

- Minor, patch, digest and pin updates automerge once required checks pass (GitHub native auto-merge).
- Majors (OTP 30, Hex majors, Action majors) open a PR for review. Each major gets its own PR, separate from non-major updates.
- `rebar.config` deps never automerge. See [rebar.lock](#rebarlock).
- Schedule: before 7am Monday, Europe/Stockholm. Security updates are raised at any time.
- At most 4 PRs per hour and 10 open at once.
- Commit messages: `chore(deps): ...` for deps, OTP and rebar3, `ci: ...` for GitHub Actions and erlang-ci. Some repos cut no release for `ci:` commits.
- Actions are pinned by digest with the tag in a comment, except `Taure/erlang-ci`, which stays on an exact tag.
- Lock file maintenance is off.

## Repo requirements

For automerge to work:

- A ruleset on the default branch requiring the `ci / CI OK` check.
- "Allow auto-merge" enabled in the repo settings.
- CI runs on `pull_request` with no `paths-ignore`. A filtered workflow never reports the required check and the PR waits forever.

## rebar.lock

Renovate's `rebar` manager updates `rebar.config` but not yet `rebar.lock` (lock file support is pending upstream in renovatebot/renovate#42224). rebar3 builds the version in `rebar.lock` even when `rebar.config` asks for another, so CI on a Renovate PR tests the old version. For that reason `rebar.config` updates do not automerge. To land one, check out the branch, run `rebar3 upgrade <dep>`, commit `rebar.lock` and push.

Deps using `~> x.y` only get a PR when a release falls outside the range, which is usually a major. Lock file maintenance stays off until #42224 ships.

Plugins (`plugins`, `project_plugins`) are not extracted by the `rebar` manager. Git deps tracking a branch are skipped.

## Development

```sh
npx --yes --package renovate -- renovate-config-validator --strict --no-global default.json
node test/regex.mjs
node test/regex.mjs path/to/.github/workflows/*.yml
```

The second command checks the custom manager regexes against `test/fixtures/workflow.yml`. With file arguments it prints what each regex extracts.

## License

Apache-2.0
