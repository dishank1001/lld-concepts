# F03 SRP: Electricity bill

Concept folder for the Single Responsibility Principle. Built from requirements in small steps on 8 and 9 Dec 2026: learn the idea on a side example, build a small piece, run it, push, review, fix.

## What it does

Generates a monthly electricity bill for a consumer. Units are charged in slabs, money is kept in paise, every bill is stored, and a consumer gets one bill per month.

```
Bill for Asha Verma (C1)
Month: 2026-11
Units: 250
Amount: ₹1050.00
```

Slabs (owned by the tariff team): first 100 units at ₹3, units 101 to 300 at ₹5, every unit above 300 at ₹8.

## How to run

```
npx tsx concepts/F03-solid/srp/src/index.ts
npm run typecheck
```

The driver prints two bills (₹1050.00 and ₹1700.00), then three expected rejections (unknown consumer, invalid units, duplicate month), and ends with exit 0.

## Classes and who owns them

| Class | Job | Who asks for changes |
|---|---|---|
| `TariffCalculator` | Slab rates; units to amount in paise | Tariff team |
| `BillFormatter` | Bill layout | Customer-communication team |
| `Repository`, `InMemoryRepository` | Storage | Storage owner |
| `BillingService` | The flow: find the consumer, check the rules, ask the tariff, save, ask the formatter | Billing process owner |
| `Consumer`, `Bill`, `Entity` | Data | Changes when the data changes |

## Ideas

### 1. SRP means one reason to change

- **Idea:** a class answers to one group of people who ask for changes to it. "Does one thing" is the vague, mid-level version.
- **Test:** whose request would make me edit this line? The caller is not the owner. A consumer is who a bill is for; the consumer never asks for a code change.
- **When not:** splitting by size, or by kind (a `ValidationService` collecting rules from three owners, a `DbService` wrapping repositories that already are the storage seam). A 30-line flow that one owner changes stays one class.
- **Say it:** "I split by reason to change, not by size. Rates, layout and storage each live in their own class, so a tariff change can't break the layout."

### 2. The flow owns the order, not the rules

`BillingService` coordinates six steps but holds no rates, no layout and no SQL.

| Change request | Lands in |
|---|---|
| Tariff: ₹3 becomes ₹4 | `TariffCalculator` only |
| Layout: add the bill id | `BillFormatter` only |
| Storage: move to MySQL | a new `Repository` class plus one line in `main` |
| Process: send an SMS after saving | `BillingService` |

- **Say it:** "It coordinates six steps but owns none of their rules. What it owns is the billing process, so that is its one reason to change."

### 3. Constructor for life, arguments per call

- **Idea:** the constructor takes what the object needs for its whole life (its collaborators, its config). Method arguments take what changes per call (this consumer, these units). Wiring happens once, in `main`.
- **What went wrong first:** `new BillingService(consumer)` made one service per consumer, and the service called `new TariffCalculator(units)` itself. That gave it a second job (choosing the tariff) and made the real tariff impossible to swap.
- **Payoff:** a test passes a one-line fake, `{ calculateAmount: () => 0 }`, and checks the duplicate rule alone. A plain object passes because TypeScript checks shape and the class has no private members.
- **Say it:** "The service gets its collaborators from main, so it holds only the flow, and a test can pass a one-line fake."

### 4. Rules as data

- Slabs live in one table and one loop walks them. A rate change is one number in one line.
- **What went wrong first:** slab totals worked out by hand (`300 + 1000`) put each rate in several places, so changing ₹3 to ₹4 in one place gave 1050 instead of 1150 with no warning.
- **Loop bug found and fixed:** `units` was reused to mean "units left" and compared with `upTo`, which is a position on the meter. Slab 1 hid it because it starts at 0. Fix: compare with the slab's size (`upTo - lastUnit`) and keep a separate `remaining`. One name, one meaning.

### 5. Hidden coupling between owners

- `.00` hardcoded in the formatter assumed every amount is whole rupees. A ₹5.50 rate printed `₹1130.5.00`: the tariff team's change broke the communication team's class. That is SRP failing from the other side.
- **Fix:** the tariff returns paise; the formatter converts once with `(amountPaise / 100).toFixed(2)`.

### 6. One bill per consumer per month

- This is an allocation rule: one bill owns the slot (consumer, month).
- The service states the rule and throws `DuplicateBillError`. With a database and two servers, a check in the service is check-then-act, so storage must enforce it too: `PRIMARY KEY (consumer_id, month)`, and the duplicate-key error is mapped to `DuplicateBillError`.
- In memory and synchronous, nothing can run between the check and the save, so the check is enough here. Say so out loud.
- `save` is an upsert: without the check, a second bill silently replaces the first (shown with a probe: the record said ₹1300.00 after the customer saw ₹1050.00).
- The natural key `consumerId:month` is the bill id, so the check is one `findById`, not a scan of every bill ever stored.
- **Say it:** "The rule belongs to the billing process, so the service checks it. Storage enforces it with a unique key. The check gives a clean error; the key makes a duplicate impossible."

### 7. Depend on the interface

- `BillingService` takes `Repository<Bill>`, not `InMemoryRepository<Bill>`. With the concrete class, a MySQL repository failed with `TS2741: Property 'store' is missing`, because a private member makes a class nominal in TypeScript. With the interface, a storage move is one new class plus one line in `main`. This previews DIP.

### 8. Driver habits

- Expected rejections are caught inside `main`, one `try/catch` each, so every one runs and the run still ends with exit 0.
- The top-level catch is the safety net: `console.error` and `process.exitCode = 1`. If you catch an error and don't rethrow it, you own the exit code.
- Compare the output with the spec's examples before pushing. The first loop printed ₹1550.00 against the spec's ₹1700.00.

## Decisions

- Money is kept in whole paise and formatted once, in the formatter.
- The units rule (a whole number, 0 or more) sits in the service for now because it is one line. It moves to a `MeterReading` value object when readings get rules or an owner of their own.
- Bill id is `consumerId:month`, built once and used for both the check and the save.

## Next time

1. **Commercial tariff:** a `TariffType` on `Consumer`, slabs as `Record<TariffType, Slab[]>` inside the tariff class, and the service passes `consumer.tariffType` (one argument, no rule). The contract `calculateAmount(units)` did not carry the type, so it changes once.
2. **Store the tariff type on the bill:** a consumer can change category later, and a stored bill must still show what it was charged under.
3. **`MeterReading.of(units)`** with a private constructor, once reading rules grow (units can't go below last month, estimated readings).
4. **Vitest:** tariff check values (0, 80, 100, 101, 250, 300, 301, 350, 500 units) and the duplicate rule with a fake tariff.
5. Move `TariffCalculator` and `BillFormatter` out of `services/` (for example `tariff/` and `formatting/`), since neither runs a flow.
6. Validate the month format.
7. Two servers billing the same consumer at once: unique key plus mapping the duplicate-key error (F9).