# AGENTS.md — Ruličkáři: The Game (Phase Delta)

Tento soubor je závazná „ústava“ repozitáře pro všechny AI agenty a přispěvatele. Před každou úpravou kódu, dat nebo textů si ho přečti celý a dodržuj ho bez výjimek.

---

## 1. Hierarchie pravdy a vyřešené rozpory

Pokud dojde ke konfliktu mezi zdroji, platí přesně toto pořadí závaznosti (1 = nejvyšší priorita):
1. **Aktuální zadání autora** v GitHub Issue / PR / promptu.
2. **Tento soubor `AGENTS.md`** (obsahuje nejnovější schválené korekce nad rámec PDF).
3. **Uzavřený kánon příběhu** z GDD (Kapitola 2 původního GDD).
4. **Ostatní kapitoly GDD V1.2 (interně V1.1)** a sjednocená technická specifikace.
5. **Obecné herní konvence a vlastní návrhy AI** (nesmí přepisovat body 1–4).

### Výslovně přepsané rozpory ze staršího GDD PDF (řid' se pravým sloupcem!)
- **Životy:** Staré GDD na str. 4 a 7 omylem zmiňuje „3 pokerové žetony života / Game Over“ → **ZÁVAZNĚ: Nekonečno životů.** Pokerové žetony nesmí fungovat jako počítadlo životů (pouze dekorace).
- **Zatýkací rekvizita:** Staré GDD na str. 10–11 uvádí „stahovací pásku (stahovačku)“ → **ZÁVAZNĚ: Chromová pouta se 2-segmentovým rear-cuffed rigem** (`setCuffed(on)` + `orientLimbSegment`), viditelná mezera za zády, žádné prolínání do torza.
- **Kamera v cutscénách:** Staré GDD povoluje lehké ježdění kolem postav → **ZÁVAZNĚ: Zákaz otáčení/orbitování kamery kolem postav.** Povoleny jsou pouze filmové statické / jemné dolly záběry, `two_shot`, `ots_a`/`ots_b`, `cu_a`/`cu_b` a makro `ecu_prop`.
- **Karel v Kap. 7 a smrt Maxe:** Novější verze hry používá **samostatnou mapu `KAREL_STREET` (`SCÉNA 10A-EXT`)** a Maxův **pád na betonovou podlahu** (`setLyingDead` + `playBodyThud`) místo původního zjednodušeného popisu u zdi hlavní garáže.
- **Rozšířený arzenál:** Kromě kanonických pistolí z GDD zachovej existující přepínatelný arzenál (`1` Beretta 92F, `2` brokovnice M870, `3` samopal Škorpion vz. 61; pro Karla neletální pistole + beanbag brokovnice), pokud autor neřekne jinak. Fíla používá **výhradně pistoli** (žádný nůž).

---

## 2. Pravidla práce v repozitáři

- **Aktuální stav kódu:** Výchozí baseline soubor v repu je `ruli_k_i_the_game_phase_delta.html` (samostatné HTML5 / Three.js r128 / Web Audio API). Než bude projekt rozdělen do Vite modulů, prováděj vždy **chirurgické, minimální úpravy** — nepřepisuj celou hru znova a neodstraňuj funkční části!
- **Rozsah změn:** Měň **VŽDY** jen soubory a funkce přímo související se zadáním Issue. Žádné „vedlejší refaktory“, žádné placeholdery (`// ... rest of code`), žádné zjednodušování stávajících scén.
- **Práce s neznámými údaji:** Co není potvrzeno zadáním ani tímto souborem, nevydávej za kánon. Rozlišuj potvrzená fakta vs. technické návrhy; nerozhodnuté hodnoty označuj `[DOPLNIT]`.
- **Dokumentace změn:** Každá větší odchylka od této specifikace musí v popisu PR / changelog uvést: **datum**, **dotčenou část**, **původní stav**, **nový stav**, **důvod** a **stav schválení autorem**.
- **Zachování vizuálního bohatství:** Při jakékoli úpravě nesmíš ztratit nebo zjednodušit textury paneláků, 3D obličeje, makro detaily rekvizit, bankovky ani choreografii cutscén (viz Sekce 7).

