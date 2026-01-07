//import Table from "../../components/atom/table/Table"
import React, { useCallback } from 'react';
import { Box, Menu, MenuItem, Paper, Typography } from '@mui/material';
import Input from '../../components/atom/input/Input';
import IconButton from '@mui/material/IconButton';
import { Button } from '../../components/atom/button';
import SearchIcon from '../../assets/icons/Search';
import Breadcrumb from '../../components/atom/breadcrumb/Breadcrumb';
import { useNavigate, useParams } from 'react-router-dom';
import { getCompletedFiles } from './api';
import InfiniteScrollTable, {
  TableValues,
} from '../../components/atom/table/Table';
import { themeConfig } from '../../theme';
import { format } from 'date-fns';
import { CompletedDashboard, fetchProjectsParam } from './types';
//mui icons
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PageviewIcon from '@mui/icons-material/Pageview';
import SwitchLeftIcon from '@mui/icons-material/SwitchLeft';
import { updateFileStatus } from '../review/api';
import toast from 'react-hot-toast';
import RangeDatePicker from '../../components/atom/rangeDateFilter/RangeDateFilter';

const breadcrumbItems = [
  { label: 'Projects', path: '/projects' },
  { label: 'Completed Files', path: '/projects/completed' },
];

const CompletedListPage = () => {
  const { projectId } = useParams();
  const currentDate = new Date();
  currentDate.setDate(currentDate.getDate() - 7);

  const [search, setSearch] = React.useState('');
  const [searchValue, setSearchValue] = React.useState('');
  //const [date, setDate] = React.useState<string | undefined>(undefined);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [selectedFile, setSelectedFile] =
    React.useState<CompletedDashboard | null>();
  const [dateFilter, setDateFilter] = React.useState<{
    startDate: string;
    endDate: string;
  }>({
    startDate: currentDate.toISOString(),
    endDate: new Date().toISOString(),
  });
  const [isConsumed, setIsConsumed] = React.useState<string | undefined>(
    undefined
  );
  const [sortColumnName, setSortColumnName] =
    React.useState<string>('Completed At');

  const navigate = useNavigate();

  const [sortBy, setSortBy] = React.useState({
    sort: '-completedAt',
    toggleSort: true,
  });

  const handleSortBy = (value: string) => {
    switch (value) {
      case 'Created On': {
        sortBy.toggleSort
          ? setSortBy({
              sort: 'createdAt',
              toggleSort: false,
            })
          : setSortBy({
              sort: '-createdAt',
              toggleSort: true,
            });
        setSortColumnName(value);
        break;
      }

      case 'Name': {
        sortBy.toggleSort
          ? setSortBy({
              sort: 'name',
              toggleSort: false,
            })
          : setSortBy({
              sort: '-name',
              toggleSort: true,
            });
        setSortColumnName(value);
        break;
      }

      case 'Completed At': {
        sortBy.toggleSort
          ? setSortBy({
              sort: 'completedAt',
              toggleSort: false,
            })
          : setSortBy({
              sort: '-completedAt',
              toggleSort: true,
            });
        setSortColumnName(value);
        break;
      }
    }
  };

  const fetchCompletedFiles = useCallback(
    async ({
      pageParam,
    }: fetchProjectsParam): Promise<CompletedDashboard[] | null> => {
      if (pageParam) {
        const response = await getCompletedFiles(
          projectId as string,
          10,
          pageParam || 1,
          search,
          sortBy.sort,
          dateFilter.startDate,
          dateFilter.endDate,
          isConsumed
        );
        return response;
      }
      return null;
    },
    [
      dateFilter.endDate,
      dateFilter.startDate,
      isConsumed,
      projectId,
      search,
      sortBy.sort,
    ]
  );

  const updateFile = async (
    fileInfo: { fileId: string; projectId: string },
    consumedStatus: boolean
  ) => {
    try {
      const { fileId, projectId } = fileInfo;
      await updateFileStatus(fileId, projectId, consumedStatus);
      setTimeout(() => {
        toast.success('File status changed');
      }, 1000);
    } catch (error) {
      toast.error('Unable to update file');
    }
  };

  const handleDateFilter = (value: { startDate: string; endDate: string }) => {
    setDateFilter(value);
  };

  return (
    <Box sx={{ marginTop: '-5px', paddingRight: '20px' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Breadcrumb items={breadcrumbItems} />
      </Box>
      <Box>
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
          Completed Files
        </Typography>
      </Box>
      <Box
        key="filters"
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <Input
            inputVariant="regular"
            size="small"
            sx={{ width: '25.5vw' }}
            placeholder="Search files by name"
            onChange={(event) => {
              if (event.target.value === '') {
                setSearchValue('');
              } else {
                setSearchValue(event.target.value);
              }
            }}
          />
          <Button
            variant="secondary"
            startIcon={<SearchIcon />}
            sx={{ fontWeight: 500 }}
            onClick={() => {
              setSearch(searchValue);
            }}
          >
            Search
          </Button>
        </div>
        <RangeDatePicker
          label="Date"
          dateValue={dateFilter}
          onDateChange={handleDateFilter}
        />
      </Box>
      <InfiniteScrollTable<CompletedDashboard | null>
        queryKey={'completed-files'}
        queryFn={fetchCompletedFiles}
        refetchParams={[search, sortBy, dateFilter, isConsumed]}
        refetchInterval={3000}
        sx={{
          height: 'fit-content',
          maxHeight: '64.6vh',
          marginTop: '1rem',
        }}
        component={Paper}
      >
        <TableValues
          align="center"
          columname="S.no"
          rendercell={(_, index) => (
            <Box sx={{ margin: '0.7rem 0' }}>{index}</Box>
          )}
        />
        <TableValues<CompletedDashboard>
          align="center"
          columname="Name"
          sx={{ width: '10rem' }}
          rendercell={(row) => row?.name}
        />
        <TableValues<CompletedDashboard>
          align="center"
          columname="Completed By"
          rendercell={(row) => row?.latest_status_set_by?.display_name || '-'}
        />
        <TableValues<CompletedDashboard>
          align="center"
          columname="Consumed"
          showFilter={true}
          filterValue={[
            { label: 'All', value: '_' },
            { label: 'Yes', value: 'true' },
            { label: 'No', value: 'false' },
          ]}
          handleFilter={(evt) => {
            console.log('value', evt.target.value.toString());
            if (evt.target.value === '_') {
              setIsConsumed(undefined);
            }
            if (evt.target.value === 'true') {
              setIsConsumed('yes');
            }
            if (evt.target.value === 'false') {
              setIsConsumed('no');
            }
          }}
          rendercell={(row) => (row?.isConsumed ? 'Yes' : 'No')}
        />
        <TableValues<CompletedDashboard>
          align="center"
          columname="Created On"
          sort={true}
          handleSortBy={handleSortBy}
          rendercell={(row) =>
            row?.createdAt && format(row?.createdAt, 'dd-MM-yyyy (HH:MM:SS)')
          }
          sortColumnName={sortColumnName}
        />
        <TableValues<CompletedDashboard>
          align="center"
          columname="Completed At"
          sort={true}
          handleSortBy={handleSortBy}
          rendercell={(row) =>
            row?.completedAt &&
            format(row?.completedAt, 'dd-MM-yyyy (HH:MM:SS)')
          }
          sortColumnName={sortColumnName}
        />
        <TableValues<CompletedDashboard>
          align="center"
          columname="Actions"
          rendercell={(row) => (
            <React.Fragment>
              <IconButton
                onClick={(event: React.MouseEvent<HTMLElement>) => {
                  setAnchorEl(event.currentTarget);
                  row !== undefined && setSelectedFile(row);
                }}
              >
                <MoreVertIcon />
              </IconButton>
            </React.Fragment>
          )}
        />
      </InfiniteScrollTable>
      <Menu
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem
          sx={{ display: 'flex', gap: '10px' }}
          onClick={() => {
            if (selectedFile && projectId) {
              navigate(`/${projectId}/review/completed/${selectedFile._id}`);
              return;
            }
            toast.error('File Not Available');
          }}
        >
          <PageviewIcon
            sx={{ fontSize: 18, color: themeConfig.TEXT_SECONDARY_COLOR }}
          />
          <Typography variant="body1">View</Typography>
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (selectedFile && projectId) {
              updateFile(
                { fileId: selectedFile._id, projectId },
                !selectedFile.isConsumed
              );
              setAnchorEl(null);
            }
          }}
          sx={{ display: 'flex', gap: '10px' }}
        >
          <SwitchLeftIcon
            sx={{ fontSize: 18, color: themeConfig.TEXT_SECONDARY_COLOR }}
          />
          <Typography variant="body1">Change Consumed Status</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default CompletedListPage;
