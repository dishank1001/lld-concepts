// Legacy gym billing. It works today, but every new plan or discount makes it worse.

import { MemberAccount } from "./accounts/MemberAccount";
import { AnnualMembership, MonthlyStudentMembership } from "./models/Membership";

// TODO: AnnualCorporateMembership. Product also wants a Family discount next quarter.

// ---- driver ----
const acct = new MemberAccount("M1", new MonthlyStudentMembership());
acct.topUp(500000);
console.log("charged:", acct.chargeMonthly(), "balance:", acct.balance);
acct.freeze();
console.log("check-in while frozen:", acct.checkIn());
acct.status = "Active"; // support desk unfreezes the member
console.log("check-in after support fix:", acct.checkIn());
acct.cancel();
console.log("balance after cancel:", acct.balance);

const annualAccount = new MemberAccount("A1", new AnnualMembership());
annualAccount.topUp(50000);