---

## 3. Identita hry a zakázané změny (Scope Guardrails)

- **Žánr:** Singleplayer, lineární příběhová 3rd-person low-poly cover střílečka a kriminální parodie inspirovaná amatérským filmem *Ruličkáři* z Rožnova pod Radhoštěm, s dialogovými cutscénami ve stylu *Undertale*.
- **Délka a struktura:** Cca 35–45 min celkem (kapitola 3–6 min, cutscény 1–2 min).
- **Vypravěčské pravidlo:** Hráč **vždy ovládá vítěze dané scény** (střídání postav: Štěpán, Karel, Láďa).
- **Jazyk:** Hlavní jazyk **čeština** (Róza mluví anglicky); zachovej existující **bilingvní přepínání CS / EN** (a F3 Debug skoky).
- **Přísně ZAKÁZÁNO přidávat bez výslovného pokynu autora:**
  - otevřený svět, RPG levelování, rozsáhlý inventář, multiplayer / PvP,
  - větvení příběhu měnící kanonický konec,
  - nové významné postavy nebo lokace mimo níže schválený seznam,
  - změnu pořadí kapitol, zbraní, kostýmů nebo motivací postav.

---

## 4. Uzavřený příběhový kánon a závazný průběh kapitol

AI nesmí měnit pořadí ani výsledky následujících sekvencí. Každá kapitola musí mít úvodní cutscénu, (pokud je bojová) přechod do taktické fáze se jménem a lištou protivníka, zlomový moment a oddělenou závěrečnou cutscénu.

- **Prolog — Falešné bankovky a obálka** *(cutscéna | Garáž, Podloubí, Ulička za garážemi)*
  - Úvodní stůl v garáži (bankovky, karty, lahve Radegast 12, pistole, obálka) — plynulý makro přelet (`SCÉNA 1`).
  - `MEZISCÉNA 1` (Podloubí): **Max** (v červeném triku `ALBANIA`) mění turistce **Róze** prošlé a falešné bankovky (makro detail podání ruličky `2000 KČ` za `500 €`). **Štěpán** vše hlídá u sloupu s mobilem. Rózin odchod musí být svižný (**~4,4 m/s**, cca **1,6–2,0 s**, přímá cesta bez kolizí se sloupy).
  - `SCÉNA 1C` (Garáž): Ruce v černých rukavicích vloží hladkou fotku **Jury** k bankovkám do otevírací 3D bílé obálky a přeloží klopu.
  - `SCÉNA 2` (Ulička u graffiti `SEA`): Anonymní předání obálky policistovi **Karlovi** zpoza rohu (Láďa v černých rukavicích) + detail prohlídky obsahu. Titulek *Ruličkáři*.
- **Kapitola 1 — Dluhy se platí** *(3rd-person přestřelka | hraješ: Štěpán + AI Max | boss: Víťa | Ulička za garážemi a křoví u potoka)*
  - Úzká štěrková cesta mezi garážemi (vysoké kryty) a svahem u potoka (nízké kryty) končící u betonové budky.
  - AI Max poskytuje krycí palbu zpoza rohu, neopustí arénu a **nesmí hráči ukrást poslední úder**.
  - Víťa panikaří, střílí chaoticky (nízká přesnost ~35 %), ustupuje ke křoví a budce.
  - Závěr: Víťa klečí u budky, Max pronese *„Důležitým lidem se vrací peníze“*, Štěpán vystřelí (skrytý střih do tmy + zvuk výstřelu).
- **Kapitola 2 — Desítka kárová** *(Undertale cutscéna | Garáž | vítěz partie: Honza)*
  - 6 hráčů u stolu (Jura stojí, má bezprstové rukavice; Láďa dealer otočí `A♦` a pronese *„desítka kárová“*).
  - Karty: Max tři esa, Jura postupka, **Honza vyhrává barvu**.
  - Jura odchází zadní cestou lesem (dostane hozené klíče).
  - Max odchází s omluvou, že si „jde zavolat“ — **záměrný red herring** (falešná stopa).
