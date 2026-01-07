import RangeDatePicker from '../../../components/atom/rangeDateFilter/RangeDateFilter';
import SelectFilter from '../../../components/atom/selectFilter/SelectFilter';

export type OptionsT = {
  id?: string;
  label: string;
  value: string;
};

type FilterProps = {
  options: OptionsT[];
  userOptions: OptionsT[];
  entityOptions: OptionsT[];
  onOrgChange: (value: OptionsT | OptionsT[] | null) => void;
  onUserChange: (value: OptionsT | OptionsT[] | null) => void;
  onEntityChange: (value: OptionsT | OptionsT[] | null) => void;
  dateValue: { startDate: string; endDate: string };
  onDateChange: (date: { startDate: string; endDate: string }) => void;
};

const AuditLogsFilter = ({
  options,
  userOptions,
  entityOptions,
  onOrgChange,
  onUserChange,
  onEntityChange,
  dateValue,
  onDateChange,
}: FilterProps) => {
  options = [...options, { label: 'All', id: '', value: 'All' }];
  userOptions = [...userOptions, { label: 'All', id: '', value: 'All' }];
  entityOptions = [...entityOptions, { label: 'All', id: '', value: 'All' }];
  const handleDateChange = (date: { startDate: string; endDate: string }) => {
    onDateChange(date);
  };

  return (
    <div
      style={{
        // width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '10px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <SelectFilter
          label={'User'}
          multiple={true}
          sx={{
            width: '18rem',
          }}
          options={userOptions}
          searchField
          onChange={(_, value) => {
            if (
              Array.isArray(value) &&
              value.length &&
              value[value.length - 1].value !== 'All'
            ) {
              const expectAll = value.filter((val) => val.value !== 'All');
              onUserChange(expectAll);
              return expectAll;
            }
            onUserChange([{ id: '', label: 'All', value: 'All' }]);
            return [{ id: '', label: 'All', value: 'All' }];
          }}
          defaultValue={[{ id: '', value: 'All', label: 'All' }]}
        />
        <SelectFilter
          label={'Entity'}
          multiple={true}
          sx={{
            width: '18rem',
          }}
          options={entityOptions}
          searchField
          onChange={(_, value) => {
            if (
              Array.isArray(value) &&
              value.length &&
              value[value.length - 1].value !== 'All'
            ) {
              const expectAll = value.filter((val) => val.value !== 'All');
              onEntityChange(expectAll);
              return expectAll;
            }
            onEntityChange([{ id: '', label: 'All', value: 'All' }]);
            return [{ id: '', label: 'All', value: 'All' }];
          }}
          defaultValue={[{ id: '', value: 'All', label: 'All' }]}
        />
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
          options={options}
          sx={{
            width: '25rem',
          }}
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
        <RangeDatePicker
          label={'Date'}
          size="small"
          dateValue={dateValue}
          onDateChange={handleDateChange}
        />
      </div>
    </div>
  );
};

export default AuditLogsFilter;
