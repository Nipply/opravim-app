cat > README.md <<'EOF'
# Opravim

Opravim je demo MVP spletna aplikacija za lokalna opravila in storitve v Sloveniji.

Stranke lahko objavijo opravila, preverjeni izvajalci oddajo ponudbe, stranka izbere ponudbo, izvede demo plačilo, izvajalec opravi delo, stranka delo potrdi in odda oceno.

## Tehnologije

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth
- Supabase Postgres
- Supabase RLS policies
- Supabase RPC funkcije za pomembne statusne premike

## Glavne vloge

### Stranka

Stranka lahko:

- ustvari račun
- objavi opravilo
- spremlja svoja opravila po statusih
- pregleda ponudbe izvajalcev
- sprejme eno ponudbo
- potrdi demo plačilo
- potrdi opravljeno delo
- odda oceno izvajalcu

### Izvajalec

Izvajalec lahko:

- odda prijavo za izvajalski profil
- po odobritvi vidi odprta opravila
- odda ponudbo na odprto opravilo
- spremlja svoje ponudbe in dela
- začne delo po demo plačilu
- označi delo kot opravljeno

### Admin

Admin lahko:

- pregleda dashboard platforme
- odobri ali zavrne izvajalce
- spremlja opravila, ponudbe in statuse
- vidi osnovne statistike platforme

## Osnovni flow

1. Stranka objavi opravilo.
2. Odobren izvajalec odda ponudbo.
3. Stranka sprejme eno ponudbo.
4. Stranka potrdi demo plačilo.
5. Izvajalec začne delo.
6. Izvajalec označi delo kot opravljeno.
7. Stranka potrdi opravljeno delo.
8. Stranka odda oceno.
9. Opravilo je zaključeno.

## Statusi opravil

| Status | Pomen |
| --- | --- |
| `published` | Odprto |
| `assigned` | Čaka plačilo |
| `paid` | Plačano |
| `in_progress` | V izvajanju |
| `completed` | Čaka potrditev stranke |
| `confirmed` | Čaka oceno |
| `reviewed` | Zaključeno |
| `cancelled` | Preklicano |

## Statusi ponudb

| Status | Pomen |
| --- | --- |
| `pending` | Poslana |
| `accepted` | Sprejeta |
| `rejected` | Ni izbrana |

## Statusi izvajalcev

| Status | Pomen |
| --- | --- |
| `pending` | V pregledu |
| `approved` | Odobren |
| `rejected` | Zavrnen |

## Pomembne strani

| Pot | Namen |
| --- | --- |
| `/` | Vhodna stran po vlogah |
| `/login` | Prijava in registracija |
| `/post-task` | Objava opravila |
| `/customer/tasks` | Strankina opravila |
| `/tasks` | Odprta opravila za izvajalce |
| `/tasks/[id]` | Podrobnosti opravila |
| `/tasks/[id]/make-offer` | Oddaja ponudbe |
| `/tasks/[id]/payment` | Demo plačilo |
| `/tasks/[id]/review` | Oddaja ocene |
| `/provider` | Izvajalski profil in prijava |
| `/provider/tasks` | Izvajalčeve ponudbe in delo |
| `/providers` | Javni seznam odobrenih izvajalcev |
| `/providers/[id]` | Javni profil izvajalca |
| `/admin` | Admin dashboard |

## Varnostni model

Aplikacija uporablja Supabase RLS in RPC funkcije.

Pomembni flowi ne spreminjajo več podatkov direktno iz frontenda, ampak prek database funkcij:

- sprejem ponudbe
- demo plačilo
- začetek dela
- zaključek dela
- potrditev dela
- oddaja ocene
- preklic opravila
- oddaja ponudbe
- urejanje javnega dela provider profila

Direktni insert/update ostaja samo tam, kjer je smiseln:

- stranka ustvari novo opravilo
- uporabnik odda prijavo za izvajalca
- admin spremeni status izvajalske prijave

## Lokalni zagon

Namesti dependencies:

```bash
npm install