- **Kapitola 3 — Noční houbaření** *(neletální přestřelka | hraješ: Karel | boss: Jura | Bukový les)*
  - Podvečerní modrošedý grading, bukové kmeny, listnatá cesta, keře, potůček, sráz.
  - **Jura NESMÍ zemřít.** Karel snižuje samostatný ukazatel **Odporu/Morálky (100 → 0)** neletální pistolí.
  - Závěr: Osobní prohlídka, Karel nenápadně podstrčí zip-lock sáček s bílým práškem do Jurovy kapsy a zatkne ho v **chromových zadních poutech** (3/4 rear close-up).
- **Kapitola 4 — Ranní paranoia** *(Undertale cutscéna | Garáž | titulek „Další den“)*
  - Dorazí Fíla, dozví se o zatčení Jury. Během hádky se **Láďa prořekne slovem „v lese“** (zvýraznit žlutě).
  - Prostřih na spícího Honzu v posteli. Max a Láďa (nasadí si žlutou kšiltovku) jdou Honzu vzbudit.
- **Kapitola 5 — Polštář a tlumič** *(CQB přestřelka | hraješ: Láďa | boss: Honza | Panelák a Honzův byt)*
  - Vícepokojový byt (chodba, obývák, kuchyně, koupelna, ložnice). **Max zůstává venku před vchodem.**
  - Těsný boj kolem rámu dveří, postele s kostkovanou peřinou, radiátoru a nočního stolku.
  - Závěr (povinný skrytý střih!): Láďa použije pistoli s tlumičem přes polštář — **přímý výstřel do hlavy NESMÍ být ukázán běžnou bojovou animací** (střih do tmy + tlumený výstřel).
  - Venku u zakryté motorky Láďa lže Maxovi (*„Se-be-vraž-da“*, zvýraznit červeně) a podá mu falešný dopis na rozloučenou.
- **Kapitola 6 — Krysa v garáži** *(těsná interiérová přestřelka | hraješ: Štěpán | boss: Fíla | Garáž cca 3×6 m)*
  - `SCÉNA 8A`: Hádka eskaluje hlasitým bouchnutím do stolu (screen shake + nadskočení rekvizit).
  - Oba tasí pistole (**Fíla NESMÍ mít nůž**). V aréně je zničitelný stůl, kovové regály, ponk, sud `FUCHS`, kolo, pneumatika, výbušná červená PB láhev a krabice `PARKSIDE`.
  - Závěr: Štěpán Fílu zastřelí, v šoku **upustí pistoli na zem** a přetáhne mu kapuci přes obličej.
- **Kapitola 7 — Zaseknutá zbraň** *(cutscéna + 2fázový Boss Fight | hraješ: Štěpán | boss: Láďa | Garáž + práh vrat + `KAREL_STREET`)*
  - `SCÉNA 10A`: Max a Láďa se vrátí. Láďa zblízka zastřelí Maxe — **Max padá naplocho na betonovou podlahu** (`setLyingDead` + `playBodyThud` + jemná kaluž vedle prázdné pneumatiky) a zůstává tam po celý zbytek scén `10B–11C`.
  - `SCÉNA 10A-EXT` (**samostatná mapa `KAREL_STREET`**): Karel kráčí s cigaretou před zavřenými číslovanými betonovými garážemi (`204, 205, 206`), neutrální modro-stříbrný sedan, plot, stromy. Uslyší vzdálený výstřel (`playDistantGunshot`), upustí cigaretu, natáhne závěr, řekne *„Co to bylo?!“ / „What was that?!“*, vyběhne mimo obraz (`5,8 m/s`) a následuje střih zpět do `GARAGE`.
  - **Fáze 1:** Taktický duel — Láďa má zvýšené HP, chladně využívá kryty, hráč pracuje s aktivním přebíjením a zbytky stolu.
  - **Fáze 2 (pevně skriptované zaseknutí — nelze nahradit!):** Láďa míří **tou samou pistolí z Honzova bytu** (vizuálně odlišená např. červeným proužkem/škrábancem). **Hudba utichne**, ozvou se **přesně 3× ostrá suchá cvaknutí naprázdno** (`SCÉNA 10B`) + makro detail Láďových vyvalených očí → krátké **QTE (`E`)**: Štěpán skočí pro svou upuštěnou zbraň u stolu a zastřelí Láďu, který vypadne otevřenými vraty ven na trávu (`SCÉNA 10D`).
