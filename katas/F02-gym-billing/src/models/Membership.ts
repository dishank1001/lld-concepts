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