import { DomainError } from "./exceptions/DomainError"
import { Bills } from "./models/Bills"
import { Consumer } from "./models/Consumer"
import { InMemoryRepository } from "./repositories/InMemoryRepository"
import { BillFormatter } from "./services/BillFormatter"
import { BillingService } from "./services/BillingService"
import { TariffCalculator } from "./services/TariffCalculator"

function main() {
    const asha: Consumer = {
        id: 'C1',
        name: 'Asha Verma',
    }

    const vijay: Consumer = {
        id: 'V1',
        name: 'Vijay Verma',
    }

    const ConsumerStore = new InMemoryRepository<Consumer>()
    const BillsStore = new InMemoryRepository<Bills>()
    
    ConsumerStore.save(asha)
    ConsumerStore.save(vijay)


    const billingService = new BillingService(
        new TariffCalculator(), 
        new BillFormatter(),
        BillsStore,
        ConsumerStore,
    )



    console.log(billingService.generate('C1', '2026-11', 250))
    console.log(billingService.generate('V1', '2026-11', 350))

    // billingService.generate('C2', '2026-11', 350)
    // billingService.generate('C1', '2026-11', -350)
    // billingService.generate('C1', '2026-11', 350)
}

try {
    main()
} catch (error) {
    if (error instanceof DomainError) {
        console.log(`Rejected: ${error.name}: ${error.message}`)
    } else {
        throw error
    }
}