- **Kapitola 8 — Tak tohle ti nevyšlo** *(neletální zákrok | hraješ: Karel | boss: Štěpán | Ulička u betonové zdi → vrata garáže)*
  - **Štěpán NESMÍ zemřít** (musí přežít k soudu). Karel sráží ukazatel **Odporu (100 → 0)** neletální pistolí.
  - Závěr (`SCÉNA 11C`): Štěpán odhodí zbraň a zvedne ruce. Karel překročí Láďovo tělo, nasadí Štěpánovi **chromová zadní pouta** (2-segmentový rig, 3/4 rear close-up) a suše pronese: *„Tak tohle ti nevyšlo.“*
- **Epilog — Betonová cela + Titulky + Post-credit**
  - Soudní textový verdikt: Štěpán je odsouzen za **všechny vraždy** (Víťa, Fíla, Honza, Max i Láďa).
  - Statický záběr Štěpána v šedé betonové cele s jedinou mříží a palandou → rolující titulky s hudbou **Kevin MacLeod (*Second Coming*, *Gagool*)**.
  - **Post-credit scéna:** Soumračné nádraží v Rožnově pod Radhoštěm — **Milton** (4fázový příjezd vlaku).

---

## 5. Karta postav (kostýmy, výbava, synth pípáky)

Zachovej přesné kostýmy, změny mezi scénami a unikátní výšku/styl Undertale hlasu. Každá z 9 hlavních postav má **3–5 emočních portrétů** (povinně: *neutrální, nervózní, naštvaný, vyděšený/panika, sarkastický/pobavený*) sladěných s 3D obličejem.

| Postava (Herec) | Role / Hratelnost | Kanonický kostým (vč. změn) | Výbava | Undertale synth pípák |
| --- | --- | --- | --- | --- |
| **Štěpán** *(Štěpán Korb)* | Hráč (Kap. 1, 6, 7), finalista | Úvod: černé triko + světlé tepláky; dále: olivově šedá mikina `Gymshark`, tepláky `Kappa`, tmavé tenisky | Pistole (Beretta 92F) | Rychlý, nervózní střední tón; při křiku ostrý a zrychlený |
| **Láďa** *(Ladislav Vanger)* | Hlavní zrádce / Boss (Kap. 7), hráč (Kap. 5) | Úvod: tmavá mikina s kapucí + černé rukavice; poker: tmavomodrá mikina s polozipem; další den: béžové triko, džíny, **žlutá kšiltovka** | Pistole + tlumič & polštář (Kap. 5, stejná se zasekne v Kap. 7), falešný dopis, obálka | Nízký, hladký, chladný tón; v panice na konci zadrhává a přeskakuje výš |
| **Max** *(Maxim Paděra)* | Parťák / Ruličkář (AI v Kap. 1) | Úvod: červené triko `ALBANIA` + kraťasy; od pokeru: šedá mikina `HILFIGER 1985 NEW YORK`, sluneční brýle ve výstřihu | Pistole, falešné a prošlé bankovky CZK | Houpavý, sebevědomý bariton; před smrtí ztichne |
| **Karel** *(Karel Košina)* | Zkorumpovaný policista, hráč (Kap. 3, 8) | Světle modrá košile `POLICIE`, brigadýrka, tmavé sluneční brýle (dioptrické uvnitř), černé kalhoty a boty | Neletální / zásahová pistole (+ beanbag), sáček s drogami, cigareta, **chromová pouta** | Hluboký, úředně chladný až mírně robotický tón |
| **Jura / Šéf** *(Jiří Minařík jr.)* | Vůdce gangu / Boss (Kap. 3) | Černá bunda na zip, tmavé kalhoty, bezprstové šedočerné cyklo rukavice | Peněženka, doklady, hozené klíče | Sebejistý vyšší tón; v lese nejistý a zadrhávaný |
| **Fíla** *(Filip Vaněk)* | Člen gangu / Boss (Kap. 6) | Vínová mikina `TOM TAILOR` / `CREATION`, maskáčové kapsáče, chytré hodinky | **Pouze pistole (NIKDY nůž)** | Hrubý, výbušný tón s tvrdým důrazem na souhlásky |
| **Honza** *(Jan Urda)* | Vítěz pokeru / Boss (Kap. 5) | Poker: černá bunda `Champion` na zip; ložnice: tmavé triko + kostkovaná peřina | Pistole na nočním stolku | Klidný, pomalejší, mírně ospalý tón |
| **Víťa** *(Vít Fojtášek)* | Dlužník / Boss (Kap. 1) | Brýle, vzorovaná modrá košile s krátkým rukávem, modré džínové kraťasy | Improvizovaná obranná pistole | Vysoký, roztřesený, prosící tón |
| **Róza** *(Rozálie Machová)* | Turistka (Prolog) | Brýle, černobílé pruhované triko, dlouhá černá sukně, béžová plátěná taška | Taška, bankovky (500 €) | Zdvořilý, lehký tón (**anglické repliky**) |
| **Milton** | Post-credit cameo | Dle stávající post-credit scény v Phase Delta | — | — *(tichá / atmosférická nádražní scéna)* |

