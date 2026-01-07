import Input from '../../../components/atom/input/Input';
import { Button } from '../../../components/atom/button';
import SearchIcon from '../../../assets/icons/Search';
import { ChangeEvent, Dispatch, SetStateAction, useState } from 'react';
import { OptionsT } from '../Dialog/CreateUser';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import SelectFilter from '../../../components/atom/selectFilter/SelectFilter';

interface FilterProps {
  setSearchValue: Dispatch<SetStateAction<string>>;
  options: OptionsT[];
  menuItem: string[];
  filterEmailVerified: string;
  onChangeInput: (value: string) => void;
  onOrgChange: (data: OptionsT | OptionsT[] | null) => void;
  onDateFilter: (date: string) => void;
}

const UserFilter = ({
  options,
  setSearchValue,
  onOrgChange,
  menuItem,
  filterEmailVerified,
  onChangeInput,
}: FilterProps) => {
  options = [...options, { label: 'All', id: '', value: 'All' }];
  const [inputValue, setInputValue] = useState('');
  const handleInputChange = (evt: ChangeEvent<HTMLInputElement>) => {
    setInputValue(evt.target.value);
  };

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '20px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
        <Input
          inputVariant="regular"
          placeholder="Search Users by Name, Email or Role"
          size="small"
          value={inputValue}
          onChange={handleInputChange}
          sx={{ width: '25.5vw' }}
        />
        <Button
          variant="secondary"
          startIcon={<SearchIcon />}
          sx={{ fontWeight: 500 }}
          onClick={() => setSearchValue(inputValue)}
        >
          Search
        </Button>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <SelectFilter
          label={'Organization'}
          multiple={true}
          sx={{
            width: '36em',
          }}
          options={options}
          searchField
          defaultValue={[{ id: '', value: 'All', label: 'All' }]}
          onChange={(_, value) => {
            if (
              Array.isArray(value) &&
              value.length &&
              value[value.length - 1].value !== 'All'
            ) {
              const expectAll = value.filter((val) => val.value !== 'All');
              onOrgChange(expectAll);
              return expectAll;
            }
            onOrgChange([{ id: '', label: 'All', value: 'All' }]);
            return [{ id: '', label: 'All', value: 'All' }];
          }}
        />
        <FormControl>
          <InputLabel id="filter-select">Email Verification</InputLabel>
          <Select
            size="small"
            label="Email Verification"
            labelId="filter-select"
            sx={{
              width: '20vw',
            }}
            value={filterEmailVerified}
            onChange={(evt) => {
              onChangeInput(evt.target.value);
            }}
          >
            {menuItem?.length &&
              menuItem.map((item) => {
                return (
                  <MenuItem key={item} value={item}>
                    {item}
                  </MenuItem>
                );
              })}
          </Select>
        </FormControl>
      </div>
    </div>
  );
};

export default UserFilter;
