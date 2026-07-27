globalThis.__nitro_main__ = import.meta.url;
import { n as HTTPError, r as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx+unenv.mjs";
import { t as HookableCore } from "./_libs/hookable.mjs";
import { r as FastResponse } from "./_libs/h3-v2+rou3+srvx.mjs";
//#region #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
//#endregion
//#region #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/icon-192.png": {
		"type": "image/png",
		"etag": "\"2a03-wZY+YysAHlM2qE3UIVhhDbnWqus\"",
		"mtime": "2026-07-25T05:49:13.480Z",
		"size": 10755,
		"path": "../public/icon-192.png"
	},
	"/agent.md": {
		"type": "text/markdown; charset=utf-8",
		"etag": "\"1021-LYxP817MzhQdW80/lzSAgHYJOmo\"",
		"mtime": "2026-07-25T14:38:52.155Z",
		"size": 4129,
		"path": "../public/agent.md"
	},
	"/Hackathon Mock Bank Final.postman_collection.json": {
		"type": "application/json",
		"etag": "\"4d5b-HyKIWdXVjTGYeF3onQdxP2xO3t8\"",
		"mtime": "2026-07-25T06:04:05.529Z",
		"size": 19803,
		"path": "../public/Hackathon Mock Bank Final.postman_collection.json"
	},
	"/assets/arrow-down-right-DIFV8EBb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9f-89JpUMSZzkVRsHGJeIq5pCVrV1Y\"",
		"mtime": "2026-07-25T17:51:27.838Z",
		"size": 159,
		"path": "../public/assets/arrow-down-right-DIFV8EBb.js"
	},
	"/manifest.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"269-h9eI98iAIId0+wDTh3M8v5qy1L0\"",
		"mtime": "2026-07-25T05:49:13.482Z",
		"size": 617,
		"path": "../public/manifest.webmanifest"
	},
	"/JAVA HACKATHON 2026 (1).pdf": {
		"type": "application/pdf",
		"etag": "\"3db8b-JMV73U96bunH3qDR+GAb3TDNx14\"",
		"mtime": "2026-07-25T06:04:18.103Z",
		"size": 252811,
		"path": "../public/JAVA HACKATHON 2026 (1).pdf"
	},
	"/JAVA HACKATHON 2026.pdf": {
		"type": "application/pdf",
		"etag": "\"3db8b-JMV73U96bunH3qDR+GAb3TDNx14\"",
		"mtime": "2026-07-25T05:10:17.980Z",
		"size": 252811,
		"path": "../public/JAVA HACKATHON 2026.pdf"
	},
	"/assets/activity-Cwe4J5O5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e0-i1NMc0Cz/07mv2BTXWbYeGtcRXI\"",
		"mtime": "2026-07-25T17:51:27.838Z",
		"size": 224,
		"path": "../public/assets/activity-Cwe4J5O5.js"
	},
	"/icon-512.png": {
		"type": "image/png",
		"etag": "\"2a03-wZY+YysAHlM2qE3UIVhhDbnWqus\"",
		"mtime": "2026-07-25T05:49:13.481Z",
		"size": 10755,
		"path": "../public/icon-512.png"
	},
	"/assets/accounts-TwnXoirB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"349a-wOOdIsG+4GWVqZTmSbqK7bB7Io8\"",
		"mtime": "2026-07-25T17:51:27.837Z",
		"size": 13466,
		"path": "../public/assets/accounts-TwnXoirB.js"
	},
	"/assets/arrow-up-right-D-yJxHzO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9d-5quE6Zrlbx5LRmAp1llkPiYZkFY\"",
		"mtime": "2026-07-25T17:51:27.839Z",
		"size": 157,
		"path": "../public/assets/arrow-up-right-D-yJxHzO.js"
	},
	"/assets/auth-middleware-0qhUJWWd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e-Gg8GXnp1l+IzDwJUgTkEPftepbE\"",
		"mtime": "2026-07-25T17:51:27.840Z",
		"size": 78,
		"path": "../public/assets/auth-middleware-0qhUJWWd.js"
	},
	"/assets/AreaChart-CgttwXum.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5b755-MjSNaAkms8ez7vDQyFDbuLtexU0\"",
		"mtime": "2026-07-25T17:51:27.834Z",
		"size": 374613,
		"path": "../public/assets/AreaChart-CgttwXum.js"
	},
	"/assets/arrow-right-yxAg-Smf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9b-sl1BqyEAZWPvBAz0709s6IhWMQg\"",
		"mtime": "2026-07-25T17:51:27.839Z",
		"size": 155,
		"path": "../public/assets/arrow-right-yxAg-Smf.js"
	},
	"/assets/assistant-BhOZACFD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"333d6-8UNQ2b1RMNMIULctF/6dhJvdWTU\"",
		"mtime": "2026-07-25T17:51:27.840Z",
		"size": 209878,
		"path": "../public/assets/assistant-BhOZACFD.js"
	},
	"/assets/balances-Bl5nA9ua.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6f09-DJ1T/00y76GJFDmPAaEkfhVhxfc\"",
		"mtime": "2026-07-25T17:51:27.842Z",
		"size": 28425,
		"path": "../public/assets/balances-Bl5nA9ua.js"
	},
	"/assets/automation-CkG5RXkP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7fb8-HufCrdweJbeMAanDk/+ATlYdpXE\"",
		"mtime": "2026-07-25T17:51:27.841Z",
		"size": 32696,
		"path": "../public/assets/automation-CkG5RXkP.js"
	},
	"/assets/BarChart-DeHdiMVw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"129-ZRnq0VTGwMkLYt+BOD7Jmp4YlOw\"",
		"mtime": "2026-07-25T17:51:27.834Z",
		"size": 297,
		"path": "../public/assets/BarChart-DeHdiMVw.js"
	},
	"/assets/budgets.functions-DFRVYoP2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ef-cetiQmh9ufyQn+Kvej45Vzy49w0\"",
		"mtime": "2026-07-25T17:51:27.844Z",
		"size": 495,
		"path": "../public/assets/budgets.functions-DFRVYoP2.js"
	},
	"/assets/automation-builder-DKBblAe8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2c7e-JvUEVjm0Ck3Krg2i8f6O5vBxv1I\"",
		"mtime": "2026-07-25T17:51:27.842Z",
		"size": 11390,
		"path": "../public/assets/automation-builder-DKBblAe8.js"
	},
	"/assets/brain-circuit-D-JXzF5O.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"316-6M8YQnU9Nj1gL9LdutUYZJezQMk\"",
		"mtime": "2026-07-25T17:51:27.843Z",
		"size": 790,
		"path": "../public/assets/brain-circuit-D-JXzF5O.js"
	},
	"/assets/building-2-BinuYT8f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"175-YySQEbgSwGF9+A/x0qQb+MvQ7MI\"",
		"mtime": "2026-07-25T17:51:27.844Z",
		"size": 373,
		"path": "../public/assets/building-2-BinuYT8f.js"
	},
	"/assets/budget-EXxbwDAa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"66b1-kRWa0/aOQAtk26DU7t0qxFRyJ/Y\"",
		"mtime": "2026-07-25T17:51:27.843Z",
		"size": 26289,
		"path": "../public/assets/budget-EXxbwDAa.js"
	},
	"/assets/calendar-D7J1Q0F9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f7-+u2+PO/68xhvok5imvy/5vU4wEo\"",
		"mtime": "2026-07-25T17:51:27.845Z",
		"size": 247,
		"path": "../public/assets/calendar-D7J1Q0F9.js"
	},
	"/assets/CartesianGrid-CUdJcggc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19d9-XQu70xnLTvuZoNi22OBMoOZh5+U\"",
		"mtime": "2026-07-25T17:51:27.835Z",
		"size": 6617,
		"path": "../public/assets/CartesianGrid-CUdJcggc.js"
	},
	"/assets/cashflow-CRcB9UCh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"58f0-cC4WPh4BMT6FsLA5nfFuJ6/jqsM\"",
		"mtime": "2026-07-25T17:51:27.845Z",
		"size": 22768,
		"path": "../public/assets/cashflow-CRcB9UCh.js"
	},
	"/assets/categories-xVvbTxw-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"44f2-sW9E9SJEYHSIgGQNue5RV7GtYMY\"",
		"mtime": "2026-07-25T17:51:27.846Z",
		"size": 17650,
		"path": "../public/assets/categories-xVvbTxw-.js"
	},
	"/assets/check-d3Ik6BaW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"72-7Qu9pn67QYxh9giUqJqagnQLL4E\"",
		"mtime": "2026-07-25T17:51:27.846Z",
		"size": 114,
		"path": "../public/assets/check-d3Ik6BaW.js"
	},
	"/assets/circle-check-IXYGFYNT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a8-nASuptevkyL7019rv+1lCO9PdvY\"",
		"mtime": "2026-07-25T17:51:27.848Z",
		"size": 168,
		"path": "../public/assets/circle-check-IXYGFYNT.js"
	},
	"/assets/chevron-right-CM74shpa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"78-wrFGetkZuh3Rhncmx9xaHJ2fwoY\"",
		"mtime": "2026-07-25T17:51:27.847Z",
		"size": 120,
		"path": "../public/assets/chevron-right-CM74shpa.js"
	},
	"/assets/circle-alert-CpJWksQ0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f0-1ov+bO1dZy9jhuZXhE+SwebydWY\"",
		"mtime": "2026-07-25T17:51:27.848Z",
		"size": 240,
		"path": "../public/assets/circle-alert-CpJWksQ0.js"
	},
	"/assets/circle-x-ChNe5rMj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c5-SqdPQoJkE2xbW6uKkzbxFELevDE\"",
		"mtime": "2026-07-25T17:51:27.849Z",
		"size": 197,
		"path": "../public/assets/circle-x-ChNe5rMj.js"
	},
	"/assets/clock-Dr78sQjh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9f-m8SE40LNFGPJ9Nn2JWQWMKx7Q5w\"",
		"mtime": "2026-07-25T17:51:27.851Z",
		"size": 159,
		"path": "../public/assets/clock-Dr78sQjh.js"
	},
	"/assets/ComposedChart-HInfSyV4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ef0-QT7eZv1yWirLPpV8MbmZbbxFx0k\"",
		"mtime": "2026-07-25T17:51:27.835Z",
		"size": 12016,
		"path": "../public/assets/ComposedChart-HInfSyV4.js"
	},
	"/assets/copy-BXqTeJrC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2-21G53STDY18RJLkX+oosatl3244\"",
		"mtime": "2026-07-25T17:51:27.851Z",
		"size": 226,
		"path": "../public/assets/copy-BXqTeJrC.js"
	},
	"/assets/dashboard-CufQaZVE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"50af-lV+/ciVwIjCd23XA/ViNSRlGB0c\"",
		"mtime": "2026-07-25T17:51:27.852Z",
		"size": 20655,
		"path": "../public/assets/dashboard-CufQaZVE.js"
	},
	"/assets/database-B8cVPOA4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e9-s28cO5i9c0xPHq2D++8lpEZALuA\"",
		"mtime": "2026-07-25T17:51:27.852Z",
		"size": 233,
		"path": "../public/assets/database-B8cVPOA4.js"
	},
	"/assets/dist-CEgXJAsH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"91de-9/fEQmqbJLRU/CJwq/wWS61zBww\"",
		"mtime": "2026-07-25T17:51:27.853Z",
		"size": 37342,
		"path": "../public/assets/dist-CEgXJAsH.js"
	},
	"/assets/dollar-sign-DCdn7qXI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d1-hHL0EeqX2HeL4Od5t0zIw8XWv9s\"",
		"mtime": "2026-07-25T17:51:27.853Z",
		"size": 209,
		"path": "../public/assets/dollar-sign-DCdn7qXI.js"
	},
	"/assets/export-x-C4dnkl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9d1-AnzbEhGMqjqBWymFv9PdYxu8NXE\"",
		"mtime": "2026-07-25T17:51:27.854Z",
		"size": 2513,
		"path": "../public/assets/export-x-C4dnkl.js"
	},
	"/assets/filter-bar-BonfCl2w.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e4-g/+tCE/nhocmY8p/oApCV41o7lk\"",
		"mtime": "2026-07-25T17:51:27.854Z",
		"size": 1252,
		"path": "../public/assets/filter-bar-BonfCl2w.js"
	},
	"/assets/finos-ui-BGy74mC8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b32-jvXZnOIddS6UCGCBCsPoKxVkN5I\"",
		"mtime": "2026-07-25T17:51:27.855Z",
		"size": 2866,
		"path": "../public/assets/finos-ui-BGy74mC8.js"
	},
	"/assets/funnel-6U1J6qZm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f6-sK2Ra87dKxpXgfnpSTIsgyKkjzs\"",
		"mtime": "2026-07-25T17:51:27.856Z",
		"size": 246,
		"path": "../public/assets/funnel-6U1J6qZm.js"
	},
	"/assets/fraud-CZJ3S2Rc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5d35-F3+MQS1ueUmWIlD6fst2X4R0msY\"",
		"mtime": "2026-07-25T17:51:27.855Z",
		"size": 23861,
		"path": "../public/assets/fraud-CZJ3S2Rc.js"
	},
	"/assets/git-branch-CWUKxiyF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"db-gACYe9pY2YJeYqALXUfN7MwYx10\"",
		"mtime": "2026-07-25T17:51:27.856Z",
		"size": 219,
		"path": "../public/assets/git-branch-CWUKxiyF.js"
	},
	"/assets/goals-XKbFbSZp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6367-UPl9Y9VTkYY+53+WK2NdEYH2ark\"",
		"mtime": "2026-07-25T17:51:27.857Z",
		"size": 25447,
		"path": "../public/assets/goals-XKbFbSZp.js"
	},
	"/assets/health-Cc1wktZ2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fc3-ReyCnTt8wZweq8QCanmzUFvJMZs\"",
		"mtime": "2026-07-25T17:51:27.857Z",
		"size": 4035,
		"path": "../public/assets/health-Cc1wktZ2.js"
	},
	"/assets/history-DKWeI0D0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e3-WGnmjxFBW8syovrs2UmPZP6UWbk\"",
		"mtime": "2026-07-25T17:51:27.857Z",
		"size": 227,
		"path": "../public/assets/history-DKWeI0D0.js"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"325e31-nn5VjYfo0udXsrIjUynv7qZhF3U\"",
		"mtime": "2026-06-14T09:36:15.748Z",
		"size": 3300913,
		"path": "../public/favicon.png"
	},
	"/assets/income-uwS_QvsO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7367-+kGMmcTKMRgS2a+Ynv0N/ZstXvc\"",
		"mtime": "2026-07-25T17:51:27.858Z",
		"size": 29543,
		"path": "../public/assets/income-uwS_QvsO.js"
	},
	"/assets/insights-DP29HaSU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1568-c/FBz3nlweOHnEFvvGuDT0hUfEc\"",
		"mtime": "2026-07-25T17:51:27.858Z",
		"size": 5480,
		"path": "../public/assets/insights-DP29HaSU.js"
	},
	"/assets/jsx-runtime-DJVDe6nZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a8-5kBviIss6s2+fL3Y6FEoGvr9EiE\"",
		"mtime": "2026-07-25T17:51:27.859Z",
		"size": 424,
		"path": "../public/assets/jsx-runtime-DJVDe6nZ.js"
	},
	"/assets/landmark-LTRlPhqa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"186-EX48WkdA1lDrLb3Z0cBROQbr2fY\"",
		"mtime": "2026-07-25T17:51:27.860Z",
		"size": 390,
		"path": "../public/assets/landmark-LTRlPhqa.js"
	},
	"/assets/lightbulb-CQdjwBxx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"284-LMeLJrMfo3KOZ7SZVEvEh4bpc/w\"",
		"mtime": "2026-07-25T17:51:27.860Z",
		"size": 644,
		"path": "../public/assets/lightbulb-CQdjwBxx.js"
	},
	"/assets/Line-qvvPhb-t.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a20-N+1UakdZUXyvZWKAetpyfG3U3F4\"",
		"mtime": "2026-07-25T17:51:27.836Z",
		"size": 10784,
		"path": "../public/assets/Line-qvvPhb-t.js"
	},
	"/assets/LineChart-COXGwMGO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"101-LhjLcVofQeFMlWdfEiBn9iGNeYI\"",
		"mtime": "2026-07-25T17:51:27.836Z",
		"size": 257,
		"path": "../public/assets/LineChart-COXGwMGO.js"
	},
	"/assets/loader-circle-DDpoc0GE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"86-Wf3hgXva/l4GQ7Yk3Hh40bVGGNc\"",
		"mtime": "2026-07-25T17:51:27.861Z",
		"size": 134,
		"path": "../public/assets/loader-circle-DDpoc0GE.js"
	},
	"/assets/live.functions-D_l9T35O.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21c-37WPXfOM9zDhfGIazG/R01DLWfg\"",
		"mtime": "2026-07-25T17:51:27.861Z",
		"size": 540,
		"path": "../public/assets/live.functions-D_l9T35O.js"
	},
	"/assets/lock-5PwK0va7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c4-OxSv1LXWh91ww+ijgGnjk315gVk\"",
		"mtime": "2026-07-25T17:51:27.861Z",
		"size": 196,
		"path": "../public/assets/lock-5PwK0va7.js"
	},
	"/assets/login-x3rM619a.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"228d-8+4dAzpwUfgY1rJ4+m4tjpffS68\"",
		"mtime": "2026-07-25T17:51:27.862Z",
		"size": 8845,
		"path": "../public/assets/login-x3rM619a.js"
	},
	"/assets/mail-C-1xg8OO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cb-A8iR6MM1NGOgAm0BkanGIh3fhNA\"",
		"mtime": "2026-07-25T17:51:27.862Z",
		"size": 203,
		"path": "../public/assets/mail-C-1xg8OO.js"
	},
	"/assets/memory-DX7cmuAy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"454-FRAJebMAaY+gMxovbWuu53pN/cU\"",
		"mtime": "2026-07-25T17:51:27.863Z",
		"size": 1108,
		"path": "../public/assets/memory-DX7cmuAy.js"
	},
	"/assets/message-square-D07lNGoa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"df-52Y9bHSExEBa2AJP8BJddxBCZ9U\"",
		"mtime": "2026-07-25T17:51:27.863Z",
		"size": 223,
		"path": "../public/assets/message-square-D07lNGoa.js"
	},
	"/assets/minus-BmjnYpbP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6b-2VlCmhwNTHfmHvfg91J0X2y6EN8\"",
		"mtime": "2026-07-25T17:51:27.863Z",
		"size": 107,
		"path": "../public/assets/minus-BmjnYpbP.js"
	},
	"/assets/ml.functions-CzsXdhy2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"650-n+QqcE/HerlcmthmIjeOzt9uD+I\"",
		"mtime": "2026-07-25T17:51:27.864Z",
		"size": 1616,
		"path": "../public/assets/ml.functions-CzsXdhy2.js"
	},
	"/assets/mouse-pointer-2-DFCUOfqP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f1-NDEFhHwcNGtqS7LhwxqJ5pv8pP4\"",
		"mtime": "2026-07-25T17:51:27.864Z",
		"size": 241,
		"path": "../public/assets/mouse-pointer-2-DFCUOfqP.js"
	},
	"/assets/notifications-C5qP-1uE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"eb2-CsaBe3Ic9kYTW3lAgynTHDn+EYg\"",
		"mtime": "2026-07-25T17:51:27.865Z",
		"size": 3762,
		"path": "../public/assets/notifications-C5qP-1uE.js"
	},
	"/assets/payments-DC9RLhgj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"40b2-glI6ucuhdg0V1sWo8WpXqYL3Lnc\"",
		"mtime": "2026-07-25T17:51:27.865Z",
		"size": 16562,
		"path": "../public/assets/payments-DC9RLhgj.js"
	},
	"/assets/index-zmelyIAD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"acab6-Z4Dcu7yZxKWzBJRBqKEKL/bitGw\"",
		"mtime": "2026-07-25T17:51:27.833Z",
		"size": 707254,
		"path": "../public/assets/index-zmelyIAD.js"
	},
	"/assets/percent-jrwQUL4P.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e8-ISGdshKr6tN53JeOz+zksxntjHE\"",
		"mtime": "2026-07-25T17:51:27.866Z",
		"size": 232,
		"path": "../public/assets/percent-jrwQUL4P.js"
	},
	"/assets/PieChart-Cj5V5PC-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"64c4-mk0TXnm0wv+JaYWl78s1fLc+cgo\"",
		"mtime": "2026-07-25T17:51:27.837Z",
		"size": 25796,
		"path": "../public/assets/PieChart-Cj5V5PC-.js"
	},
	"/assets/piggy-bank-CH1S3VEV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"18f-ijOPERNSAwbCel5doFWaBOCBhFo\"",
		"mtime": "2026-07-25T17:51:27.869Z",
		"size": 399,
		"path": "../public/assets/piggy-bank-CH1S3VEV.js"
	},
	"/assets/play-bq8bZhni.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b4-/FS0qfJnN+pYT/kv3g9AwRqNt9U\"",
		"mtime": "2026-07-25T17:51:27.869Z",
		"size": 180,
		"path": "../public/assets/play-bq8bZhni.js"
	},
	"/assets/plus-CW7QdIIg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8f-dJgLUkwS7Gqtd1nIYUpgUs9lNX8\"",
		"mtime": "2026-07-25T17:51:27.870Z",
		"size": 143,
		"path": "../public/assets/plus-CW7QdIIg.js"
	},
	"/assets/react-dom-DwDvjPh7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dcf-oI4enlZvEugl1MMq1E0gufb6vLE\"",
		"mtime": "2026-07-25T17:51:27.871Z",
		"size": 3535,
		"path": "../public/assets/react-dom-DwDvjPh7.js"
	},
	"/assets/profile-CYaAm0dz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1778-Wuc9Go69zLYDlY7G89bUc2jGnKE\"",
		"mtime": "2026-07-25T17:51:27.871Z",
		"size": 6008,
		"path": "../public/assets/profile-CYaAm0dz.js"
	},
	"/assets/predictor-Dkp5uyOH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ba7-uEb14oc6ZPBvWQFty/WY065EhPw\"",
		"mtime": "2026-07-25T17:51:27.870Z",
		"size": 7079,
		"path": "../public/assets/predictor-Dkp5uyOH.js"
	},
	"/assets/react-mKr9-DnF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fe3-OCA3w1U5Ape2AE8MalStJch35MM\"",
		"mtime": "2026-07-25T17:51:27.871Z",
		"size": 8163,
		"path": "../public/assets/react-mKr9-DnF.js"
	},
	"/assets/repeat-D1cWjGIr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"106-kn+X/IkZy8z3JFvK70q2y8d28sc\"",
		"mtime": "2026-07-25T17:51:27.872Z",
		"size": 262,
		"path": "../public/assets/repeat-D1cWjGIr.js"
	},
	"/assets/recommendations-CRyGNqxj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ec9-e0VSH73Cpnk79LKWWgJlZ7zgCnw\"",
		"mtime": "2026-07-25T17:51:27.872Z",
		"size": 7881,
		"path": "../public/assets/recommendations-CRyGNqxj.js"
	},
	"/assets/reports-DfaOd4hS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15cd-5MGysDIFsoM9Vl44NpHU+KSQTh4\"",
		"mtime": "2026-07-25T17:51:27.873Z",
		"size": 5581,
		"path": "../public/assets/reports-DfaOd4hS.js"
	},
	"/assets/routes-D33OMuBE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a5a-ChYn+leiBLiwriSROVWA6Ax6nFk\"",
		"mtime": "2026-07-25T17:51:27.873Z",
		"size": 10842,
		"path": "../public/assets/routes-D33OMuBE.js"
	},
	"/assets/rules-D8pK9-d2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5eeb-rzzMXIsmCZ0Gwm5kuAvJHAfTJ1M\"",
		"mtime": "2026-07-25T17:51:27.874Z",
		"size": 24299,
		"path": "../public/assets/rules-D8pK9-d2.js"
	},
	"/assets/schema-DI2qIvMI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a7e-n3+zZusewypirbCdciA8zXt81KA\"",
		"mtime": "2026-07-25T17:51:27.874Z",
		"size": 10878,
		"path": "../public/assets/schema-DI2qIvMI.js"
	},
	"/assets/send-BGWdOpie.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"118-IZKr7FC1cvD//d6bGBT9xx/tANA\"",
		"mtime": "2026-07-25T17:51:27.875Z",
		"size": 280,
		"path": "../public/assets/send-BGWdOpie.js"
	},
	"/assets/search-Bnd9rXQj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"920-CcmR7apm9Y4bHZ30rCBjGYFvLeY\"",
		"mtime": "2026-07-25T17:51:27.875Z",
		"size": 2336,
		"path": "../public/assets/search-Bnd9rXQj.js"
	},
	"/assets/settings-2-C26zbG8G.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f2-09cL6CzOGaWx4Bch6TamVhdE2K4\"",
		"mtime": "2026-07-25T17:51:27.875Z",
		"size": 242,
		"path": "../public/assets/settings-2-C26zbG8G.js"
	},
	"/assets/settings-CsI2Hi1O.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b87-bbVSKbvNcwbj2qGRo65iNHtC6yA\"",
		"mtime": "2026-07-25T17:51:27.876Z",
		"size": 11143,
		"path": "../public/assets/settings-CsI2Hi1O.js"
	},
	"/assets/setup-DaE11_FJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b65-8SqwFUJj32UH+oBkNznO2Em118I\"",
		"mtime": "2026-07-25T17:51:27.877Z",
		"size": 7013,
		"path": "../public/assets/setup-DaE11_FJ.js"
	},
	"/assets/setup.functions-eImStgG2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19d-B2W75xOk76810QZ1tlx3tT/MFvk\"",
		"mtime": "2026-07-25T17:51:27.879Z",
		"size": 413,
		"path": "../public/assets/setup.functions-eImStgG2.js"
	},
	"/assets/shopping-bag-T8su27YV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14a-dyyaR8eX0Mo9TxbauvI4HBMZ398\"",
		"mtime": "2026-07-25T17:51:27.879Z",
		"size": 330,
		"path": "../public/assets/shopping-bag-T8su27YV.js"
	},
	"/assets/smart-workflows-wHJ2PJHx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5ca4-3lG0UvctSfgq3GWp8FS8AkDbkSA\"",
		"mtime": "2026-07-25T17:51:27.880Z",
		"size": 23716,
		"path": "../public/assets/smart-workflows-wHJ2PJHx.js"
	},
	"/assets/spending-DKODR2JK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6e07-a818O0q64wUHMAvPROwPhySbUSU\"",
		"mtime": "2026-07-25T17:51:27.880Z",
		"size": 28167,
		"path": "../public/assets/spending-DKODR2JK.js"
	},
	"/assets/tag-CanKIi2Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e7-eQbYphZS6fX8LDDcnujKhOn39Yw\"",
		"mtime": "2026-07-25T17:51:27.881Z",
		"size": 487,
		"path": "../public/assets/tag-CanKIi2Y.js"
	},
	"/assets/styles-CFUbD-Sq.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1e0ef-ziZT++9BcPaqnz7iY8Vvsmm8pgw\"",
		"mtime": "2026-07-25T17:51:27.886Z",
		"size": 123119,
		"path": "../public/assets/styles-CFUbD-Sq.css"
	},
	"/assets/timer-C38mNeF9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e4-xKXotJ2uEm6q/tg9jXF572GUNxs\"",
		"mtime": "2026-07-25T17:51:27.881Z",
		"size": 228,
		"path": "../public/assets/timer-C38mNeF9.js"
	},
	"/assets/transactions-DlYneEIo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2389-+4RgBBrz+I0yeILtiWiqblpeUCs\"",
		"mtime": "2026-07-25T17:51:27.882Z",
		"size": 9097,
		"path": "../public/assets/transactions-DlYneEIo.js"
	},
	"/assets/trash-2-BEaflMN8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13e-Z6zJ0gEkhoJXIrfNP8Zki5DoHRE\"",
		"mtime": "2026-07-25T17:51:27.882Z",
		"size": 318,
		"path": "../public/assets/trash-2-BEaflMN8.js"
	},
	"/assets/trending-down-BMpyWVd9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a8-Bmg4mq5klXPFkbgEE6mDQ2fXX6k\"",
		"mtime": "2026-07-25T17:51:27.882Z",
		"size": 168,
		"path": "../public/assets/trending-down-BMpyWVd9.js"
	},
	"/assets/trending-up-zxTOToPR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-bZ+k7GK8j7L3M/TOrFTO2jn/MuE\"",
		"mtime": "2026-07-25T17:51:27.883Z",
		"size": 165,
		"path": "../public/assets/trending-up-zxTOToPR.js"
	},
	"/assets/triangle-alert-GYrxwoF6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ff-eqyyzQxGssbxJwDR43b4CO8Ikdw\"",
		"mtime": "2026-07-25T17:51:27.883Z",
		"size": 255,
		"path": "../public/assets/triangle-alert-GYrxwoF6.js"
	},
	"/assets/use-confirm-D0yaPSMW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1075-uHhz3YrMzkZmyaSG4hm72L4S8Eo\"",
		"mtime": "2026-07-25T17:51:27.884Z",
		"size": 4213,
		"path": "../public/assets/use-confirm-D0yaPSMW.js"
	},
	"/assets/use-debounce-DPrIwVnp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a42-S5b6GChh68/HkhySkViN3kpru4o\"",
		"mtime": "2026-07-25T17:51:27.884Z",
		"size": 2626,
		"path": "../public/assets/use-debounce-DPrIwVnp.js"
	},
	"/assets/useMutation-DTzuI2xg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3861-nUi4w1jx29crrpfpz4zo8njsbfU\"",
		"mtime": "2026-07-25T17:51:27.885Z",
		"size": 14433,
		"path": "../public/assets/useMutation-DTzuI2xg.js"
	},
	"/assets/use-rate-limit-BaBWHwvZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1bc-ABs4zYPIku/f/mewrcL4tuZ4QyQ\"",
		"mtime": "2026-07-25T17:51:27.885Z",
		"size": 444,
		"path": "../public/assets/use-rate-limit-BaBWHwvZ.js"
	},
	"/assets/zap-BSQn9W6X.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fc-slDhoOIaM+BAMit3SVr5TJFKBXw\"",
		"mtime": "2026-07-25T17:51:27.886Z",
		"size": 252,
		"path": "../public/assets/zap-BSQn9W6X.js"
	}
};
//#endregion
//#region #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
//#endregion
//#region #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_4uEN9K = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_4uEN9K
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
[].filter(Boolean);
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new FastResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
//#endregion
//#region #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
//#endregion
//#region #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function useNitroHooks() {
	const nitroApp = useNitroApp();
	const hooks = nitroApp.hooks;
	if (hooks) return hooks;
	return nitroApp.hooks = new HookableCore();
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
//#endregion
//#region node_modules/nitro/dist/presets/cloudflare/runtime/_module-handler.mjs
function createHandler(hooks) {
	const nitroApp = useNitroApp();
	const nitroHooks = useNitroHooks();
	return {
		async fetch(request, env, context) {
			globalThis.__env__ = env;
			augmentReq(request, {
				env,
				context
			});
			const ctxExt = {};
			const url = new URL(request.url);
			if (hooks.fetch) {
				const res = await hooks.fetch(request, env, context, url, ctxExt);
				if (res) return res;
			}
			return await nitroApp.fetch(request);
		},
		scheduled(controller, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:scheduled", {
				controller,
				env,
				context
			}) || Promise.resolve());
		},
		email(message, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:email", {
				message,
				event: message,
				env,
				context
			}) || Promise.resolve());
		},
		queue(batch, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:queue", {
				batch,
				event: batch,
				env,
				context
			}) || Promise.resolve());
		},
		tail(traces, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:tail", {
				traces,
				env,
				context
			}) || Promise.resolve());
		},
		trace(traces, env, context) {
			globalThis.__env__ = env;
			context.waitUntil(nitroHooks.callHook("cloudflare:trace", {
				traces,
				env,
				context
			}) || Promise.resolve());
		}
	};
}
function augmentReq(cfReq, ctx) {
	const req = cfReq;
	req.ip = cfReq.headers.get("cf-connecting-ip") || void 0;
	req.runtime ??= { name: "cloudflare" };
	req.runtime.cloudflare = {
		...req.runtime.cloudflare,
		...ctx
	};
	req.waitUntil = ctx.context?.waitUntil.bind(ctx.context);
}
//#endregion
//#region node_modules/nitro/dist/presets/cloudflare/runtime/cloudflare-module.mjs
var cloudflare_module_default = createHandler({ fetch(cfRequest, env, context, url) {
	if (env.ASSETS && isPublicAssetURL(url.pathname)) return env.ASSETS.fetch(cfRequest);
} });
//#endregion
export { cloudflare_module_default as default };
