import React from 'react';
import Breadcrumb from '../../components/atom/breadcrumb/Breadcrumb';
import {
  Box,
  InputLabel,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  styled,
  IconButton,
  Grid,
} from '@mui/material';
import Input from '../../components/atom/input/Input';
import { Form } from '../../components/molecules/Form';
import Description from '../../components/atom/description/Description';
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined';
import CloseIcon from '@mui/icons-material/Close';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../components/atom/button';
import { themeConfig } from '../../theme';
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import {
  CreateProjectRequestErrorT,
  CreateProjectRequestT,
  CreateProjectResponseT,
  ProjectSchemaT,
  OptionT,
  ProjectSchema,
} from './types';
import {
  createProject,
  getProject,
  getUserDetails,
  updateProject,
} from './api';
import toast from 'react-hot-toast';
import AssignUsersModal, {
  ROLES_MAP,
} from './components/modals/AssignUsersModal';
import { UsersT } from '../users/types';
import SelectFilter from '../../components/atom/selectFilter/SelectFilter';
import DocumentType from './components/DocumentType';
import ProjectSaveAlertModal from './components/modals/ProjectSaveAlertModal';
import { useForm } from 'react-hook-form';
import { getAllDocumentType } from './api/getAllDocumentType';
import { AxiosError } from 'axios';
import queryClient from '../../lib/queryClient';
import AlertModal from './components/modals/AlertModal';

const breadcrumbItems = [
  { label: 'Projects', path: '/projects' },
  { label: 'Project Configuration', path: '/projects/create' },
];

const StyledInputLabel = styled(InputLabel)(({ theme }) => ({
  color: theme.palette.text.primary,
  fontFamily: theme.typography.fontFamily,
  fontWeight: '500',
  margin: '5px 0',
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&.MuiTableRow-root:hover': {
    backgroundColor: theme.palette.grey.A400,
  },
}));

