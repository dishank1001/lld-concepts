type DiscountType = 'NONE' | 'STUDENT' | 'CORPORATE';
type PlanName = 'MONTHLY' | 'ANNUAL'

export interface Period {
    planName: PlanName,
    monthlyFee(): number,
}

export interface Discount {
    discountType: DiscountType,
    discountPerc(): number
}

export class Monthly implements Period {
    planName = 'MONTHLY' as const;
    monthlyFee() {
        return 1499
    }
}

export class Annual implements Period {
    planName = 'ANNUAL' as const;
    monthlyFee() {
        return 14999/12
    }
}

export class Student implements Discount {
    discountType = 'STUDENT' as const
    discountPerc() {
        return 0.85
    }
}

export class Corporate implements Discount {
    discountType = 'CORPORATE' as const
    discountPerc() {
        return 0.9
    }
}

export class Membership {
    constructor(private readonly period: Period, private readonly discount?: Discount) {}
    monthlyFee() {
        return this.period.monthlyFee() * (this.discount?.discountPerc() ?? 1)
    }
}