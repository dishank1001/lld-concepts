export interface Period {
    name: string,
    monthlyFee(): number, //paise can be fractional membership handels rounding
}

export interface Discount {
    name: string,
    percentOff(): number
}

export class Monthly implements Period {
    name = 'MONTHLY';
    monthlyFee() {
        return 149900
    }
}

export class Annual implements Period {
    name = 'ANNUAL';
    monthlyFee() {
        return 1499900/12
    }
}

export class Student implements Discount {
    name = 'STUDENT'
    percentOff() {
        return 15
    }
}

export class Corporate implements Discount {
    name = 'CORPORATE'
    percentOff() {
        return 10
    }
}

export class Membership {
    constructor(private readonly period: Period, private readonly discount?: Discount) {}
    monthlyFee() {
        return Math.round(this.period.monthlyFee() *((100 - (this.discount?.percentOff() ?? 0))/100))
    }
}