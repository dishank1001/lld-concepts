# F02 · Gym membership billing

Kata for module F2 (OOP in TypeScript). A gym's billing code rebuilt from its requirements in four small steps. `legacy/` holds the original code it replaces, kept as the "before" for comparison.

## How to run

```
npx tsx katas/F02-gym-billing/src/index.ts
npm run typecheck
```

Use `tsx`, not plain `node`. Node can't resolve an import path without `.ts`, and its built-in TypeScript support only strips types, so it refuses syntax that generates code (`constructor(public x: number)` fails with `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`).

## The problem

Business rules:

- Plans: Monthly is ₹1,499 a month. Annual is ₹14,999 a year, billed monthly at a twelfth.
- Discounts: Student 15% off, Corporate 10% off. Any plan can take any discount, or none.
- Charging: an active member is charged from their balance (error if it's too low). Frozen: no charge. Cancelled: error.
- Check-in: active members only.
- Freeze: active becomes frozen; frozen stays frozen; cancelled is an error. Support can unfreeze.
- Cancel: refunds half of one month's fee, then cancels.

What was wrong with the old code:

- **Product:** every new plan or discount meant a new class for every combination. Annual Corporate was still a TODO.
- **Finance:** balances ended in fractions of a paisa, and cancel refunds were 100 times too small (rupees added to a paise balance).
- **Support:** `acct.status = "Active"` (wrong case) went through without complaint, and the member still couldn't check in.

## Layout

```
src/
  models/Membership.ts        Period and Discount interfaces, the plans, the discounts, Membership
  accounts/MemberAccount.ts   status and balance, changed only through guarded operations
  exceptions/DomainError.ts   DomainError and its subclasses
  index.ts                    driver: wiring, scenario, error boundary
legacy/                       the original code: one class per plan and discount
```

## What this kata teaches

### 1. Hold the parts instead of writing a class per combination

- **Before:** 2 plans × 3 options (none, Student, Corporate) = 6 classes. Adding Family and a Quarterly plan makes 3 × 4 = 12.
- **After:** `Membership` holds one `Period` and one `Discount`. That's 2 plans + 2 discounts + `Membership`. Family and Quarterly are one new class each, and nothing else changes.
- **When to use it:** two or more things vary independently. The tell is two words glued into a class name (`MonthlyStudentMembership`).
- **When not:** only one thing varies. One interface, or even one class, is enough.
- **The limit:** a new case that doesn't fit the contract forces the contract to change. A flat ₹200 coupon doesn't fit `percentOff()`, because that contract asks how a discount works. Asking what it does, `apply(feePaise)`, fits every kind. The contract changes once, and after that any discount is one new class.
- **Open set vs closed set:** discounts are open (more will come), so `name: string`, not a union. A union there meant every new discount also had to edit the union.
- **Say it out loud:** "The fee depends on two things that vary independently, the plan and the discount, so Membership holds one of each. A new discount is one new class; nothing else changes."

### 2. Money in whole paise, rounded once

- Floats can't hold most decimals exactly: `1499 * 0.9` gives `1349.1000000000001`. Every charge adds a sliver of error.
- Keep money as whole paise (`149900` for ₹1,499) and percentages as whole numbers (`15`, not `0.85`).
- Division can still leave a fraction (Annual: `1499900 / 12` = 124991.67), so round once, with `Math.round`, where the number becomes money that's stored or charged. Rounding twice can be a paisa off: with a 20% discount on Annual, rounding once gives 99993 and rounding twice gives 99994.
- **When not:** amounts smaller than a paisa (a per-API-call rate of ₹0.0035). Use a decimal type (`DECIMAL` in MySQL, a decimal library in JavaScript).
- **Say it out loud:** "Money is whole paise, because floats drift. Intermediate math can be fractional, but it's rounded once, where it becomes money."

### 3. The class guards its own rules

- `status` and `balance` are private. They change only through operations named after what happens in the business (`topUp`, `chargeMonthly`, `freeze`, `unfreeze`, `cancel`), and each one checks its rule before changing anything. `unfreeze()` replaced the support desk's direct write.
- `topUp` rejects anything that isn't a positive whole number of paise.
- Status is a closed union, `"ACTIVE" | "FROZEN" | "CANCELLED"`. A `switch` over it ends in a `never` check, so adding a status makes the compiler flag every `switch` that misses it. Without that check, a method returning `void` would silently do nothing for the new status.
- **When it stops being enough:** the same `switch` on status in many methods, with a lot of behaviour per status, is the tell for the State pattern (module F6).
- **Say it out loud:** "The state is private, every change goes through an operation that checks the rule first, and the never check makes the compiler confirm every switch handles every status."

### 4. Interface or class: the runtime test

- **Does anything at runtime create it (`new`) or check it (`instanceof`)? Then it's a class. If only the compiler checks it, an interface is enough.**
- `Period` and `Discount` are interfaces: `Membership` only calls their methods, nothing creates or checks them at runtime, and there's no shared code. Anything with the right shape plugs in, including a one-line test fake.
- `DomainError` is a class: `throw new LowBalance(...)` creates it, and the driver's `catch` checks `instanceof DomainError`. As an interface it would fail with TS2693 ("only refers to a type, but is being used as a value here"). The number of error types has nothing to do with it; interfaces can extend each other too.
- **Say it out loud:** "Nothing at runtime creates or checks a Period or a Discount, so they're interfaces. DomainError is created with throw new and checked with instanceof, so it has to be a class."

### 5. The driver

- `main()` builds the wiring first, then runs the scenario.
- One error boundary: a `DomainError` prints one clean line (`Name: message`) to stderr and sets `process.exitCode = 1`. Anything else is rethrown, because it's a real bug and should crash loudly.
- **Throw test** every time a driver is written: put a domain error in `main()`, check for one clean line and exit code 1, then remove it. `tsx` doesn't type-check, so also run `npm run typecheck`.

## Decisions made

- A second `cancel()` throws. The old code refunded again.
- `unfreeze()` on an active account does nothing; on a cancelled account it throws.
- Top-up is allowed in any status, for now.
- Cancel refunds half of the charged monthly fee, in whole paise.
- "No discount" is an optional parameter (`undefined`), not a `NoDiscount` class.

## Next time: improvements when revisiting

1. **Discount contract:** change it to `apply(feePaise)`. One `PercentOff` class with instances (Student 15, Corporate 10, Family 25), plus `FlatOff` for coupons.
2. **Guards:** keep the `switch` only in `chargeMonthly`, where each status does something different. Use allow-list guards elsewhere ("only ACTIVE may freeze"), so a new status is refused instead of silently accepted. Shrink the `never` check with an `assertNever(x: never): never` helper.
3. **A `Paise` brand:** `type Paise = number & { readonly __brand: "Paise" }`, created only through `paise()` and `rupees()`. Then `topUp(5000)` meant as rupees becomes a compile error, and the amount guard lives in `paise()`.
4. **Tests:** Vitest for every fee and every status transition, including the error paths.
5. **State pattern (F6):** rebuild the account with `ActiveState`, `FrozenState` and `CancelledState`, then add `PAUSED` as one new class.
6. **Decorator (F8):** stack a coupon on top of a Corporate discount by wrapping one rule in another.
7. **Concurrency (F9):** two charges on the same account at the same moment are a read-modify-write race on the balance. Across processes, the fix is one guarded update: `UPDATE accounts SET balance = balance - :fee WHERE id = :id AND balance >= :fee`.
8. **Small cleanups:** `Period` reads better as `Plan`; the driver's `acct...` variables hold memberships, not accounts; round the refund itself rather than the whole balance.