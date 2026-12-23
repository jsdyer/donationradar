# Donation Radar

Explore reported federal contributions and compare return versions. Keep source corrections visible without guessing who a contributor is.

Open https://coolcode.ca/donationradar/

<!-- coolcode:guide -->
Search all Canada or choose any province or territory. The explorer starts in British Columbia for a smaller download. All Canada includes blank and NA codes. The 2023 returns can list several people under the same name or combine many contributions in one row.
<!-- /coolcode:guide -->

The national comparison sums integer cents from reviewed ordinary contribution groups in the selected snapshot. Party and regional shares include rows without a province in the denominator. Open a party and choose All Canada or a region to inspect its records. This resets the record filters to that reviewed selection. The national view stays independent of regional filters. The review comparison subtracts submitted ordinary totals from reviewed ordinary totals. Directed contributions have their own figure.

Some contributor labels combine many smaller amounts. The explorer flags the “Contributions of $… or less” labels in the source. The amount on such a row is a group total. Open [the rows without a province](https://coolcode.ca/donationradar/?province=UNKNOWN#pooled-note) for examples. The under-$100 share counts rows by their displayed amount, so a large grouped row can contain smaller contributions that this calculation cannot separate. The URL remembers the area and return version. Name searches remain local.

The examples come from the selected area, return version and archive capture. They reset the search, party, contribution type and amount range. Choose a different province to see its parties and amounts. The return comparison uses province, party and type across both versions, independent of text and amount filters. CSV exports include the matching contribution dates. No extra refresh or service is needed. Run the tests and build below, then push to main for Pages publication.

## Sources and interpretation

The initial complete cohort is registered-party annual returns for the year ending in 2023, across all reported provinces and territories. More recent reviewed cohorts were incomplete at the initial capture. Annual and quarterly totals are not combined.

Submitted and reviewed versions are separate datasets. Compare aggregate return cohorts or exact reported-row multisets; the source supplies no stable contribution identifier that would justify pairing a corrected row to a particular person.

Only reported contributor name, province, entity, period and contribution figures are retained. Street addresses, cities and postal codes are excluded. Identical public rows remain distinct occurrences rather than being silently removed.

Directed contributions to leadership contestants are kept separate from ordinary party contributions. Names can refer to different people, and one person can appear in several forms. Counts describe reported records, never unique donors.

## Collection and archive

Schedule: **Weekly** (`37 7 * * 5`, UTC). GitHub schedules are best effort. Scheduled and manual runs collect, validate, commit dated snapshots and deploy. A first code push also collects if no saved dataset exists. Other code pushes rebuild the saved dataset offline.

`data/current.json` contains aggregate cohorts, metadata and an index of immutable province/version shards. Contribution records are in `archive/shards/*.json.gz`; a regional search downloads one file. [All Canada](https://coolcode.ca/donationradar/?province=ALL#explorer) loads every region for one return version and checks the record counts before displaying results. The archive count describes aggregate cohorts, while the overview reports contribution records. `archive/YYYY-MM/*.json.gz` retains distinct captured versions; `data/history.json` lists them. Identical data checks update the check time without manufacturing a change. An initial capture is labelled baseline. Archive data is tracked in Git and does not expire with Actions artifacts. The site has snapshot selection, filtering, source detail, CSV export and an RSS change feed.

The default build needs no network. Failed source validation does not replace the published dataset. Optional `HEALTHCHECKS_PING_URL` sends start/success/failure pings for collection runs; no accuracy email is implied.

```sh
python3 -m pip install -r requirements.txt
python3 scripts/collect.py
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
```

## Privacy

Search and filters are local to the browser; no upstream request is made by filtering. Public data collection runs in GitHub Actions. The shared CoolCode counter records aggregate page opens, without searches or filter values. The explorer and collector run without Cloudflare changes. To enable shared visit counts and private issue reports, add `donationradar` to the existing `coolcode-visitor-api` Worker’s `toolList` and deploy it, if not already registered. See the [batch setup notes](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tier1-tools.md).

## Software and attribution

Application code is MIT licensed; upstream data retains its original licence and attribution. Follow the source links for original records and terms.

<!-- schedule-reliability -->
## Schedule reliability

GitHub Actions schedules refreshes through [pages.yml](.github/workflows/pages.yml). GitHub can disable public schedules after 60 days of inactivity. The weekly [schedule guard](.github/workflows/schedule-guard.yml) asks GitHub to keep the listed workflows and the guard itself enabled. It can restore workflows disabled for inactivity, respects manual disables and never collects data.

The [CoolCode VPS watchdog](https://github.com/jsdyer/jsdyer.github.io/tree/main/services/refresh-watchdog) checks the central registry every five minutes. With GitHub App access, it can request an overdue run through GitHub Actions after a grace period. A dispatch alone does not confirm publication. Compare the [run history](https://github.com/jsdyer/donationradar/actions) with the [published freshness data](https://coolcode.ca/donationradar/data/current.json).
<!-- /schedule-reliability -->
