import { Membership } from "../models/Membership";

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