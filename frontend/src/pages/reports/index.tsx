import { Box, Paper, Tooltip, Typography } from '@mui/material';
import Breadcrumb from '../../components/atom/breadcrumb/Breadcrumb';
import { themeConfig } from '../../theme';
import ReportFilter from './components/Filter';
import { useEffect, useState } from 'react';
import InfiniteScrollTable, {
  TableValues,
} from '../../components/atom/table/Table';
import { OptionT } from '../project/types';
import { useQuery } from '@tanstack/react-query';
import { MeApi } from '../users/api/meApi';
// import storage from '../../utils/storage';
import { ReportsT } from './types';
import { getReportsApi } from './api/getReports';
import { convertMilliseconds } from './common/reports.helper';
import { cookies } from '../../utils/cookies';

export type UserInputT = {
  nameField: string;
  emailField: string;
  role: string;
  password: string;
};

const validateText = (value: string, searchValue: string) => {
  const regex = new RegExp(searchValue, 'i');
  return regex.test(value);
};

const ReportDashboard = () => {
  const currentDate = new Date();
  currentDate.setDate(currentDate.getDate() - 7);
  const [searchValue, setSearchValue] = useState('');
  const [filteredOrganization, setFilteredOrganization] = useState<string[]>();
  const [options, setOptions] = useState<OptionT[]>();
  // const [dropdownValue, setDropdownValue] = useState('All');
  const [dateFilter, setDateFilter] = useState<{
    startDate: string;
    endDate: string;
  }>({
    startDate: currentDate.toISOString(),
    endDate: new Date().toISOString(),
  });
  const [currentUserOrgs, setCurrentUserOrgs] = useState<string[]>([]);

  const { data: meUser } = useQuery({
    queryKey: ['meUser'],
    queryFn: async () => {
      return await MeApi();
    },
    enabled: cookies.get('token') !== undefined,
  });

  useEffect(() => {
    if (meUser) {
      const optionArr: OptionT[] = [];
      const orgIds: string[] = [];
      meUser.organizationIds.forEach((org) => {
        optionArr.push({
          label: org.name,
          id: org._id,
          value: org._id,
        });
        orgIds.push(org._id);
      });
      setCurrentUserOrgs(orgIds);
      setOptions(optionArr);
    }
  }, [meUser]);

  const fetchReports = async ({ pageParam }: { pageParam?: number }) => {
    console.log(pageParam);
    let orgIds = '';
    let selectedAll = false;
    if (filteredOrganization) {
      filteredOrganization.forEach((orgVal) => {
        if (orgVal === 'All') selectedAll = true;
      });
    }
    if (filteredOrganization && !selectedAll) {
      orgIds = filteredOrganization.reduce((acc, currentValue) => {
        return acc.length ? acc + ',' + currentValue : acc + currentValue;
      }, '');
    }
    if (
      (filteredOrganization && selectedAll) ||
      !filteredOrganization?.length
    ) {
      orgIds = currentUserOrgs.reduce((acc, currentValue) => {
        return acc.length ? acc + ',' + currentValue : acc + currentValue;
      }, '');
    }
    const response = await getReportsApi({
      orgIds,
      limit: '10',
      page: pageParam?.toString(),
      startDate: dateFilter.startDate,
      endDate: dateFilter.endDate,
    });
    if (searchValue) {
      const filteredRes = response.filter((res: ReportsT) => {
        if (validateText(res.projectName, searchValue)) {
          return res;
        }
      });
      return filteredRes;
    }
    return response;
  };

  const handleOrgChange = (value: OptionT | OptionT[] | null) => {
    if (value && !Array.isArray(value)) {
      const ids =
        value.label === 'All' ? [value.value] : [value.id ? value.id : ''];
      setFilteredOrganization(ids);
    }
  };

  const handleDateFilter = (value: { startDate: string; endDate: string }) => {
    console.log('value', value);
    setDateFilter(value);
  };

  return (
    <div>
      <div
        style={{
          paddingRight: '20px',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Breadcrumb items={[{ label: 'Reports', path: '/reports' }]} />
        </Box>
        <Typography
          component={'h1'}
          variant="h2"
          sx={{
            mt: 3.5,
            mb: 3,
            color: themeConfig.PRIMARY_MAIN_COLOR,
            fontWeight: 600,
          }}
        >
          Reports
        </Typography>
        <ReportFilter
          options={options ? options : []}
          setSearchValue={setSearchValue}
          onOrgChange={handleOrgChange}
          onDateFilter={handleDateFilter}
          dateValue={dateFilter}
        />
        {currentUserOrgs.length && (
          <InfiniteScrollTable<ReportsT>
            queryKey="reports"
            queryFn={fetchReports}
            refetchParams={[searchValue, filteredOrganization, dateFilter]}
            sx={{
              height: 'fit-content',
              maxHeight: '64.6vh',
              marginTop: '1rem',
            }}
            component={Paper}
          >
            <TableValues columname="S.No" rendercell={(_, index) => index} />
            <TableValues
              columname="Project Name"
              rendercell={(row: ReportsT | undefined) => {
                if (row) {
                  if (row.projectName.length > 15) {
                    return (
                      <div>
                        {row.projectName.slice(0, 15)}
                        <Tooltip title={row.projectName} placement="top">
                          <span>...</span>
                        </Tooltip>
                      </div>
                    );
                  } else {
                    return row.projectName;
                  }
                }
              }}
            />
            <TableValues
              columname="Organization"
              rendercell={(row: ReportsT | undefined) => {
                if (row) {
                  if (row.organization.length > 10) {
                    return (
                      <div>
                        {row.organization.slice(0, 5)}
                        <Tooltip title={row.organization} placement="top">
                          <span>...</span>
                        </Tooltip>
                      </div>
                    );
                  } else {
                    return row.organization;
                  }
                }
              }}
            />
            <TableValues
              columname="Volume Completed"
              rendercell={(row: ReportsT | undefined) =>
                row?.volumesCompleted || 0
              }
            />
            <TableValues
              columname="Total Volume"
              rendercell={(row: ReportsT | undefined) => row?.totalVolumes || 0}
            />
            <TableValues
              columname="Average TAT"
              rendercell={(row: ReportsT | undefined) => {
                if (row) {
                  const dayObj = convertMilliseconds(row.avgTAT);
                  if (
                    dayObj.days ||
                    dayObj.hours ||
                    dayObj.minutes ||
                    dayObj.seconds
                  ) {
                    return (
                      dayObj.days +
                      'd ' +
                      dayObj.hours +
                      'hr ' +
                      dayObj.minutes +
                      'min ' +
                      dayObj.seconds +
                      'sec '
                    );
                  }
                  return 0;
                }
                return 0;
              }}
            />
            <TableValues
              columname="Average Activity Time"
              rendercell={(row: ReportsT | undefined) => {
                if (row) {
                  const dayObj = convertMilliseconds(row.avgActivityTime);
                  if (
                    dayObj.days ||
                    dayObj.hours ||
                    dayObj.seconds ||
                    dayObj.hours
                  ) {
                    return dayObj.days
                      ? dayObj.days +
                          'd ' +
                          dayObj.hours +
                          'hr ' +
                          dayObj.minutes +
                          'min ' +
                          dayObj.seconds +
                          'sec '
                      : dayObj.hours +
                          'hr ' +
                          dayObj.minutes +
                          'min ' +
                          dayObj.seconds +
                          'sec';
                  }
                  return 0;
                }
                return 0;
              }}
            />
          </InfiniteScrollTable>
        )}
      </div>
    </div>
  );
};

export default ReportDashboard;
