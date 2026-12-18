# Roadmap: from one campaign to a party-management game

## The vision

You run a third party across many elections. Each turn is **one month**. Spend it building the party:
open state chapters, recruit members and candidates, raise money, shape the platform, and handle your
officeholders. Elections come up on the calendar: odd-year governor races, midterms, special elections
and presidential years. You don't run every race yourself. You set the party's **strategy**: which
races to contest, who runs, where the money goes and what the message is, and the result follows from
that and from how strong the party is in each state. In a presidential year you can let the party run
the race from your strategy, or **take direct control** and play the full 18-turn campaign that exists
today.

Each release below can be played on its own and builds on the one before it. The code they rely on is
described in [ARCHITECTURE.md](ARCHITECTURE.md).

## At a glance

| Release | What the player gets |
|---|---|
| R0 Housekeeping ✅ | Nothing visible: code kept safe on GitHub, office data filled in |
| R1 Party headquarters ✅ | After 2028, keep going: run the party month by month from January 2029 |
| R2 Elections from strategy ✅ | 2029, 2030 midterm and 2031 races decided from your party's plan, with an election-night summary |
| R3 Presidential years from the world ✅ | 2032 and later: pick a nominee, then let the party run it or play the full campaign |
| R4 Start options ✅ | Begin by founding a party in 2027, or jump straight into the 2028 campaign |
| R5 Officeholders ✅ | Your elected officials face votes, budgets and scandals that move your reputation |
| R6 Party politics ✅ | Factions, internal primaries, defections, alliances and fusion voting |
| R7 Living rivals ✅ | The two major parties respond to you every month (rival third parties left out for now) |
| R8 The long game ✅ | Census changes, shifting voter groups, endless mode, legacy score and achievements |
| R9 Difficulty pass ✅ | A ballot team that files petitions, Fill my schedule, and difficulty you can change any time, also after 2028 |

## How every release works

1. Edit files in `src/`, then run `node build.js`.
2. Add a test in `tests/` and run `node tests/run.js`.
3. Decide whether the release should change 2028 play.
   - **No:** `tests/determinism.js` must still pass.
   - **Yes, on purpose:** freeze the new build in `archive/` and point `ARCHIVE` in `tests/determinism.js` at it.
4. If `G` or `W` change shape, bump `SAVE_SCHEMA` and add a step to `MIGRATIONS` in `src/js/app/persistence.js`.
5. Check balance with `tests/sim-strong.js` and `tests/sim-basic.js`. From R2 on, also add a multi-cycle simulation that plays several elections in a row.
6. Publish to the main artifact and freeze a copy in `archive/`.

## Releases

### R0 — Housekeeping (no gameplay change) — **done**
- ✅ Project saved to GitHub (`TyTythegreat/the-long-shot`).
- ✅ Every Senate seat and governorship after the 2026 midterms is in `src/js/data/officeholders.js`
  (research: `docs/research/officeholders-2026.md`). January 2027: Senate 54 D + 2 I (caucus D) vs
  44 R; governors 30 D vs 20 R. Rows from a single source are marked `unconfirmed`. The Minnesota and
  Tennessee Senate appointees are `pending` until named, and their special elections (2027, 2028) are in `SPECIALS`.

### R1 — Party headquarters: the monthly loop — **done**
> Shipped: results screen "What you built" + **Run the party**; monthly HQ screen (map of chapter strength,
> last result and governors; tabs for this month, state, candidates, elections, platform); 7 actions incl.
> the policy convention; 10 events; national-support chart; save schema 4; `tests/hq.test.js`.
> Not yet: elections on the calendar pass uncontested, and offices are not updated by the 2028 down-ballot
> or later races. Both came with R2.

**Player gets:** after the 2028 results, a "What you built" summary (vote share, federal funding,
ballot lines kept, seats), then **Continue**. Running the party then begins in January 2029, one month
per turn, with a monthly report and news.

**Party stats** (in `W.parties.P.org`, already created by `world.js`):
- treasury
- members and donors
- a chapter in each state, with strength 0–100
- name recognition
- reputation and unity
- a bench of potential candidates (`W.parties.P.bench`)

