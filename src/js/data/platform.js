/* ===== Platform: policy levers =====
 Each issue holds several policy levers. A lever is either a choice (pick one) or a slider (any value; the
 numbers between stops are interpolated). Every stop is [label or value, lean -2..2, national support %,
 change in support per unit of state lean, enthusiasm 0-3, big-donor appeal]. Each lever sits on one axis:
 e = economic (left/right), s = social (progressive/traditional), n = national (globalist/nationalist),
 g = governance (non-ideological reform). The game folds an issue's levers into one stance for voters. */
const C=(id,n,ax,c,w=1)=>({id,n,ax,k:'c',c,w});
const S=(id,n,ax,min,max,step,f,st,w=1)=>({id,n,ax,k:'s',min,max,step,f,st,w});
const ISSUES=[
 {id:'econ',cat:'econ',n:'Taxes & economy',w:1.6,tg:{rust:1.15},q:'Grocery bills and rent are still crushing families. What will you do about the cost of living on day one?',lv:[
  S('trate','Top income tax rate','e',20,70,1,'%',[[20,1.8,30,10,2,2],[29,1,42,8,1,2],[37,.3,50,3,0,1],[45,-.6,58,-6,1,-1],[55,-1.4,46,-11,2,-2],[70,-2.1,28,-13,3,-2]]),
  S('crate','Corporate tax rate','e',10,35,1,'%',[[10,1.8,34,10,2,2],[15,1,44,7,1,2],[21,.2,50,2,0,1],[28,-1,60,-7,1,-2],[35,-1.8,48,-11,2,-2]]),
  C('wtax','Wealth tax','e',[['No wealth tax',.8,42,8,0,2],['2% a year on fortunes over $50M',-1.5,60,-10,2,-2],['25% minimum tax on billionaires\' gains',-1.8,52,-11,3,-2]]),
  S('capg','Capital gains tax rate','e',0,40,1,'%',[[0,1.8,30,9,2,2],[15,.8,44,6,1,2],[20,.3,48,3,0,1],[28,-.6,52,-6,1,-1],[40,-1.6,40,-10,2,-2]],.7),
  C('estate','Estate tax','e',[['Abolish the estate tax',1.4,48,10,1,2],['Keep it on estates over $14 million',.2,40,2,0,0],['Expand it to estates over $3.5 million',-1.2,44,-9,1,-2]],.6),
  C('mtax','Middle-class taxes','e',[['Keep current rates',0,46,0,0,0],['Cut middle-class rates 10%',0,68,2,1,0],['Flat 17% income tax for everyone',1.6,38,9,2,2],['Replace the income tax with a national sales tax',2,26,9,3,1]])]},
 {id:'health',cat:'soc',n:'Health care',w:1.2,tg:{seniors:1.35},q:'Premiums keep climbing. How would you fix American health care?',lv:[
  C('hsys','Health system','e',[['Single-payer Medicare for All',-2,50,-14,3,-2],['Public option on the ACA exchanges',-1,63,-10,2,-1],['Keep the ACA and fix it',-.4,55,-8,1,0],['Health savings accounts and plans across state lines',1,46,10,1,1],['Repeal the ACA',2,32,13,2,1]]),
  C('rx','Drug prices','e',[['Medicare negotiates every drug price',-.8,78,-3,1,-2],['Cap insulin at $35 and yearly drug costs at $2,000',-.3,80,-1,1,-1],['Speed up generic approvals only',.8,52,4,0,1],['No federal price controls',1.6,28,9,1,2]]),
  C('mdebt','Medical debt','e',[['Cancel medical debt and ban it from credit reports',-.8,70,-5,2,-1],['Ban it from credit reports only',-.2,64,-2,1,0],['No federal action',.8,30,6,0,1]],.6),
  S('mage','Medicare eligibility age','e',50,67,1,'age',[[50,-1.5,50,-9,2,-2],[55,-1,62,-7,2,-1],[60,-.5,63,-4,1,-1],[65,0,52,1,0,0],[67,.8,30,5,0,1]],.7)]},
 {id:'immig',cat:'nat',n:'Immigration',w:1.3,tg:{border:1.7},q:'What is your plan for the southern border and the millions living here without legal status?',lv:[
  C('border','Border security','n',[['Scale back enforcement, end workplace raids',-2,32,-13,3,0],['Border technology and more asylum judges',-.6,62,-6,1,1],['Hire 20,000 more border agents',.8,64,7,1,0],['Finish the wall and send the military',1.8,48,14,2,0]]),
  C('status','Undocumented immigrants','n',[['Path to citizenship for all',-1.8,52,-12,2,1],['Legalize the Dreamers only',-.3,68,-4,1,1],['Earned legal status: fines and back taxes, no citizenship',.3,58,2,1,1],['Mass deportations',2,40,15,3,-1]]),
  S('legal','Legal immigration per year','n',.25,2,.05,'M',[[.25,1.9,36,12,2,-1],[.5,1.3,46,9,1,0],[1,0,52,0,0,1],[1.5,-.8,44,-6,1,2],[2,-1.5,32,-9,2,2]]),
  C('asylum','Asylum','n',[['Restore broad access to asylum',-1.6,34,-11,2,0],['Faster asylum courts: decisions within 6 months',-.2,66,-2,1,0],['Asylum seekers wait outside the U.S.',1.4,54,12,2,0]],.7),
  C('everify','E-Verify','n',[['No E-Verify mandate',-.5,40,-4,0,1],['Mandatory E-Verify for every employer',1,60,7,1,-1]],.6)]},
 {id:'abort',cat:'soc',n:'Abortion',w:1,tg:{},q:'Where do you stand on abortion, and what bill would you sign?',lv:[
  C('alim','Legal limit','s',[['Total ban, no exceptions',2.2,12,9,3,0],['Ban with exceptions for rape, incest and life',1.8,30,12,3,0],['6-week limit',1.5,34,12,2,0],['15-week limit',1,40,11,1,0],['12 weeks (first trimester)',.2,50,4,0,0],['Up to viability (the Roe standard)',-1.2,58,-12,2,0],['No legal limits',-2,22,-9,3,0]]),
  C('awho','Who decides','s',[['A national law sets the rule',0,46,0,1,0],['Leave it to each state',.6,50,7,0,0]],.6),
  C('ivf','IVF and contraception','s',[['Protect IVF and birth control by federal law',-.5,80,-3,1,0],['No federal protection',1.2,22,8,1,0]],.6)]},
 {id:'guns',cat:'soc',n:'Guns',w:.7,tg:{guns:1.6},q:'After another mass shooting this year, what would you do about gun violence?',lv:[
  C('bgc','Background checks','s',[['Universal background checks',-.8,80,-6,1,0],['Keep current background-check law',.6,38,7,0,0],['Loosen federal checks',1.8,20,10,2,0]]),
  C('awb','Assault weapons','s',[['Ban assault weapons and buy them back',-2,40,-13,3,0],['Ban new sales of assault weapons',-1.2,50,-12,2,0],['No assault-weapons ban',1,50,12,1,0]]),
  C('rflag','Red-flag laws','s',[['National red-flag law',-.8,68,-7,1,0],['No federal red-flag law',1,32,7,1,0]],.7),
  C('carry','Carry and age rules','s',[['Raise the age to buy rifles to 21',-.4,62,-4,1,0],['National concealed-carry reciprocity',1.5,42,12,2,0],['Keep current carry and age rules',0,40,0,0,0]],.7)]},
 {id:'climate',cat:'nat',n:'Energy & climate',w:.8,tg:{energy:1.7},q:'Should America drill for more oil and gas, or move faster to clean energy?',lv:[
  S('carbon','Carbon price ($ per ton)','e',0,150,5,'$',[[0,1,46,10,1,1],[25,-.6,50,-6,1,0],[75,-1.4,40,-10,2,-1],[150,-2,28,-12,3,-2]]),
  C('netzero','Net-zero target','e',[['Net zero by 2035',-2,38,-12,3,-1],['Net zero by 2050',-1,54,-9,1,0],['No federal target',1.2,44,11,1,1]]),
  C('drill','Oil and gas drilling','e',[['Ban new drilling on federal land',-1.6,42,-12,2,-1],['Keep current leasing',0,48,0,0,0],['Drill everywhere: maximize oil and gas',1.6,48,14,2,1]]),
  C('evs','Electric vehicles','e',[['All new cars electric by 2035',-1.8,30,-12,2,-1],['Keep EV tax credits',-.8,48,-8,1,0],['End EV subsidies and mandates',1.2,52,11,1,1]],.7),
  C('nuke','Nuclear power','e',[['Phase out nuclear',-1.5,26,-6,1,0],['No new nuclear push',0,40,0,0,0],['Build 100 new reactors by 2045',.6,58,3,2,1]],.7),
  C('paris','Climate treaties','n',[['Rejoin and lead global climate deals',-1.2,52,-11,1,0],['Stay out of climate deals',1.4,44,12,1,1]],.6)]},
 {id:'trade',cat:'econ',n:'Trade & jobs',w:.8,tg:{rust:1.6,farm:1.5},q:'Tariffs: are they protecting American workers or raising prices on them?',lv:[
  S('tariff','Average tariff on imports','n',0,60,1,'%',[[0,-1.2,40,-4,1,2],[5,-.5,48,-2,0,2],[10,.2,50,3,0,1],[25,1.2,44,9,2,-1],[60,2,26,12,3,-2]]),
  C('china','China','n',[['Engage China and cut tariffs',-1,32,-4,0,2],['Targeted tariffs on China',.6,62,4,1,0],['Decouple from China entirely',1.6,46,10,2,-1]]),
  C('tstd','Labor standards in trade deals','e',[['Union and climate standards in every deal',-1.2,56,-6,2,-1],['No labor standards in trade deals',.6,38,4,0,1]],.6),
  C('texm','Food and medicine','n',[['Exempt food and medicine from tariffs',-.2,70,0,1,1],['No tariff exemptions',.8,32,6,0,0]],.6)]},
 {id:'labor',cat:'econ',n:'Wages & workers',w:.8,tg:{rust:1.3},q:'Paychecks haven\'t kept up with prices. What would you do for working people?',lv:[
  S('minw','Federal minimum wage','e',7.25,25,.25,'$',[[7.25,1.5,32,12,1,2],[10,.8,46,9,1,1],[12,.2,58,5,1,0],[15,-.8,60,-8,2,-1],[20,-1.8,44,-12,3,-2],[25,-2.2,28,-13,3,-2]]),
  C('union','Unions','e',[['PRO Act: make organizing easier',-1.4,56,-10,2,-2],['Keep current union law',0,40,0,0,0],['National right-to-work law',1.6,44,12,1,2]]),
  C('leave','Paid family leave','e',[['12 weeks of paid family leave',-1,70,-6,1,-1],['No federal mandate',1,32,7,0,1]],.7),
  C('fourday','Work week','e',[['32-hour work week at the same pay',-1.6,40,-8,3,-2],['Keep the 40-hour week',.4,50,4,0,1]],.5),
  C('tips','Tips and overtime','e',[['No tax on tips or overtime',.4,66,5,2,0],['Tax them like other income',-.2,30,-2,0,1]],.6)]},
 {id:'entitle',cat:'econ',n:'Social Security & Medicare',w:1,tg:{seniors:1.5},q:'Social Security\'s trust fund runs dry in the early 2030s. What will you do to save it?',lv:[
  S('rage','Full retirement age','e',62,70,1,'age',[[62,-1.2,58,-6,2,-1],[65,-.6,64,-3,1,0],[67,0,52,0,0,0],[69,1,28,5,0,2],[70,1.4,22,6,1,2]]),
  C('pcap','Payroll-tax cap','e',[['Lift the cap entirely',-1.5,64,-8,2,-2],['Tax income over $400K',-.8,68,-6,1,-1],['Keep the cap',.8,34,7,0,2]]),
  C('ben','Benefits','e',[['Expand benefits 10%',-1.5,60,-6,2,-1],['No cuts, ever',-.2,74,0,1,0],['Means-test for wealthy retirees',.6,50,2,1,-1],['Private accounts for younger workers',1.6,40,9,2,2]])]},
 {id:'debt',cat:'econ',n:'Debt & spending',w:.7,tg:{},q:'The national debt has passed $38 trillion. Does it matter, and what would you do?',lv:[
  S('spend','Change in federal spending','e',-25,15,1,'±%',[[-25,2,32,11,2,1],[-10,1.2,52,8,1,1],[0,0,46,0,0,0],[8,-.9,44,-7,1,-1],[15,-1.6,36,-10,2,-1]]),
  C('bba','Balanced budget','e',[['Balanced budget amendment',1,62,6,1,1],['No balanced-budget rule',-.6,38,-5,0,0]],.8),
  C('aid','Foreign aid','n',[['Cut foreign aid sharply',1.4,58,10,2,0],['Keep foreign aid',-.6,42,-7,0,0]],.6)]},
 {id:'housing',cat:'econ',n:'Housing & cost of living',w:1.1,tg:{housing:1.6},q:'A starter home now costs over $400,000. How do young families ever buy one?',lv:[
  C('hbuild','How to build','e',[['5 million homes: zoning reform and incentives',0,62,-3,1,1],['A big federal public-housing program',-1.8,46,-11,2,-1],['Cut regulations and let the market build',1,50,8,1,1]]),
  C('rent','Rent control','e',[['National rent caps',-2,46,-12,3,-2],['No rent control',1,40,8,0,1]],.7),
  C('wallst','Wall Street landlords','e',[['Ban big investors from buying single-family homes',0,68,0,2,-2],['Allow institutional buyers',.8,22,4,0,2]],.7),
  S('dpa','First-time buyer aid','e',0,50,1,'$K',[[0,.6,40,5,0,1],[10,-.2,58,-2,1,0],[25,-.8,62,-5,2,-1],[50,-1.4,46,-8,2,-1]],.7)]},
 {id:'tech',cat:'gov',n:'Tech & AI',w:.6,tg:{tech:1.8},q:'AI is replacing jobs faster than anyone predicted. What is your plan?',lv:[
  C('ai','AI rules','g',[['Strict licensing and worker protections',-.8,62,-4,2,-1],['Light touch: win the race with China',.6,44,4,1,2],['Pause frontier AI development',-.2,40,-1,2,-1]]),
  C('btech','Big Tech','e',[['Break up the monopolies',0,56,0,2,-2],['Leave them alone',.8,28,4,0,2]]),
  S('ubi','Universal basic income (per month)','e',0,1000,50,'$',[[0,.6,48,5,0,1],[250,-.8,46,-5,2,-1],[500,-1.4,40,-7,3,-1],[1000,-2,32,-9,3,-2]]),
  C('s230','Platform liability (Section 230)','g',[['Repeal Section 230',.4,40,3,1,-1],['Reform Section 230 to protect kids',-.2,60,-1,1,0],['Keep Section 230 as is',0,30,0,0,2]],.6),
  C('deepf','Deepfakes','g',[['Ban election deepfakes and label AI content',0,72,0,1,0],['No new rules',1,22,3,0,1]],.6)]},
 {id:'edu',cat:'soc',n:'Education',w:.6,tg:{},q:'What would you do about student debt and the cost of college?',lv:[
  C('college','College costs','e',[['Free public college',-1.8,48,-12,3,-1],['Free community college and trade school',-.6,64,-5,2,0],['Make colleges pay for loans that default',.2,58,1,1,-1],['No new federal help',1.4,30,9,1,1]]),
  S('sdebt','Student debt canceled per borrower','e',0,50,1,'$K',[[0,.8,46,8,1,1],[10,-.8,50,-8,2,-1],[50,-1.8,36,-11,3,-1]]),
  C('vouch','School choice','s',[['Vouchers: funding follows the student',1,52,10,2,1],['Charter schools, no vouchers',0,44,0,0,1],['Public schools only',-1,46,-9,1,0]]),
  C('doe','Department of Education','s',[['Abolish the Education Department',2,36,12,2,0],['Keep the Education Department',-.4,52,-6,0,0]],.6),
  C('phones','Phones in school','s',[['Phone-free schools, back to basics',.3,68,2,1,0],['Leave it to districts',0,32,0,0,0]],.5)]},
 {id:'crime',cat:'soc',n:'Crime & justice',w:.8,tg:{},q:'How would you keep Americans safe from violent crime and fentanyl?',lv:[
  C('police','Policing','s',[['Shift police money to social services',-2,28,-12,3,0],['Police reform and accountability',-1,52,-9,2,0],['Hire 100,000 more police',.6,62,4,1,0]]),
  C('sent','Sentencing','s',[['End mandatory minimums',-1.2,48,-8,2,0],['Keep current sentencing',.2,36,2,0,0],['Tougher mandatory minimums',1.8,44,12,2,0]]),
  C('cartel','Fentanyl cartels','n',[['Treat fentanyl as a public-health crisis first',-1,40,-8,1,0],['Designate cartels as terrorists and seal the border',1,64,9,2,0],['Send the military into Mexico',2,32,10,3,0]],.7),
  C('bail','Cash bail','s',[['End cash bail',-1.4,36,-9,2,0],['Keep cash bail',.8,56,7,1,0]],.7),
  C('dpen','Death penalty','s',[['Abolish the federal death penalty',-1.3,44,-10,2,0],['Keep the death penalty',.8,52,9,1,0],['Death penalty for fentanyl dealers',2,32,10,2,0]],.7)]},
 {id:'reform',cat:'gov',n:'Ethics & accountability',w:.8,tg:{},q:'Both parties say the system is broken. Why should anyone trust you to fix it?',lv:[
  C('tlim','Congressional term limits','g',[['Term limits for Congress',.2,80,2,2,-1],['No term limits',0,20,0,0,1]]),
  C('stock','Stock trading by Congress','g',[['Ban stock trading by members of Congress',0,82,0,2,-1],['Allow stock trading',0,16,0,0,1]]),
  C('money','Money in politics','g',[['Overturn Citizens United',-1,66,-6,2,-2],['Small-donor matching funds for candidates',-.6,48,-6,1,-1],['Keep current campaign-finance law',.5,32,4,0,2]]),
  C('lobby','Lobbying','g',[['Lifetime lobbying ban for ex-members of Congress',0,76,0,2,-1],['Five-year cooling-off period',0,58,0,1,0],['Keep current rules',.3,20,2,0,2]]),
  C('agecap','Age limits','g',[['Age limit of 75 for federal office',0,70,0,2,0],['No age limits',0,30,0,0,0]],.6),
  C('nopay','Congressional pay','g',[['No budget, no pay for Congress',.3,72,3,2,0],['Cut congressional pay 20%',.2,58,2,1,0],['Leave pay alone',0,24,0,0,0]],.6)]},
 {id:'democ',cat:'gov',n:'Elections & democracy',w:.7,tg:{},q:'Millions of Americans think elections are rigged against them. How would you change the way we vote?',lv:[
  C('rcv','How we vote','g',[['Ranked-choice voting and open primaries',0,56,-4,2,0],['Keep the current system',.2,40,2,0,1]]),
  C('vid','Voting rules','s',[['National voter ID',1.2,74,8,1,0],['Automatic registration and more mail voting',-1.2,52,-11,2,0],['Voter ID plus automatic registration',0,62,0,1,0],['Leave it to the states',.3,40,4,0,0]]),
  C('ec','Electoral College','s',[['Abolish it: national popular vote',-1.3,58,-12,2,0],['Split electoral votes by district everywhere',.3,38,3,1,0],['Keep the Electoral College',1,42,12,1,0]]),
  C('filib','Senate filibuster','s',[['Abolish the filibuster',-1.4,36,-8,2,0],['Bring back the talking filibuster',-.3,48,-3,1,0],['Keep the 60-vote rule',.8,44,8,0,1]],.7),
  C('statehood','New states','s',[['Statehood for DC and Puerto Rico',-1.6,40,-11,2,0],['Puerto Rico only, if it votes yes',-.4,50,-4,1,0],['No new states',1.2,44,11,1,0]],.6),
  C('gerry','Redistricting','g',[['Independent redistricting commissions',-.4,68,-4,1,0],['Leave it to legislatures',.6,30,6,0,0]],.7),
  C('holiday','Election Day','g',[['Make Election Day a federal holiday',-.4,66,-4,1,-1],['Keep it a workday',.6,30,5,0,1]],.5),
  C('vage','Voting age','s',[['Lower it to 16',-1.6,22,-6,2,0],['Keep it at 18',.2,76,1,0,0]],.4)]},
 {id:'govt',cat:'gov',n:'Government & bureaucracy',w:.6,tg:{},q:'Washington spends $7 trillion a year. How would you make government actually work?',lv:[
  S('fedwk','Federal workforce','e',-30,10,1,'±%',[[-30,1.8,34,11,2,1],[-15,1,50,8,1,1],[0,0,44,0,0,0],[10,-1,32,-7,1,-1]]),
  C('sched','Civil service','s',[['Let presidents fire career civil servants at will',1.6,34,12,2,0],['Make it easier to fire poor performers',.5,60,5,1,1],['Strengthen civil-service protections',-1,44,-8,1,0]]),
  C('emerg','Presidential power','g',[['Curb emergency powers and executive orders',-.2,64,-3,2,0],['Leave presidential power as is',.3,30,3,0,0],['Expand executive power to cut red tape',1.4,30,10,2,1]]),
  C('agency','Federal agencies','e',[['Merge and cut duplicate agencies',.6,58,6,1,1],['Abolish the IRS, the ATF and the Education Department',2,26,12,3,0],['Keep agencies and fund them fully',-1,40,-9,1,0]]),
  C('liv','Line-item veto','g',[['Constitutional line-item veto',.4,60,4,1,0],['No line-item veto',-.2,32,-2,0,0]],.6),
  C('dfile','Filing taxes','g',[['Free direct filing with the IRS',-.4,66,-4,1,-1],['Leave it to private tax software',.6,24,4,0,2]],.6),
  C('sunset','Regulations','e',[['Every regulation expires after 10 years unless renewed',.8,52,7,1,2],['Keep the current rulemaking process',-.4,40,-4,0,0]],.6)]},
 {id:'courts',cat:'gov',n:'Courts & Constitution',w:.5,tg:{},q:'Trust in the Supreme Court is near record lows. What would you change about the courts?',lv:[
  C('scotus','Supreme Court','s',[['18-year term limits for justices',-1,60,-8,2,0],['Add seats to the Court',-2,34,-11,3,0],['Leave the Court alone',.8,44,9,0,0]]),
  C('ethics','Court ethics','g',[['A binding ethics code for the Supreme Court',-.4,76,-4,1,0],['Let the justices police themselves',.8,22,7,0,0]],.7),
  C('qi','Qualified immunity','s',[['End qualified immunity for police',-1.4,50,-10,2,0],['Narrow qualified immunity',-.4,48,-3,1,0],['Keep qualified immunity',1,46,10,1,0]]),
  C('judges','Confirming judges','g',[['Require bipartisan support for judges',-.2,58,-2,1,0],['Simple-majority confirmations',.6,36,6,0,0]],.6),
  C('conv','Constitutional convention','s',[['Call one for term limits and a balanced budget',1.4,34,10,2,0],['No convention',-.2,48,-3,0,0]],.6)]},
 {id:'foreign',cat:'nat',n:'Foreign policy',w:.6,tg:{military:1.5},q:'How would you handle China, Russia, and America\'s role in the world?',lv:[
  S('defense','Change in the defense budget','n',-30,20,1,'±%',[[-30,-2,28,-10,2,-2],[-10,-1,44,-7,1,-1],[0,0,46,0,0,0],[10,1,48,8,1,1],[20,1.6,38,11,2,2]]),
  C('ukraine','Ukraine','n',[['Full support until Russia withdraws',-.8,48,-9,1,1],['Push a negotiated peace and cut aid',.8,50,9,1,0],['End all aid now',1.5,32,11,2,0]]),
  C('nato','NATO','n',[['Strengthen NATO',-.6,62,-6,0,1],['Allies pay up or we leave',1.2,46,10,2,0],['Withdraw from NATO',1.8,18,6,2,-1]]),
  C('taiwan','Taiwan','n',[['Defend Taiwan if China attacks',.4,50,4,1,1],['Keep strategic ambiguity',0,42,0,0,1],['Stay out of a war over Taiwan',.2,38,2,1,0]],.7),
  C('troops','Troops abroad','n',[['Bring troops home from the Middle East',.2,60,1,2,0],['Keep current deployments',0,38,0,0,1]],.7)]},
 {id:'family',cat:'soc',n:'Families & child care',w:.7,tg:{},q:'Child care now costs more than college in many states. How would you help parents?',lv:[
  S('ctc','Child tax credit per child','e',0,6000,100,'$',[[0,1.6,22,8,1,1],[2000,.4,46,4,0,0],[3600,-.6,60,-4,1,0],[5000,-.6,62,-3,2,-1],[6000,-1,52,-5,2,-1]]),
  C('ccare','Child care','e',[['Universal free child care',-1.6,52,-10,2,-1],['Cap child care at 7% of income',-.8,60,-7,1,0],['Vouchers: daycare or a parent at home',1,52,7,1,1],['No federal role',1.6,26,9,0,1]]),
  C('bonus','Baby bonus','s',[['$5,000 for every newborn',.8,46,6,2,0],['No baby bonus',0,40,0,0,0]],.5)]},
 {id:'culture',cat:'soc',n:'Culture & civil rights',w:.7,tg:{},q:'From schools to sports, the culture war is everywhere. Where do you stand?',lv:[
  C('lgbt','LGBTQ rights','s',[['Pass the Equality Act',-1.5,56,-12,2,0],['Live and let live: no new federal law',0,52,0,0,1],['Define sex as biological in federal law',1.6,52,12,2,0]]),
  C('sports','Transgender athletes','s',[['Let schools and leagues decide',-1,28,-8,1,0],['Girls\' and women\'s sports for biological females',1.2,68,8,2,0]],.7),
  C('dei','Diversity programs (DEI)','s',[['Expand DEI programs',-1.5,34,-10,2,0],['Leave it to employers',0,46,0,0,1],['Ban DEI across government',1.6,46,12,2,0]]),
  C('parent','Parental notification','s',[['Schools must tell parents about gender transitions',1.2,58,9,2,0],['Student privacy comes first',-1.2,34,-8,1,0]],.7),
  C('relig','Religion in public life','s',[['Strict separation of church and state',-1.2,48,-9,1,0],['Keep current church-state rules',0,40,0,0,0],['Prayer and the Ten Commandments in schools',2,32,12,3,0]],.7)]},
 {id:'drugs',cat:'soc',n:'Marijuana & drug policy',w:.4,tg:{},q:'Should marijuana be legal nationwide, and how do we stop overdose deaths?',lv:[
  C('pot','Marijuana','s',[['Legalize nationally and expunge records',-1,66,-8,2,0],['Reschedule it and let states decide',0,64,-2,1,0],['Keep federal prohibition',1.4,28,9,1,0]]),
  C('hard','Hard drugs','s',[['Decriminalize possession',-1.8,30,-9,2,0],['Treatment-first drug courts',-.3,62,-3,1,0],['Harsher penalties',1.4,46,10,1,0]]),
  C('psy','Psychedelic therapy','s',[['Legalize psilocybin therapy for veterans',-.3,58,-2,1,0],['Keep it illegal',.8,40,6,0,0]],.5)]},
 {id:'infra',cat:'nat',n:'Infrastructure',w:.5,tg:{rust:1.1},q:'Bridges are crumbling and the power grid is strained. What would you build?',lv:[
  S('infr','Infrastructure spending over 10 years','e',0,3,.1,'$T',[[0,1.6,28,10,1,1],[.5,.3,52,4,0,1],[1.2,-.6,58,-4,1,1],[3,-1.6,42,-10,2,0]]),
  C('rail','Priority','e',[['National high-speed rail',-1.4,48,-12,2,0],['Roads, bridges and the power grid first',.2,66,2,1,1]]),
  C('permit','Permitting','e',[['Permitting reform: build fast',.4,60,2,1,2],['Keep full environmental reviews',-1,40,-8,1,-1]],.7)]},
 {id:'ag',cat:'nat',n:'Farms & rural America',w:.4,tg:{farm:2.2},q:'Small towns are losing farms, hospitals and young people. What is your plan for rural America?',lv:[
  C('subs','Farm subsidies','e',[['Expand subsidies and crop insurance',1,55,8,1,0],['Cap subsidies for big agribusiness',-.6,56,-2,1,-1],['End farm subsidies',.8,28,1,0,1]]),
  C('meat','Meatpacking monopolies','e',[['Break them up and pass right to repair',0,66,1,2,-1],['No action on meatpackers',.6,32,4,0,1]]),
  C('rural','Rural services','e',[['Broadband and a hospital within reach of every county',-.6,70,-2,1,0],['Leave it to the states',1,28,6,0,1]])]},
 {id:'privacy',cat:'gov',n:'Privacy & free speech',w:.4,tg:{tech:1.4},q:'Should government regulate social media, or stay out of online speech?',lv:[
  C('kids','Kids online','s',[['Minimum age of 16 for social media',.2,62,2,1,-1],['No age limits',0,36,0,0,1]]),
  C('data','Data privacy','e',[['Strict national data-privacy law',-.5,68,-3,1,-2],['No new law',.6,30,4,0,2]]),
  C('speech','Online speech','s',[['Bar government pressure on platforms',1.2,58,9,2,0],['Require platforms to fight misinformation',-1.2,42,-9,1,0]]),
  C('spy','Surveillance','g',[['End warrantless surveillance',0,58,1,2,0],['Keep current powers',.4,40,2,0,1]],.6),
  C('apps','Foreign-owned apps','n',[['Ban foreign-owned apps like TikTok',.6,48,4,1,0],['Allow foreign-owned apps',-.2,40,-2,0,1]],.5)]}
];
const IM=Object.fromEntries(ISSUES.map(i=>[i.id,i]));
const LV={};for(const is of ISSUES)for(const l of is.lv){l.is=is.id;LV[l.id]=l}
const LVS=Object.values(LV);
const NOPOS=['No position: let voters decide',0,44,0,0,0,1];
const fmtV=(l,v)=>{const f=l.f;if(f==='%')return v+'%';if(f==='$')return'$'+(v>=1000?v.toLocaleString('en-US'):(+v).toFixed(v%1?2:0));if(f==='$K')return v?'$'+v+',000':'$0';if(f==='M')return(+v).toFixed(2).replace(/0$/,'')+' million';if(f==='$T')return'$'+(+v).toFixed(1)+' trillion';if(f==='±%')return(v>0?'+':'')+v+'%';if(f==='age')return v;return v};
function stopAt(l,v){if(l.k==='c'){const o=l.c[v]||l.c[0];return o.slice(1)}
 const st=l.st;if(v<=st[0][0])return st[0].slice(1);if(v>=st[st.length-1][0])return st[st.length-1].slice(1);
 for(let i=1;i<st.length;i++)if(v<=st[i][0]){const a=st[i-1],b=st[i],t=(v-a[0])/(b[0]-a[0]);return a.slice(1).map((x,k)=>x+(b[k+1]-x)*t)}}
