# Árlista funkció terv

## Összefoglaló

Árlista megjelenítése a weboldalon, 3 csoportba rendezve, a Payload admin felületről kezelhetően. A Global típus ideális ehhez, mivel egyetlen árlista létezik az egész oldalon (nem kell több dokumentum, mint egy collection-nél). A struktúra: 3 csoport, mindegyikben tetszőleges számú árazási tétel.

---

## 1. Backend — Payload Global: `PriceList`

### Új fájl: `src/globals/PriceList/config.ts`

Payload **Global** típus, egyetlen dokumentum az egész rendszerben.

```
PriceList Global
├── heading: text              — Oldal/szekció címsor (pl. "Árlistánk")
├── description: textarea      — Opcionális bevezető szöveg
├── groups: array (max: 3)     — A 3 árcsoport
│   ├── groupName: text        — Csoport neve (pl. "Alapvizsgálatok")
│   ├── groupDescription: text — Opcionális leírás
│   └── items: array           — Árazási tételek
│       ├── name: text         — Szolgáltatás neve (pl. "Általános vizsgálat")
│       ├── price: text        — Ár szövegesen (pl. "5 000 Ft", "15 000 Ft-tól")
│       └── note: text         — Opcionális megjegyzés (pl. "fajta és méret függvényében")
```

**Miért text típusú az ár mező?** Az állatorvosi árak gyakran nem egyetlen szám: "15 000 Ft-tól", "5 000 - 8 000 Ft", "egyedi árazás". Szöveg mezővel a klinika rugalmasan írhat be bármilyen formátumot.

**Miért Global és nem Collection?** Egyetlen árlista van, nincs szükség több dokumentumra. A Global egyszerűbb admin élményt ad — nincs lista nézet, azonnal szerkeszthető.

### Regisztráció: `src/payload.config.ts`

A `PriceList` globalt hozzáadni a `globals` tömbhöz:

```ts
globals: [Header, Footer, TopBar, BusinessHours, Contact, PriceList],
```

---

## 2. Frontend — Árlista blokk

### 2a. Új block: `PriceListBlock`

Új Payload block, ami a Pages collection `layout` mezőjében használható (ahogy a meglévő blokkok: Content, List, Calendar stb.).

**Config fájl:** `src/blocks/PriceListBlock/config.ts`

```
PriceListBlock
├── slug: "priceList"
└── fields: (nincs — az adatokat a PriceList globalból tölti be)
```

A blokknak nincs saját mező, mert az adatok a PriceList globalból jönnek. A blokk csak egy "helyőrző", ami jelzi a rendszernek, hogy ide kell renderelni az árlistát.

**Regisztráció:**

- `src/collections/Pages/index.ts` — hozzáadni a `layout` blocks tömbhöz
- `src/blocks/RenderBlocks.tsx` — hozzáadni a `blockComponents` map-hez

### 2b. Komponens: `src/blocks/PriceListBlock/Component.tsx`

Server component (async), a meglévő minták alapján:

1. `getPayload()` hívás a PriceList global lekéréséhez
2. Heading + description megjelenítése (`SectionHeading` komponens újrahasznosítása)
3. A 3 csoport renderelése egymás mellett (desktop) vagy egymás alatt (mobil)
4. Minden csoporton belül: csoport név, leírás, majd a tételek táblázatszerű listája

### 2c. Stílusok: `src/styles/components/_price-list.scss`

- Importálni a `main.scss`-ben
- Desktop: 3 oszlopos grid layout (1 csoport = 1 oszlop)
- Tablet: 2 oszlop, majd 1 sor
- Mobil: egymás alatt, teljes szélességben
- Minden csoport: kártya stílusú megjelenés fejléccel és tétel listával
- Tételek: név balra, ár jobbra igazítva, pontozott vonal köztük
- A meglévő design tokenek használata (`$color-primary-blue`, `$color-primary-gold`, `$spacing-*` stb.)

---

## 3. Hozzáadás egy oldalhoz

Miután a blokk készen van, az admin felületen:

1. Megnyitni vagy létrehozni egy Oldalt (Pages collection)
2. A Layout szekcióban hozzáadni egy "Árlista" blokkot
3. Kész — az árlista megjelenik az adott oldalon

Az árak szerkesztéséhez: **Beállítások → Árlista** global az admin felületen.

---

## 4. Érintett fájlok összefoglalása

| Művelet   | Fájl                                               |
| --------- | -------------------------------------------------- |
| Új        | `src/globals/PriceList/config.ts`                  |
| Módosítás | `src/payload.config.ts` — global regisztráció      |
| Új        | `src/blocks/PriceListBlock/config.ts`              |
| Új        | `src/blocks/PriceListBlock/Component.tsx`          |
| Módosítás | `src/collections/Pages/index.ts` — block hozzáadás |
| Módosítás | `src/blocks/RenderBlocks.tsx` — block mapping      |
| Új        | `src/styles/components/_price-list.scss`           |
| Módosítás | `src/styles/main.scss` — import                    |

---

## 5. Admin felületi élmény

Az admin felhasználó számára az árlista kezelése:

- **Globális menüpont** az admin sidebar-on: "Árlista"
- Egy oldalon szerkeszthető mind a 3 csoport és összes tétel
- Csoportok és tételek drag-and-drop átrendezhetők (Payload beépített array kezelés)
- Nincs szükség mentés utáni build-re — server component azonnal friss adatot tölt be
