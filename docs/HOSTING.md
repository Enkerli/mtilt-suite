# Hosting the suite on mtilt.ca

*Written 2026-12-20; updated 2026-12-21, when the address moved to www, and
2026-12-22, when Koumbit moved it back to the bare name (see "Which name"). The plan for moving the site and the installers to the suite's own
domain, what is built for it, and the steps only Alex can take. The deploy FTP
account and the first upload have now run against Koumbit; the headers, the
rewrites and a full publish have not yet been checked there. The "Not known
yet" section is the honest list.*

## What changes, and why

Today the site lives at <https://enkerli.github.io/mtilt-suite/> and the
installers live as GitHub Actions artifacts in enkerli-juce. Both have a cost:

- **Installers need a GitHub sign-in and expire after 30 days.** A musicker
  arriving at the landing page can't get one. A GitHub Release would fix that,
  but every release is a tag, and tags are asked for one at a time.
- **Every Enkerli site shares one web origin**, `enkerli.github.io`. Browsers
  keep storage per origin, so a script injected into any Enkerli page (mvane
  yard's, DrawnQurve's, an old experiment's) could read what the suite's pages
  keep. This is finding 4 of the security audit; `tools/csp.mjs` narrows it, and
  says plainly that it cannot close it.
- **GitHub Pages can't send HTTP headers**, so the site's policy is a `<meta>`
  tag, and a meta policy can't say who may frame a page.

mtilt.ca, on Koumbit's shared hosting (Apache on Debian, AlternC panel, Let's
Encrypt), answers all three: the installers get permanent links with no
account, the suite gets an origin of its own, and Apache sends real headers.

GitHub Pages keeps running as it is. It is the fallback if the host is down,
and every link already out there keeps working.

## One origin for the suite, not one per app

Giving each app its own subdomain (`vane.mtilt.ca`, `twirl.mtilt.ca`…) looked
like the fuller fix for finding 4. It would break two things the suite is built
on, both of which only work inside one origin:

- **The bus between web apps.** Vane, Serpe, PitchFold, PickPCS, the chord
  dictionary, ProgGenie, Exquisite Fingerings and the Workspace talk over a
  `BroadcastChannel` named `enkerli-workspace`. A BroadcastChannel never crosses
  origins, so a progression sent from ProgGenie would stop reaching the
  Workspace.
- **Display preferences.** Text size, spacing, motion and colour scheme live in
  one `localStorage` record (`enkerli.prefs.v1`, packages/ui/prefs.js) so that a
  choice made in one app holds in all of them. That is a Universal Design
  promise; per-app origins would make each app ask again.

So the suite gets **one origin, `https://mtilt.ca`**, separate from every other
Enkerli site. That closes the part of finding 4 that mattered: nothing outside
the suite shares its storage any more. What remains is that the suite's own
pages share with each other, which is the design. Moving the remaining inline
scripts into files (another piece of work, in progress) is what narrows that
further.

A later option, not built: the **excerpts** are the one part made to be
embedded on other people's sites and they talk to no other app, so they could
move to their own subdomain (`takes.mtilt.ca`) at no cost to the bus.

## Which name

The plan was the bare name, `https://mtilt.ca`. On 2026-12-21 Koumbit's AlternC
panel wouldn't allow it: the bare name was a fixed redirect to www, and only
`www.mtilt.ca` could serve a folder, so the site moved to www and the
`.htaccess` sent the bare name there too.

