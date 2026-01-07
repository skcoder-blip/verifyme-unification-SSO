import Input from '../../../components/atom/input/Input';
import { Button } from '../../../components/atom/button';
import SearchIcon from '../../../assets/icons/Search';
import { ChangeEvent, Dispatch, SetStateAction, useState } from 'react';
import { OptionT } from '../../project/types';
import SelectFilter from '../../../components/atom/selectFilter/SelectFilter';
import RangeDatePicker from '../../../components/atom/rangeDateFilter/RangeDateFilter';

interface FilterProps {
  setSearchValue: Dispatch<SetStateAction<string>>;
  options: OptionT[];
  dateValue: { startDate: string; endDate: string };
  onOrgChange: (data: OptionT | OptionT[] | null) => void;
  onDateFilter: (date: { startDate: string; endDate: string }) => void;
}

const ReportFilter = ({
  options,
  dateValue,
  setSearchValue,
  onOrgChange,
  onDateFilter,
}: FilterProps) => {
  options = [...options, { label: 'All', id: '', value: 'All' }];
  const [inputValue, setInputValue] = useState('');
  const handleInputChange = (evt: ChangeEvent<HTMLInputElement>) => {
    setInputValue(evt.target.value);
  };
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '20px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
        <Input
          inputVariant="regular"
          placeholder="Search reports by project name"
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
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <SelectFilter
          label={'Organization'}
          options={options}
          defaultValue={options[0]}
          onChange={(_, value) => {
            onOrgChange(value);
          }}
          searchField
        />
        <RangeDatePicker
          label="Date"
          dateValue={dateValue}
          onDateChange={onDateFilter}
        />
      </div>
    </div>
  );
};

export default ReportFilter;
