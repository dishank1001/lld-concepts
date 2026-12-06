import {
  InvalidAmount,
  LowBalance,
  SubscriptionCancelled,
} from "../exceptions/DomainError";
import { Membership } from "../models/Membership";

type Status = "ACTIVE" | "FROZEN" | "CANCELLED";

export class MemberAccount {
  private status: Status = "ACTIVE";
  private balance: number = 0;

  constructor(
    private readonly memberId: string,
    private readonly membership: Membership,
  ) {}

  topUp(paise: number): void {
    // allowing any account status to top up for now
    if (!Number.isInteger(paise) || paise <= 0)
      throw new InvalidAmount(
        `Top-up must be a positive whole number of paise, got ${paise}`,
      );
    this.balance = this.balance + paise;
  }

  getBalance(): number {
    return this.balance;
  }

  chargeMonthly(): number {
    switch (this.status) {
      case "ACTIVE": {
        const fee = this.membership.monthlyFee();
        if (this.balance < fee) {
          throw new LowBalance("Insufficient balance");
        }
        this.balance = this.balance - fee;
        return fee;
      }
      case "FROZEN": {
        return 0;
      }
      case "CANCELLED": {
        throw new SubscriptionCancelled(
          "Can not charge on cancelled subsription",
        );
      }
      default: {
        const unreachable: never = this.status;
        throw new Error(`Unhandled status: ${unreachable}`);
      }
    }
  }

  checkIn(): boolean {
    switch (this.status) {
      case "ACTIVE":
        return true;
      case "FROZEN":
      case "CANCELLED":
        return false;
      default: {
        const unreachable: never = this.status;
        throw new Error(`Unhandled status: ${unreachable}`);
      }
    }
  }

  freeze(): void {
    switch (this.status) {
      case "ACTIVE":
        this.status = "FROZEN";
        break;
      case "FROZEN":
        break;
      case "CANCELLED":
        throw new SubscriptionCancelled("Cannot freeze a cancelled membership");
      default: {
        const unreachable: never = this.status;
        throw new Error(`Unhandled status: ${unreachable}`);
      }
    }
  }

  unfreeze(): void {
    switch (this.status) {
      case "ACTIVE":
        break;
      case "FROZEN":
        this.status = "ACTIVE";
        break;
      case "CANCELLED":
        throw new SubscriptionCancelled(
          "Cannot unfreeze a cancelled membership",
        );
      default: {
        const unreachable: never = this.status;
        throw new Error(`Unhandled status: ${unreachable}`);
      }
    }
  }

  cancel() {
    // refund half of one month's fee
    switch (this.status) {
      case "ACTIVE":
      case "FROZEN": {
        this.balance = Math.round(
          this.balance + this.membership.monthlyFee() / 2,
        );
        this.status = "CANCELLED";
        break;
      }
      case "CANCELLED":
        throw new SubscriptionCancelled(
          "Cannot cancel a already cancelled membership",
        );
      default: {
        const unreachable: never = this.status;
        throw new Error(`Unhandled status: ${unreachable}`);
      }
    }
  }
}