const ProjectConfiguration = () => {
  const { projectId, organizationId } = useParams();
  const { pathname } = useLocation();

  const [screenType, setScreenType] = React.useState<
    'update' | 'create' | null
  >(null);
  const [assignedUsers, setAssignedUsers] = React.useState<UsersT[]>([]);
  const [orgIdOptions, setOrgIdOptions] = React.useState<OptionT[]>([]);
  const [documentTypeOptions, setDocumenTypeOptions] = React.useState<
    OptionT[]
  >([]);
  const [openAssignModal, setOpenAssignModal] = React.useState(false);
  const [input, setInput] = React.useState<CreateProjectRequestT>({
    name: '',
    description: '',
    organizationId: '',
    assignedUsers: [],
    projectConfiguration: [],
  });
  const [defaultDocumentIds, setDefaultDocumentIds] = React.useState<string[]>(
    []
  );
  const [initialFormValues, setInitialFormValues] = React.useState<string>(
    JSON.stringify(input)
  );

  const [formModified, setFormModified] = React.useState<boolean>(false);
  const [alertOpen, setAlertOpen] = React.useState(false);
  const [saveAlert, setSaveAlert] = React.useState(false);

  const handleAlertModalOpen = () => {
    setAlertOpen(true);
  };
  const handleAlertModalClose = () => {
    setAlertOpen(false);
  };

  const handleAssignUsersModalClose = () => {
    setOpenAssignModal(false);
  };

  const handleAssignUsersModalOpen = () => {
    if (!input.organizationId) {
      toast.error('Please select an organization');
    }

    input.organizationId.length && setOpenAssignModal(true);
  };

  const handleSaveAlertModalOpen = () => {
    setSaveAlert(true);
  };
  const handleSaveAlertModalClose = () => {
    setSaveAlert(false);
  };

  const checkIfFormModified = () => {
    const isModified = initialFormValues !== JSON.stringify(input);
    setFormModified(isModified);
  };

  const { data: userData, status: getUserStatus } = useQuery({
    queryFn: () => getUserDetails(),
    queryKey: ['userDetails'],
  });

  const { data: projectData, status: getProjectStatus } = useQuery({
    queryFn: () =>
      getProject({
        projectId: projectId || '',
        organizationId: organizationId || '',
      }),
    queryKey: [`projectDetails_${projectId}`],
    enabled: screenType === 'update',
    staleTime: 0,
  });

  const { data: documentTypeData, status: getDocumentTypeStatus } = useQuery({
    queryFn: getAllDocumentType,
    queryKey: ['documentTypes'],
  });

  React.useEffect(() => {
    if (
      projectId !== undefined &&
      organizationId !== undefined &&
      pathname.includes('update')
    ) {
      setScreenType('update');
    } else if (
      projectId === undefined &&
      organizationId === undefined &&
      pathname.includes('create')
    ) {
      setScreenType('create');
    }
  });

  React.useEffect(() => {
    if (getUserStatus === 'success') {
      const orgOptions: OptionT[] = userData.organizationIds.map((org) => ({
        label: org.name,
        id: org._id,
        value: org._id,
      }));
      setOrgIdOptions(orgOptions);
    }

    if (getDocumentTypeStatus === 'success') {
      const docOptions = documentTypeData.map((document) => ({
        label: document.docType,
        id: document._id || '',
        value: document._id || '',
      }));
      setDocumenTypeOptions(docOptions);
    }
  }, [getUserStatus, getDocumentTypeStatus]);

  React.useEffect(() => {
    //console.log("GetProject status" ,getProjectStatus);

    if (screenType === 'update' && getProjectStatus === 'success') {
      //Initialize project data
      const initialData = {
        name: projectData.name,
        description: projectData.description,
        organizationId: projectData.organizationId._id,
        assignedUsers: projectData.assignedUsers.length
          ? projectData.assignedUsers.map((user) => user._id)
          : [],
        projectConfiguration: projectData.projectConfiguration || [],
      };

      setInput(initialData);
      setInitialFormValues(JSON.stringify(initialData));

      setAssignedUsers(projectData.assignedUsers);
      setDefaultDocumentIds(() =>
        projectData.projectConfiguration.map(
          (projectConfig) => projectConfig._id || ''
        )
      );
    }
  }, [screenType, getProjectStatus]);

  const navigate = useNavigate();

  const CreateProject = useMutation<
    CreateProjectResponseT,
    AxiosError<CreateProjectRequestErrorT>,
    CreateProjectRequestT
  >({
    mutationFn: createProject,
    onSuccess: (data) => {
      toast.success(`Project created`);
      if (data) {
        // /projects/update /: organizationId /: projectId
        console.log(data.data);
        navigate(
          `/projects/update/${data.data.organizationId}/${data.data._id}`
        );
        // setDefaultDocumentIds(() =>
        //   data.data.projectConfiguration.map(
        //     (projectConfig) => projectConfig._id || ''
        //   )
        // );
        // setNewCreatedProjectId(data.data._id);
        // setInitialFormValues(JSON.stringify(input));
      }
    },
    onError: (error) => {
      toast.error(`${error.response?.data.message}`);
      handleAlertModalClose();
    },
  });

  const UpdateProject = useMutation({
    mutationFn: updateProject,
    onSuccess: () => {
      toast.success(`Project updated`);
      setInitialFormValues(JSON.stringify(input));
      queryClient.invalidateQueries({
        queryKey: [`projectDetails_${projectId}`],
      });
    },
    onError: () => {
      toast.error(`Project updated failed`);
    },
  });

  const handleRemoveAssignedUsers = (indexToRemove: number) => {
    const updatedAssignedUsers = assignedUsers.filter(
      (_, index) => index !== indexToRemove
    );

    setAssignedUsers(updatedAssignedUsers);

    setInput((prevState) => ({
      ...prevState,
      assignedUsers: updatedAssignedUsers.map((user) => user._id),
    }));
  };

  const { handleSubmit: validateAndSubmit } = useForm<ProjectSchemaT>();

  const handleSubmit = validateAndSubmit(() => {
    if (screenType === 'create') {
      CreateProject.mutate(input);
      setAlertOpen(false);
    } else if (screenType === 'update' && organizationId && projectId) {
      UpdateProject.mutate({
        organizationId: organizationId,
        projectId,
        data: input,
      });
      setAlertOpen(false);
    }
  });

  React.useEffect(() => {
    checkIfFormModified();
  }, [input, initialFormValues]);

  const handleClickBack = () => {
    if (formModified) {
      handleSaveAlertModalOpen();
    } else {
      navigate('/projects');
    }
  };

  return (screenType === 'create' && getUserStatus === 'success') ||
    (screenType === 'update' &&
      getProjectStatus === 'success' &&
      getDocumentTypeStatus === 'success' &&
      getUserStatus === 'success' &&
      input.name) ? (
    <React.Fragment>
      <Form<ProjectSchemaT>
        schema={ProjectSchema}
        onSubmit={() => {
          handleSubmit();
        }}
      >
        {({ register, formState, setValue }) => {
          if (screenType === 'update') {
            Object.keys(input).map((key) => {
              setValue(
                key as keyof ProjectSchemaT,
                input[key as keyof CreateProjectRequestT]
              );
            });
          }

          return (
            <React.Fragment>
              <Box
                key={'Header'}
                sx={{
                  position: 'fixed',
                  top: 50,
                  left: 58,
                  right: 0,
                  zIndex: 1000,
                  backgroundColor: '#fff',
                  borderBottom: '1px solid #ddd',
                  padding: '1rem',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingRight: '1em',
                    paddingTop: '1em',
                  }}
                >
                  <Breadcrumb items={breadcrumbItems} />
                  <Box>
                    <Button
                      size="small"
                      variant="secondary"
                      sx={{ marginRight: '0.5em' }}
                      onClick={handleClickBack}
                    >
                      Back
                    </Button>
                    <Button size="small" type="submit" sx={{ color: 'white' }}>
                      Save
                    </Button>
                  </Box>
                </Box>
                <Typography
                  component={'h1'}
                  variant="h2"
                  sx={{
                    mt: 1,
                    mb: 1,
                    color: themeConfig.PRIMARY_MAIN_COLOR,
                    fontWeight: 600,
                  }}
                >
                  Project Configuration
                </Typography>
              </Box>
              <Box sx={{ height: '70px' }}></Box>
              <Box sx={{ margin: '2rem 0' }}>
                <StyledInputLabel>Project Name</StyledInputLabel>
                <Input
                  placeholder="Enter Project Name"
                  size="small"
                  inputVariant="regular"
                  value={input?.name}
                  InputLabelProps={{ shrink: false, sx: { fontWeight: '500' } }}
                  sx={{ width: '45em' }}
                  {...register('name', {
                    onChange: (event) => {
                      setInput({
                        ...input,
                        name: event.target.value,
                      });
                    },
                  })}
                  error={formState.errors.name ? true : false}
                  helperText={
                    formState.errors.name ? 'This field is required' : null
                  }
                />
              </Box>
              <Box sx={{ margin: '1rem 0' }}>
                <StyledInputLabel>Description</StyledInputLabel>
                <Description
                  value={input.description}
                  placeholder="Enter Description"
                  sx={{ width: '45em' }}
                  {...register('description', {
                    onChange: (event) => {
                      setInput({
                        ...input,
                        description: event.target.value,
                      });
                    },
                  })}
                  error={formState.errors.description ? true : false}
                  helperText={
                    formState.errors.description
                      ? 'This field is required'
                      : null
                  }
                />
              </Box>
              <Box sx={{ margin: '1rem 0' }}>
                <StyledInputLabel>Select Organization</StyledInputLabel>
                <SelectFilter
                  disabled={screenType === 'update'}
                  placeholder="--Select Value--"
                  onChange={(_, value) => {
                    const selectedOrgId = (value as OptionT).id;
                    if (selectedOrgId) {
                      setInput({
                        ...input,
                        organizationId: selectedOrgId,
                      });
                      setValue('organizationId', selectedOrgId, {
                        shouldValidate: true,
                      });
                    }
                  }}
                  error={formState.errors.organizationId ? true : false}
                  helperText={
                    formState.errors.organizationId
                      ? 'This field is required'
                      : null
                  }
                  options={orgIdOptions}
                  defaultValue={orgIdOptions.find(
                    (option) => option.value === input.organizationId
                  )}
                  sx={{ width: '45em' }}
                />
              </Box>
              <Box sx={{ margin: '1rem 0' }}>
                <StyledInputLabel>Select Document Type</StyledInputLabel>
                <SelectFilter
                  multiple
                  placeholder="--Select Value--"
                  onChange={(_, value) => {
                    if (!input.organizationId.length) {
                      toast.error('Please select an organization');
                      return [];
                    }

                    const selectedDocumentTypeIds = (value as OptionT[]).map(
                      (doc) => doc.value
                    );
                    const supportedDocumentTypes = selectedDocumentTypeIds
                      .map((id) =>
                        documentTypeData?.find((doc) => doc._id === id)
                      )
                      .filter((doc) => doc !== undefined);

                    setInput({
                      ...input,
                      projectConfiguration: supportedDocumentTypes,
                    });
                    setValue('projectConfiguration', supportedDocumentTypes, {
                      shouldValidate: true,
                    });
                  }}
                  error={formState.errors.projectConfiguration ? true : false}
                  helperText={
                    formState.errors.projectConfiguration
                      ? 'This is mandatory'
                      : false
                  }
                  defaultValue={documentTypeOptions.filter((option) =>
                    input.projectConfiguration?.some(
                      (config) => config._id === option.value
                    )
                  )}
                  options={documentTypeOptions}
                  sx={{
                    width: '45em',
                  }}
                />
              </Box>
              <Box>
                <Grid
                  container
                  rowSpacing={2}
                  sx={{ width: '45em', margin: '0.7rem 0' }}
                >
                  {input.projectConfiguration &&
                    input.projectConfiguration.length > 0 &&
                    input.projectConfiguration.map((document, index) => (
                      <Grid item xs={4} key={index}>
                        <Link
                          to={''}
                          onClick={(e) => {
                            e.preventDefault();
                            if (
                              document._id &&
                              !defaultDocumentIds.includes(document._id)
                            ) {
                              handleAlertModalOpen();
                            } else {
                              navigate(
                                `/projects/${projectId}/document/${document._id}`
                              );
                            }
                          }}
                        >
                          <DocumentType
                            key={index}
                            documentType={document.docType}
                            description={document.description}
                          />
                        </Link>
                      </Grid>
                    ))}
                </Grid>
              </Box>
              <Box component={Paper} width={'45em'} sx={{ margin: '2rem 0' }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    backgroundColor: 'white',
                    padding: ' 0 1em',
                  }}
                >
                  <Typography sx={{ padding: '1em', fontWeight: '500' }}>
                    ASSIGNED USERS
                  </Typography>
                  <IconButton onClick={handleAssignUsersModalOpen}>
                    <AddCircleOutlinedIcon
                      sx={{ color: themeConfig.PRIMARY_MAIN_COLOR }}
                    />
                  </IconButton>
                </Box>
                {assignedUsers.length > 0 && (
                  <Table>
                    <TableHead>
                      <StyledTableRow>
                        <TableCell align="center">User</TableCell>
                        <TableCell align="center">Role</TableCell>
                        <TableCell align="center">Action</TableCell>
                      </StyledTableRow>
                    </TableHead>
                    <TableBody
                      sx={{
                        maxHeight: '100px',
                        width: '100%',
                        overflowY: 'scroll',
                      }}
                    >
                      {input.assignedUsers && input.assignedUsers.length ? (
                        assignedUsers.flatMap((user, index) => {
                          if (user.role !== 'superadmin') {
                            const displayName = user.display_name.split(' ');
                            let userName = '';
                            for (let i = 0; i < displayName.length; i++) {
                              const name = displayName[i];
                              userName = name[0].toUpperCase() + name.slice(1);
                            }
                            return (
                              <StyledTableRow key={index}>
                                <TableCell align="center">{userName}</TableCell>
                                <TableCell align="center">
                                  {ROLES_MAP[user.role]}
                                </TableCell>
                                <TableCell align="center">
                                  <IconButton
                                    size="small"
                                    onClick={() =>
                                      handleRemoveAssignedUsers(index)
                                    }
                                  >
                                    <CloseIcon
                                      sx={{
                                        color:
                                          themeConfig.VALIDATION_ERROR_COLOR,
                                      }}
                                    />
                                  </IconButton>
                                </TableCell>
                              </StyledTableRow>
                            );
                          }
                        })
                      ) : (
                        <StyledTableRow>
                          <TableCell
                            sx={{ textAlign: 'center' }}
                            colSpan={3}
                          ></TableCell>
                        </StyledTableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </Box>
            </React.Fragment>
          );
        }}
      </Form>
      <ProjectSaveAlertModal
        open={alertOpen}
        handleClose={handleAlertModalClose}
        handleFunction={() => {
          handleSubmit();
        }}
      />
      <AssignUsersModal
        open={openAssignModal}
        handleClose={handleAssignUsersModalClose}
        orgId={input.organizationId}
        onAssign={(selectedUsers) => {
          const selectedUserIds = selectedUsers.map((user) => user._id);
          setInput((prevState) => ({
            ...prevState,
            assignedUsers: selectedUserIds,
          }));
        }}
        assignedUsers={assignedUsers}
        setAssignedUsers={setAssignedUsers}
      />
      <AlertModal
        handleClose={handleSaveAlertModalClose}
        handleFunction={() => navigate('/projects')}
        open={saveAlert}
        content={{
          header: 'ALERT',
          body: 'Are you sure ? Existing progress will be lost.',
        }}
        approveButtonText="OK"
      />
    </React.Fragment>
  ) : (
    <React.Fragment>Loading</React.Fragment>
  );
};

export default ProjectConfiguration;