const lvVal=(g,l)=>{const v=g.plat[l.id];return v==null?l.def:v};
const lvText=(l,v)=>l.k==='c'?(l.c[v]||l.c[0])[0]:`${l.n}: ${fmtV(l,v)}`;
/* Fold an issue's levers into one stance: weighted averages of lean, support, state slope and enthusiasm. */
function optRawCalc(g,id){const is=IM[id];let W=0,a=[0,0,0,0,0];
 for(const l of is.lv){const s=stopAt(l,lvVal(g,l));W+=l.w;for(let k=0;k<5;k++)a[k]+=l.w*s[k]}
 const lbl=is.lv.slice(0,2).map(l=>lvText(l,lvVal(g,l))).join('; ');
 return[lbl,a[0]/W,a[1]/W,a[2]/W,a[3]/W,1.5*a[4]/W]}

/* Signature proposals: player-written planks. The approach changes how the stance underneath plays. */
const FLAV={
 bold:{n:'Bold and transformative',d:'Fires up your base; costs some swing voters',sup:-3,eth:1,don:0},
 pop:{n:'Broad compromise',d:'Wider support, less excitement',sup:2,eth:-1,don:0},
 market:{n:'Business-friendly',d:'Big donors like it',sup:-1,eth:0,don:1},
 grass:{n:'Grassroots populist',d:'Energizes volunteers; donors grumble',sup:1,eth:1,don:-1},
 wonk:{n:'Detailed and fully costed',d:'Credible: +6 pts to land your plan in debates',sup:1,eth:0,don:0,deb:.06}};
const SIGMAX=3,COREMAX=3;
const CATS=[['econ','Economy'],['soc','Society'],['nat','Nation & security'],['gov','Government'],['sig','Signature proposals']];
const sigOf=(g,id)=>(g.sigs||[]).find(x=>x.i===id&&x.t&&x.t.trim());
/* Cache: stance math runs thousands of times a turn. Anything that changes a platform calls bump(). */
let OC=new WeakMap();const bump=()=>{OC=new WeakMap()};
const cacheOf=g=>{let c=OC.get(g);if(!c){c={};OC.set(g,c)}return c};
function optRaw(g,id){const c=cacheOf(g);return c['r'+id]||(c['r'+id]=optRawCalc(g,id))}
function optOf(g,id){const c=cacheOf(g);if(c[id])return c[id];
 let o;if(g.dodge&&g.dodge[id])o=NOPOS.slice();else{o=optRaw(g,id).slice();const sg=sigOf(g,id);if(sg){const f=FLAV[sg.f]||FLAV.pop;o[2]=clamp(o[2]+f.sup,4,96);o[4]=clamp(o[4]+f.eth,0,3);o[5]=o[5]+f.don}}
 return c[id]=o}

