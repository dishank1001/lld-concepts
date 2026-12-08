const SLABS = [
  { upTo: 100,      ratePaise: 300 },
  { upTo: 300,      ratePaise: 500 },
  { upTo: Infinity, ratePaise: 800 },
]

export class TariffCalculator {
  calculateAmount(units: number): number {
    let totalAmount = 0;
    let lastUnit = 0

    for (const {upTo, ratePaise} of SLABS) {
        if (units < upTo) {
            totalAmount = totalAmount + units * ratePaise
            break
        } else {
            totalAmount = totalAmount + (upTo - lastUnit) * ratePaise
            units = units - upTo
            lastUnit = upTo
        }
    }
    
    return totalAmount
  }
}
