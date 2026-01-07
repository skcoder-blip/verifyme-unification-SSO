//import Table from "../../components/atom/table/Table"
import React, { useCallback } from 'react';
import { Box, Menu, MenuItem, Paper, Tooltip, Typography } from '@mui/material';
import Input from '../../components/atom/input/Input';
import { useQuery } from '@tanstack/react-query';
import IconButton from '@mui/material/IconButton';
import { Button } from '../../components/atom/button';
import SearchIcon from '../../assets/icons/Search';
import Breadcrumb from '../../components/atom/breadcrumb/Breadcrumb';
import { Link, useNavigate } from 'react-router-dom';
import { getUserDetails, getProjects } from './api';
import InfiniteScrollTable, {
  TableValues,
} from '../../components/atom/table/Table';
import ImportModal from './components/modals/ImportModal';
import MoreVertIcon from '@mui/icons-material/MoreVert';
// import DeleteIcon from '@mui/icons-material/Delete';
// import EditIcon from '@mui/icons-material/Edit';
import { themeConfig } from '../../theme';
import { format } from 'date-fns';
import { fetchProjectsParam, ProjectDashboard } from './types';
import { OptionT } from '../../types/index';
import DeleteModal from './components/modals/DeleteModal';
import SelectFilter from '../../components/atom/selectFilter/SelectFilter';
import MetadataAllocationModal from './components/modals/MetadataAllocationModal';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DeviceHubIcon from '@mui/icons-material/DeviceHub';
import CategoryIcon from '@mui/icons-material/Category';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import { ROLES } from '../../constants/';
import toast from 'react-hot-toast';
import { getMetadataAvailable } from './api/getMetadataAvailable';
import DependencyDropdownModal from './components/modals/DependencyDropdownModal';
import { getFileAllocation } from './api/getFileAllocation';

import { updateInitialPageState } from '../../store/Slice/reviewPageSelectionSlice';
import { updateToInitialState } from '../../store/Slice/reviewDocumentDetailsSlice';
import { useDispatch } from 'react-redux';
import { cookies } from '../../utils/cookies';

const breadcrumbItems = [{ label: 'Projects', path: '/projects' }];

const ProjectPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [search, setSearch] = React.useState('');
  const [searchValue, setSearchValue] = React.useState('');
  //const [date, setDate] = React.useState<string | undefined>(undefined);
  const [orgIds, setOrgIds] = React.useState<string>('');
  const [orgIdOptions, setOrgIdOptions] = React.useState<OptionT[]>([]);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [selectedProject, setSelectedProject] =
    React.useState<ProjectDashboard | null>(null);
  const [sortBy, setSortBy] = React.useState({
    sort: '-createdAt',
    toggleSort: true,
  });

  //Modal
  const [importOpen, setImportOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [metadataOpen, setMetadataOpen] = React.useState(false);
  const [dependencyDropdownOpen, setDependencyDropdownOpen] =
    React.useState(false);

  const handleDeleteModalOpen = (project: ProjectDashboard) => {
    setAnchorEl(null);
    setSelectedProject(project);
    setDeleteOpen(true);
  };

  const handleDependencyDropdownModalOpen = () =>
    setDependencyDropdownOpen(true);

  const handleDependencyDropdownModalClose = () =>
    setDependencyDropdownOpen(false);

  const handleDeleteModalClose = () => setDeleteOpen(false);

  const handleImportModalOpen = () => setImportOpen(true);
  const handleImportModalClose = () => setImportOpen(false);

  const handleMetadataModalOpen = () => setMetadataOpen(true);
  const handleMetadataModalClose = () => setMetadataOpen(false);

  const { data: availableMetadata, status: getAvailableMetadataStatus } =
    useQuery({
      queryFn: () =>
        getMetadataAvailable({ projectId: selectedProject?._id || '' }),
      queryKey: [`metadataAvailable_${selectedProject?._id}`],
      staleTime: 0,
      enabled: !!selectedProject?._id,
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
        break;
      }
    }
  };

  const fetchProjects = useCallback(
    async ({
      pageParam,
    }: fetchProjectsParam): Promise<ProjectDashboard[] | null> => {
      if (pageParam) {
        const response = await getProjects(
          10,
          pageParam || 1,
          search,
          orgIds,
          sortBy.sort
        );
        return response;
      }
      return null;
    },
    [orgIds, search, sortBy.sort]
  );

  const handleQueueClick = async (projectId: string, queueName: string) => {
    const response = await getFileAllocation({
      projectId: projectId,
      queuename: queueName,
    });
    if (response.fileId === null) {
      toast.error('No Files Available');
      return;
    } else {
      navigate(`/${projectId}/review/${queueName}/${response.fileId}`);
    }
  };

  const { data: userData, status: getUserStatus } = useQuery({
    queryFn: () => getUserDetails(),
    queryKey: ['userDetails'],
  });

  console.log(cookies.get('token'));

  React.useEffect(() => {
    if (getUserStatus === 'success') {
      const orgOptions: OptionT[] = userData.organizationIds.map((org) => ({
        label: org.name,
        id: org._id,
        value: org._id,
      }));
      orgOptions.push({
        id: '',
        label: 'All',
        value: 'all',
      });

      setOrgIdOptions(orgOptions);
    }
  }, [userData, getUserStatus]);

  React.useEffect(() => {
    dispatch(updateToInitialState({}));
    dispatch(updateInitialPageState({}));
  }, []);

  return getUserStatus === 'pending' ? (
    <div>Loading...</div>
  ) : (
    <Box sx={{ marginTop: '-5px', paddingRight: '20px' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Breadcrumb items={breadcrumbItems} />
        {userData?.role !== 'qc_analyst' && (
          <Box>
            <Button variant="secondary" onClick={handleImportModalOpen}>
              Import Project
            </Button>
            {userData?.role == 'org_admin' && (
              <Button
                sx={{ marginLeft: '8px' }}
                size="small"
                onClick={() => navigate('/projects/create')}
              >
                Create Project
              </Button>
            )}
          </Box>
        )}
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
          Projects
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
            placeholder="Search projects by name"
            onChange={(event) => {
              setSearch(event.target.value);
              if (event.target.value === '') {
                setSearchValue('');
              }
            }}
          />
          <Button
            variant="secondary"
            startIcon={<SearchIcon />}
            sx={{ fontWeight: 500 }}
            onClick={() => setSearchValue(search)}
          >
            Search
          </Button>
        </div>
        <Box>
          <SelectFilter
            sx={{
              width: '35em',
            }}
            options={orgIdOptions}
            defaultValue={[{ label: 'All', id: '', value: 'all' }]}
            label="Organization"
            onChange={(_, value) => {
              const orgIds = (value as unknown as OptionT[]).map(
                (opt) => opt.value
              );
              const orgFilterIds =
                orgIds[orgIds.length - 1] === 'all'
                  ? orgIdOptions
                      .map((opt) => opt.value)
                      .filter((value) => value !== 'all')
                      .join(',')
                  : orgIds.includes('all')
                    ? orgIds.slice(1).join(',')
                    : orgIds.join(',');

              setOrgIds(orgFilterIds);

              if (orgIds[0] === 'all' && orgIds.length > 1) {
                return (value as unknown as OptionT[]).filter(
                  (opt) => opt.value !== 'all'
                );
              }

              if (orgIds.includes('all')) {
                return [{ label: 'All', id: '', value: 'all' }];
              }

              if (
                orgIdOptions.length - 1 ===
                (value as unknown as OptionT[]).length
              ) {
                return [{ label: 'All', id: '', value: 'all' }];
              }
            }}
            searchField
            multiple
          />
        </Box>
      </Box>
      <InfiniteScrollTable<ProjectDashboard | null>
        queryKey={'projects'}
        queryFn={fetchProjects}
        refetchParams={[searchValue, orgIds, sortBy]}
        refetchInterval={5000}
        sx={{
          height: 'fit-content',
          maxHeight: '64.6vh',
          marginTop: '1rem',
        }}
        component={Paper}
      >
        <TableValues columname="S.no" rendercell={(_, index) => index} />
        <TableValues<ProjectDashboard>
          columname="Name"
          sort={true}
          handleSortBy={handleSortBy}
          rendercell={(row) => {
            if (row) {
              if (row.name.length > 15) {
                return (
                  <div>
                    {row.name.slice(0, 15)}
                    <Tooltip title={row.name} placement="top">
                      <span>...</span>
                    </Tooltip>
                  </div>
                );
              } else {
                return row.name;
              }
            }
          }}
        />
        <TableValues<ProjectDashboard>
          columname="Pending"
          rendercell={(row) => (
            <Box>
              <Link
                to={''}
                style={{
                  textDecoration: 'none',
                  color: '#000',
                  cursor: row?.fileCount.pending && userData?.role!=='org_admin' ? 'pointer' : 'not-allowed',
                }}
                onClick={() => {
                  if (row?.fileCount.pending) {
                    handleQueueClick(row._id, 'pending');
                  } else {
                    toast.error(
                      'All pending files have been picked up for review'
                    );
                  }
                }}
              >
                {row?.fileCount.pending}
              </Link>
            </Box>
          )}
        />
        <TableValues<ProjectDashboard>
          columname="In Review"
          rendercell={(row) => (
            <Box>
              <Typography
                variant="caption"
                style={{
                  textDecoration: 'none',
                  color: '#000',
                  cursor: row?.fileCount.inreview ? 'pointer' : 'not-allowed',
                }}
                onClick={() => {
                  if (userData?.role === 'qc_analyst') {
                    if (row?.fileCount.inreview) {
                      handleQueueClick(row._id, 'mark_for_review');
                    } else {
                      toast.error(
                        'All review files have been picked up for review'
                      );
                    }
                  } else {
                    console.log(userData?.role);
                    navigate(`/projects/review/${row?._id}`);
                  }
                }}
              >
                {row?.fileCount.inreview}
              </Typography>
            </Box>
          )}
        />
        <TableValues<ProjectDashboard>
          columname="Completed"
          rendercell={(row) => (
            <Box>
              <Link
                to={`/projects/completed/${row?._id}`}
                style={{
                  textDecoration: 'none',
                  color: '#000',
                  cursor:
                    userData?.role === 'qc_analyst' ? 'not-allowed' : 'pointer',
                }}
              >
                {row?.fileCount.completed}
              </Link>
            </Box>
          )}
        />
        <TableValues<ProjectDashboard>
          columname="Organization"
          rendercell={(row) => row?.organizationId.name}
        />
        <TableValues<ProjectDashboard>
          columname="Users"
          rendercell={(row) => row?.assignedUsers.length}
        />
        <TableValues<ProjectDashboard>
          columname="Live Users"
          rendercell={(row) => (row?.live_users ? row?.live_users : 0)}
        />
        <TableValues<ProjectDashboard>
          columname="Created On"
          sort={true}
          handleSortBy={handleSortBy}
          rendercell={(row) =>
            row?.createdAt && format(row?.createdAt, 'dd-MM-yyyy')
          }
        />
        <TableValues<ProjectDashboard>
          columname="Actions"
          hidden={userData?.role === ROLES.QC_ANALYST ? true : false}
          rendercell={(row) => (
            <React.Fragment>
              <IconButton
                onClick={(event: React.MouseEvent<HTMLElement>) => {
                  setAnchorEl(event.currentTarget);
                  row !== undefined && setSelectedProject(row);
                }}
              >
                <MoreVertIcon />
              </IconButton>
            </React.Fragment>
          )}
        />
      </InfiniteScrollTable>

      {userData?.role !== 'qc_analyst' && (
        <Menu
          anchorEl={anchorEl}
          keepMounted
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
        >
          <MenuItem
            onClick={() =>
              navigate(
                `/projects/update/${selectedProject?.organizationId._id}/${selectedProject?._id}`
              )
            }
            sx={{ display: 'flex', gap: '10px' }}
          >
            <EditIcon
              sx={{ fontSize: 18, color: themeConfig.TEXT_SECONDARY_COLOR }}
            />
            <Typography variant="body1">Edit</Typography>
          </MenuItem>
          <MenuItem
            disabled={userData?.role === 'org_admin' ? false : true}
            onClick={() => {
              selectedProject !== null &&
                handleDeleteModalOpen(selectedProject);
            }}
            sx={{
              display: 'flex',
              gap: '10px',
            }}
          >
            <DeleteIcon
              sx={{ fontSize: 18, color: themeConfig.TEXT_SECONDARY_COLOR }}
            />
            <Typography variant="body1">Delete</Typography>
          </MenuItem>
          <MenuItem
            onClick={() => {
              if (getAvailableMetadataStatus === 'success') {
                if (!Object.keys(availableMetadata.data).length) {
                  toast.error('No metadata found');
                } else {
                  handleMetadataModalOpen();
                  setAnchorEl(null);
                }
              }
            }}
            sx={{ display: 'flex', gap: '10px' }}
          >
            <CategoryIcon
              sx={{ fontSize: 18, color: themeConfig.TEXT_SECONDARY_COLOR }}
            />
            <Typography sx={{ marginRight: '1em' }} variant="body1">
              Doc Allocation
            </Typography>
          </MenuItem>
          <MenuItem
            onClick={() => {
              selectedProject !== null && handleDependencyDropdownModalOpen();
              setAnchorEl(null);
            }}
            sx={{ display: 'flex', gap: '10px' }}
          >
            <DeviceHubIcon
              sx={{ fontSize: 18, color: themeConfig.TEXT_SECONDARY_COLOR }}
            />
            <Typography variant="body1">
              Manage Interdependent Fields
            </Typography>
          </MenuItem>
          {
            userData?.role === ROLES.QC_LEAD && (
              <MenuItem
            onClick={() => {
              if (selectedProject !== null) {
                navigate(`/projects/pendingfiles/${selectedProject._id}`);
              }
              setAnchorEl(null);
            }}
            sx={{ display: 'flex', gap: '10px' }}
          >
            <PendingActionsIcon
              sx={{ fontSize: 18, color: themeConfig.TEXT_SECONDARY_COLOR }}
            />
            <Typography variant="body1">
              Pending Files
            </Typography>
          </MenuItem>
            )
          }
          
        </Menu>
      )}

      <ImportModal open={importOpen} handleClose={handleImportModalClose} />
      {selectedProject && (
        <MetadataAllocationModal
          open={metadataOpen}
          handleClose={handleMetadataModalClose}
          projectId={selectedProject._id}
          project={selectedProject}
        />
      )}
      {selectedProject && (
        <DeleteModal
          open={deleteOpen}
          handleClose={handleDeleteModalClose}
          project={selectedProject}
        />
      )}
      {selectedProject && (
        <DependencyDropdownModal
          projectId={selectedProject._id}
          orgId={selectedProject.organizationId._id}
          open={dependencyDropdownOpen}
          onClose={handleDependencyDropdownModalClose}
        />
      )}
    </Box>
  );
};

export default ProjectPage;
