import { Annual, Corporate, Membership, Monthly, Student } from "./models/Membership";

const acctMonthlyNoDiscount = new Membership(new Monthly())
const acctMonthlyStudentDiscount = new Membership(new Monthly(), new Student())
const acctMonthlyCorporateDiscount = new Membership(new Monthly(), new Corporate())

const acctAnnualNoDiscount = new Membership(new Annual())
const acctAnnualStudentDiscount = new Membership(new Annual(), new Student())
const acctAnnualCorporateDiscount = new Membership(new Annual(), new Corporate())

console.log(acctMonthlyNoDiscount.monthlyFee())
console.log(acctMonthlyStudentDiscount.monthlyFee())
console.log(acctMonthlyCorporateDiscount.monthlyFee())
console.log(acctAnnualNoDiscount.monthlyFee())
console.log(acctAnnualStudentDiscount.monthlyFee())
console.log(acctAnnualCorporateDiscount.monthlyFee())