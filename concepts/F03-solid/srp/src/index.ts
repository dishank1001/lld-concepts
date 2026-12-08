import { DomainError } from "./exceptions/DomainError"
import { Bill } from "./models/Bill"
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

    const consumerStore = new InMemoryRepository<Consumer>()
    const billsStore = new InMemoryRepository<Bill>()
    
    consumerStore.save(asha)
    consumerStore.save(vijay)


    const billingService = new BillingService(
        new TariffCalculator(), 
        new BillFormatter(),
        billsStore,
        consumerStore,
    )



    console.log(billingService.generate('C1', '2026-11', 250))
    console.log(billingService.generate('V1', '2026-11', 350))

    expectRejected(() => billingService.generate('C2', '2026-11', 350))
    expectRejected(() => billingService.generate('C1', '2026-11', -350))
    expectRejected(() => billingService.generate('C1', '2026-11', 350))
}

function expectRejected(fn: () => void) {
  try { fn(); console.log("NOT rejected") }
  catch (e) {
    if (e instanceof DomainError) console.log(`Rejected: ${e.name}: ${e.message}`)
    else throw e
  }
}

try {
    main()
} catch (error) {
    if (error instanceof DomainError) {
        console.error(`${error.name}: ${error.message}`);
        process.exitCode = 1;
    } else {
        throw error
    }
}