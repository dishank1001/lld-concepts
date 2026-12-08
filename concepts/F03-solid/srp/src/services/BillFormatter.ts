import { Bill } from "../models/Bill";
import { Consumer } from "../models/Consumer";

export class BillFormatter {
    format(consumer: Consumer, bill: Bill): string {
        return [`Bill for ${consumer.name} (${consumer.id})`, `Month: ${bill.month}`, `Units: ${bill.units}`, `Amount: ₹${(bill.amountPaise / 100).toFixed(2)}`].join('\n')
    }
}