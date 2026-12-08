import { DuplicateBillError, InvalidReadingError, NotFoundError } from "../exceptions/DomainError";
import { Bills } from "../models/Bills";
import { Consumer } from "../models/Consumer";
import { InMemoryRepository } from "../repositories/InMemoryRepository";
import { BillFormatter } from "./BillFormatter";
import { TariffCalculator } from "./TariffCalculator";

export class BillingService {
    constructor(
        private readonly tariff: TariffCalculator, 
        private readonly formatter: BillFormatter,
        private billsStore: InMemoryRepository<Bills>,
        private consumerStore: InMemoryRepository<Consumer>,
    ) {}

    generate(consumerId: string, month: string, units: number): string {
        const consumer = this.consumerStore.findById(consumerId)
        
        if (!consumer) {
            throw new NotFoundError(`Consumer ${consumerId} does not exist`) 
        }

        if (!(Number.isInteger(units) && units >= 0)) {
           throw new InvalidReadingError(`Please pass valid units ${units}`) 
        }

        const allBills = this.billsStore.findAll()

        const isBillAlreadyExist = allBills.find((bill) => bill.consumerId === consumerId && bill.month === month)

        if (isBillAlreadyExist) {
            throw new DuplicateBillError(`Bill for month ${month} already exist for consumer ${consumerId}`) 
        }

        const totalAmountPaise = this.tariff.calculateAmount(units)

        const bill: Bills = {
            id: `${consumerId}:${month}`,
            consumerId: consumer.id,
            month: month,
            units: units,
            amountPaise: totalAmountPaise
        }
        
        this.billsStore.save(bill)

        return this.formatter.format(consumer, units, totalAmountPaise)
    }
}