On 2026-12-22 Koumbit changed the panel the other way: `www.mtilt.ca` now
redirects to `mtilt.ca`, and **`mtilt.ca` serves the site** (with PHP 8.3, which
the site doesn't use) from the same folder, `/www/mtilt.ca`, the one the
deploy FTP account opens in. The old `.htaccess` rule, bare name to www, then
looped against Koumbit's www-to-bare redirect, and the site stopped opening
(deploy run 51123973638: "Maximum (50) redirects followed").

So the address is **`https://mtilt.ca`** again. The `.htaccess` sends plain
HTTP and www to the bare name, the same way as Koumbit's redirect, never
against it. If Koumbit ever turns it around again, flip the two rules in
`hosting/mtilt.ca/htaccess` and the default `MTILT_SITE_URL` in both
repositories' workflows together.

Links that name `www.mtilt.ca` keep working, one redirect later. Both
workflows' checks follow redirects (`curl -L`), warn when `MTILT_SITE_URL`
isn't the address that actually serves the site, and fail on a redirect loop.


## What is on the host

```
mtilt.ca/                    the site, exactly the tree GitHub Pages gets
  .htaccess                  hosting/mtilt.ca/htaccess (headers, HTTPS, types)
  index.html, apps/, doc.html, excerpts/ …
  downloads/                 the installers, owned by enkerli-juce
    index.html               every piece, every platform, sizes, checksums
    latest.json              the same for programs; the landing page reads it
    SHA256SUMS.txt
    mac/mtilt-suite.pkg      mac/<piece>.pkg
    linux/mtilt-suite_amd64.deb, linux/<piece>-linux-x86_64.tar.gz
    windows/<piece>-windows-x64-setup.exe
    sources/                 which CI runs and commits each installer came from
```

**File names never carry a version**, so a link to
`https://mtilt.ca/downloads/mac/mtilt-suite.pkg` from a README or a forum post
always gets the newest build. The build number is on the page, in
`latest.json`, and inside each installer.

The whole set is about 1.2 GB (the suite's Linux tarball alone is about
330 MB). Only the newest set is kept, so it stays near that; Koumbit's smallest
plan has 50 GB.

## What runs, and when

| When | Where | What |
|---|---|---|
| A push to main touches the site | mtilt-suite `deploy-pages.yml` | Builds the site as before. Just before building, fetches <https://mtilt.ca/downloads/latest.json> so the landing page's **Download** section can link to the installers; without it, the section says where they are instead of linking to nothing. Publishes to GitHub Pages, then (job `mtilt-ca`) mirrors the same tree to mtilt.ca, leaving `downloads/` alone. |
| A piece's main branch gets a new build (any repo in enkerli-juce `tools/ci-builds`) | enkerli-juce `sync-installers.yml`, every quarter of an hour | Runs the installer workflows for just the pieces with a newer build, plus the whole suite; re-runs jobs GitHub never gave a runner; rebuilds an installer before its artifact expires (20 days); and starts `publish-downloads.yml` when installers are newer than the last publish. Looking on a schedule is how it notices other repos' merges without a personal token in each. |
| Either installer workflow finishes on main | enkerli-juce `publish-downloads.yml` | Takes the newest kept artifact of every installer, from whichever installer run made it, lays the files out with `tools/downloads-site`, and mirrors `downloads/`. Then downloads `latest.json` and one installer back from the site and checks them. |
| enkerli-juce published after the site's last deploy started | mtilt-suite `refresh-downloads.yml`, every quarter of an hour | Asks GitHub (not the host) when each last ran and starts `deploy-pages.yml`, so the **Download** section matches the folder. If the host doesn't answer the deploy, it takes the list from the publish's `downloads-latest` artifact instead. |

Both upload with **lftp over FTP with TLS**. Koumbit's shared hosting has no
SSH, so rsync and SFTP are out. Both jobs set `ftp:ssl-force`: if the server
doesn't offer TLS, they stop rather than send the password in the clear.

Until the secrets below exist, both jobs skip the upload and leave a notice
saying so. Nothing else changes.

The landing page's Download section is drawn when the site is built;
`refresh-downloads.yml` redeploys the site after each publish, so nobody has
to run **Deploy site** by hand for it.

## Alex's steps

All of these are in Koumbit's panel, GitHub's settings, or Terminal. Never
paste a password into a chat.

**1. The site's folder.** In the AlternC panel, open the domain `mtilt.ca`.
The bare `mtilt.ca` serves the folder (`/www/mtilt.ca`); `www` is Koumbit's
redirect to it ("Which name"). If the panel or Koumbit has put a password on the
site, take it off: the workflows' checks, and every visitor, get a 401 until
then.

**2. Let's Encrypt.** Ask the panel for a certificate for `mtilt.ca` and
`www.mtilt.ca`. Wait until <https://mtilt.ca> opens with a padlock, even if it
shows an empty page. This has to come first: the `.htaccess` sends every visitor
to HTTPS, which fails without a certificate.

**3. An FTP account just for deploys.** In the panel's FTP accounts, make one
(say `deploy`) whose folder is the site's folder from step 1, with a long
random password from your password manager. Note the FTP server's name the
panel shows.

**4. Check that it speaks TLS.** In Terminal on the Mac (any folder):

```bash
curl --ssl-reqd --user deploy ftp://FTP-SERVER-NAME/ --list-only
```

It asks for the password and lists the folder. If it fails with an SSL or TLS
error instead, ask Koumbit whether FTP over TLS ("explicit FTPS", `AUTH TLS`)
is available on shared hosting; stop here until it is.

**5. Give GitHub the account.** Both repos need it: `Enkerli/mtilt-suite` for
the site and `Enkerli/enkerli-juce` for the installers. Each `gh secret set`
asks for the value and doesn't show it:

```bash
for repo in Enkerli/mtilt-suite Enkerli/enkerli-juce; do
  gh secret set MTILT_FTP_HOST -R "$repo"
  gh secret set MTILT_FTP_USER -R "$repo"
  gh secret set MTILT_FTP_PASSWORD -R "$repo"
done
```

If the deploy account's folder is the site folder (step 3), that's all, and
`MTILT_FTP_DIR` must not be set (it defaults to `/`). Koumbit's deploy account
does open in the site folder; setting the variable to `/www/mtilt.ca` there
uploads into a nested `www/mtilt.ca` inside the site. If an account sees the
whole account instead, set where the site is, as that account sees it:

```bash
for repo in Enkerli/mtilt-suite Enkerli/enkerli-juce; do
  gh variable set MTILT_FTP_DIR -R "$repo" --body "/www/mtilt.ca"
done
```

(The same can be done in each repo's Settings › Secrets and variables ›
Actions.)

**6. First publish.** Installers first, then the site, so the landing page
finds the list:

```bash
gh workflow run publish-downloads.yml -R Enkerli/enkerli-juce
# wait for it to finish (gh run watch -R Enkerli/enkerli-juce), then:
gh workflow run deploy-pages.yml -R Enkerli/mtilt-suite
```

## Checking

After step 6, from any Terminal:

```bash
curl -sI https://mtilt.ca/ | grep -iE 'strict-transport|content-security|nosniff'
curl -sI https://mtilt.ca/excerpts/ | grep -i content-security
curl -sI https://mtilt.ca/downloads/mac/mtilt-suite.pkg | grep -iE 'content-disposition|content-type'
curl -sI http://mtilt.ca/ | grep -i location
curl -sI https://www.mtilt.ca/ | grep -i location
```

What each should show: the first, all three headers with
`frame-ancestors 'self'`; the second, `frame-ancestors *`; the third,
`attachment` and `application/octet-stream`; the fourth and fifth, a move to
`https://mtilt.ca/`. If headers are missing, Koumbit's Apache may not allow
`mod_headers` in `.htaccess`; the site still works, without them.

Then open <https://mtilt.ca> in a browser and try: an app that uses the bus
(ProgGenie sending to the Workspace), a display preference carrying from one
app to another, an excerpt playing, and a download from the Download section.
Nobody has done this yet.

## Not known yet

- **Whether `.htaccess` may set headers and rewrites** on their servers. It was
  checked on a local Apache 2.4 with the same modules; every directive is
  guarded, so a missing module skips that part.
- **Whether AlternC keeps its own files** (logs, stats, `.well-known`)
  inside the site folder. (The folder itself is known now: `/www/mtilt.ca`,
  which the deploy account sees as `/`.) The site mirror leaves
  `downloads/`, `.well-known/`, `logs/` and `stats/` alone in case it does.
- **How the host holds up.** Alex noticed Koumbit's own site being slow. GitHub
  Pages stays up as the fallback, and the downloads are a few hundred
  megabytes per visitor at most.
- **Big uploads over FTP.** The suite's Linux tarball is about 330 MB; lftp
  retries, but a shared host's FTP server may have its own limits.

## Later

- Point the excerpts' embed snippets and "made with" links
  (`docs/excerpts/`, `tools/player-kit`) at mtilt.ca once it has been up a
  while; today they name enkerli.github.io, which keeps working.
- The excerpts on their own subdomain, as above.
- Signed Windows installers, and the iPad builds through TestFlight
  ([enkerli-juce docs/IPAD_CLOUD_BUILDS.md](https://github.com/Enkerli/enkerli-juce/blob/main/docs/IPAD_CLOUD_BUILDS.md)).
