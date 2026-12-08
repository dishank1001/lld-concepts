import { Consumer } from "../models/Consumer";

export class BillFormatter {
    format(consumer: Consumer, units: number, totalAmountPaise: number): string {
        return [`Bill for ${consumer.name} (${consumer.id})`, `Units: ${units}`, `Amount: ₹${(totalAmountPaise / 100).toFixed(2)}`].join('\n')
    }
}