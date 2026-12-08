const SLABS = [
  { upTo: 100,      ratePaise: 300 },
  { upTo: 300,      ratePaise: 500 },
  { upTo: Infinity, ratePaise: 800 },
]

export class TariffCalculator {
  calculateAmount(units: number): number {
    let totalAmount = 0;
    let remaining = units
    let lastUnit = 0

    for (const {upTo, ratePaise} of SLABS) {
        if (remaining < (upTo - lastUnit)) {
            totalAmount = totalAmount + remaining * ratePaise
            break
        } else {
            totalAmount = totalAmount + (upTo - lastUnit) * ratePaise
            remaining = remaining - (upTo - lastUnit)
            lastUnit = upTo
        }
    }
    
    return totalAmount
  }
}
