/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef } from 'react';
import { Typography } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';

import Input from '../../../components/atom/input/Input';
import AddSearchableDropdown from '../../../components/atom/add-searchable-dropdown/AddSearchableDropdown';
// import { error } from 'console';

interface IFieldsDataTypeInput {
  label: string;
  type: string;
  value: string;
  handleOnChange: any;
  onClick: any;
  listOptions: string[];
  dependencyDropdownOptions?: string[] | [];
  allowAddOption: boolean;
  errors: any;
  readOnly: boolean;
  focus: boolean;
  fieldformat: string;
}

const getErrorMessage = (errorType: string, fieldformat: string): string => {
  const errorMessages: Record<string, string> = {
    mandatory: 'This field is Mandatory'
    // dateformat: fieldformat && fieldformat.trim()
    //   ? `Date format is ${fieldformat}`
    //   : 'Date format is MM/DD/YYYY',
  };
  return errorMessages[errorType] || '';
};
const warningsMessages = (errorType: string,fieldformat: string): string => {
  const warningMessages: Record<string, string> = {
    dateformat: fieldformat && fieldformat.trim()
      ? `Note : ${fieldformat}`
      : 'Note Date format is MM/DD/YYYY',
  };
  return warningMessages[errorType] || '';
}

// Extract clean format from strings like "Date (MM-DD-YYYY)" or "DATE (MM-DD-YYYY)"
const extractDateFormat = (fieldformat: string): string => {
  if (!fieldformat) return 'MM/DD/YYYY';
  
  // Remove "Date" or "DATE" prefix and parentheses if present
  // Match patterns like "Date (MM-DD-YYYY)", "DATE(MM-DD-YYYY)", "MM-DD-YYYY", etc.
  let cleanFormat = fieldformat.trim();
  
  // Try to extract format from parentheses: "Date (MM-DD-YYYY)" -> "MM-DD-YYYY"
  const formatMatch = cleanFormat.match(/\(([^)]+)\)/);
  if (formatMatch) {
    cleanFormat = formatMatch[1];
  } else {
    // If no parentheses, try to remove "Date" or "DATE" prefix
    cleanFormat = cleanFormat.replace(/^DATE\s*/i, '').trim();
  }
  
  // Convert to uppercase and preserve the format pattern
  return cleanFormat.toUpperCase();
};

// Convert fieldformat to dayjs format
const convertToDateFormat = (fieldformat: string): string => {
  const format = extractDateFormat(fieldformat);
  
  // Replace common patterns to ensure proper dayjs format
  return format
    .replace(/YYYY/g, 'YYYY')
    .replace(/YY/g, 'YY')
    .replace(/MM/g, 'MM')
    .replace(/DD/g, 'DD');
};

