import { Consumer } from "../models/Consumer";

export class BillFormatter {
    constructor(private readonly consumer: Consumer, private readonly amount: number) {}

    printBillText(): string {
        return `Bill for ${this.consumer.name} (${this.consumer.id})
                Units: ${this.consumer.units}
                Amount: ₹${this.amount}.00`
    }
}