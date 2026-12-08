import { DomainError } from "./exceptions/DomainError"
import { Consumer } from "./models/Consumer"
import { BillingService } from "./services/BillingService"

function main() {
    const consumer1: Consumer = {
        id: 'C1',
        name: 'Asha Verma',
        units: 250
    }

    const consumer2: Consumer = {
        id: 'C2',
        name: 'Vijay Verma',
        units: 350
    }

    const consumer1Bill = new BillingService(consumer1)
    console.log(consumer1Bill.generateBill())

    const consumer2Bill = new BillingService(consumer2)
    console.log(consumer2Bill.generateBill())
    
}

try {
    main()
} catch (error) {
    if (error instanceof DomainError) {
        console.error(`${error.name}: ${error.message}`)
        process.exitCode = 1
    } else {
        throw error
    }
}