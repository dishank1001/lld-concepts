// Legacy gym billing. It works today, but every new plan or discount makes it worse.

export abstract class Membership {
  abstract planName(): string;
  abstract monthlyFee(): number; // rupees
}

export class MonthlyMembership extends Membership {
  planName() { return "Monthly"; }
  monthlyFee() { return 1499; }
}

export class MonthlyStudentMembership extends Membership {
  planName() { return "Monthly (Student)"; }
  monthlyFee() { return 1499 * 0.85; }
}

export class MonthlyCorporateMembership extends Membership {
  planName() { return "Monthly (Corporate)"; }
  monthlyFee() { return 1499 * 0.9; }
}

export class AnnualMembership extends Membership {
  planName() { return "Annual"; }
  monthlyFee() { return 14999 / 12; }
}

export class AnnualStudentMembership extends Membership {
  planName() { return "Annual (Student)"; }
  monthlyFee() { return (14999 / 12) * 0.85; }
}

// TODO: AnnualCorporateMembership. Product also wants a Family discount next quarter.

export class MemberAccount {
  status = "ACTIVE"; // "ACTIVE" | "FROZEN" | "CANCELLED"
  balance = 0;       // paise

  constructor(public memberId: string, public membership: Membership) {}

  topUp(amountPaise: number) {
    this.balance += amountPaise;
  }

  chargeMonthly() {
    switch (this.status) {
      case "ACTIVE": {
        const fee = this.membership.monthlyFee() * 100;
        if (this.balance < fee) throw new Error("Insufficient balance");
        this.balance -= fee;
        return fee;
      }
      case "FROZEN":
        return 0; // no charge while frozen
      case "CANCELLED":
        throw new Error("Membership cancelled");
      default:
        return 0;
    }
  }

  checkIn() {
    switch (this.status) {
      case "ACTIVE":
        return true;
      case "FROZEN":
      case "CANCELLED":
        return false;
      default:
        return false;
    }
  }

  freeze() {
    switch (this.status) {
      case "ACTIVE":
        this.status = "FROZEN";
        break;
      case "FROZEN":
        break;
      case "CANCELLED":
        throw new Error("Cannot freeze a cancelled membership");
      default:
        break;
    }
  }

  cancel() {
    // refund half of one month's fee
    this.balance += this.membership.monthlyFee() / 2;
    this.status = "CANCELLED";
  }
}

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