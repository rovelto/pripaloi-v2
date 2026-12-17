/* ============================================================
   pri PALOji — NASTAVITVE
   To je edina datoteka za cene, prostornine, telefon, e-pošto in naslov.
   Zamenjajte vrednosti, označene s PLACEHOLDER.
   Na strani ni opozorilnega pasu — začasne vrednosti se vidijo kot __ ml, __ € in podatki za stik.

   Prostornina: niz, kot naj se izpiše (npr. "250 ml" ali "1 l").
   Cena je v CENTIH. 700 pomeni 7 €. Cele evre stran izpiše brez decimalk.
   Dostava in plačilo ostaneta začasna, dokler cents dostave ni nastavljen.
   ============================================================ */
window.PRI_PALOJI = {
  brand: "pri PALOji",

  // PLACEHOLDER
  email: "narocila@example.com",

  // PLACEHOLDER — izpis na strani. Povezava tel: se izračuna sama.
  phoneDisplay: "+386 00 000 000",

  // PLACEHOLDER — ulica, poštna številka in kraj
  address: "Ulica 1, 0000 Kraj",

  // PLACEHOLDER — 0 izpiše __ €. Za brezplačno dostavo nastavite deliveryFree na true.
  deliveryCents: 0,
  deliveryFree: false,
  deliveryNote: "Po vsej Sloveniji, po potrditvi naročila.",

  products: [
    {
      id: "glass-s",
      name: "Steklenica – mala",
      volume: "250 ml",
      cents: 700, // 7 €
      line: "Darilna linija",
      note: "Temno steklo in zlat pokrovček. Za prvo darilo in za mizo, ki olje šele spoznava."
    },
    {
      id: "glass-m",
      name: "Steklenica – srednja",
      volume: "500 ml",
      cents: 1200, // 12 €
      line: "Darilna linija",
      note: "Temno steklo in zlat pokrovček. Za hišo, kjer je žlica že navada."
    },
    {
      id: "glass-l",
      name: "Steklenica – velika",
      volume: "750 ml",
      cents: 1800, // 18 €
      line: "Darilna linija",
      note: "Temno steklo in zlat pokrovček. Za praznično mizo in za darilo, ki se odpre pri kosilu."
    },
    {
      id: "pet-s",
      name: "Plastenka – mala",
      volume: "500 ml",
      cents: 1000, // 10 €
      line: "Za vsakdanjo kuhinjo",
      note: "Zelen pokrovček. Za žlico, ki gre v solato čez teden."
    },
    {
      id: "pet-l",
      name: "Plastenka – velika",
      volume: "1 l",
      cents: 2000, // 20 €
      line: "Za vsakdanjo kuhinjo",
      note: "Zelen pokrovček. Za kuhinjo, kjer olje stoji pri roki."
    }
  ],

  // Sličice za drsenje. Zamenjava: v mapo odložite f001.webp, f002.webp, …
  // in popravite count. Velikih *-scrub.mp4 na stran ne dajajte.
  // mobileStep: na telefonu se naloži vsaka N-ta sličica.
  // swellFrame: sličica, kjer kaplja nabrekne (zoom gre vanjo, ne v curek).
  sequences: {
    pour: {
      dir: "images/pour-frames/",
      prefix: "f",
      ext: ".webp",
      pad: 3,
      count: 80,
      mobileStep: 2,
      fallback: "images/hero-pour-xl.webp",
      video: "images/pour-web.mp4",
      focusX: 1,
      focusY: 0.5
    },
    drop: {
      dir: "images/drop-frames/",
      prefix: "f",
      ext: ".webp",
      pad: 3,
      count: 81,
      mobileStep: 2,
      fallback: "images/drop-macro.webp",
      video: "images/drop-web.mp4",
      swellFrame: 40,
      focusX: 0.5,
      focusY: 0.5,
      fit: "contain",
      maxZoom: 1,
      mobileCrop: { x: 0.4, y: 0, w: 0.52, h: 1 }
    }
  }
};
