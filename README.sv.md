<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.png">
    <img src="docs/brand/banner-light.png" alt="sobrio. Ett tillägg med åsikter om hur webben bör se ut och hur en webbläsare bör kännas.">
  </picture>
</p>

<p align="center">
  <a href="#vad-den-gör">Vad den gör</a> ·
  <a href="#inställningar">Inställningar</a> ·
  <a href="#installera">Installera</a> ·
  <a href="#utveckling">Utveckling</a>
</p>

<p align="center"><sub>
  <a href="README.md">English</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <a href="README.nl.md">Nederlands</a> ·
  <b>Svenska</b> ·
  <a href="README.pl.md">Polski</a> ·
  <a href="README.cs.md">Čeština</a> ·
  <a href="README.hu.md">Magyar</a> ·
  <a href="README.ro.md">Română</a> ·
  <a href="README.tr.md">Türkçe</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.uk.md">Українська</a> ·
  <a href="README.id.md">Bahasa Indonesia</a> ·
  <a href="README.vi.md">Tiếng Việt</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-TW.md">繁體中文</a>
</sub></p>

sobrio tar en liten del av [Stylus](https://github.com/openstyles/stylus), [Dark Reader](https://github.com/darkreader/darkreader), [Search Bookmarks, History and Tabs](https://github.com/Fannon/search-bookmarks-history-and-tabs), [Tabliss](https://github.com/joelshepherd/tabliss) och [Global Speed](https://github.com/polywock/globalSpeed), och inget annat. Ett tillägg för Firefox, LibreWolf och Chrome, två färger, inga rundade hörn.

![Switcher öppen över Wikipedia, som sobrio gjorde svart: när man skriver "ru" visas Rust-bokmärken med de matchade bokstäverna i fetstil.](docs/screens/switcher.png)

## Vad den gör

### En stilmall överallt

Inga rundade hörn, skuggor, textskuggor eller oskärpa. Animationer och övergångar klipps bort helt, utom i YouTubes spelare. Inga rullningslister, ingen mjuk scrollning, bakgrunder som rullar med sidan. Länkar understrykta, all text går att markera och inga versaler tvingas fram av CSS.

Varje del är en brytare i inställningarna (smala rullningslister i stället för inga, också), och två till är avstängda från början: bilder och video i gråskala, och en synlig fokusram. Under dem finns en ruta för din egen CSS (upp till 50 000 tecken), i en egen stilmall efter sobrios på varje webbplats, så att en `@import` överst fungerar.

### Svart, med omdöme

![Wikipedias artikel om typografi: den vänstra halvan som sajten ritar den, vit, och den högra med sobrio, svart.](docs/screens/wikipedia.png)

Dark Readers dynamiska motor gör varje webbplats svart (`#000`), färg för färg. Webbplatser som redan har ett eget mörkt tema behåller det. Ljusstyrka, kontrast, sepia, gråskala och färgerna finns i inställningarna; det finns inga scheman.

### En switcher

<kbd>Ctrl</kbd>+<kbd>Space</kbd> öppnar en ruta mitt på sidan, som Obsidians snabbväxlare. Skriv för att söka bland dina bokmärken; hur luddig sökningen är avgör en inställning (strikt, normal eller lös). Om inget matchar söker <kbd>Enter</kbd> på webben i stället. <kbd>Tab</kbd> går runt bland Google, DuckDuckGo, YouTube, Wikipedia, GitHub och dina egna sökmotorer (valfri adress med `%s`, som en instans av SearXNG); standardsökmotorn kommer först. Alla dessa delar kan stängas av.

Den minns vad du öppnar härifrån: ett bokmärke du öppnar ofta, och nyligen, stiger i resultaten. Fliken Statistik i inställningarna visar hur många gånger varje sida öppnats och dess vikt, och nollställer en eller alla.

| Tangent | |
|---|---|
| <kbd>↓</kbd> <kbd>Ctrl</kbd>+<kbd>J</kbd> / <kbd>↑</kbd> <kbd>Ctrl</kbd>+<kbd>K</kbd> | flytta |
| <kbd>Enter</kbd> | öppna här |
| <kbd>Ctrl</kbd>/<kbd>Alt</kbd>+<kbd>Enter</kbd> | öppna i en ny flik |
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | nästa / föregående sökmotor |
| <kbd>Esc</kbd> | stäng |

Fem kommandon, skrivna i switcher. De fungerar även från verktygsfältsknappen, på den aktiva fliken, och orden kan du ändra under Inställningar › Switcher:

| Kommando | |
|---|---|
| `pz` | mörkt läge på eller av för den aktuella webbplatsen |
| `px` | stilmallen på eller av för den aktuella webbplatsen |
| `pe` | undanta den aktuella webbplatsen: den laddas som om sobrio inte fanns, tills du skriver `pe` igen |
| `pd` | mörkt läge och stilmallen av överallt i 3 minuter, sedan på av sig själv; ett tal direkt efter anger minuterna (`pd15`, från 1 till 999), och `pd` under en paus avslutar den |
| `settings` | inställningarna (`options` fungerar också) |

### En ny flik

![De sex layouterna för den nya fliken: klassisk, bara klockslaget, en rad, staplad, hörn och analog.](docs/screens/layouts.png)

Datumet och klockslaget, väl komponerade, och switcher under dem. Sex layouter: klassisk, bara klockslaget, en rad, staplad (timmar över minuter), hörn och en minimal analog klocka. Fyra typografiska stilar: Redaktionell (Instrument Serif och Inter), Schweizisk (Inter), Maskin (IBM Plex Mono) och Bok (EB Garamond), eller typsnitt du själv installerat på datorn. En valfri hälsning med ditt namn. Ge den en lista med språk, så visar varje ny flik datumet på ett av dem, slumpvis. I Firefox och LibreWolf är den nya fliken också startsidan: webbläsaren öppnas på den, och det gör varje nytt fönster också.

Webbläsare behåller fokus i adressfältet på en ny flik, och inget tillägg kan flytta det därifrån. För att du ska kunna skriva i switcher direkt ersätts fliken av en ny på samma plats, som börjar med sidan i fokus; adressfältet visar då sidans adress i stället för att stå tomt. I en containerflik i Firefox förblir den som den är. Stäng av *Flytta fokus från adressfältet* för att behålla webbläsarens sätt.

### En lugnare YouTube

Inställningar › YouTube har tio grupper med alternativ, många av dem startar påslagna: inga Shorts, inga annonser i flödena, ett bioläge över svart och 1440p. Stäng av de du inte vill ha.

Dölj Shorts, eller öppna dem i den vanliga spelaren. Med Dölj Shorts på öppnas Shorts-flödet Prenumerationer; slå på alternativet för den vanliga spelaren också för att se en enskild Short från en direktlänk. Med Dölj startsidans flöde på öppnas YouTube på Prenumerationer, och knappen Startsida visar fortfarande hela flödet. Logotypen kan också öppna Prenumerationer.

Filter tar bort Mix, spellistor, filmer, kommande, livesändningar och tidigare sända, videor endast för medlemmar, maskindubbade videor, videor med få visningar och videor du redan har sett. Varje videos meny kan få alternativet *Dölj kanal*, och listan i inställningarna tar tillbaka en kanal. Separata brytare döljer sponsrade videor, erbjudanden för Premium, shopping, relaterade videor, slutkort, förslagen i slutet, extra förslag i sökningen, kommentarer, livechatt och förhandsvisningar i flödet.

Visa hela titlarna, se Startsidan och Prenumerationer som en lista eller i de kolumner du vill, begränsa dem till 16 videor (fyra kolumner på breda skärmar), välj storlek på miniatyrerna i sökningen och städa upp sidofältet.

I spelaren väljer du videokvalitet, originalljudet i stället för en dubbning, autouppspelning av, YouTubes tidigare kontroller eller ett bioläge som centrerar videon över svart med bara sökfältet ovanför, och lägger till knappar för att spara en bildruta eller transkriptionen. Beskrivningar kan öppnas av sig själva. YouTubes tidigare spelare och dess tema kräver att sidan laddas om.

När kommentarerna är dolda skriver du `yt$comments` i switcher för att visa dem i fem minuter, med titeln på ditt YouTube-bokmärke i stället för `yt`. Livechatt och dess repriser har en egen brytare. Det du slår på gäller även under en tillfällig genomgång av en blockerad webbplats.

YouTube visar olika sidor beroende på enhet, språk och konto, så ett alternativ gör något bara där YouTube visar det som ändras.

Tack till [Control Panel for YouTube](https://github.com/insin/control-panel-for-youtube) och dess skapare, insin, som inspirerade de här kontrollerna.

### Mediehastighet

Varje video och ljud spelas i den hastighet du väljer, eller i en webbplats egen regel. <kbd>]</kbd> snabbare, <kbd>[</kbd> långsammare, <kbd>\\</kbd> tillbaka till 1×. Allt mellan 0,91× och 1,09× är bara 1×. Om du ändrar hastigheten med en webbplats egna reglage lämnar sobrio den ifred på just den sidan. Valfritt pausas video och ljud som börjar spela upp ljud innan du rör sidan; tysta spelas vidare. Under Inställningar › Media kan du skicka klickade magnetlänkar till din egen qBittorrent-server via HTTPS (med en API-nyckel på qBittorrent 5.2 eller senare). API-nyckeln sparas inte i säkerhetskopior.

### Egna genvägar

Spela in en tangentkombination i inställningarna och välj vad den gör: öppna switcher, söka i en sökmotor (eller söka i markerad text), slå på eller av mörkt läge eller stilmallen på webbplatsen, mörkt läge överallt, öppna en adress här eller i en ny flik, ställa in mediehastigheten eller kopiera sidans länk utan spårningsparametrar (`utm_*`, `fbclid`, `gclid` och liknande), eller öppna inställningarna. De behöver <kbd>Ctrl</kbd>, <kbd>Alt</kbd> eller <kbd>Meta</kbd>, eller en funktionstangent. De fungerar även när fokus ligger i en inbäddad ram (Google Docs, en videospelare), och agerar alltid på webbplatsen i adressfältet.

## Inställningar

![Inställningarna, på fliken Stil: en lista med brytare bredvid flikarna Stil, Mörkt läge, Undantag, Switcher, Genvägar, Ny flik, Media och Statistik.](docs/screens/settings.png)

`settings` i switcher, eller tilläggets inställningar i `about:addons` / `chrome://extensions`. En flik per del: Stil, Mörkt läge, Undantag, Switcher, Genvägar, Ny flik, Media, YouTube, Blockering av webbplatser och Statistik. Varje ändring sparas automatiskt och tillämpas direkt på öppna flikar.

En säkerhetskopia längst ned på varje flik sparar allt (inställningar, undantag, genvägar och switcherns minne) till en fil, och återställer den i en annan webbläsare. Välkomstguiden, som öppnas en gång vid installation, finns också där.

Lokala adresser (`localhost`, `127.0.0.1`, `192.168.x`, `.local`-namn och resten av din dator eller ditt nätverk, på vilken port som helst) är undantagna som standard, så att ditt eget arbete visas som det är. Även filerna du öppnar från din disk, och en PDF eller bild som öppnas ensam från en sajt, är undantagna som standard. En brytare överst på fliken Undantag ändrar det.

Undantag anges som `example.com` (bara den webbplatsen) eller `*.example.com` (webbplatsen och dess underdomäner). Den första listan, den som `pe` fyller, undantar en webbplats från allt sobrio gör på en sida: inget mörkt läge, ingen stilmall, inga YouTube-kontroller, ingen mediehastighet, inga genvägar, inga magnetlänkar. Bara switcher, när du öppnar den, och dina blockerade webbplatser fortsätter att fungera där. Den börjar med `*.songsterr.com` och `*.vondiego.com`; ta bort dem om du vill. Två listor till utelämnar bara stilmallen eller bara mörkt läge. Den sista behåller en webbplats egna animationer och övergångar medan resten av stilmallen gäller; den börjar med `chatgpt.com`, vars vy glider medan den skriver om dess animationer klipps bort.

### Tema från `userContent.css`

I Firefox och LibreWolf läser sobrio dessa variabler från `userContent.css` (med `toolkit.legacyUserProfileCustomizations.stylesheets` på) och använder dem för mörkt läge, switcher, inställningar och den nya fliken. De går före färgerna i inställningarna. Regeln `@-moz-document` håller dem på tilläggets sidor: ingen webbplats ser dem.

```css
@-moz-document url-prefix("moz-extension://") {
  :root {
    --sobrio-scheme: dark;          /* or light: websites take this paper and ink */
    --sobrio-background: #07090f;   /* bakgrund för mörkt läge, switcher och ny flik */
    --sobrio-text: #edf1ff;         /* on websites, its lightness only: text stays gray */
    --sobrio-text-muted: #7c86a0;
    --sobrio-selection: #171d2b;    /* den markerade raden och markerad text */
    --sobrio-border: #4a5470;
    --sobrio-accent: #f5a9cf;       /* markeringsstapeln och de matchade bokstäverna */
    --sobrio-corners: square;       /* square eller round: går före brytaren för hörn */
    --sobrio-radius: 10px;          /* round: sobrios egna switcher, annars square */
    --sobrio-radius-small: 6px;     /* round: fälten och knapparna på sidorna */
    --sobrio-corner-power: 6;       /* deras kurva: 2 en cirkel, 4 en squircle (Hyprlands rounding_power) */
    --sobrio-font: "SF Pro Text";   /* valfritt: ett typsnitt installerat på den här datorn */
  }
}
```

Webbläsaren läser `userContent.css` när den startar, så ändringar syns efter en omstart.

## Installera

- **Chrome:** `chrome://extensions`, slå på *Utvecklarläge*, *Läs in paketerat tillägg* och välj den här mappen.
- **LibreWolf:** sätt `xpinstall.signatures.required` till `false` i `about:config`, kör `scripts/pack.sh` och öppna `dist/sobrio-<version>.xpi` från `about:addons` (*Installera tillägg från fil*). För en snabb provkörning fungerar `about:debugging` › *Läs in tillfälligt tillägg* utan inställningen.
- **Firefox:** versioner för användare installerar bara signerade tillägg. Ladda upp zip-filen till [addons.mozilla.org](https://addons.mozilla.org/developers/) som *ej listad* för att få den signerad för dig själv.

Firefox frågar en gång om du vill behålla den nya fliken som ett tillägg ställt in; behåll den. Genvägen kan ändras under `about:addons` › *Hantera tilläggens genvägar* eller `chrome://extensions/shortcuts`.

På sidor där tillägg inte kan köras (`about:`- och `chrome://`-sidor, tilläggsbutikerna, PDF-filer) öppnar genvägen switcher från verktygsfältsknappen i stället. Verktygsfältsknappen öppnar den alltid. I Firefox känns några sidor igen för sent (en PDF utan `.pdf` i adressen, felsidor): där gör genvägen ingenting, men verktygsfältsknappen fungerar.

**Tips:** ställ in webbläsaren eller systemet på ett mörkt utseende. Webbplatser med ett eget mörkt tema (GitHub, YouTube och många fler) byter då till det, och sobrio lämnar dem ifred.

## Utveckling

Inget byggsteg och inga npm-beroenden.

```sh
node --test                                   # enhetstester
python3 -I tools/marionette.py . <url>...     # huvudlös LibreWolf/Firefox med sobrio inlästs
python3 -I tools/cdp.py . <url>...            # huvudlös Chromium med sobrio inläst
python3 -I tools/vendor-darkreader.py 4.9.135 # uppdatera det medföljande Dark Reader
python3 -I tools/vendor-fonts.py              # uppdatera de medföljande typsnitten
python3 -I tools/make-icons.py                # rita om ikonerna från isotypens rutnät
scripts/pack.sh                               # dist/sobrio-<version>.zip och .xpi
```

För att släppa en version, höj versionen i `manifest.json`, committa och skicka en tagg `v<version>`. Release-arbetsflödet testar, paketerar och publicerar en GitHub-release med zip- och xpi-filen, och skickar xpi-filen till addons.mozilla.org när repositoryvariabeln `AMO_PUBLISH` är `true` (med hemligheterna `AMO_JWT_ISSUER` och `AMO_JWT_SECRET`).

Varumärket (isotypen, de två färgerna, typsnitten och ikonerna) finns i [docs/brand](docs/brand/README.md).

## Licens

MIT. Medföljer Dark Reader (MIT) och fyra typsnitt under SIL Open Font License: se [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