**Monthly actions**, each with a cost and a limit of a few HQ actions per month. They are registered in
`ORG_ACTIONS`, which already exists and is empty:
- open or grow a state chapter
- membership drive
- party fundraiser
- recruit candidates for the bench
- media push
- policy convention: change the platform without the mid-campaign flip-flop penalty

**Build:**
- `src/js/engine/org.js` (new): the monthly pipeline, modelled on `TURN_PHASES` in `engine/turn.js`.
- `src/js/ui/hq.js` (new) and an `hq` screen in `src/index.template.html`.
- `src/js/world/calendar.js`: a month-based `between` cycle type next to the existing ones in `CYCLES`.
- `src/js/content/events.js`: events with `scope:['between']`. The random-event picker already filters by `scope`.
- `src/js/ui/results.js`: the summary and the **Continue** button, which calls `advanceWorld()`.
- `src/js/app/boot.js`: `resume()` sends `W.stage==='between'` to the HQ screen.

**Save:** schema 4.

**Tests:**
- Play 12 months automatically; money and members stay within sensible ranges.
- Save and reload mid-year.
- `determinism.js` still passes for 2028.

### R2 — Elections decided from strategy (odd-year, midterm, special) — **done**
> Shipped: an Elections tab with the plan for each election year: races to contest (sorted by your chances,
> with a suggested plan), priority, candidate from the bench, a national message (4) and an election budget.
> Filing closes at the end of June; election night in November shows seats won, a map, your races and the
> balance of power. The 2027 and 2028 down-ballot races are decided when headquarters opens, the House is
> modelled district by district, senators can leave office early (appointment, then a special election), and
> presidential years are decided between the two major parties until R3. Save schema 5; `tests/elections.test.js`.
> Balance (suggested plan, an active party at about 25–30% support): 0–5 governors and 0–35 House seats in
> the 2030 midterm; a passive party wins nothing.

**Player gets:** elections appear on the HQ calendar:
- 2029: New Jersey and Virginia governors
- 2030: the midterm (Senate, House and governors)
- 2031: Kentucky, Louisiana and Mississippi governors
- special elections, when random events create vacancies

A few months before each election, one strategy screen sets the party's plan:
- which races to contest (from `racesFor(year)`)
- which bench candidate runs where
- how to split the election budget
- the national message

On election day the results arrive as a summary: seats won, a map, and close races.

**Build:**
- Results use `resolveRace()` (`src/js/world/races.js`). New modifiers in `RACE_MODS` account for:
  - chapter strength
  - spending
  - candidate quality
  - party reputation
  - the national mood, including the usual midterm loss for the president's party
- `forecastFor(year, W)` (new): each cycle's starting map is the last result plus the national swing, instead of fixed 2028 data.
- Vacancies go into `SPECIALS`; `racesFor()` already includes them.
- Results are written to `W.offices` and `W.history`. `recordElection()` in `world/world.js` gets a non-presidential path.

**Save:** schema 5.

**Tests:**
- A multi-cycle simulation from 2029 to 2031: seat counts are plausible and no errors occur.
- Strong strategy beats weak strategy on average.

### R3 — Presidential years from the world (2032 and later) — **done**
> Shipped: in a presidential year the Elections tab opens with the presidential race. Choose a nominee
> (a sitting officeholder, your previous nominee or someone from the bench) and a running mate, then the
> strategy: up to 6 target states, the message, the debate approach and the budget. By the end of February
> the party launches the campaign itself unless you have; you can also sit the race out. Party-run, each
> month plays that month's campaign turns with live polls in the tab and a presidential-poll map; you can
> take direct control at any point. Direct control plays the normal campaign screen from that year's
> forecast, with ballot lines, name recognition, chapters and federal funding (5% last time) carried over,
> and brings the result back to headquarters for election night in December. Major-party nominees come
> from a generator (incumbents run again; otherwise a weighted field plus sitting governors and senators).
> The presidential ticket lifts the party's down-ballot races (coattails), and a race with no majority
> still goes to the House as it stands. Save schema 6; `tests/presidential.test.js`.
> Balance (an active party that took about 31% in 2028, suggested strategy, party-run): 33–35% in 2032,
> 200–250 electoral votes, on the ballot everywhere, about $26–28M in federal funds; some races go to the
> House. A party that took 10% in 2028 and stayed passive took about 6%.