---

## 6. Přesná čísla herních mechanik

### Pohyb a stamina
- **Standardní chůze:** `2,8 m/s` (pohyb v krytu: `2,0 m/s`).
- **Sprint (mimo kryt):** `5,2 m/s` (`Shift` PC / krajní poloha joysticku Mobile).
- **Volný skok mimo QTE:** **NE** (pouze kontextový přeskok nízkého krytu a QTE v Kap. 7).
- **Stamina:** max `100` bodů; sprint `−18/s`, taktický kotoul `−25`, regenerace `+30/s` mimo sprint.
- **Taktický kotoul / přeskok:** trvání `0,55 s`, vzdálenost `4,8 m`, snížená šance na zásah prvních `0,25 s`.

### Krytí a zničitelnost
- **Snap-to-cover:** vzdálenost `1,4 m` (`Space`/`Q` PC, tlačítko `KRYT` Mobile). Přehození ramene kamery: `Tab`.
- **Nízký kryt:** dřevěný stůl, postel, radiátor, nízká zídka, pneumatika, keře/sráz (střelba naslepo nad hlavou nebo vykouknutí pro přesné míření).
- **Vysoký kryt:** kovové regály, rohy garáží, kmeny buků, betonová zeď, sloupy v podloubí (vyklánění vlevo/vpravo).
- **Nezničitelné:** beton, cihly, stromy, kovové regály, pneumatika.
- **Zničitelné (po zničení NESMÍ blokovat kulky ani poskytovat kryt!):**
  - dřevěný stůl v garáži: `180 HP`
  - papírové krabice `PARKSIDE`: `60 HP`
  - matrace: `100 HP`
- **Výbušné nebezpečí:** červená PB láhev v garáži (zraňuje blízké postavy).

### Zdraví, štít a nekonečno životů
- **Nekonečno životů:** Při `0 HP` stylizovaná Undertale fail obrazovka + okamžitý restart aktuální přestřelky na nové bezpečné startovní pozici (`100 HP`, plná munice). Žádné odebírání žetonů!
- **Obnova mezi kapitolami:** vždy `100 HP` + `25` štít.
- **Samostatný modrý štít:** max `25` bodů *nad* `100 HP`. Začne se doplňovat po **`3,0 s`** bez zásahu v krytu rychlostí **`12,5/s`**. Základních `100 HP` se **samo neregeneruje**.
- **Léčení v aréně:** lahve piva **Radegast Ryze Hořká 12** = **`+35 HP`** (nepřekračuje `100 HP`).

