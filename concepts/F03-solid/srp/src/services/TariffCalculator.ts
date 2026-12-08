export class TariffCalculator {
    constructor(private readonly units: number) {}

    calculateAmount(): number {
        let totalAmount = 0;

        if (this.units <= 100) {
            totalAmount = this.units*3
        } else if (this.units >= 101 && this.units <=300) {
            totalAmount = 300 + (this.units - 100)*5
        } else {
            totalAmount = 300 + 1000 + (this.units - 300)*8
        }

        return totalAmount
    }
}