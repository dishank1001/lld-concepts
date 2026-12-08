import { DomainError } from "./exceptions/DomainError"
import { Consumer } from "./models/Consumer"
import { BillFormatter } from "./services/BillFormatter"
import { BillingService } from "./services/BillingService"
import { TariffCalculator } from "./services/TariffCalculator"

function main() {
    const asha: Consumer = {
        id: 'C1',
        name: 'Asha Verma',
    }

    const vijay: Consumer = {
        id: 'C2',
        name: 'Vijay Verma',
    }

    const billingService = new BillingService(new TariffCalculator(), new BillFormatter())

    console.log(billingService.generate(asha, 250))
    console.log(billingService.generate(vijay, 350))
    console.log(billingService.generate(vijay, -251))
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