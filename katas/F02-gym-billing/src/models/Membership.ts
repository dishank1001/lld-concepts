export interface Period {
    name: string,
    monthlyFee(): number,
}

export interface Discount {
    name: string,
    discountPerc(): number
}

export class Monthly implements Period {
    name = 'MONTHLY';
    monthlyFee() {
        return 1499
    }
}

export class Annual implements Period {
    name = 'ANNUAL';
    monthlyFee() {
        return 14999/12
    }
}

export class Student implements Discount {
    name = 'STUDENT'
    discountPerc() {
        return 0.85
    }
}

export class Corporate implements Discount {
    name = 'CORPORATE'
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