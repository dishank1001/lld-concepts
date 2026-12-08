import { Consumer } from "../models/Consumer";
import { BillFormatter } from "./BillFormatter";
import { TariffCalculator } from "./TariffCalculator";

export class BillingService {
    constructor(private readonly consumer: Consumer) {}

    generateBill(): string {
        const totalAmount = new TariffCalculator(this.consumer.units).calculateAmount()
        const textToPrint = new BillFormatter(this.consumer, totalAmount).printBillText()

        return textToPrint
    }
}