### Zbraně, balistika a aktivní přebíjení
- **Beretta 92F:** zásobník `8`, poškození `25–30 HP` (headshot `55 HP`), kadence `2,8 rány/s`, rozptyl `1,5°` přesně / `8,5°` naslepo, přebití `1,6 s`.
- **Pistole s tlumičem & polštářem (Láďa, Kap. 5):** zásobník `6`, poškození `22 HP` (headshot `44 HP`), kadence `2,0 rány/s`, rozptyl `1,2°` přesně / `7,0°` naslepo, tichý výstřel.
- **Karlova neletální / zásahová pistole (Kap. 3 & 8):** zásobník `10`, kadence `2,2 rány/s`, rozptyl `1,4°`, snižuje ukazatel **Odporu (100 → 0)** — **`4–5 zásahů`** do těla (nebo **`3 zásahy`** do ruky/zbraně) vynutí kapitulaci (výchozí mapování: `−25` tělo, `−34` ruka/zbraň; pokud není v kódu jinak).
- **Zaseknutá pistole (Láďa, Kap. 7 Fáze 2):** pevně skriptovaná (`0 HP`, **přesně 3× cvaknutí naprázdno** → QTE `E`).
- **Aktivní přebíjení (`R`):** posuvník běží `1,4 s`, bílá zóna = `18 %` šířky (okamžité nabití + **`+25 %`** poškození pro první ránu); běžné trefení = standardní nabití; úplné minutí = zablokování závěru na **`1,5 s`**.
- **Pravidlo oddělené munice:** Každá zbraň (vč. rozšířeného arzenálu M870 / Škorpion vz. 61) si **vlastním zásobníkem i rezervou** drží svůj stav; přepnutí zbraně nikdy nedoplňuje náboje!

### Profily bossů / AI
- **Víťa (Kap. 1):** panický, přesnost ~35 %, často přebíhá mezi keři a budkou.
- **Max (Kap. 1 AI spojenec):** krycí palba zpoza rohu, neopustí arénu, nebere poslední ránu.
- **Jura (Kap. 3):** neletální, brání se zpoza buků krátkými dávkami, při `0 %` odporu zahodí zbraň.
- **Honza (Kap. 5):** CQB v ložnici přes postel a dveře.
- **Fíla (Kap. 6):** agresivní, tlačí na krátko, **jen pistole**.
- **Láďa (Kap. 7):** chladný a taktický, zvýšené HP, využívá regály i ponk; Fáze 2 = 3× cvaknutí QTE.
- **Štěpán (Kap. 8):** neletální, kryje se u vrat, při `0 %` odporu odhodí zbraň a zvedne ruce.
- *(Konkrétní přesná čísla HP / kadence / agresivity jednotlivých bossů mimo Víťovu přesnost 35 % jsou `[DOPLNIT]` — při úpravách zachovej aktuální vyvážení v kódu.)*

---

## 7. Vizuál, cutscény, dialogy a audio (nesmí degradovat!)

- **Menu:** Zachovej povinné fullscreen **Pre-Menu** (`PC VERZE` / `MOBILE VERZE`) nad živým údolím Rožnova pod Radhoštěm a rozvržení hlavního menu *Expanded Valley Edition* (levý sloupec s patkovým titulkem `RULIČKÁŘI`, 6 tlačítek s badge včetně `MINIHRY / POKER / TEXAS` — 7 miniher).
- **Povinné vizuální detaily (nikdy nemazat ani nezjednodušovat):**
  - **Zvětralé textury paneláků** (`createPanelakFacadeTexture` — 4 varianty s panelovými spárami, dešťovými šmouhami, okny, záclonami, květináči, 3D balkony, výtahovými šachtami, anténami, čísly popisnými a tabulemi `ZVONKY`).
  - **Vymyšlené i autentické parodické bankovky** (`createBanknoteTexture`, `buildBanknoteRoll`): `2000 KČ ROŽNOVSKÁ STÁTNÍ BANKA` (razítko `NEPLATNÉ • COPY • 1998`), `5000 KČ BANKA VALAŠSKA`, `1000 KČ COPY`, `1000 РУБ`, `500 € SPECIMEN`.
  - **3D modelované expresivní obličeje:** nos, uši, bělmo + zornice (vyvalení při Láďově cvaknutí), mrkající víčka, nezávislé obočí, pohyblivá čelist synchronizovaná s pípáky.
  - **Makro close-up cutscény:** `SCÉNA 1` (přelet přes bankovky), `MEZISCÉNA 1` (Max podává srolovanou ruličku Róze za `500 €`), `SCÉNA 1C` (černé rukavice vkládají hladkou fotku Jury do otevírací 3D obálky a zavírají klopu), `SCÉNA 2` (tajné předání u graffiti `SEA`), `SCÉNA 8A` (bouchnutí do stolu), `SCÉNA 10A-EXT`, `SCÉNA 10B`, `SCÉNA 10D`, `SCÉNA 11C`.
  - **Rigging a pohyb:** chůze od kyčlí (`pelvisGroup -> leftHipPivot / rightHipPivot -> thigh -> kneePivot -> shin -> foot`), 2-segmentová rear-cuffed pouta (`setCuffed`, `orientLimbSegment`).
