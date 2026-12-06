import { Annual, Corporate, Membership, Monthly, Student } from "./models/Membership";

const acctMonthlyNoDiscount = new Membership(new Monthly())
const acctMonthlyStudentDiscount = new Membership(new Monthly(), new Student())
const acctMonthlyCorporateDiscount = new Membership(new Monthly(), new Corporate())

const acctAnnualNoDiscount = new Membership(new Annual())
const acctAnnualStudentDiscount = new Membership(new Annual(), new Student())
const acctAnnualCorporateDiscount = new Membership(new Annual(), new Corporate())

console.log(`Monthly no discount ${acctMonthlyNoDiscount.monthlyFee()}`)
console.log(`Monthly student discount ${acctMonthlyStudentDiscount.monthlyFee()}`)
console.log(`Monthly corporate discount ${acctMonthlyCorporateDiscount.monthlyFee()}`)
console.log(`Annual no discount ${acctAnnualNoDiscount.monthlyFee()}`)
console.log(`Annual student discount ${acctAnnualStudentDiscount.monthlyFee()}`)
console.log(`Annual corporate discount ${acctAnnualCorporateDiscount.monthlyFee()}`)