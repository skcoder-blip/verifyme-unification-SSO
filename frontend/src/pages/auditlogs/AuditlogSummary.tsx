/* eslint-disable @typescript-eslint/no-unused-vars */
import { Paper, Typography } from '@mui/material';
import Breadcrumb from '../../components/atom/breadcrumb/Breadcrumb';
import { themeConfig } from '../../theme';
import { AuditT, OptionT } from './types';
import { useState } from 'react';
import InfiniteScrollTable, {
  TableValues,
} from '../../components/atom/table/Table';
import { UsersT } from '../users/types';
import { format } from 'date-fns';
// import storage from '../../utils/storage';
import axios from 'axios';
import toast from 'react-hot-toast';
import AuditLogsFilter from './components/AuditLogsFilter';
import { useNavigate } from 'react-router-dom';
import { getAuditLogsApi } from './api/getAuditLogs';
import { cookies } from '../../utils/cookies';

export type UserInputT = {
  nameField: string;
  emailField: string;
  role: string;
  password: string;
  showOrgEmptyError: boolean;
};

type Props = {
  options: OptionT[];
  userOptions: OptionT[];
  entityOptions: OptionT[];
  currentUserOrgs: string[];
};

const AuditLogDashboard = ({
  options,
  userOptions,
  entityOptions,
  currentUserOrgs,
}: Props) => {
  const currentDate = new Date();
  currentDate.setDate(currentDate.getDate() - 30);

  const [filteredOrganization, setFilteredOrganization] = useState<string[]>();
  const [filteredUser, setFilteredUser] = useState<string[]>([]);
  const [filteredEntity, setFilteredEntity] = useState<string[]>([]);

  const [dateFilter, setDateFilter] = useState<{
    startDate: string;
    endDate: string;
  }>({
    startDate: currentDate.toISOString(),
    endDate: new Date().toISOString(),
  });

  const navigate = useNavigate();

  const fetchAuditLogs = async ({ pageParam }: { pageParam?: number }) => {
    try {
      let orgIds = '';
      let users = '';
      let entity = '';
      let selectedAllOrg = false;
      let selectAllUser = false;
      let selectAllEntity = false;
      if (filteredOrganization) {
        filteredOrganization.forEach((orgVal) => {
          if (orgVal === 'All') selectedAllOrg = true;
        });
      }
      if (filteredUser) {
        filteredUser.forEach((userVal) => {
          if (userVal === 'All') selectAllUser = true;
        });
      }
      if (filteredEntity) {
        filteredEntity.forEach((entityVal) => {
          if (entityVal === 'All') selectAllEntity = true;
        });
      }
      if (filteredOrganization && !selectedAllOrg) {
        orgIds = filteredOrganization.reduce((acc, currentValue) => {
          return acc.length ? acc + ',' + currentValue : acc + currentValue;
        }, '');
      }
      if (filteredUser && !selectAllUser) {
        users = filteredUser.reduce((acc, currentValue) => {
          return acc.length ? acc + ',' + currentValue : acc + currentValue;
        }, '');
      }
      if (filteredEntity && !selectAllEntity) {
        entity = filteredEntity.reduce((acc, currentValue) => {
          return acc.length ? acc + ',' + currentValue : acc + currentValue;
        }, '');
      }

      if (
        (filteredOrganization && selectedAllOrg) ||
        !filteredOrganization?.length
      ) {
        if (currentUserOrgs.length > 0) {
          orgIds = currentUserOrgs.reduce((acc, currentValue) => {
            return acc.length ? acc + ',' + currentValue : acc + currentValue;
          }, '');
        }
      }

      if ((filteredUser && selectAllUser) || !filteredUser.length) {
        users = userOptions.reduce((acc, currentValue) => {
          return acc.length
            ? acc + ',' + currentValue.label
            : acc + currentValue.label;
        }, '');
      }

      if ((filteredEntity && selectAllEntity) || !filteredEntity.length) {
        entity = entityOptions.reduce((acc, currentValue) => {
          return acc.length
            ? acc + ',' + currentValue.label
            : acc + currentValue.label;
        }, '');
      }

      const res = await getAuditLogsApi({
        pageNumber: pageParam || 1,
        orgIds,
        user: users,
        entity,
        limit: 10,
        startDate: dateFilter.startDate,
        endDate: dateFilter.endDate,
      });
      return res;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          toast.error('Authentication failed, redirecting to login page');
          setTimeout(() => {
            navigate('/login');
            // storage.clearToken();
            cookies.remove('token');
          }, 3000);
        }
      }
      console.log(error);
    }
  };

  const handleOrgChange = (value: OptionT | OptionT[] | null) => {
    if (value && Array.isArray(value)) {
      const ids = value.map((val) => {
        if (val.label === 'All') return val.label;
        return val.id ? val.id : '';
      });
      setFilteredOrganization(ids);
    }
  };

  const handleUserChange = (value: OptionT | OptionT[] | null) => {
    if (value && Array.isArray(value)) {
      const users = value.map((val) => {
        return val.label;
      });
      setFilteredUser(users);
    }
  };

  const handleEntityChange = (value: OptionT | OptionT[] | null) => {
    if (value && Array.isArray(value)) {
      const entity = value.map((val) => {
        return val.label;
      });
      setFilteredEntity(entity);
    }
  };

  const handleDateFilter = (date: { startDate: string; endDate: string }) => {
    // Convert the dates to strings
    setDateFilter({
      startDate: date.startDate,
      endDate: date.endDate,
    });
  };

  return (
    <div>
      <div
        style={{
          paddingRight: '20px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Breadcrumb items={[{ label: 'Audit Logs', path: '/auditlogs' }]} />
        </div>
        <Typography
          component={'h1'}
          variant="h2"
          sx={{
            mt: 3,
            mb: 3,
            color: themeConfig.PRIMARY_MAIN_COLOR,
            fontWeight: 600,
          }}
        >
          Audit Logs
        </Typography>
        <AuditLogsFilter
          options={options}
          userOptions={userOptions}
          entityOptions={entityOptions}
          onOrgChange={handleOrgChange}
          onUserChange={handleUserChange}
          onEntityChange={handleEntityChange}
          dateValue={dateFilter}
          onDateChange={handleDateFilter}
        />
        <InfiniteScrollTable<UsersT>
            queryKey="users"
            queryFn={fetchAuditLogs}
            refetchParams={[
              filteredOrganization,
              filteredUser,
              filteredEntity,
              dateFilter,
            ]}
            sx={{
              height: 'fit-content',
              maxHeight: '64.6vh',
              marginTop: '1rem',
            }}
            component={Paper}
          >
            <TableValues columname="S.No" rendercell={(_, index) => index} />
            <TableValues
              columname="Time"
              sx={{
                width: '13rem',
              }}
              rendercell={(row: AuditT | undefined, _) => {
                if (row && row.timestamp) {
                  console.log('date', row.timestamp);
                  return format(new Date(row.timestamp), 'MMM d, yyy p');
                }
                return '';
              }}
            />
            <TableValues
              columname="Entity"
              rendercell={(row: AuditT | undefined, _) => row?.entityType || ''}
            />
            <TableValues
              columname="Action"
              rendercell={(row: AuditT | undefined, _) => row?.actionType || ''}
            />
            <TableValues
              columname="Performed by"
              sx={{
                width: '10rem',
              }}
              rendercell={(row: AuditT | undefined, _) =>
                row?.user?.display_name || ''
              }
            />
            <TableValues
              columname="Organization"
              rendercell={(row: AuditT | undefined, _) =>
                row?.organizationIds?.[0]?.name || '-'
              }
            />
            <TableValues
              columname="Details"
              rendercell={(row: AuditT | undefined, _) =>
                row?.meta?.description || ''
              }
            />
          </InfiniteScrollTable>
      </div>
    </div>
  );
};

export default AuditLogDashboard;