- **Undertale dialogový box:** černý panel s ostrým bílým rámečkem dole, vypisování po písmenech (možno **zrychlit text** i **přeskočit celou cutscénu**; žádné větvící volby).
  - **Barvy klíčových slov:** **žlutá** = podezřelá stopa (`v lese`), **červená** = hrozba/lež (`sebevražda`), **tlumená šedá** = ironie / red herring (`jdu si zavolat`).
  - **Pauza (`Esc` / ikona pauzy):** úplně zamrazí i cutscénu a dialogové pípáky.
- **Audio (Web Audio API):**
  - Cutscény a titulky: motivy *Second Coming* a *Gagool* (Kevin MacLeod).
  - Přestřelky: adaptivní elektronický / heavy metal boss soundtrack (bicí, basa, riffy), který **okamžitě utichne při zaseknutí zbraně** v Kap. 7.
  - Klíčové SFX: výstřel (ozvěna v garáži / tlumený v Kap. 5), dopad zbraně, 3× suché cvaknutí spouště, pád těla (`playBodyThud`), vzdálený výstřel (`playDistantGunshot`), bzučák paneláku, skřípění vrat, cinknutí žetonů, ambience každé lokace.

---

## 8. Schválené mapy a pravidla rekvizit

- **Mapy (zachovej všechny!):**
  1. `GARAGE` (Prolog, Kap. 2, 4, 6, 7) — dřevěný stůl, regály, ponk, vrtačka, sud `FUCHS`, krabice `PARKSIDE`, kolo, červená PB láhev, pneumatika, dvoukřídlá vrata, zářivka.
  2. `ALLEY` / Ulička za garážemi (Prolog, Kap. 1, 8) — řada garáží, graffiti `SEA`, betonová zeď, štěrková cesta, potok, svah, betonová budka.
  3. `FOREST` / Bukový les (Kap. 3) — večerní modrošedý grading, bukové kmeny, listí, keře, sráz, **potůček**.
  4. `APARTMENT` / Panelák a Honzův byt (Kap. 5) — vchod se zvonky a zakrytou motorkou; chodba, obývák, kuchyně, koupelna, ložnice (postel s kostkovanou peřinou, radiátor, okno, noční stolek).
  5. `ARCADE` & `CELL` / Podloubí (Prolog) a Betonová cela (Epilog).
  6. `KAREL_STREET` (`10A-EXT`) — samostatná ulice se zavřenými garážemi `204, 205, 206`, modro-stříbrný sedan, plot, stromy.
  7. Nádraží Rožnov pod Radhoštěm (soumračná post-credit scéna s Miltonem) + živé pozadí údolí pro Pre-Menu/Menu.
- **Kategorizace rekvizit:** *Dekorativní* / *Interaktivní* (`Radegast 12`) / *Herní* (PB láhev, regály) / *Příběhové* (obálka s fotkou Jury, dopis na rozloučenou, polštář s tlumičem, sáček s drogami, bankovky) / *Zničitelné* (stůl, krabice `PARKSIDE`, matrace).
- **Pravidlo pneumatiky:** Černá pneumatika v garáži je **výhradně statický kryt / dekorace**. Její odnesení ve filmu byla natáčecí chyba — nesmí se nikdy interpretovat jako příběhový prvek.

