# Database documentation

Ta dokument opisuje glavne Supabase tabele, statuse, RPC funkcije in RLS odločitve za projekt Opravim.

## Glavne tabele

### `profiles`

Shranjuje osnovni profil uporabnika.

| Stolpec | Namen |
| --- | --- |
| `id` | Enak kot `auth.users.id` |
| `full_name` | Ime uporabnika |
| `role` | `customer`, `provider` ali `admin` |
| `created_at` | Datum ustvarjanja profila |

Profil se ustvari avtomatsko z database triggerjem ob registraciji uporabnika.

### `tasks`

Shranjuje opravila, ki jih objavijo stranke.

| Stolpec | Namen |
| --- | --- |
| `id` | ID opravila |
| `title` | Naslov opravila |
| `description` | Opis opravila |
| `category` | Ena ali več kategorij, shranjene kot tekst |
| `location` | Mesto izvedbe |
| `budget` | Okvirni budget kot tekst |
| `preferred_time` | Željen termin izvedbe |
| `status` | Trenutni status opravila |
| `customer_id` | Uporabnik, ki je objavil opravilo |
| `created_at` | Datum objave |

### `provider_profiles`

Shranjuje izvajalske prijave in javne izvajalske profile.

| Stolpec | Namen |
| --- | --- |
| `id` | ID provider profila |
| `user_id` | Uporabnik, ki je lastnik profila |
| `company_name` | Ime podjetja |
| `business_type` | Tip poslovnega subjekta |
| `tax_number` | Davčna številka |
| `registration_number` | Matična številka |
| `categories` | Kategorije storitev |
| `service_area` | Območje dela |
| `description` | Opis izvajalca |
| `status` | `pending`, `approved` ali `rejected` |
| `created_at` | Datum prijave |

Ko admin odobri izvajalca, database trigger nastavi uporabnikov `profiles.role` na `provider`.

### `offers`

Shranjuje ponudbe izvajalcev na opravila.

| Stolpec | Namen |
| --- | --- |
| `id` | ID ponudbe |
| `task_id` | Opravilo |
| `provider_id` | Provider profil, ki je oddal ponudbo |
| `price` | Cena ponudbe kot tekst |
| `message` | Sporočilo stranki |
| `status` | `pending`, `accepted` ali `rejected` |
| `created_at` | Datum oddaje ponudbe |

En provider lahko odda samo eno ponudbo na isto opravilo.

### `reviews`

Shranjuje ocene izvajalcev.

| Stolpec | Namen |
| --- | --- |
| `id` | ID ocene |
| `task_id` | Ocenjeno opravilo |
| `provider_id` | Ocenjen provider profil |
| `rating` | Ocena od 1 do 5 |
| `comment` | Komentar stranke |
| `created_at` | Datum ocene |

Vsako opravilo ima lahko samo eno oceno.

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
| `rejected` | Zavrnjen |

## RPC funkcije

Pomembni statusni premiki in občutljive operacije gredo prek database funkcij.

### `create_offer_for_published_task`

Ustvari ponudbo za odprto opravilo.

Preveri:

- uporabnik je prijavljen
- uporabnik ima odobren provider profil
- opravilo obstaja
- opravilo je `published`
- izvajalec ne oddaja ponudbe na svoje opravilo
- cena ni prazna
- sporočilo ni prazno

### `accept_offer_for_own_task`

Stranka sprejme ponudbo za svoje opravilo.

Naredi:

- sprejeta ponudba dobi status `accepted`
- ostale ponudbe za isto opravilo dobijo status `rejected`
- opravilo dobi status `assigned`

### `pay_for_own_assigned_task`

Demo plačilo.

Preveri:

- uporabnik je lastnik opravila
- opravilo je `assigned`
- obstaja sprejeta ponudba

Naredi:

- opravilo dobi status `paid`

Denar se v demo verziji ne prenese nikamor.

### `start_work_on_accepted_task`

Izvajalec začne delo.

Preveri:

- uporabnik je izvajalec sprejete ponudbe
- opravilo je `paid`

Naredi:

- opravilo dobi status `in_progress`

### `complete_accepted_task`

Izvajalec označi delo kot opravljeno.

Preveri:

- uporabnik je izvajalec sprejete ponudbe
- opravilo je `in_progress`

Naredi:

- opravilo dobi status `completed`

### `confirm_own_completed_task`

Stranka potrdi opravljeno delo.

Preveri:

