import {
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Tooltip,
  Typography,
} from '@mui/material';
import Breadcrumb from '../../components/atom/breadcrumb/Breadcrumb';
import { themeConfig } from '../../theme';
import UserFilter from './components/UserFilter';
import { Button } from '../../components/atom/button';
import CreateUserDialog, { OptionsT, updateUserT } from './Dialog/CreateUser';
import React, { MouseEvent, useState } from 'react';
import { getUserApi } from './api/getUserApi';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AddIcon from '@mui/icons-material/Add';
import InfiniteScrollTable, {
  TableValues,
} from '../../components/atom/table/Table';
import { OrganizationT, UsersT } from './types';
import ResetPasswordDialog from './Dialog/ResetPassword';
import DeleteUserDialog from './Dialog/DeleteUserDialog';
import { format } from 'date-fns';
// import storage from '../../utils/storage';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import GppMaybeIcon from '@mui/icons-material/GppMaybe';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { cookies } from '../../utils/cookies';

export type UserInputT = {
  nameField: string;
  emailField: string;
  role: string;
  password: string;
  showOrgEmptyError: boolean;
};

const GetIcon = (iconName: string): JSX.Element => {
  const icons: { [key: string]: JSX.Element } = {
    edit: <EditIcon fontSize="small" sx={{ marginRight: '5px' }} />,
    reset_password: (
      <RestartAltIcon fontSize="small" sx={{ marginRight: '5px' }} />
    ),
    delete: <DeleteIcon fontSize="small" sx={{ marginRight: '5px' }} />,
  };

  return icons[iconName];
};

type Props = {
  options: OptionsT[];
  currentUser: UsersT | null;
  currentUserOrgs: string[];
};