---

## 9. Technická architektura a povinné pojistky

- **Cílový výkon:** PC `1920×1080 @ 60 FPS`; mid-range mobil `1280×720` (adaptivní `devicePixelRatio` max `1,5`) `@ 30–60 FPS`.
- **Mobilní ovládání (`MOBILE VERZE`):** výhradně landscape režim, levý virtuální joystick + pravá polovina obrazovky pro kameru, **nezávislý multi-touch** (současný pohyb, míření i střelba), zákaz posouvání stránky (`touch-action`), dostatečně velká tlačítka (`KRYT`, `PALBA`, `MÍŘIT`, `NABÍT`, `KOTOUL`, `AKCE`).
- **Ukládání:** `localStorage` autosave na začátku kapitol + checkpoint před každým boss fightem a fází bosse.
- **Korektnost fyziky a terénu (NESMÍ SE ROZBÍT):**
  - Všechny postavy (hráč, AI, klečící i padlé) používají deterministické `getGroundY()` a `clampCharToGround()`.
  - Pohyb hráče i AI respektuje všechny aktivní AABB bariéry přes `resolveCircleObstacleCollisions()`.
  - Kulky hráče i nepřátel prochází přes jediný sdílený raycast `raycastObstacles()` nad polem `obstacles` (žádné prostřelování zdí/regálů/stromů/krytů).
  - V lese funkce `isInWater()` spolehlivě drží Juru i Karla na suchu.
- **Životní cyklus, časovače a vstupy (NESMÍ SE ROZBÍT):**
  - Všechny `setTimeout`/časovače cutscén a QTE musí jít přes centrální správce (při skip, reset, přepnutí kapitoly nebo pauze se **okamžitě čistí**).
  - Při přechodu mezi scénami/mapami se řádně volá `disposeWorld()` (žádné memory leaky Three.js geometrií a textur).
  - Při události `blur` / ztrátě fokusu okna se resetují stisknuté klávesy, pohyb i dotyky.
  - Zachovej `F3` Debug lištu (přímé skoky vč. `10A-EXT`) a přepínání `PC VERZE` / `MOBILE VERZE`.

---

## 10. Akceptační checklist před každým Pull Requestem / commitem

Než PR označíš jako hotové, ověř (ručně či automaticky v CI/Playwright):
- [ ] Žádné JS runtime chyby ani `console.error` při startu `PC VERZE` i `MOBILE VERZE`.
- [ ] Nezmizely textury `paneláky`, 3D obličeje postav, parodické bankovky, makro detaily obálky ani `KAREL_STREET` (`10A-EXT`).
- [ ] Nekonečno životů funguje; modrý štít `25` se doplňuje po `3,0 s` v krytu; `Radegast 12` přidá `+35 HP` (max `100`).
- [ ] Zbraň každé postavy drží svůj vlastní zásobník a rezervu; aktivní přebití (`R`) i 1,5 s zásek fungují.
- [ ] Fíla má jen pistoli; Karel snižuje odpor `100 → 0` bez zabití Jury/Štěpána a používá **chromová zadní pouta** bez prolínání do torza.
- [ ] V Kap. 7 Max padne naplocho na beton (`10A`), Karel má svou ulici (`10A-EXT`), Láďova pistole přesně 3× cvakne naprázdno a spustí QTE (`E`).
- [ ] Smrti Víti, Honzy (polštář+tlumič) i Maxe zůstávají správně zakryté střihem dle kánonu.
- [ ] Skip cutscény / pauza (`Esc`) / změna kapitoly nezanechá běžící časovače, audio pípáky ani visící vstupy.
- [ ] Postavy se nepropadají skrz zem, neprocházejí bariérami a v lese nechodí do potoka (`isInWater()`).
- [ ] Mobilní landscape multi-touch ovládání reaguje bez posouvání stránky.
