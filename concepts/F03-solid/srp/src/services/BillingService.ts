import { NegativeUnitsNotAllowed } from "../exceptions/DomainError";
import { Consumer } from "../models/Consumer";
import { BillFormatter } from "./BillFormatter";
import { TariffCalculator } from "./TariffCalculator";

export class BillingService {
    constructor(private readonly tariff: TariffCalculator, private readonly formatter: BillFormatter) {}

    generate(consumer: Consumer, units: number): string {
        if (units < 0) {
           throw new NegativeUnitsNotAllowed(`Please pass positive number of units`) 
        }

        const totalAmountPaise = this.tariff.calculateAmount(units)
        return this.formatter.format(consumer, units, totalAmountPaise)
    }
}