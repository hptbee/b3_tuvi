# Disposable local release and rollback rehearsal

Run from this repository with two **specific** commits: a current commit after #861 and a rollback commit before #861 that both support Numerology and the smoke contract. The script uses the presence/absence of Pinnacle 22 `calculationReachability` to distinguish the artifacts, so arbitrary commit pairs are not interchangeable. It uses `git archive`, `npm ci` (network/cache required), two production frontend builds, temporary SQLite databases and loopback-only ports. Set `NUM_REHEARSAL_CHROMIUM` to a compatible Chromium executable if `/usr/bin/chromium` is unavailable.

```sh
bash backend/scripts/numerologyLocalRehearsal.sh 0b7ab1b581bc4ec5c8d864b3b75a695ad55762b0 496a5c4c379ab39559d4506ef0748a0f0687658d
```

A completed local run on 2026-11-22 using those exact commits and script SHA-256 `d8b5b1fc97cd92f9a5b5a30b63e1cd5b17bc5aea57840e4485fa73bf300ea455` passed both builds, the API smoke, direct SPA navigation and refresh with calculation, altered and missing catalog fail-closed checks, and the revision marker before and after rollback. It used a loopback `createApp`/warm wrapper and Vite preview, not the production server entry point or a deployed reverse proxy. Cleanup is handled by a shell trap; do not treat this as a live staging test, proxy quota validation, rollback drill in the deployment topology, or release approval.
