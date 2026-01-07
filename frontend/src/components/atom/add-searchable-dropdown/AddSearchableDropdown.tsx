/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  MenuItem,
  Select,
  SelectChangeEvent,
  InputAdornment,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import React, { useState } from 'react';
import Input from '../input/Input';
import { Button } from '../button';
import CloseIcon from '@mui/icons-material/Close';

// Define the option interface
interface Option {
  value: string;
  label: string;
}

// Define the props interface for the component
interface AddSearchableDropdownProps {
  options: Option[];
  value: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange: any;
  placeholder: string;
  addOption: boolean;
  error: boolean;
  readOnly: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handleClick: any;
  focus: boolean;
}

const StyledSelect = styled(Select)(({ theme }) => ({
  '& .MuiSelect-select': {
    padding: '8px 12px',
    fontSize: theme.typography.body1.fontSize,
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.grey[400],
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.primary.main,
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.primary.main,
  },
}));

const limitForOptions = 200;

const AddSearchableDropdown: React.FC<AddSearchableDropdownProps> = ({
  options,
  value,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onChange,
  placeholder,
  addOption,
  error,
  readOnly,
  handleClick,
  focus,
}) => {
  const [filterWordSearch, setFilterWordSearch] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);
  const [newOptionLabel, setNewOptionLabel] = useState('');
  const [isSelectedMenuOpen, setIsSelectedMenuOpen] = useState(false);

  const handleAddNewOption = () => {
    const newOption = {
      value: newOptionLabel.toLowerCase(),
      label: newOptionLabel,
      added: true,
    };
    onChange([...options, newOption]);
    setNewOptionLabel('');
    setFilterWordSearch('');
    setShowAddInput(false);
  };

  const handleChange = (event: SelectChangeEvent<string>) => {
    const selectedValues = event.target.value;
    if (selectedValues !== undefined) {
      onChange(event);
    }
  };

  const handleSearchClick = (event: React.MouseEvent) => {
    event.stopPropagation();
  };

  const filteredOptions = filterWordSearch
    ? options.filter((option) =>
        option.value.toLowerCase().startsWith(filterWordSearch.toLowerCase())
      )
    : options;

  return (
    <StyledSelect
      value={value}
      sx={{
        width: '100%',
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: error ? 'red' : '',
        },
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: error ? 'red' : '',
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderColor: error ? 'red' : '#220299',
        },
      }}
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      //   @ts-ignore
      onChange={handleChange}
      displayEmpty
      placeholder={placeholder}
      onClose={() => {
        setFilterWordSearch('');
        setIsSelectedMenuOpen(false);
      }}
      open={isSelectedMenuOpen}
      onClick={() => {
        handleClick();
        setFilterWordSearch('');
        setIsSelectedMenuOpen(!isSelectedMenuOpen);
      }}
      MenuProps={{
        autoFocus: false,
      }}
      readOnly={readOnly}
    >
      <MenuItem
        onClick={handleSearchClick}
        disableRipple
        style={{ cursor: 'default' }}
      >
        <Input
          sx={{ marginTop: '8px', borderColor: 'red' }}
          placeholder="Type for search"
          size="small"
          autoComplete="off"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          value={filterWordSearch}
          onChange={(e) => setFilterWordSearch(e.target.value)}
          onClick={handleSearchClick}
          onKeyDown={(e) => e.stopPropagation()}
          focused={focus}
        />
      </MenuItem>
      {filteredOptions.length ? (
        filteredOptions.length < limitForOptions ? (
          filteredOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))
        ) : (
          <MenuItem disabled value="">
            <em>Options are beyond the limit(Type value to get Options)</em>
          </MenuItem>
        )
      ) : (
        addOption &&
        (!showAddInput ? (
          <MenuItem disableRipple onClick={handleSearchClick}>
            <Button
              onClick={(e) => {
                e.stopPropagation();
                setNewOptionLabel(filterWordSearch);
                setShowAddInput(true);
              }}
              onKeyDown={(e) => e.stopPropagation()}
            >
              + Add new option
            </Button>
          </MenuItem>
        ) : (
          <MenuItem disableRipple onClick={handleSearchClick}>
            <Input
              fullWidth
              placeholder="Enter new option"
              size="small"
              autoComplete="off"
              value={newOptionLabel}
              onChange={(e) => setNewOptionLabel(e.target.value)}
              onKeyDown={(e) => e.stopPropagation()}
              onClick={handleSearchClick}
            />
            <Button
              onClick={(e) => {
                e.stopPropagation();
                handleAddNewOption();
              }}
              disabled={!newOptionLabel.trim()}
              sx={{ marginLeft: '8px' }}
            >
              Add
            </Button>
            <Button
              variant="link"
              onClick={(e) => {
                e.stopPropagation();
                setShowAddInput(false);
                setNewOptionLabel('');
              }}
              sx={{ marginLeft: '8px' }}
            >
              <CloseIcon />
            </Button>
          </MenuItem>
        ))
      )}
    </StyledSelect>
  );
};

export default AddSearchableDropdown;
