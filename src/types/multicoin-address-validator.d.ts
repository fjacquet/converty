declare module "multicoin-address-validator" {
  interface Validator {
    validate(address: string, currency?: string, networkType?: string): boolean;
  }
  const WAValidator: Validator;
  export default WAValidator;
}
