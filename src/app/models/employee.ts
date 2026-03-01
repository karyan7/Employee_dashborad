/** Clean TypeScript interface for employee data (API and app). */
export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  dateOfJoining?: Date | string;
}