**Player gets:** in a presidential year, HQ asks who your nominee is: someone from the bench or your
previous candidate. Then you choose how to run the race.
- **Party-run** (default): a handful of big decisions:
  - running mate
  - target states
  - message
  - debate approach
  - budget

  The result is resolved like `computeFinal()` (`src/js/ui/night.js`), with broad modifiers.
- **Take direct control:** the full 18-turn campaign from today's game. It starts from the world:
  - ballot lines you already hold start as on the ballot
  - name recognition and chapters carry over
  - federal funding arrives if you earned it

Either way the result goes back through `recordElection()` and HQ resumes.

**Build:**
- `campaignFromWorld(W, year)` (new), built from `newGame()` in `src/js/engine/setup.js`.
- A nominee generator for each cycle to replace the fixed 2028 `NOM` list (`src/js/model/ideology.js`): an incumbent running again, or an open field.
- `makeSeason(year)` already produces the right calendar for any year.

**Tests:** play 2028 → HQ → 2030 → HQ → 2032 both ways (party-run and direct control).

After R3 the full loop works: one cycle after another, indefinitely.

### R4 — Start options — **done**
> Shipped: the first setup step asks how to start. "Run for president in 2028" is the campaign as before.
> "Found a party in 2027" skips the running mate, calls the candidate the party's leader, and opens
> headquarters in January 2027 after a founding-day choice (home-state convention, big donors or an online
> launch). The party starts small: a few thousand members, a home-state chapter, the leader and one local
> candidate on the bench, and a treasury set by the leader's background. Until its first presidential run,
> fundraisers draw on the leader's donor network, and staff costs scale with the party's size. The 2027
> races are contested from the Elections tab. From July of the year before any presidential election until
> the ticket is chosen, a "Ballot petition drive" in the State tab banks signatures that carry into the
> campaign. In January 2028 the founder heads the list of nominees, and the 2028 field of opponents and the
> difficulty are the ones chosen at setup. Save schema 7; `tests/found.test.js`.
> Balance (simulated, the same bot strategy for the 2028 campaign): a founded party run sensibly in 2027 and
> a 2028 jump-in both averaged about 32% of the vote in 2028. The founded campaign starts with less money
> (about $6–8M against $12M) but with chapters and banked petitions.

**Planned:** two ways to start.
- **Found a party in 2027:** start at HQ, contest the 2027 governor races, then decide how to run 2028.
- **Jump into the 2028 campaign:** today's game.

**Build:** reuse the setup screens (`src/js/ui/setup.js`), with `W` created directly from the draft.

### R5 — Officeholders and reputation — **done**
> Shipped: once the party holds office, about two months in five bring an officeholder decision:
> - **Key votes** in the Senate and House on bills the majority party writes, judged against your platform
>   (toward it, against it, or neither). Vote yes, vote no or let members decide; when your seats decide the
>   majority, trade your votes for changes (a policy win, if the deal lands).
> - **A Speaker election** each January after an election that leaves no House majority without you: back
>   a Democrat or a Republican (a working partner for two years), demand rules changes, or run your own.
> - **Governors:** a yearly budget gap, executive orders on the platform, and disasters.
> - **A president of yours:** bills from Congress (sign, veto or demand changes) and crises abroad.
> - **Scandals** for anyone in office: demand a resignation (the seat may be lost), stand by them, or
>   investigate.
> Every officeholder has an approval rating that drifts with the party's reputation, moves with these choices,
> feeds the reputation each month and helps or hurts them when they run again. The Candidates tab is now
> "People": officeholders with approval, who controls each chamber, the party's record and policy wins.
> Policy wins add a little credibility to the next presidential campaign. Save schema 8; `tests/office.test.js`.
> Balance: the same simulated parties won about as many seats in 2034 with or without R5. The large gains
> some strong parties make in the 2034 midterm (from about 50 to 120–170 House seats) come from the R2/R3
> election model, not from officeholders.

