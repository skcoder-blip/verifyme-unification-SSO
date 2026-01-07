//import Table from "../../components/atom/table/Table"
import React, { useCallback } from 'react';
import { Box, Menu, MenuItem, Paper, Typography } from '@mui/material';
import Input from '../../components/atom/input/Input';
import IconButton from '@mui/material/IconButton';
import { Button } from '../../components/atom/button';
import SearchIcon from '../../assets/icons/Search';
import Breadcrumb from '../../components/atom/breadcrumb/Breadcrumb';
import { useNavigate, useParams } from 'react-router-dom';
import { getReviewFiles } from './api';
import InfiniteScrollTable, {
  TableValues,
} from '../../components/atom/table/Table';
import { themeConfig } from '../../theme';
import { format } from 'date-fns';
import { ReviewDashboard, fetchProjectsParam } from './types';
//mui icons
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PageviewIcon from '@mui/icons-material/Pageview';
import DriveFileMoveIcon from '@mui/icons-material/DriveFileMove';
import RangeDatePicker from '../../components/atom/rangeDateFilter/RangeDateFilter';
import { updateFileQueueStatus } from './api/updateFileQueueStatus';
import toast from 'react-hot-toast';
import { getFileForView } from './api/getFileForView';

const breadcrumbItems = [
  { label: 'Projects', path: '/projects' },
  { label: 'Review Files', path: '/projects/review/:projectId' },
];

const ReviewListPage = () => {
  const { projectId } = useParams();
  const currentDate = new Date();
  currentDate.setDate(currentDate.getDate() - 7);

  const [search, setSearch] = React.useState('');
  const [searchValue, setSearchValue] = React.useState('');
  //const [date, setDate] = React.useState<string | undefined>(undefined);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [dateFilter, setDateFilter] = React.useState<{
    startDate: string;
    endDate: string;
  }>({
    startDate: currentDate.toISOString(),
    endDate: new Date().toISOString(),
  });
  const [selectedFileId, setSelectedFileId] = React.useState<
    string | undefined
  >('');

  const navigate = useNavigate();

  const fetchReviewFiles = useCallback(
    async ({
      pageParam,
    }: fetchProjectsParam): Promise<ReviewDashboard[] | null> => {
      if (pageParam) {
        const response = await getReviewFiles(
          projectId as string,
          10,
          pageParam || 1,
          search,
          dateFilter.startDate,
          dateFilter.endDate
        );
        return response;
      }
      return null;
    },
    [dateFilter.endDate, dateFilter.startDate, projectId, search]
  );
  const handleDateFilter = (value: { startDate: string; endDate: string }) => {
    setDateFilter(value);
  };

  const handleMoveToPending = () => {
    if (projectId === undefined && selectedFileId === undefined) {
      toast.error('Error in update file status');
      return;
    }

    updateFileQueueStatus({
      projectId: projectId as string,
      data: {
        fileIds: [selectedFileId as string],
        fromStatus: 'mark_for_review',
        toStatus: 'pending',
      },
    })
      .then(() => {
        toast.success('File status updated successfully');
      })
      .catch(() => {
        toast.error('Error in update file status');
      });
  };

  const handleView = () => {
    if (projectId === undefined && selectedFileId === undefined) {
      toast.error('Error in update file status');
      return;
    }

    getFileForView({
      projectId: projectId as string,
      fileId: selectedFileId as string,
    })
      .then((data) => {
        if (!data.data) {
          toast.error('The file is being viewed by someone.');
          return;
        }
        navigate(`/${projectId}/review/mark_for_review/${selectedFileId}`);
      })
      .catch(() => {
        toast.error('Error in view file');
      });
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
          Review Files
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
            onClick={() => setSearch(searchValue)}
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
      <InfiniteScrollTable<ReviewDashboard | null>
        queryKey={'completed-files'}
        queryFn={fetchReviewFiles}
        refetchParams={[search, dateFilter]}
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
        <TableValues<ReviewDashboard>
          align="center"
          columname="Name"
          sx={{ width: '10rem' }}
          rendercell={(row) => row?.name}
        />
        <TableValues<ReviewDashboard>
          align="center"
          columname="Reviewed By"
          rendercell={(row) => row?.latest_status_set_by?.display_name || '-'}
        />
        <TableValues<ReviewDashboard>
          align="center"
          columname="Reviewed At"
          rendercell={(row) =>
            row?.completedAt && format(row?.completedAt, 'dd-MM-yyyy')
          }
        />
        <TableValues<ReviewDashboard>
          align="center"
          columname="Actions"
          rendercell={(row) => (
            <React.Fragment>
              <IconButton
                onClick={(event: React.MouseEvent<HTMLElement>) => {
                  setAnchorEl(event.currentTarget);
                  setSelectedFileId(row?._id);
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
          onClick={() => handleView()}
          sx={{ display: 'flex', gap: '10px' }}
        >
          <PageviewIcon
            sx={{ fontSize: 18, color: themeConfig.TEXT_SECONDARY_COLOR }}
          />
          <Typography variant="body1">View</Typography>
        </MenuItem>
        <MenuItem
          onClick={() => handleMoveToPending()}
          sx={{ display: 'flex', gap: '10px' }}
        >
          <DriveFileMoveIcon
            sx={{ fontSize: 18, color: themeConfig.TEXT_SECONDARY_COLOR }}
          />
          <Typography variant="body1">Move To Pending</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default ReviewListPage;