const UserDashboardMemo = React.memo(function UserDashboard({
  options,
  currentUser,
  currentUserOrgs,
}: Props) {
  const [open, setOpen] = useState(false);
  const [userInfoOnAction, setUserInfoOnAction] = useState({
    openResetDialog: false,
    openDeleteDialog: false,
    userId: '',
    orgId: '',
  });
  const [searchValue, setSearchValue] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [userData, setUserData] = useState<updateUserT | null>(null);
  const [filteredOrganization, setFilteredOrganization] = useState<string[]>();
  const [records, setRecords] = useState<UsersT>();
  const [dropdownValue, setDropdownValue] = useState('All');
  const [sortBy, setSortBy] = useState({
    sort: '-createdAt',
    toggelSort: true,
  });
  const [dateFilter, setDateFilter] = useState<{
    startDate: string | undefined;
    endDate: string | undefined;
  }>({
    startDate: undefined,
    endDate: undefined,
  });

  const navigate = useNavigate();

  const DropdownList = [
    { label: 'Edit User', value: 'edit' },
    { label: 'Reset Password', value: 'reset_password' },
    { label: 'Delete', value: 'delete' },
  ];

  const roleDisplayMap: Record<string, string> = {
    org_admin: 'Organization Admin',
    qc_lead: 'QC Lead',
    qc_analyst: 'QC Analyst',
  };

  const fetchUsers = async ({ pageParam }: { pageParam?: number }) => {
    try {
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
        if (currentUserOrgs.length > 0) {
          orgIds = currentUserOrgs.reduce((acc, currentValue) => {
            return acc.length ? acc + ',' + currentValue : acc + currentValue;
          }, '');
        }
      }
      const response = await getUserApi({
        limit: 10,
        pageNumber: pageParam || 1,
        orgIds,
        sortBy: sortBy.sort,
        searchQuery: searchValue,
        isEmailVerified:
          dropdownValue === 'All'
            ? undefined
            : dropdownValue === 'Verified'
              ? true
              : false,
        startDate: dateFilter.startDate,
        endDate: dateFilter.endDate,
      });
      const filteredRes = response.filter(
        (user: UsersT) => user.role !== currentUser?.role
      );
      return filteredRes;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          toast.error('Authentication failed, redirecting to login page');
          setTimeout(() => {
            navigate('/login');
            cookies.get('token');
            // storage.clearToken();
          }, 3000);
        }
      }
    }
  };

  const handleOrgChange = (value: OptionsT | OptionsT[] | null) => {
    if (value && Array.isArray(value)) {
      const ids = value.map((val) => {
        if (val.label === 'All') return val.label;
        return val.id ? val.id : '';
      });
      setFilteredOrganization(ids);
    }
  };

  const handleActions = (
    evt: MouseEvent<HTMLLIElement, MouseEvent<Element, MouseEvent>>
  ) => {
    const { value } = evt.currentTarget.dataset;
    switch (value) {
      case 'edit': {
        if (records) {
          const userDetails = {
            _id: records._id,
            name: records.display_name,
            email: records.email,
            role: records.role,
            orgIds: records.organizationIds.map((org) => {
              return {
                label: org.name,
                id: org._id,
                value: org._id,
              };
            }),
            isUpdate: true,
          };
          setUserData(userDetails);
          setOpen(true);
        }
        break;
      }
      case 'reset_password': {
        if (records) {
          setUserInfoOnAction({
            openResetDialog: true,
            openDeleteDialog: false,
            userId: records._id,
            orgId: records.organizationIds[0]._id,
          });
        }
        break;
      }
      case 'delete': {
        if (records) {
          setUserInfoOnAction({
            openResetDialog: false,
            openDeleteDialog: true,
            userId: records._id,
            orgId: records.organizationIds[0]._id,
          });
        }
        break;
      }
    }
  };

  const showOrgsTooltip = (orgs: OrganizationT[], currentOrgId: string) => {
    const orgNames: string[] = [];
    orgs.forEach((org) => {
      if (org._id !== currentOrgId) {
        orgNames.push(org.name);
      }
    });
    return orgNames.join('\n');
  };

  const handleDateFilter = (date: string) => {
    const currentDay = new Date(date);
    const nextDay = new Date(currentDay);
    nextDay.setDate(currentDay.getDate() + 1);

    // Convert the dates to strings
    const currentDayString = currentDay.toISOString();
    const nextDayString = nextDay.toISOString();

    setDateFilter({
      startDate: currentDayString,
      endDate: nextDayString,
    });
  };

  const handleDropdownChange = (value: string) => {
    setDropdownValue(value);
  };

  const handleSortBy = (value: string) => {
    switch (value) {
      case 'Created On': {
        sortBy.toggelSort
          ? setSortBy({
              sort: 'createdAt',
              toggelSort: false,
            })
          : setSortBy({
              sort: '-createdAt',
              toggelSort: true,
            });
        break;
      }
    }
  };

  return (
    <div>
      <div
        style={{
          marginTop: '-5px',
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
          <Breadcrumb items={[{ label: 'Users', path: '/users' }]} />
          {currentUser?.role !== 'qc_lead' && (
            <Button
              variant="primary"
              onClick={() => {
                setOpen(true);
                setUserData(null);
              }}
            >
              Create User
            </Button>
          )}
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
          Users
        </Typography>
        <UserFilter
          filterEmailVerified={dropdownValue}
          menuItem={['All', 'Verified', 'Pending']}
          onChangeInput={handleDropdownChange}
          options={options ? options : []}
          setSearchValue={setSearchValue}
          onOrgChange={handleOrgChange}
          onDateFilter={handleDateFilter}
        />
        <InfiniteScrollTable<UsersT>
              queryKey="users"
              queryFn={fetchUsers}
              refetchInterval={3000}
              refetchParams={[
                searchValue,
                filteredOrganization,
                dateFilter,
                dropdownValue,
                sortBy,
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
              columname="Name"
              rendercell={(row: UsersT | undefined) => {
                if (row && row.display_name) {
                  const displayName = row.display_name.split(' ');
                  if (displayName.length > 1) {
                    return (
                      displayName[0][0].toUpperCase() +
                      displayName[0].slice(1) +
                      ' ' +
                      displayName[1][0].toUpperCase() +
                      displayName[1].slice(1)
                    );
                  }
                  return (
                    displayName[0][0].toUpperCase() + displayName[0].slice(1)
                  );
                }
                return '';
              }}
            />
            <TableValues
              columname="Email"
              rendercell={(row: UsersT | undefined) => row?.email || '-'}
            />
            <TableValues
              columname="Email Verification"
              rendercell={(row: UsersT | undefined) =>
                row?.isEmailVerified ? (
                  <Tooltip title="verified" placement="right">
                    <VerifiedUserIcon
                      fontSize="small"
                      style={{ color: themeConfig.VALIDATION_MAIN_COLOR }}
                    />
                  </Tooltip>
                ) : (
                  <Tooltip title="pending" placement="right">
                    <GppMaybeIcon
                      fontSize="small"
                      style={{ color: themeConfig.VALIDATION_SECONDARY_COLOR }}
                    />
                  </Tooltip>
                )
              }
            />
            <TableValues
              columname="Role"
              rendercell={(row: UsersT | undefined) => {
                if (row) {
                  return roleDisplayMap[row.role];
                }
                return '';
              }}
            />
            <TableValues
              columname="Organizations"
              rendercell={(row: UsersT | undefined) => {
                if (row && row.organizationIds?.length) {
                  return (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      {row.organizationIds[0].name}
                      {row.organizationIds.length > 1 && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            cursor: 'pointer',
                          }}
                          onMouseEnter={() => setShowTooltip(true)}
                          onMouseLeave={() => setShowTooltip(false)}
                        >
                          <Tooltip
                            title={
                              showTooltip ? (
                                <div
                                  style={{
                                    whiteSpace: 'pre-line',
                                  }}
                                >
                                  {showOrgsTooltip(
                                    row.organizationIds,
                                    row.organizationIds[0]._id
                                  )}
                                </div>
                              ) : (
                                ''
                              )
                            }
                          >
                            <AddIcon
                              sx={{
                                fontSize: '1em',
                              }}
                            />
                          </Tooltip>
                          {
                            <span style={{ fontSize: '.875em' }}>
                              {row.organizationIds.length - 1}
                            </span>
                          }
                        </div>
                      )}
                    </div>
                  );
                }
                return '';
              }}
            />
            <TableValues
              columname="Created On"
              sort={true}
              handleSortBy={handleSortBy}
              rendercell={(row: UsersT | undefined) => {
                if (row) {
                  return format(new Date(row.createdAt), 'MMM d, yyy p');
                }
                return '';
              }}
            />
            {currentUser?.role !== 'qc_lead' ? (
              <TableValues
                columname="Actions"
                rendercell={(row: UsersT | undefined) => (
                  <>
                    <IconButton
                      onClick={(evt) => {
                        setRecords(row);
                        setShowMenu(!showMenu);
                        setAnchorEl(evt.currentTarget);
                      }}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </>
                )}
              />
            ) : (
              <TableValues columname="" rendercell={() => <></>} />
            )}
          </InfiniteScrollTable>
      </div>
      {currentUser?.role !== 'qc_lead' && (
        <Menu
          open={Boolean(anchorEl)}
          keepMounted
          onClose={() => {
            setAnchorEl(null);
            setShowMenu(false);
          }}
          anchorEl={anchorEl}
        >
          {DropdownList.map((dropdown) => (
            <MenuItem
              disabled={
                currentUser?.role === 'superadmin' &&
                records?.role !== 'org_admin'
                  ? true
                  : dropdown.value !== 'reset_password'
                    ? false
                    : records && records.isEmailVerified
                      ? false
                      : true
              }
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onClick={(evt: any) => {
                setAnchorEl(null);
                handleActions(evt);
              }}
              key={dropdown.value}
              data-value={dropdown.value}
            >
              {GetIcon(dropdown.value)}
              {dropdown.label}
            </MenuItem>
          ))}
        </Menu>
      )}
      <CreateUserDialog
        userDetails={userData}
        open={open}
        currentUser={currentUser}
        options={options ? options : []}
        onClose={() => setOpen(false)}
        title={userData ? 'Update User' : 'Create User'}
      />
      <ResetPasswordDialog
        open={userInfoOnAction.openResetDialog}
        onClose={() =>
          setUserInfoOnAction({
            openResetDialog: false,
            openDeleteDialog: false,
            userId: '',
            orgId: '',
          })
        }
        userId={userInfoOnAction.userId}
        orgId={userInfoOnAction.orgId}
      />
      <DeleteUserDialog
        open={userInfoOnAction.openDeleteDialog}
        onClose={() =>
          setUserInfoOnAction({
            openResetDialog: false,
            openDeleteDialog: false,
            userId: '',
            orgId: '',
          })
        }
        userId={userInfoOnAction.userId}
        orgId={userInfoOnAction.orgId}
      />
    </div>
  );
});

export default UserDashboardMemo;