const FieldsDataTypeInput = ({
  label,
  type,
  value,
  handleOnChange,
  onClick,
  listOptions,
  dependencyDropdownOptions,
  allowAddOption,
  errors,
  readOnly,
  focus,
  fieldformat,
}: IFieldsDataTypeInput) => {
  // console.log('Fieldformat received:', fieldformat);
  
  const [selectedOptions, setSelectedOptions] = useState('');
  const [dateValue, setDateValue] = useState<Dayjs | null>(null);
  const previousValueRef = useRef<string>('');

  useEffect(() => {
    setSelectedOptions(value);
  }, [value]);

  // Clean date value by removing DATE prefix
  const cleanDateValue = (val: string): string => {
    if (!val) return '';
    
    // Check if value has format like "DATE (06-20-2025)" or "DATE(06-20-2025)"
    const dateMatch = val.match(/DATE\s*\(([^)]+)\)/i);
    if (dateMatch) {
      return dateMatch[1].trim();
    }
    
    // Also check for "DATE " prefix without parentheses
    const datePrefixMatch = val.match(/^DATE\s+(.+)$/i);
    if (datePrefixMatch) {
      return datePrefixMatch[1].trim();
    }
    
    return val.trim();
  };

  useEffect(() => {
    // Only process if value actually changed
    if (value !== previousValueRef.current) {
      let shouldUpdateRef = true;
      
      if (value) {
        const cleanedValue = cleanDateValue(value);
        
        if (cleanedValue) {
          const dateFormat = convertToDateFormat(fieldformat || 'MM/DD/YYYY');
          let parsed = dayjs(cleanedValue, dateFormat, true);
          if (!parsed.isValid()) {
            parsed = dayjs(cleanedValue);
          }
          
          if (parsed.isValid()) {
            setDateValue(parsed);
            
            
            if (!readOnly) {
              const normalizedFormatted = parsed.format(dateFormat);
              const needsNormalization =
                cleanedValue !== value || cleanedValue !== normalizedFormatted;
              if (needsNormalization) {
                shouldUpdateRef = false;
                const syntheticEvent = {
                  target: {
                    value: normalizedFormatted,
                  },
                };
                Promise.resolve().then(() => {
                  handleOnChange(syntheticEvent);
                  previousValueRef.current = normalizedFormatted;
                });
              }
            }
          } else {
            setDateValue(null);
          }
        } else {
          setDateValue(null);
        }
      } else {
        setDateValue(null);
      }
      
      // Update ref after processing (unless we're updating parent, in which case it's updated in the promise)
      if (shouldUpdateRef) {
        previousValueRef.current = value;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, fieldformat]);

  const getOptions = (options: string[]) => {
    return options.map((option: string) => {
      return {
        label: option,
        value: option,
        added: false,
      };
    });
  };

  const handleDateChange = (newValue: Dayjs | null) => {
    setDateValue(newValue);
    
    if (newValue && newValue.isValid()) {
      const dateFormat = convertToDateFormat(fieldformat || 'MM/DD/YYYY');
      const formattedDate = newValue.format(dateFormat);
      
      // Create a synthetic event to pass to handleOnChange with formatted date
      const syntheticEvent = {
        target: {
          value: formattedDate,
        },
      };
      
      handleOnChange(syntheticEvent);
    } else {
      // Create a synthetic event for empty/invalid date
      const syntheticEvent = {
        target: {
          value: '',
        },
      };
      
      handleOnChange(syntheticEvent);
    }
    
    // Also trigger onClick to clear any existing errors
    if (onClick) {
      onClick();
    }
  };

  const normalizedType = (type || '').toLowerCase();
  const isDateType = normalizedType.startsWith('date');

  switch (isDateType ? 'date' : normalizedType) {
    case 'short':
      return (
        <div>
          <Input
            sx={{ marginTop: '8px' }}
            placeholder={`Enter the ${label}`}
            size="small"
            value={value}
            onChange={(e) => handleOnChange(e)}
            onClick={onClick}
            error={errors.error}
            type="text"
            InputProps={{ readOnly: readOnly }}
            focused={focus}
          />
          {errors.error && (
            <Typography color="yellow" variant="h6" sx={{ margin: '0.5rem' }}>
              {warningsMessages(errors.errorMessage, fieldformat)}
            </Typography>
          )}
        </div>
      );
    case 'long':
      return (
        <div>
          <Input
            sx={{ marginTop: '8px' }}
            placeholder={`Enter the ${label}`}
            size="small"
            value={value}
            onChange={(e) => handleOnChange(e)}
            onClick={onClick}
            error={errors.error}
            type="text"
            InputProps={{ readOnly: readOnly }}
            focused={focus}
          />
          {errors.error && (
            <Typography color="error" variant="h6" sx={{ margin: '0.5rem' }}>
              {getErrorMessage(errors.errorMessage, fieldformat)}
            </Typography>
          )}
        </div>
      );
    case 'number':
      return (
        <div>
          <Input
            sx={{ marginTop: '8px' }}
            placeholder="Label"
            size="small"
            value={value}
            onChange={(e) => handleOnChange(e)}
            onClick={onClick}
            type="number"
            error={errors.error}
            InputProps={{ readOnly: readOnly }}
            focused={focus}
          />
          {errors.error && (
            <Typography color="error" variant="h6" sx={{ margin: '0.5rem' }}>
              {getErrorMessage(errors.errorMessage, fieldformat)}
            </Typography>
          )}
        </div>
      );
    case 'date': {
      const dateFormat = convertToDateFormat(fieldformat || 'MM/DD/YYYY');
      const isCurrentFormatValid =
        !!dateValue &&
        dayjs(dateValue.format(dateFormat), dateFormat, true).isValid();
      const showError =
        errors?.error && !(errors?.errorMessage === 'dateformat' && isCurrentFormatValid);
      
      return (
        <div>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              value={dateValue}
              onChange={handleDateChange}
              format={dateFormat}
              readOnly={readOnly}
              disabled={readOnly}
              slotProps={{
                textField: {
                  size: 'small',
                  error: false,
                  onClick: onClick,
                  onChange: (e: any) => {
                    // Support manual typing into the DatePicker input
                    const inputVal = (e?.target?.value || '').trim();
                    if (!inputVal) {
                      setDateValue(null);
                      handleOnChange({ target: { value: '' } });
                      return;
                    }
                    const parsed = dayjs(inputVal, dateFormat, true);
                    if (parsed.isValid()) {
                      setDateValue(parsed);
                      const normalized = parsed.format(dateFormat);
                      handleOnChange({ target: { value: normalized } });
                    } else {
                      // keep input flowing; slice will mark error until valid
                      handleOnChange({ target: { value: inputVal } });
                    }
                  },
                  onBlur: (e: any) => {
                    // Normalize on blur if valid
                    const inputVal = (e?.target?.value || '').trim();
                    if (!inputVal) return;
                    const parsed = dayjs(inputVal, dateFormat, true);
                    if (parsed.isValid()) {
                      const normalized = parsed.format(dateFormat);
                      setDateValue(parsed);
                      handleOnChange({ target: { value: normalized } });
                    }
                  },
                  sx: { marginTop: '8px', width: '100%' },
                  focused: focus,
                  placeholder: dateFormat,
                },
              }}
            />
          </LocalizationProvider>
          {showError && (
            <Typography variant="h6" sx={{ margin: '0.5rem', color: '#FDE118' }}>
              {warningsMessages(errors.errorMessage, fieldformat)}
            </Typography>
          )}
        </div>
      );
    }
    case 'nonDependencydropdown':
      return (
        <div>
          <AddSearchableDropdown
            options={getOptions(listOptions)}
            value={selectedOptions}
            onChange={(value: any) => {
              handleOnChange(value);
            }}
            handleClick={onClick}
            placeholder="label"
            addOption={allowAddOption}
            error={errors.error}
            readOnly={readOnly}
            focus={focus}
          />
          {errors.error && (
            <Typography color="error" variant="h6" sx={{ margin: '0.5rem' }}>
              {getErrorMessage(errors.errorMessage, fieldformat)}
            </Typography>
          )}
        </div>
      );
    case 'dependencydropdown':
      return (
        <div>
          <AddSearchableDropdown
            options={
              dependencyDropdownOptions
                ? getOptions(dependencyDropdownOptions)
                : []
            }
            value={selectedOptions}
            handleClick={onClick}
            onChange={(e: any) => handleOnChange(e)}
            placeholder="label"
            addOption={allowAddOption}
            error={errors.error}
            readOnly={readOnly}
            focus={focus}
          />
          {errors.error && (
            <Typography color="error" variant="h6" sx={{ margin: '0.5rem' }}>
              {getErrorMessage(errors.errorMessage, fieldformat)}
            </Typography>
          )}
        </div>
      );
  }
};

export default FieldsDataTypeInput;