- uporabnik je lastnik opravila
- opravilo je `completed`

Naredi:

- opravilo dobi status `confirmed`

### `create_review_for_own_confirmed_task`

Stranka odda oceno.

Preveri:

- ocena je med 1 in 5
- uporabnik je lastnik opravila
- opravilo je `confirmed`
- ocenjeni provider se ujema s sprejeto ponudbo

Naredi:

- ustvari zapis v `reviews`
- opravilo dobi status `reviewed`

### `cancel_own_published_task`

Stranka prekliče svoje odprto opravilo.

Preveri:

- uporabnik je lastnik opravila
- opravilo je `published`

Naredi:

- opravilo dobi status `cancelled`

### `update_own_provider_public_profile`

Izvajalec uredi javni del svojega profila.

Dovoljeno je urejanje:

- `categories`
- `service_area`
- `description`

Zaklenjeni ostanejo poslovni/verifikacijski podatki.

## Helper funkcije

### `is_admin`

Vrne `true`, če ima trenutni uporabnik v `profiles.role` vrednost `admin`.

### `is_provider`

Vrne `true`, če ima trenutni uporabnik v `profiles.role` vrednost `provider`.

### `user_owns_task`

Preveri, ali je trenutno prijavljen uporabnik lastnik opravila.

### `user_has_offer_on_task`

Preveri, ali ima trenutno prijavljen provider ponudbo na opravilu.

### `user_has_accepted_offer_on_task`

Preveri, ali je trenutno prijavljen provider izvajalec sprejete ponudbe na opravilu.

### `user_owns_provider_profile`

Preveri, ali je provider profil v lasti trenutnega uporabnika.

### `user_owns_approved_provider_profile`

Preveri, ali je provider profil v lasti trenutnega uporabnika in je odobren.

### `task_is_published_and_not_owned_by_user`

Preveri, ali je opravilo odprto in ga trenutni uporabnik ni objavil sam.

### `review_matches_accepted_offer`

Preveri, ali se review ujema s sprejeto ponudbo.

### `provider_profile_is_approved`

Preveri, ali je provider profil odobren.

## RLS odločitve

### `tasks`

- Stranka lahko ustvari samo svoje opravilo.
- Branje je dovoljeno:
  - adminu
  - lastniku opravila
  - vsem za `published` opravila
  - providerju, ki ima ponudbo na opravilu
- Direktni update je dovoljen samo adminu.
- Statusne spremembe za customer/provider flow gredo prek RPC funkcij.

### `offers`

- Branje je dovoljeno:
  - adminu
  - providerju, ki je oddal ponudbo
  - lastniku opravila
- Direktni insert je odstranjen.
- Ponudbe se ustvarjajo prek `create_offer_for_published_task`.
- Customer/admin update ostane za flow sprejemanja ponudb prek RPC.

### `reviews`

- Branje je dovoljeno:
  - adminu
  - lastniku opravila
  - ocenjenemu providerju
  - javno za odobrene provider profile
- Direktni insert je odstranjen.
- Ocene se ustvarjajo prek `create_review_for_own_confirmed_task`.

### `provider_profiles`

- Uporabnik lahko ustvari svojo provider prijavo.
- Branje je dovoljeno:
  - adminu
  - lastniku profila
  - vsem za odobrene provider profile
- Admin lahko spreminja provider profile.
- Izvajalec javni del profila ureja prek RPC funkcije.

## Pomembni database triggerji

### `handle_new_user`

Ob registraciji uporabnika ustvari zapis v `profiles`.

Uporabi podatke iz auth metadata:

- `full_name`
- `role`

### `promote_user_to_provider`

Ko se `provider_profiles.status` spremeni v `approved`, se uporabnikov `profiles.role` nastavi na `provider`.

## Constraints in indeksi

### Ena ponudba na providerja na opravilo

```sql
create unique index if not exists one_offer_per_provider_per_task
on public.offers (task_id, provider_id);

Ena ocena na opravilo
create unique index if not exists one_review_per_task
on public.reviews (task_id);
Opombe
Cene in budgeti so trenutno shranjeni kot tekst.
Frontend normalizira decimalne vnose z vejico ali piko.
Prikaz cen uporablja format 20,99 €.
Demo plačilo samo spremeni status opravila in ne premakne denarja.
Pred produkcijo bo treba dodati pravi marketplace payment provider, pravne strani in dodatno preverjanje izvajalcev.