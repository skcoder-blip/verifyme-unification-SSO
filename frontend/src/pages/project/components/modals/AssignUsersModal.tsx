import React from 'react';
import {
  styled,
  Box,
  Typography,
  Paper,
  Modal,
  InputAdornment,
  Checkbox,
} from '@mui/material';
// import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import SearchIcon from '@mui/icons-material/Search';
import InfiniteScrollTable, {
  TableValues,
} from '../../../../components/atom/table/Table';
import { getUserApi } from '../../../users/api/getUserApi';
import { themeConfig } from '../../../../theme';
import Input from '../../../../components/atom/input/Input';
import { UsersT } from '../../../users/types';
import { Button } from '../../../../components/atom/button';

const StyledModal = styled(Modal)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '& .MuiBackdrop-root': {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
}));

export const ROLES_MAP = {
  org_admin: 'Org Admin',
  qc_analyst: 'Qc Analyst',
  qc_lead: 'Qc Lead',
};

interface AssignUsersModalProps {
  handleClose: () => void;
  open: boolean;
  orgId: string;
  onAssign?: (selectedUsers: UsersT[]) => void;
  assignedUsers: UsersT[];
  setAssignedUsers: React.Dispatch<React.SetStateAction<UsersT[]>>;
}

const AssignUsersModal: React.FC<AssignUsersModalProps> = ({
  handleClose,
  open,
  orgId,
  onAssign,
  assignedUsers,
  setAssignedUsers,
}) => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedUsers, setSelectedUsers] =
    React.useState<UsersT[]>(assignedUsers);

  const fetchUsers = async ({ pageParam }: { pageParam?: number }) => {
    const response = await getUserApi({
      limit: 10,
      pageNumber: pageParam || 1,
      orgIds: orgId,
      searchQuery,
    });
    let userArray: UsersT[] = [];
    response.sort((a: UsersT, b: UsersT) => {
      if (a.display_name < b.display_name) {
        return -1;
      }
      if (a.display_name > b.display_name) {
        return 1;
      }
      return 0;
    });
    if (selectedUsers.length && response.length) {
      selectedUsers.sort((a: UsersT, b: UsersT) => {
        if (a.display_name < b.display_name) {
          return -1;
        }
        if (a.display_name > b.display_name) {
          return 1;
        }
        return 0;
      });
      const selectedUserIds = selectedUsers.map((user) => user._id);
      const remainingUsers = response.filter(
        (user: UsersT) => !selectedUserIds.includes(user._id)
      );
      userArray = [...selectedUsers, ...remainingUsers];
    }
    if (searchQuery) {
      userArray = userArray.filter((user) =>
        user.display_name.includes(searchQuery)
      );
    }
    return userArray.length ? userArray : response;
  };

  const handleAssignUsers = () => {
    if (onAssign) {
      setAssignedUsers(selectedUsers);
      onAssign(selectedUsers);
    }
    handleClose();
  };

  React.useEffect(() => {
    setSelectedUsers(assignedUsers);
  }, [assignedUsers]);

  return (
    <StyledModal open={open} onClose={handleClose}>
      <Box
        sx={{
          width: '700px',
          background: themeConfig.WHITE_COLOR,
          borderRadius: '3px',
        }}
      >
        <Box
          sx={{
            padding: '1em',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <Typography
              component={'h1'}
              variant="h2"
              sx={{
                mt: 1,
                mb: 2,
                color: themeConfig.PRIMARY_MAIN_COLOR,
                fontWeight: 600,
              }}
            >
              {`Assign Users`}
            </Typography>
          </Box>
          <Input
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <SearchIcon
                    sx={{
                      color: themeConfig.PRIMARY_MAIN_COLOR,
                    }}
                  />
                </InputAdornment>
              ),
            }}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Users"
            size="small"
          />
          <InfiniteScrollTable<UsersT>
            queryKey={'users'}
            queryFn={fetchUsers}
            refetchParams={[searchQuery, selectedUsers]}
            sx={{
              //height: 'fit-content',
              maxHeight: '15rem',
              marginTop: '2rem',
              paddingRight: '1em',
            }}
            component={Paper}
          >
            <TableValues<UsersT>
              align="center"
              columname="Check"
              rendercell={(row) => (
                <React.Fragment>
                  <Checkbox
                    icon={<CheckBoxOutlineBlankIcon fontSize="inherit" />}
                    checkedIcon={<CheckBoxIcon fontSize="inherit" />}
                    checked={(selectedUsers as UsersT[]).some(
                      (selected) => selected._id === row?._id
                    )}
                    onClick={() => {
                      if ((row as UsersT) && row !== undefined) {
                        setSelectedUsers((prevState) => {
                          const updatedUsers = [...prevState];
                          const userIndex = updatedUsers.findIndex(
                            (user) => user._id === row._id
                          );

                          if (userIndex === -1) {
                            updatedUsers.push(row);
                          } else {
                            updatedUsers.splice(userIndex, 1);
                          }
                          return updatedUsers;
                        });
                      }
                    }}
                    style={{ marginRight: 8 }}
                  />
                </React.Fragment>
              )}
            />
            <TableValues<UsersT>
              align="center"
              columname="Users"
              rendercell={(row) => {
                if (row) {
                  const displayName = row.display_name.split(' ');
                  for (let i = 0; i < displayName.length; i++) {
                    const name = displayName[i];
                    return <>{name[0].toUpperCase() + name.slice(1)}</>;
                  }
                }
                return '';
              }}
            />
            <TableValues<UsersT>
              align="center"
              columname="Role"
              rendercell={(row) => {
                if (row && row.role !== 'superadmin') {
                  return <React.Fragment>{ROLES_MAP[row.role]}</React.Fragment>;
                }
              }}
            />
          </InfiniteScrollTable>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              marginTop: '1em',
            }}
          >
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAssignUsers}
              sx={{ marginLeft: '5px' }}
            >
              Assign
            </Button>
          </Box>
        </Box>
      </Box>
    </StyledModal>
  );
};

export default AssignUsersModal;
