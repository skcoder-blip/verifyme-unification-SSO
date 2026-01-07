import SelectFilter from '../../../components/atom/selectFilter/SelectFilter';
import RangeDatePicker from '../../../components/atom/rangeDateFilter/RangeDateFilter';
import React from 'react';

export type OptionsT = {
  id?: string;
  label: string;
  value: string;
};

type FilterProps = {
  projects: OptionsT[];
  docTypes: OptionsT[];
  dateValue: { startDate: string; endDate: string };
  onProjectChange: (projectId: string) => void;
  docTypeValue: string;
  onDocTypeChange: (value: string) => void;
  onDateChange: (date: { startDate: string; endDate: string }) => void;
};

const AnalyticsFilter = ({
  projects,
  docTypes,
  dateValue,
  onProjectChange,
  docTypeValue,
  onDocTypeChange,
  onDateChange,
}: FilterProps) => {
  const handleProjectChange = (
    _: React.SyntheticEvent<Element, Event>,
    value: OptionsT | OptionsT[] | null
  ) => {
    if (value && !Array.isArray(value)) {
      onProjectChange(value.id ? value.id : '');
      onDocTypeChange('');
    }
  };

  const handleDocTypeChange = (
    _: React.SyntheticEvent<Element, Event>,
    value: OptionsT | OptionsT[] | null
  ) => {
    if (value && !Array.isArray(value)) {
      onDocTypeChange(value.value);
    }
  };

  const handleDateChange = (date: { startDate: string; endDate: string }) => {
    onDateChange(date);
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
      }}
    >
      <SelectFilter
        searchField={true}
        multiple={false}
        label={'Project'}
        size="small"
        options={projects}
        onChange={handleProjectChange}
      />
      <SelectFilter
        searchField={true}
        multiple={false}
        label={'Doctypes'}
        size="small"
        value={docTypeValue}
        options={docTypes}
        onChange={handleDocTypeChange}
      />
      <RangeDatePicker
        label={'Date'}
        size="small"
        dateValue={dateValue}
        onDateChange={handleDateChange}
      />
    </div>
  );
};

export default AnalyticsFilter;
