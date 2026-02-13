/**
 * Utility function to safely extract a string parameter from Express request params
 * Handles the case where req.params values can be string | string[]
 * 
 * @param param - The parameter value from req.params (can be string | string[])
 * @returns A string value, taking the first element if it's an array
 */
export const getStringParam = (param: string | string[] | undefined): string => {
  if (!param) {
    return '';
  }
  return Array.isArray(param) ? (param[0] as string) : (param as string);
};

/**
 * Utility function to safely extract a string parameter from Express request params
 * with validation that the param exists
 * 
 * @param param - The parameter value from req.params (can be string | string[])
 * @param paramName - The name of the parameter for error messages
 * @returns A string value, taking the first element if it's an array
 * @throws Error if param is missing or empty
 */
export const requireStringParam = (param: string | string[] | undefined, paramName: string = 'parameter'): string => {
  if (!param) {
    throw new Error(`${paramName} is required`);
  }
  const value = Array.isArray(param) ? (param[0] as string) : (param as string);
  if (!value || value.trim() === '') {
    throw new Error(`${paramName} cannot be empty`);
  }
  return value;
};
