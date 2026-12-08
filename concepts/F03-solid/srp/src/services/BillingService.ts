import { DuplicateBillError, InvalidReadingError, NotFoundError } from "../exceptions/DomainError";
import { Bill } from "../models/Bill";
import { Consumer } from "../models/Consumer";
import { Repository } from "../repositories/Repository";
import { BillFormatter } from "./BillFormatter";
import { TariffCalculator } from "./TariffCalculator";

export class BillingService {
    constructor(
        private readonly tariff: TariffCalculator, 
        private readonly formatter: BillFormatter,
        private readonly billsStore: Repository<Bill>,
        private readonly consumerStore: Repository<Consumer>,
    ) {}

    generate(consumerId: string, month: string, units: number): string {
        const consumer = this.consumerStore.findById(consumerId)
        
        if (!consumer) {
            throw new NotFoundError(`Consumer ${consumerId} does not exist`) 
        }

        if (!(Number.isInteger(units) && units >= 0)) {
           throw new InvalidReadingError(`Please pass valid units ${units}`) 
        }

        const billKey = `${consumerId}:${month}`

        const existing = this.billsStore.findById(billKey)

        if (existing) {
            throw new DuplicateBillError(`Bill for month ${month} already exist for consumer ${consumerId}`) 
        }

        const totalAmountPaise = this.tariff.calculateAmount(units)

        const bill: Bill = {
            id: billKey,
            consumerId: consumer.id,
            month: month,
            units: units,
            amountPaise: totalAmountPaise
        }
        
        this.billsStore.save(bill)

        return this.formatter.format(consumer, bill)
    }
}