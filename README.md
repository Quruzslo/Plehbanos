# Pléhbánós

Webshop és bemutatkozó oldal egy kaposvári bádogos mesternek, aki a szolgáltatásai mellett kézműves termékeket is árul. Az oldal Kaposvár és Somogy megye ügyfeleit célozza.

## Röviden a működésről

- **Fizetés:** kizárólag utánvét. Online fizetés nincs, így nincs fizetési szolgáltató és nincs vele járó adminisztráció.
- **Rendeléskezelés:** a rendelések az admin felületen futnak be. A mester kézzel dolgozza fel őket, és adja át a futárnak.
- **Számlázás:** a számlát a mester állítja ki kézzel, és a csomagba teszi. A webshop nem generál számlát.
- **Kapcsolat:** az árajánlatkérő űrlap az adatbázisba menti az üzenetet, és e-mailben értesíti a mestert. A válasz közvetlenül az érdeklődőnek megy (`replyTo`).

Ez a felépítés szándékosan egyszerű: egy egyszemélyes vállalkozáshoz igazodik, nem egy nagy webáruházhoz.

## Stack

| Terület      | Eszköz                                                    |
| ------------ | --------------------------------------------------------- |
| Framework    | Next.js 16 (App Router), React 19, TypeScript             |
| Stílus       | Tailwind CSS 4                                            |
| Adatbázis    | PostgreSQL + Drizzle ORM                                  |
| Autentikáció | Better Auth (admin felület)                               |
| Képtárolás   | Cloudflare R2 (S3-kompatibilis API, `@aws-sdk/client-s3`) |
| E-mail       | Resend                                                    |
| Validáció    | Zod                                                       |
| Tesztelés    | Vitest                                                    |

## Felépítés

- A backend logika **server actionökben** van (`actions.ts`), az őket használó oldal mellett. Külön API route-ok nincsenek.
- Az adatbázis-kapcsolat és a Drizzle séma a `lib/db` alatt található.
- A tesztek a tesztelt fájl mellett vannak (`email-actions.ts` → `email-actions.test.ts`).

## Indítás lokálisan

**Követelmény:** Node.js 24, futó PostgreSQL.

```bash
npm install
cp .env.example .env
```

Adatbázis-migráció, majd indítás:

```bash
npx drizzle-kit migrate
npm run dev
```

Az oldal ezután a `http://localhost:3000` címen érhető el.

## Scriptek

| Parancs         | Leírás               |
| --------------- | -------------------- |
| `npm run dev`   | Fejlesztői szerver   |
| `npm run build` | Production build     |
| `npm start`     | A build futtatása    |
| `npm run lint`  | ESLint               |
| `npm test`      | Vitest, watch módban |

## Tesztelés

Unit tesztek Vitesttel. A külső függőségeket (adatbázis, Resend) a tesztek mockolják, így futtatásukhoz nem kell adatbázis, és nem mennek ki valódi e-mailek.

```bash
npm test                # watch mód
npx vitest run          # egyszeri futtatás (pl. CI-ban)
```

A kapcsolatfelvételi action tesztjei például ezt ellenőrzik:

- hibás inputnál nincs mentés és nincs küldés,
- sikeres beküldésnél jó adatokkal hívódik a DB és a Resend,
- adatbázis-hiba esetén nem megy ki e-mail,
- a felhasználói input escape-elve kerül az e-mail HTML-be.

## Üzemeltetés

A production környezet egy VPS saját domainnel, Cloudflare mögött (CDN, botvédelem). A rendelésleadás, a rendeléslemondás és az e-mail-küldés rate limittel védett.
