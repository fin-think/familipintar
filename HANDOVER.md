# Handover: Famili Pintar (familipintar.com)

Updated: 30 Nov 2026

## Working rules with Hasn
- Use Malay and keep it short and direct.
- Claude pushes the front-end (GitHub Pages repo).
- **Cloud Functions & Firestore rules:** Claude gives paste-only code, and Hasn deploys or publishes it himself. Functions live in `functions-tampal/` (a copy for reference). Deploy with `firebase deploy --only functions:<nama>`.
- **Ask first** before changing any working flow Hasn did not ask to change.
- For files Hasn already has, give **only the new code plus where to paste it**, never the whole file.
- Commit trailers:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: <session url>
  ```

## JomSolat (Dis 2026)
- App anak berasingan: `fin-think/jomsolat` → jomsolat.familipintar.com (tiada login; anonymous auth hanya bila dipautkan).
- Ibu bapa: tab **Solat** dalam `mykids.html` (pautkan kod 6 digit / QR `mykids.html?pautjs=KOD`, sahkan jemaah, luluskan hajat, hadiah rahsia masjid, dedah).
- Koleksi: `jomsolat_kod/{kod}`, `jomsolat_anak/{kid}` + `/hari/{tarikh}`, `jomsolat_ibubapa/{kid}`, `jomsolat_rahsia/{kid}`. Kiraan mata dikongsi: `jomsolat-kira.js` (salinan `kira.js` app anak; ubah kedua-duanya serentak).

## Stack
- Static HTML with ES modules, Firebase 10.8.1 (Auth, Firestore, Functions v1 in `asia-southeast1`), Tailwind CDN, GitHub Pages.
- Gemini: model `gemini-3.5-flash-lite`, secret `GEMINI_KEY`.
- Credits: the client may only lower `credit_balance`. New signups get 20 credits (create rule `<= 20`, with the `__sedangDaftar` guard). The free trial is 15 days.

## Key data concepts
- **Shared account:** the main account holder (induk) and their spouse (pasangan) share one account. Docs carry `uid` / `uid_pasangan`.
- **Invite chain:** `mynasab_links/{uid}` holds `{owner_uid, sasaran_id, status}`. Accounts that are not the main holder must also read links for the people they invited themselves (two-level chain). Salam Paut uses `linked_adik`.
- **weCare:** `group_id` is set by `tentukanKumpulan`. The spouse's side writes under its own uid and reads both groups. A new user who arrives through weCare gets a reminder to register their parents and invite siblings in myNasab. weCare and myNasab are described as "bersambung" (connected).
- **myFINPLAN ↔ OurMoney:**
  - Instruments have the shape `{name, value, monthly, rate, gram, price_per_gram, banks, om_sync}`.
  - OurMoney records carry `fp_instrumen`, `fp_delta`, `fp_gram`, `fp_arah` (keluar | pindah), `fp_ke` and `pindahan_simpanan`.
  - Bank balances from myFINPLAN appear as a pop-up in OurMoney, broken down by bank.
- **Kalendar FP:** reads both sides (main holder and spouse). From nowSihat it pulls **only** the wife's menstrual cycle, and only if sharing is ticked. Exercise routines are **not** pulled.

## nowSihat (latest work)
- **Collections:**
  - `nowsihat_log`
  - `nowsihat_senaman/{pid}_{tarikh}` = `{minit, sesi[]}`
  - `nowsihat_air/{pid}_{tarikh}` = `{ml, manis}`
  - `nowsihat_profil`
  - `nowsihat_laporan/{pid}_{jenis}_{mula}`
- **Report:** callable `laporanNowSihat({jenis, per, semak})`.
  - Weekly costs 1 credit, monthly 2 (from `tetapan_awam/harga`). Users generate it manually.
  - Minimum logged days: 3 for a week, 10 for a month.
  - A report that already exists is returned free.
  - Now also saves `harian[]` (per day: `kal`, `gula`, `nat`, `min`, `air`, `manis`, `ada`). **Deployed 30 Nov.**
- **PDF:** the `pdfLaporan()` button in `nowsihat.html` opens `window.print()` with A4 SVG charts:
  - score ring and the 6 score components
  - daily kalori, gula, exercise and water
  - donut charts for meal time and dish status
  - top kalori and gula contributors
  - AI advice

  Reports made before 30 Nov have no daily charts. **Not yet tested by Hasn on real data.**
- **Other features:**
  - The sweet-drinks card (cup icons) sits under water.
  - The camera FAB (`imbasTerus`) opens the camera straight away, with no auto-analysis.
  - The Imbas card in the main menu stays as it is.

## Other files touched recently
- `wecare.html`, `gotravel.html`, `kalendar.html`, `index.html`
- `mynasab/app.js` (v=74), `mynasab/index.html`
- `app/myfinplan.html`, `mykids.html` (auto-save to myTADBIR), `admin.html`, `ourmoney.html`
- `cara-guna.js` (nowSihat v=12, OurMoney v=10, weCare v=7)
- `terma-privasi.html`, `kembali-app.js`, `og-*.jpg`
- Functions: `hantar-push.js`, `peringatan-checklist40.js` (Urgency high), `langgan-app.js` (trial 15)
- Deleted: `myedukids`, `success.html`
- Kept: `peringatan40.html` (used by notifications)

## Hasn's own checks (pending)
- [ ] Test the nowSihat PDF on a new report (phone and desktop).
- [ ] Billplz top-up: `success.html` has been deleted, so the return page might 404, but the webhook still adds the credit.
- [ ] Affiliate signup through `?ref=`.
- [ ] weCare push notifications on the spouse's side.
- [ ] Ustaz review of the 30 sunnah and the meTime fiqh text.
- [ ] Gemini budget alert.

## Still to discuss / after launch
- OurMoney "Dividen / keuntungan" record type (not yet decided).
- Decide what to do with `finance.html`.
- Merge the Mandarin files, use toasts instead of `alert()`, move to a Tailwind build, add LPs for the other apps.
- Keep a copy of `firestore.rules` in the repo.
- Tighten the read rule for `mynasab_nodes` (currently `login()`).
- Phase 2.
