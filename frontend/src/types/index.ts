export interface OptionT {
  label: string;
  id: string;
  value: string;
  disabled?: boolean;
  children?: OptionT[];
  dropdownOptions?: string[];
}
