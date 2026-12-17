# pri PALOji — bučno olje

Statična stran (HTML, CSS in malo JavaScripta). Brez gradnje. Vse besedilo za kupca je v slovenščini. Olje je iz Prekmurja. Znamka se piše **pri PALOji**.

Odprite `index.html` v brskalniku ali naložite mapo na statični gostitelj in nanjo usmerite domeno.

Prostornine in cene so vpisane. Telefon, e-pošta, naslov, dostava in plačilo so še začasni. Na strani ni opozorilnega pasu. Začasni podatki za stik so v nogi, dostava v povzetku naročila pa kot `__ €`.

## Podatki trgovine

Urejajte samo **`js/config.js`**.

| Nastavitev | Kaj vpišete |
| --- | --- |
| `email` | Predal, ki prejme naročila |
| `phoneDisplay` | Telefon, kot naj bo izpisan |
| `address` | Ulica, pošta in kraj |
| `deliveryCents` | Dostava v centih (`350` = 3,50 €) |
| `deliveryFree` | `true`, če je dostava brezplačna |
| `products[].volume` | Prostornina, kot naj se izpiše: `"250 ml"` ali `"1 l"`. |
| `products[].cents` | Cena v centih. `700` = 7 €. Cele evre so brez decimalk; sicer `1490` = 14,90 €. `0` se izpiše kot `__ €`. |
| `products[].name` | Ime na kartici in v naročilu |

Izdelki, v tem vrstnem redu:

| `id` | Vrstica | Kje je na strani |
| --- | --- | --- |
| `glass-s` | Steklenica – mala | `images/darilna.jpg` |
| `glass-m` | Steklenica – srednja | `images/darilna.jpg` |
| `glass-l` | Steklenica – velika | `images/darilna.jpg` in `images/steklenica.jpg` |
| `pet-s` | Plastenka – mala | `images/kuhinja.jpg` |
| `pet-l` | Plastenka – velika | `images/kuhinja.jpg` |

Ko so pri vseh izdelkih vpisani prostornina in cena, se v stran doda opis izdelka za iskalnike (JSON-LD) s cenami. Kontaktni podatki lahko ostanejo začasni.

Obrazec odpre poštni program obiskovalca (`mailto:`) s slovenskim besedilom naročila. Če se pošta ne odpre, se isto besedilo izpiše pod gumbom, da ga lahko kopira. Na strežniku se nič ne shrani.

## Javni naslov

V `index.html` zamenjajte `https://example.com/` s pravim naslovom strani:

- `link rel="canonical"`
- `og:url`
- `og:image` (mora biti poln naslov)

Iskalniki berejo te oznake iz datoteke, ne iz `js/config.js`.

## Slike

Na strani so samo studijski posnetki, v JPEG in WebP.

- `images/hero.jpg` — uvod, vseh pet steklenic, temen levi del
- `images/steklenica.jpg` — velika steklenica, ob zgodbi
- `images/darilna.jpg` — tri steklenice darilne linije, izrez iz uvoda
- `images/kuhinja.jpg` — dve plastenki, izrez iz uvoda

`assets/og.jpg` je slika za deljenje. `assets/favicon.svg` in `assets/apple-touch.png` sta ikoni.

Pisavi sta Cormorant Garamond in Source Sans 3, licenca SIL OFL, datoteke v `assets/fonts/`. Vključeni sta latin in latin-ext, da se č, š in ž izrišeta.

## Predogled

V tej mapi:

```bash
python3 -m http.server 8080
```

Nato odprite `http://localhost:8080`.

## Objava

Mapo naložite tako, kot je. Ukaza za gradnjo ni. `index.html` mora ostati v korenu strani.

### Netlify

1. Odprite [https://app.netlify.com/drop](https://app.netlify.com/drop) in povlecite to mapo, **ali** uvozite git repozitorij. Ukaz za gradnjo pustite prazen, mapa za objavo je `.`
2. Site configuration → Domain management → Add a domain.
3. Pri ponudniku DNS dodajte zapise, ki jih pokaže Netlify. Običajno je `www` CNAME na vaše ime `*.netlify.app`, vrh domene (`primer.si`) pa ALIAS / ANAME ali zapis A, ki ga izpiše Netlify.
4. Ko se DNS razširi, se certifikat izda sam. Preusmerite vrh ali `www` na drugega, da ostane en naslov.
5. V `index.html` zamenjajte `https://example.com/` s tem naslovom.

### Vercel

1. V tej mapi poženite `npx vercel`, ali uvozite git repozitorij.
2. Prednastavitev: **Other**. Ukaz za gradnjo prazen. Izhod je koren projekta.
3. Project → Settings → Domains → dodajte domeno in zapise, ki jih pokaže Vercel (`www` je običajno CNAME, vrh je zapis A).
4. V `index.html` zamenjajte `https://example.com/`.

### Cloudflare Pages

1. Dash → Workers & Pages → Create → Pages → **Direct Upload**.
2. Naložite datoteke tako, da je `index.html` na vrhu.
3. Custom domains → Set up a domain. Če je cona DNS že na Cloudflareu, se zapis lahko doda sam. Sicer dodajte CNAME na `<projekt>.pages.dev`.
4. V `index.html` zamenjajte `https://example.com/`.

### DNS

- **CNAME** usmeri ime, kot je `www`, na gostitelja. Navaden CNAME na vrhu cone ni veljaven; uporabite zapis A ali ALIAS, ki ga da gostitelj, oziroma sploščitev CNAME na Cloudflareu.
- Širjenje DNS lahko traja od nekaj minut do nekaj ur. HTTPS vključite šele, ko ime kaže na pravo stran.
