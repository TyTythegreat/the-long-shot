# Architecture

For the planned releases built on this code, see [ROADMAP.md](ROADMAP.md).

## Build

`index.html` is generated. Never edit it by hand.

```
src/
  index.template.html   page shell: <head>, screen markup, /*@CSS*/ and /*@JS*/ markers
  manifest.json         the CSS and JS files, in load order
  css/game.css          the main stylesheet
  css/polish.css        finishing touches: toasts, report markers, achievement cards, map and election-night animations
  js/…                  modules (below)
map-data.json           state outlines, inlined where __MAP__ appears
build.js                concatenates everything into index.html
```

All modules are concatenated into a single `{ 'use strict'; … }` block, so they share one scope:
anything declared at the top of a module is visible to the modules after it (function declarations
are visible everywhere). **Order in `manifest.json` matters for `const`/`let` values used while the
page loads.** Add a new module by creating the file and listing it in the manifest.

`CHECK=/some/path.js node build.js` also writes the bare script so `node --check` can parse it.

## Modules

| Folder | File | What it holds |
|---|---|---|
| core | util.js | `$`, `clamp`, `pick`, `gauss`, formatting helpers, `MAP` |
| core | kernel.js | `Hooks` (events) and `makeRegistry` (keyed definition lists), `inScope` |
| data | officeholders.js | Every senator and governor as of January 2027, with a confirmed/unconfirmed status per row |
| data | states.js | Real-world data: 2024 results, 2028 forecast, ballot rules, districts (`DISTS`), entities (`ENT`), House delegations (`HOUSE`) |
| data | platform.js | Policy levers and issues |
| data | rules.js | Difficulty levels (`DIFF`; each has `hq` multipliers for races, income and rival threat after the first campaign; `diffKey`, `diffHQ`), staff, pollsters |
| model | ideology.js | Compass, party placement, nominees (`NOM`) |
| model | vote.js | Support model: voter blocs, persuasion, coalition |
| model | dna.js | Party DNA (type, communities, tone, goals, custom policies) and `shares()`, the core of the vote model |
| world | calendar.js | Election dates for any year, cycle types (`CYCLES`), the active `SEASON` |
| world | offices.js | Senate classes, governor cycles, House seats, `seedOffices()`, `racesFor(year)` |
| world | races.js | Deciding any office: `resolveRace`, voting systems (`RACE_SYSTEMS`), modifiers (`RACE_MODS`) |
| world | forecast.js | Any year's outlook: `moodFor` (national mood, drawn once into `W.mood`), `baseLean`, `forecastFor(year, W)`; House districts (`districts(ab)`, fixed lean offsets and third-party affinity) and `seedHouse` (the House elected in 2026) |
| world | era.js | The long game (R8): census populations (`POP20`, `GROW`), Huntington-Hill (`apportion`), `censusCount`, `projectedCensus`, seat changes, `applySeats` (electoral votes, House seats, turnout, the district salt `DSALT`), voter groups drifting (`BLOC_DRIFT`, `applyDrift`), and `syncEra(w)`, which keeps those globals in step with the world being played |
| world | world.js | The persistent world `W`: parties, offices, history; `recordElection`, `nextCycle` |
| engine | setup.js | `newDraft()` (setup screen state) and `newGame()` (creates campaign `G`) |
| engine | actions.js | `ACTIONS` registry: every schedulable campaign action and its effect |
| engine | turn.js | Queue, end-of-turn pipeline (`TURN_PHASES`, `BEAT_TYPES`), passive effects, opponents, money, decay |
| engine | org.js | Party headquarters, the monthly loop between elections: `hqStart`, `ORG_ACTIONS` entries, `ORG_PHASES`, `hqEndMonth`, national support (`standingParts` splits it into name recognition, chapters, officeholders and a loyal core; `hqStanding` is the total; `chapterReach` weights chapters by electoral votes; `presCeiling` estimates what a presidential run could reach today), the month's events (`monthEvents`: at most one), the month summary (`h.review`), the bench (`trimBench`) |
| content | hq-events.js | `HQ_EVENTS`: events drawn between elections |
| engine | elections.js | Elections from strategy: the plan (`planFor`, `autoPlan`, `lockPlan`), the party's share in a race (`partyT`, `worldRaceShares`, `houseRace`, `estRace`), election night (`resolveElections`, `applyResults`, `powerCount`), presidential years without a nominee (`autoPresident`), catching up 2027–28 (`catchUp`), Senate vacancies (an `ORG_PHASES` step), coattails from your presidential ticket (`presRecord`, `coatOf`) |
| engine | founding.js | Start options: founding a party in 2027 (`foundParty`, `foundOpening`; the 2028 campaign is kept as a template with `G.phase` `'founding'`), and ballot petitions banked before a presidential year (`petYear`, `petN`, `petCost`, the `petition` entry in `ORG_ACTIONS`, `P.pet`) |
| engine | office.js | Officeholders: approval (`apOf`, the `office` step in `ORG_PHASES`, the `approval` race modifier), who controls each chamber (`chamber`), bills (`billFor`, from the major parties' governing positions), the `OFFICE_EVENTS` list and `officeEvent()` (drawn in `hqEndMonth` when the party holds office), resignations (`vacateSenate`, `loseHouseSeat`) and the party's record (`P.record`, `P.wins`) |
| engine | party.js | Party politics: factions (`ensureFactions`, `FTYPES`, `facDemand`, `grantDemand`, `concede`, the `factions` step in `ORG_PHASES`, the `unity` race modifier), splinter parties (`splitFaction`, `splinterHit`, applied in `hqStanding`), the `PARTY_EVENTS` list and `partyEvent()` (demands, walkouts, statewide and presidential primaries, defections, pact offers; drawn in `hqEndMonth`), fusion voting (`canFuse`, `fuseShares`, `plan.races[id].fuse`) and stand-down pacts (`pactSides`, `proposePact`, `applyPact`, the `pact` race modifier, `plan.pact`) |
| engine | rivals.js | Living rivals (R7): the major parties' threat and mood (`threatOf`, `rivalMood`), copied issues (`RIVAL_EVENTS` 'coopt', `cooptCands`, the `rivals` step in `ORG_PHASES` that turns them into law or drops them), triangulation (`triangulate`, `syncParty` keeps `PARTY` in step with `W.rivals[p].drift`; `PARTY0` holds the original positions), targeted states (`pickTargets`, the `rivals` race modifier, the `counter` action), turmoil, and what it all costs you (`rivalSqueeze`, `rivalBoost`, read by `hqStanding`) |
| engine | realign.js | Realignment: replacing a major party. `W.realign` = {D,R: {e, gone, ms, ahead, beat}, show}. `natPoll` (the national race today), the `realign` step in `ORG_PHASES` (after `rivals`: erosion grows while you outpoll a party, faster the closer you are to it, `rlRate`; it ebbs while the party leads you), the `election:world` hook (a November win over a party shakes it far more), `rlTake` (how much of a party's vote you can take once it is eroding), `squeezeThird` (two-way strategic voting: a major party running third behind you loses voters to the leaders), the collapse event (`realignEvent`, `rlSwitchers`). Once one party has collapsed the other stops eroding. A campaign built from the world carries it as `g.rl` (`rlCampaign`); `shares()` and `worldRaceShares` read it; `standingParts` adds the switchers (`realign`) and lifts its soft ceiling |
| engine | census.js | The `census` step in `ORG_PHASES` (after the calendar): each January the electorate moves on a year; the January after a census year the count is taken; `censusEvent` announces it |
| engine | assist.js | Help for new players in a presidential campaign (R9): the ballot team (`assistOf`, `petitionPlan`, `autoPetitions` on the `turn:start` hook, `petitionReserve`) and Fill my schedule (`fillSchedule`, `fillToast`) |
| engine | goals.js | The party-building ladder (`PARTY_GOALS`, `goalsOf`, `nextGoal`, the `goals` step in `ORG_PHASES` after `legacy`): one next goal at a time, each with a small reward; the `hq:start` hook marks goals already passed without paying them |
| engine | legacy.js | Achievements (`LEGACY_ACH`, `checkLegacy`, the `legacy` step in `ORG_PHASES`), office time (`officeRate`), `legacyScore`, ranks (`LEGACY_RANKS`) |
| engine | presidential.js | Presidential years from the world (2032 on): the major-party nominees (`majorNominees`), your nominee (`presOptions`, `nomineeOf`), the plan (`presPlanFor`, `setNominee`, `presAuto`), federal funds (`fedFunds`), a campaign built from the world (`campaignFromWorld`, which sets `g.cap` from `partyCap`, `g.rl` from `rlCampaign` and `g.tire` from `presTire` (time for a change after your party has held the White House two terms): the party's real strength becomes a soft ceiling on its share in each state, scaled by that state's chapter; see `strengthCap` in model/dna.js. A campaign started in V1 mode has no `g.cap`), the two ways to run it (`launchPres`: party-run through `botTurn` inside the `campaign` `ORG_PHASES` step, or direct control through `goDirect`), and the way back (`hqReturn`, `orgFromCampaign`) |
| content | events.js | Random events, endorsements, conventions, debates |
| ui | modals, map, title, setup, desk, game, night, results, hq, settings, polish, elections, hqnight, rivals, longgame | Screens and widgets (`hqnight.js`: live election night for headquarters elections, `hqLiveNight` → the full presidential night through `startNight({onDone})` when the party ran a nominee, otherwise `downNight` calls the Senate, governor and House races state by state from `rec.calls`, then the summary modal; `hq.js`: the headquarters screen and its Party strength card (`strengthHTML`), the policy convention and the People tab with officeholders; `elections.js`: the Elections tab and the election-night summary; `presidential.js`: the presidential section of the Elections tab; `rivals.js`: the Rivals tab; `longgame.js`: the changing-country card, the census map view and the Legacy view with retiring; `results.js`: `finalOutcome(g)` decides the winner, including a House contingent election, for any campaign); `settings.js`: the gear button's difficulty and help window, `setDifficulty`; `polish.js`: shared touches: the header height behind sticky side panels, merged turn and month reports with good and bad markers (`repList`), count-ups (`countUp`, `rollNum`), the title-map sweep and election-night call flashes) |
| app | persistence.js | Save slot, schema and migrations |
| app | boot.js | Event wiring, resume, test hooks (`window.__LS`) |

## The two state objects

- **`G` — one campaign.** Created by `newGame()`, changed every turn, saved after every turn.
  Every gameplay system reads and writes `G`. It carries `G.wid` (its world) and `G.cycle` (`{year, kind}`).
- **`W` — the world that outlives a campaign.** Created when a campaign launches (hook `game:new`).
  Holds parties (`W.parties.P` is yours, `D` and `R` the majors, each with an `org` block for party
  management), every office and its holder (`W.offices`), the calendar position (`W.cycle`, `W.stage`)
  and past results (`W.history`). The results screen writes the outcome into `W` (hook
  `election:decided` → `recordElection`). After the results the player can move into party
  headquarters: `W.stage` becomes `hq`, `W.hq` holds the calendar (`y`, `m`), the month's queue, news and
  history, and `W.parties.P.org` and `.bench` hold the party itself. `resume()` sends a save in that stage
  straight to the headquarters screen.
- In an election year `W.hq.plan` holds the party's plan: `{y, races: {raceId: {pri, cid}}, msg, budget,
  open, locked, spend, done}`. Filing (end of June) locks it; November decides every race on the ballot.
  Results update `W.offices` (Senate and governor holders; each House office's `split` of seats by party)
  and add a record to `W.history` with `down: true` (`hq: true` when the party could take part).
  `W.mood` keeps each year's national mood; `W.specials` holds special elections created by vacancies,
  which `racesFor()` includes. Presidential results gain `dr` (each state's two-party margin) for later forecasts.
- In a presidential year (2032 on) `W.hq.pres` holds the presidential plan: `{y, nom, vpOpts, vp, mode,
  targets, issue, deb, budget, launched, running, sit}`. The nominee must be chosen by the end of February
  (`presDeadline`); otherwise the party runs the campaign itself. Either way `campaignFromWorld()` builds a
  normal campaign `G` for that year: `G.cycle`, `G.wid`, `G.nom`, `G.lean` (that year's forecast, applied
  to the electoral table by `useLeans(G)`; `ENT0` keeps the 2028 table) and `G.house` (the House as it
  stands, for a contingent election). Party-run, `W.stage` stays `hq` and each month plays that month's
  campaign turns; direct control sets `W.stage` to `campaign` and shows the campaign screen, and
  `hqReturn()` brings the result back to headquarters in December.

- A founded party (`W.found`) starts at headquarters in January 2027 with no campaign behind it. `G` is
  still created by `newGame()` from the setup draft, but only as a template (`G.phase === 'founding'`):
  `majorNominees()` takes the 2028 opponents from it and `campaignFromWorld()` the difficulty and the leader's
  self-funding. The leader is on the bench with `lead: true`. `orgOf(W).seed` is the leader's donor network,
  added to fundraisers until the party's first presidential result. Signatures banked for the next
  presidential ballot are in `W.parties.P.pet = {y, sig: {state: n}}`.

- Officeholders of yours carry an approval rating, `holder.ap` (default 55); the House members share
  `W.parties.P.caucus.ap`. `P.record` lists their recent decisions, `P.wins` the policy wins, and
  `P.partner` the major party the party elected a Speaker with (until `P.partnerUntil`).

Saves hold both: `{schema: 11, W, G}` under `longshot.save.v3` (the key name stays; the schema number moves).

## Calendar and seasons

`makeSeason(year, kind)` builds a campaign calendar from a cycle type in `CYCLES`:
turn count, turn length, how long before Election Day it starts, and *beats* (conventions, early
voting, debates) placed by days before Election Day, so they land on the right turn in any year.
`setSeason()` makes one active; `tStart`, `tEnd`, `dlTurn`, `daysLeft`, `DEBATES`, `TURNS`,
`milestones()` and every date shown in the UI follow it. The game currently runs `makeSeason(2028)`.

## Extension points

**Registries** (`X.add({...})`, `X.get(id)`, `X.all()`, `X.where(fn)`):

| Registry | Entries | Used by |
|---|---|---|
| `ACTIONS` | `{id, scope, label(q,{who,s}), resolve(g,q,{x,s,vp,bg,rep})}` | the end-of-turn queue |
| `CYCLES` | `{id, label, playable, turns, turnDays, leadDays, beats}` | `makeSeason` |
| `RACE_SYSTEMS` | `{id, decide(shares, opts)}`: plurality, rcv, runoff | `resolveRace` |
| `RACE_MODS` | `{id, apply(shares, race, ctx)}` changes shares (incumbency); `{id, t(race, c, w)}` multiplies the party's share in world races (chapter, candidate, spending, reputation, message, presParty) | `raceShares`, `worldRaceShares` |
| `ORG_ACTIONS` | `{id, ico, label, ap, cost(q), sub(w,ab), qlabel(q), run(w,q,rep)}`; `state:true` = needs a state; `immediate:true` = not queued | the headquarters screen (`engine/org.js`) |

**Ordered lists:** `ORG_PHASES` (the monthly pipeline, `addOrgPhase`), `TURN_PHASES` (`addTurnPhase(phase, {before|after})`) and `BEAT_TYPES` (how a
calendar beat plays: `now` runs at once, `seq` runs as a modal step before the turn report).

**`scope`:** actions, events and turn phases may list the cycle kinds they apply to
(`scope:['presidential']`). Missing means every kind. `inScope(def, SEASON.kind)` checks it; random
events are already filtered this way.

**Hooks** (`Hooks.on(name, fn, {id, pri})`, `Hooks.emit(name, …)`):

| Hook | Arguments | When |
|---|---|---|
| `season:set` | season | `setSeason()` |
| `game:new` | G | end of `newGame()` (the world layer creates `W` here) |
| `game:resumed` | G, W | a save is continued |
| `turn:start` | G, rep | start of `endTurn()` |
| `action:resolved` | q, G, rep | after each queued action |
| `turn:end` | G, rep | end of a turn, before saving |
| `election:computed` | G | `computeFinal()` has produced `G.res` |
| `election:decided` | G, {winner, winnerName, goalMet} | results screen, once per campaign |
| `world:recorded` | W, record | `recordElection()` finished |
| `world:advanced` | W, next | `advanceWorld()` |
| `hq:start` | W | the party enters headquarters after an election |
| `hq:month:start` / `hq:month:end` | W, rep | around each month's phases (end: after the calendar advances, before saving) |
| `hq:convention` | W, changes | a policy convention changed the platform |
| `election:world` | W, record | every race in a year has been decided from the world (`resolveElections`) |
| `race:shares` | shares, race, G | inside `raceShares()`, may adjust shares |
| `save:before` | data | before writing the save |

Hook handlers must not call `Math.random()` unless they are meant to change play.

## Saves and migrations

`app/persistence.js`. `save()` writes `{schema, W, G}`; `loadSave()` reads it and runs `MIGRATIONS`
one schema step at a time. A schema-1 save (the v1 game's `longshot2028.save.v1`) is imported once,
only if there is no newer save, and is never written or deleted, so the archived game keeps its own
save. When the shape of `G` or `W` changes, bump `SAVE_SCHEMA` and add a migration.

## Tests

`tests/` (Playwright, already installed in this environment). `node tests/run.js` runs all of them.

- `determinism.js` replaces `Math.random` with a seeded generator, plays the same campaigns on the
  archived v1 build and on the current build, and compares the whole campaign state after every turn.
  **Run it after any refactor that should not change play.** Once a deliberate gameplay change ships,
  update `ARCHIVE` in the file to point at a new frozen build.
- `hq.test.js` plays a campaign into headquarters, uses the UI (actions, a convention, reload) and then
  runs 36 months in bulk, checking that the party's numbers stay in range.
- `elections.test.js` uses the Elections tab (suggested plan, a race, priority, message, budget), runs to
  filing and election night, reloads, then plays to November 2033 checking every seat count adds up.
- `found.test.js` founds a party through the setup screens, contests a 2027 race and banks petitions through
  the UI, reloads, nominates the founder in 2028 under direct control, returns for election night and plays
  into 2029.
- `office.test.js` gives a party a governor, a senator and a House bloc that decides the majority, then uses
  the People tab, the Speaker election, a key vote with a deal, a budget and a scandal, checks that approval
  moves a race, reloads, and runs two more years.
- `party.test.js` shows the factions, takes a demand (promise, then adopt from the Platform tab), lets a wing
  walk out, welcomes a defector, cross-endorses in New York and makes a pact for 2030, runs a statewide
  primary, checks the 2030 results and election night, offers the vice-presidential slot in a 2032 primary,
  reloads, and runs to 2035.
- `legacy.test.js` checks the census method against today's seats and the 2030 projection, unlocks a first
  achievement, runs into 2031 for the count (seats, electoral votes, districts, voter groups), shows the
  announcement, the census map and the Elections card, opens the Legacy view and retires, reloads, loads an
  older save past 2030, checks a new game resets the map, and runs to the 2032 House on the new seats.
- `rivals.test.js` makes a party big enough to be noticed, checks threat and mood, shows the Rivals tab, takes
  a copied issue as a "pale copy", runs into 2030 to see the parties triangulate and target states, answers
  with a counter-campaign, lets a copied issue come due, reloads (the parties' moved positions come back),
  checks a new game resets them, and runs to 2033.
- `presidential.test.js` reaches January 2032, chooses a nominee and strategy in the UI, lets the party
  run the campaign for five months, reloads, takes direct control, finishes, returns to headquarters for
  election night, and plays on to the 2034 midterm.
- `world.test.js` checks the calendar, Senate classes, governor cycles, House seats, race
  resolution, the world record and save migration.
- `flow`, `ui`, `ui2`, `save`, `migrate-v1`, `dna` drive the real UI.
- `sim-basic.js` and `sim-strong.js` are balance simulations (averages printed, no pass/fail).