**Planned:** once your party holds offices, its officeholders face monthly choices: key votes,
budgets and scandals. These move reputation, unity and donors.

**Build:** events with `scope:['between']` that trigger on your seats in `W.offices`.

### R6 — Party politics — **done**
> Shipped:
> - **Factions:** three wings, drawn from where the platform sits. A centrist party has a progressive wing, a
>   free-market wing and reformers; an ideological party has its purists, pragmatists and a second wing. Each
>   has a share of the members, a leader, a mood and a next demand (shown in the Platform tab, where one HQ
>   action adopts it). Moving the platform toward one wing moves it away from the others. Moods pull unity;
>   unity under 45 costs members and reputation each month and a little in every race. Refused demands and
>   broken promises leave grudges. A wing under 22 threatens to walk out: give in, broker a compromise, or let
>   it go, which creates a splinter party that takes part of your support for four years. A new wing forms in
>   time. A unity summit (one HQ action, $400K) lifts every wing.
> - **Primaries:** in an election year, an unhappy wing may back a challenger against your pick for a
>   statewide race (let the members decide, offer a House race instead, or nominate by committee). In a
>   presidential year a wing leader may challenge your nominee (open primaries, the vice-presidential slot,
>   or clear the field).
> - **Defections:** once the party passes 18% and has a good reputation, Democratic and Republican
>   senators, governors and House members in moderate states may switch: join the party, sit as an
>   independent who caucuses with you, or be turned away.
> - **Alliances:** fusion voting in New York and Connecticut (cross-endorse a major-party candidate on your own
>   line; your line keeps the ballot spot at 2%, and a win on it earns that party's goodwill) and one-election
>   stand-down pacts with a major party: it stands down in statewide races where it can't win and you can, and
>   you stand down where it's in a close race. Propose one from the Elections tab, or a major party may offer.
> Save schema 9; `tests/party.test.js`.
> Balance: over eight simulated parties the results through 2036 match R5's, about one point of support
> lower on average. The fast growth some strong parties show from 2034 is still there (see R8).

**Planned:**
- **Factions** inside your party with platform demands. Ignore them and unity falls; at worst they split off or run a primary challenge.
- **Internal primaries** for major nominations.
- **Defections:** officeholders from other parties may switch to yours.
- **Alliances:**
  - fusion voting in New York and Connecticut
  - deals with a major party not to run against each other

### Cleanup pass before R7 — **done**
> A long-run audit (five simulated parties played to 2041) and a walk through every screen. Fixes:
> - **Less to click through:** at most one surprise event a month (priority events such as a walkout or the
>   Speaker vote still run), HQ events don't repeat within two years, and the overlapping HQ "faction wants its
>   own slate" event is gone (factions cover it). The month review is a one-line summary card at the top of the
>   desk instead of a pop-up, and the "Party strength" score is gone.
> - **Guidance:** a next-step hint on the "This month" tab (money, nominee, races, unhappy wing, chapters).
>   The setup side panel shows only the poster until step 4. Shorter race list in the header.
> - **Bugs:** a party in debt couldn't schedule the free fundraiser (in headquarters and in the 2028 campaign);
>   incumbents now file for re-election automatically, so seats aren't lost by forgetting them; a pact no
>   longer switches off the automatic plan; the results screen no longer calls a 0.3% finish "respectable";
>   faction demands name their issue; "Suggest a plan" says when nothing is within reach.
> - **Late-game snowball:** reputation gains shrink near 100, membership drives and election wins add members
>   more slowly, bigger parties cost more to run, support above 33% is harder to win, and the bench holds 30.
>   By 2040 the simulated parties sit at about 36% support, 2M members and $20–30M (before: up to 44%,
>   10M members and $200M), with no reputation pinned at 100.
> - Still true: a strong, active party usually wins the presidency by 2040 (five of five simulated runs,
>   at 36–38% of the vote). R8's tuning is the place to make that harder if it feels too easy.

### R7 — Living rivals — **done**
> Shipped:
> - **Threat and mood:** each major party measures the threat you pose to it (your national support times the
>   share of your voters who would otherwise vote for it). It ignores a tiny party, grows wary, then turns
>   hostile. A party whose candidates you have helped through fusion courts you instead. Hostile parties
>   don't offer stand-down pacts.
> - **Co-opting:** a threatened party copies one of your popular positions (at most three at a time). Take
>   the credit (reputation, name recognition) or call it a pale copy (keeps more of the issue's pull, rallies
>   members). While they hold it the issue is worth less to you, and in a presidential campaign too. If that
>   party holds the White House plus a chamber (or both chambers) four years later, it becomes law: a policy
>   win for your party. Otherwise they quietly drop it.
> - **Triangulating:** each January a threatened party moves its platform part of the way toward yours, on
>   whichever axis it is losing voters. The vote model, the major parties' bills and their nominees all use
>   the moved platform, so the ground they win back comes out of your support.
> - **Targeting:** in an election year a hostile party campaigns against you in your three strongest states.
>   Chapters there erode each month and your candidates do worse. A **counter-campaign** (a state action)
>   stops it in that state for the year and rallies the chapter. The State tab warns you, the advisor points
>   to it, and the map has a "Rival campaigns" view.
> - **Turmoil:** a major party's infighting gives you six months to court its voters ($1M), or you can stay
>   above the fray for reputation.
> - **Rivals tab** at headquarters: a compass showing where each party started and where it stands now, its
>   mood and the threat you pose, what it has copied from you, the states it is targeting, and its recent
>   moves.
> Save schema 10; `tests/rivals.test.js`.
> Balance: across five simulated parties played to 2040, support ends about two points lower than before R7
> (about 34% instead of 36%), the 2038 House haul is smaller, and the presidency was won in three of five
> games instead of five of five.
> Left out at Tyler's request: rival third parties competing for the same voters. They could be added later
> as a third entry in `RIV` with its own position and no fusion or pacts.

### R8 — The long game — **done**
> Shipped:
> - **The census:** every ten years the states are counted and the 435 House seats reapportioned by
>   Huntington-Hill. The results arrive in January after the census year and set electoral votes and House
>   seats for the next elections (2032, 2042, ...). The 2020 apportionment populations reproduce today's seats
>   exactly. Growth rates from the Census Bureau's Vintage 2025 estimates (January 2026) reproduce the median
>   2030 projection of the American Redistricting Project, the Brennan Center and Jonathan Cervas: Texas +4,
>   Florida +3, Georgia, North Carolina, Arizona, Idaho and Utah +1; California −4, New York −2; Illinois,
>   Minnesota, Oregon, Pennsylvania, Rhode Island and Wisconsin −1. Each count carries a little uncertainty
>   (saved once drawn), so close calls such as New York's second seat or Michigan can go either way. Later
>   decades drift toward the national growth rate. Maine and Nebraska keep their seat counts.
> - **Redistricting:** every state draws new districts after a census, so the districts that took to your party
>   move. Incumbents keep their edge in the friendliest new seats.
> - **A changing electorate:** from 2029 the voter groups grow or shrink a little each year. Younger and more
>   secular groups (progressive left, outsider left, establishment liberals) grow; older ones (traditional
>   conservatives, blue-collar swing, faith and flag) shrink. That changes which kinds of third party have
>   room to grow.
> - **Where you see it:** an announcement when the census lands, a census view on the headquarters map, and a
>   "changing country" card in the Elections tab (the projection before 2031, then the real count, and the
>   fastest-growing and shrinking voter groups).
> - **Legacy:** 24 achievements in three tiers (first House seat, governor and senator; Bigger than Perot;
>   Bull Moose; Kingmaker; Balance of power; the White House; Four more years; Speaker's gavel; Trifecta; and
>   more), unlocked as they happen. A legacy score adds achievements, office held over time, policies that
>   became law and your best presidential run, and ranks the party from "A footnote" to "A political
>   realignment". The Legacy button in the header shows the score, a timeline of every election, your best
>   run against the great third-party runs, and the achievements.
> - **Endless play and retiring:** the game runs on as long as you like (tested to 2060: three more censuses,
>   eight more presidential elections). "Retire and see your legacy" ends the story with a verdict; the save
>   stays, so you can keep playing.
> Save schema 11 (a save already past 2030 takes the 2030 census when it loads); `tests/legacy.test.js`.
> Balance: the census and the drifting electorate change little in the 2030s. Strong simulated parties take
>   30 to 60 House seats in the 2034 midterm (no longer the 120 to 170 seen after R5), and about 100 to 180
>   by the 2050s at 33–35% support.

### R9 — Difficulty pass — **done**
> Why: a simulated first-time player (rallies in big states, a fundraiser when money runs low, petitions only
> when warned, nothing else) took about 10% of the vote and no states on Realistic: it missed a third of the
> ballots, never made the debates, and had no way to learn why.
> Shipped:
> - **The ballot team:** files petitions for each state about a month before its deadline, when you end the
>   turn. It saves for deadlines that are close and, short of money, files with a thinner cushion. On for new
>   campaigns (a choice in setup, the Ballot tab and settings); a save from before R9 starts with it off and the
>   advisor offers it.
> - **Fill my schedule:** one button books every open slot the way a steady campaign would: a fundraiser
>   when money runs low, debate prep when a debate is near and you can make the stage, the top story when
>   your stance is popular, media tours, then rallies and town halls in your best states; the running mate
>   rallies or raises money; with money to spare, light ads in up to two states and up to three field
>   offices a turn. It leaves room for petitions that are due and books nothing a second time. It does not
>   make the case for unpopular positions or plan the debates: that is the player's craft.
> - **Difficulty any time:** a gear button in the campaign and at headquarters. The setting now also shapes
>   the years after the first campaign: Perot moment (your candidates ×1.07, income ×1.25, rival threat ×0.8),
>   Realistic (unchanged), Duopoly (×0.94, ×0.85, ×1.15). Later campaigns take the world's setting.
>   Perot moment is labelled as the best choice for a first game.
> No save schema change (both new fields default sensibly when missing); `tests/assist.test.js`.
> Balance (6 simulated 2028 campaigns per line):
>
> | Simulated first-time player | Perot moment | Realistic | Duopoly |
> |---|---|---|---|
> | No help (before R9) | 12–20%, rarely a state | 6–11%, no states, up to a third of ballots missed | ~7% |
> | Ballot team only | 21–25%, a state or two | 11–13%, on every ballot, no states | ~7% |
> | Ballot team + Fill my schedule every turn | ~34%, 140–150 EV | ~30%, 50–70 EV, all three debates | ~15%, no states |
>
> A skilled player still does better on Realistic (about 30–32% and 105–140 EV). Over several elections
> (two simulated parties per setting, steady but unspectacular play at headquarters) the first White House
> win came in 2032 on Perot moment, 2036–2040 on Realistic, and not by 2040 on Duopoly.

### Party strength pass — **done**
> Why: playtesting found it far too easy and too dull. A year of building chapters in a few states, then
> letting the party run the 2028 campaign, replaced the Republican Party (34%, 194 EV, a 63-seat Senate
> bloc). The party-run campaign played like an expert no matter what the party had built, so the
> elections, not the party, decided the game. And headquarters was a month of clicks with no sense of
> where you stood, and the live election night was gone.
> Shipped:
> - **Results come from what you built.** `hqStanding` is now split into name recognition (which needs
>   chapters behind it), chapters weighted by electoral votes, officeholders and a small loyal core. A
>   campaign built from the world takes that strength as a soft ceiling in every state, higher where the
>   party has a strong chapter and in the nominee's home state. Media alone tops out quickly.
> - **Party strength card** on the "This month" tab: one number, what it is made of, what a presidential
>   run could reach today and where, and the next goal on a ladder (organize, 5%, a chapter network, a
>   first seat, 10%, 50 chapters, 15%, a bloc in Congress, 25%, power), each with a small reward.
> - **Live election night is back** for every headquarters election: states are called in poll-closing
>   order with the tallies rolling, and presidential years use the full 2028-style night.
> - **Fill my schedule** no longer books ads, field offices, speeches or debate prep; those stay the
>   player's calls. The headquarters header drops Members and Unity (both live in the strength card).
> Balance (founded in 2027, Realistic, three simulated parties per line):
>
> | How the party is run | 2028 | 2032 | 2036 | 2040 |
> |---|---|---|---|---|
> | Builds chapters, money, candidates and runs races sensibly | 6–8% | 20–22% | 27–31%, 0–44 EV | 32–36%, one White House win in three |
> | Media only | ~8% | 15–16% | | |
> | Chapters in three states only | ~4% | 5–7% | | |
> | Does nothing | ~3% | ~4% | | |
>
> Jumping straight into the 2028 campaign (V1 mode) is unchanged except for Fill: a first-time player using
> it now gets about 26% and 0–57 EV on Realistic (was ~30%, 50–70 EV).

### Realignment pass — **done**
> Why: playtesting found that any party that wasn't centrist stalled near 30% for decades. It split the major
> party it drew from, and the other one won every presidential election (a 500-EV landslide each time). Two
> causes: strategic voting only ever punished the new party, never a major party running third; and each
> result was recorded as a permanent swing away from the party you drew from, so the other side won every
> election from 2028 on, even against a tiny third party.
> Shipped:
> - **Realignment** (`engine/realign.js`): outpoll the weaker major party and its coalition starts to come
>   apart; beat it in November and it comes apart faster. At the end it collapses, in a one-off event where
>   its officeholders in your strong states can join you. The party you replace stops holding its loyalists,
>   you inherit part of its base, and the ceiling on national support rises. Once one party is gone, you and
>   the other are the new two-party system.
> - **Two-way strategic voting:** in any race where a major party runs third behind you, some of its voters
>   move to the leaders, mostly to whichever is closer to them.
> - **Results no longer ratchet:** a result's two-party margin is recorded as if your voters went back where
>   they came from.
> - **Time for a change:** after two terms in the White House a party pays for it at the next presidential
>   election, your own included.
> - The strength card shows the national poll and how close you are to passing the weaker party; the Rivals
>   tab shows how far each party's coalition has come apart. Two new goals (Overtake a major party,
>   Realignment) and an achievement. `tests/realign.test.js`.
> Balance (founded in 2027, Realistic, the simulated player that builds steadily):
>
> | Ideology | Before | Now |
> |---|---|---|
> | National conservative | ~30% for 20 years; Democrats win every election with 500+ EV | Passes the Republicans in 2040, they collapse by 2043, close races with the Democrats after (wins about half) |
> | Progressive | ~30%; Republicans win every election | Passes the Democrats in 2040, wins 2044 and after, with fatigue each third term |
> | Blue-collar populist | ~30%; Democrats win | Realigns by 2044–48, then wins most races |
> | Centrist | 33–37%, wins some elections from 2044 | Wins from about 2048; one of the two parties weakens |
>
> A party that never passes either major party (chapters in a few states, or only media) still stays small.

### Ongoing, alongside any release
- Data refreshes: polls, likely nominees, ballot-access law.
- Difficulty tuning across multiple cycles.
- UI polish. A first full pass shipped after R9: tidier reports, a sticky panel that follows the header, achievement toasts, an end-turn glow once the schedule is full, and animated election night, title map, results and legacy numbers.

## Data that will need updating

| Data | Where | Note |
|---|---|---|
| Officeholders | `data/officeholders.js` | As of Dec 11, 2026; re-check unconfirmed rows, name the MN and TN appointees, update after each election |
| House delegations | `HOUSE` in `data/states.js` | Estimated in December 2026; official counts pending |
| Ballot-access rules | `data/states.js` | Approximated from 2024 law |
| Ballot-line retention thresholds | `PARTY_RULES` in `world/world.js` | One 5% rule for all states; real thresholds vary |
| Census growth rates | `GROW` in `world/era.js` | From the January 2026 estimates; refresh with each year's Census Bureau release |
