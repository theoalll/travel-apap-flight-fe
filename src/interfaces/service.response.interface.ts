export default class ServiceResponseInterface<T> {
  success: boolean;
  message: string;
  data: T | null;

  private constructor(success: boolean, message: string, data?: T | null) {
    this.success = success;
    this.message = message;
    this.data = data ?? null;
  }

  // Factory methods
  static success<T>(message: string, data: T): ServiceResponseInterface<T> {
    return new ServiceResponseInterface<T>(true, message, data);
  }

  static failure<T>(message: string): ServiceResponseInterface<T> {
    return new ServiceResponseInterface<T>(false, message, null);
  }

  // Optional helpers for chaining
  isSuccess(): boolean {
    return this.success;
  }

  isFailure(): boolean {
    return !this.success;
  }
}
