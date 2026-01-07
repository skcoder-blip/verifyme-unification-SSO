/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { Typography } from '@mui/material';

import Input from '../../../components/atom/input/Input';
import AddSearchableDropdown from '../../../components/atom/add-searchable-dropdown/AddSearchableDropdown';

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
}

const ErrorMessage: Record<string, string> = {
  mandatory: 'field is Mandatory',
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
}: IFieldsDataTypeInput) => {
  const [selectedOptions, setSelectedOptions] = useState('');
  // const dispatch = useDispatch();

  useEffect(() => {
    setSelectedOptions(value);
  }, [value]);

  const getOptions = (options: string[]) => {
    return options.map((option: string) => {
      return {
        label: option,
        value: option,
        added: false,
      };
    });
  };

  switch (type) {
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
            <Typography color="error" variant="h6" sx={{ margin: '0.5rem' }}>
              {ErrorMessage[errors.errorMessage]}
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
              {ErrorMessage[errors.errorMessage]}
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
              {ErrorMessage[errors.errorMessage]}
            </Typography>
          )}
        </div>
      );
    case 'date':
      return (
        <div>
          <Input
            sx={{ marginTop: '8px' }}
            placeholder="Label"
            size="small"
            value={value}
            onChange={(e) => handleOnChange(e)}
            onClick={onClick}
            type="text"
            error={errors.error}
            InputProps={{ readOnly: readOnly }}
            focused={focus}
          />
          {errors.error && (
            <Typography color="error" variant="h6" sx={{ margin: '0.5rem' }}>
              {ErrorMessage[errors.errorMessage]}
            </Typography>
          )}
        </div>
      );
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
              {ErrorMessage[errors.errorMessage]}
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
              {ErrorMessage[errors.errorMessage]}
            </Typography>
          )}
        </div>
      );
  }
};

export default FieldsDataTypeInput;