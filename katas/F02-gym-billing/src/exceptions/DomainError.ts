export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class LowBalance extends DomainError {}
export class SubscriptionCancelled extends DomainError {}
export class InvalidAmount extends DomainError {}