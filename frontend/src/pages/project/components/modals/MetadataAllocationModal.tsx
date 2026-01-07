import React from 'react';
import {
  Modal,
  Box,
  Typography,
  Paper,
  styled,
  InputLabel,
  IconButton,
  Collapse,
  Alert,
} from '@mui/material';
import { themeConfig } from '../../../../theme';
import { Button } from '../../../../components/atom/button';
import { OptionT, ProjectDashboard } from '../../types';
import toast from 'react-hot-toast';
import SelectFilter from '../../../../components/atom/selectFilter/SelectFilter';
import AddCircleOutlined from '@mui/icons-material/AddCircleOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import { useMutation, useQuery } from '@tanstack/react-query';
import { getMetadataAvailable } from '../../api/getMetadataAvailable';
import { IMetadataAssignment } from '../../types/project';
import { updateProject } from '../../api';

interface IMetadataAssignmentForm {
  _id?: string;
  key: string;
  property: string;
  values: OptionT[];
  users: OptionT[];
  valueError: string;
  userError: string;
  allocationUsers: string;
}

interface MetadataAllocationModalProps {
  handleClose: () => void;
  open: boolean;
  projectId: string;
  project: ProjectDashboard;
}

const StyledModal = styled(Modal)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '& .MuiBackdrop-root': {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
}));

const generateRandomString = () => {
  let password = '';
  const LENGTH = 20;
  const CHARACTER = 'rapflow123';

  for (let i = 0; i < LENGTH; i++) {
    password += CHARACTER.charAt(Math.floor(Math.random() * CHARACTER.length));
  }

  return password;
};

const MetadataAllocationModal: React.FC<MetadataAllocationModalProps> = ({
  handleClose,
  open,
  projectId,
  project,
}) => {
  const [basisProperty, setBasisProperty] = React.useState('');
  const [defaultBasisProperty, setDefaultBasisProperty] =
    React.useState<OptionT>();
  const [upcomingBasisAttribute, setUpcomingBasisAttribute] =
    React.useState('');
  const [metadataAssignments, setMetadataAssignments] = React.useState<
    IMetadataAssignmentForm[]
  >([]);

  const [availableValueOptions, setAvailableValueOptions] = React.useState<
    OptionT[]
  >([]);
  const [availableUserOptions, setAvailableUserOptions] = React.useState<
    OptionT[]
  >([]);

  const [values, setValues] = React.useState<Record<string, OptionT[]>>({});
  const [basisPropertyOptions, setBasisPropertyOptions] = React.useState<
    OptionT[]
  >([]);

  const [userOptions, setUserOptions] = React.useState<OptionT[]>([]);

  const [alertOpen, setAlertOpen] = React.useState(false);

  const UpdateProjectAssignment = useMutation({
    mutationFn: updateProject,
    onSuccess: () => {
      toast.success(`Project Assignment updated`);
      setTimeout(() => {
        handleClose();
      }, 300);
    },
    onError: () => {
      toast.error(`Project Assignment updated failed`);
    },
  });

  const { data: availableMetadata, status: getAvailableMetadataStatus } =
    useQuery({
      queryFn: () => getMetadataAvailable({ projectId }),
      queryKey: [`metadataAvailable_${projectId}`],
    });

  //For Future reference
  // const { data: allUsersOfProject, status: allUsersOfProjectStatus } = useQuery(
  //   {
  //     queryFn: () => getAllUsersOfProject({ projectId }),
  //     queryKey: [`users_${projectId}`],
  //   }
  // );

  const handleMetadataAssignmentCreate = () => {
    if (validateAssignments()) {
      const formattedAssignments: IMetadataAssignment[] = [];

      metadataAssignments.map((metadataAssignment) => {
        const values = metadataAssignment.values.map((curr) => curr.value);

        const obj = {
          users:
            metadataAssignment.allocationUsers.length > 0
              ? []
              : metadataAssignment.users.map((curr) => curr.value),
          values: values[0] === 'other' ? [] : values,
          property: metadataAssignment.property,
          allocationUsers: metadataAssignment.allocationUsers,
        };

        formattedAssignments.push(obj);
      });

      UpdateProjectAssignment.mutate({
        organizationId: project.organizationId._id,
        projectId: project._id,
        data: {
          metadataAssignment: formattedAssignments,
        },
      });
    }
  };

  const handleUsedMetadataUsers = (
    metadataAssignments: IMetadataAssignmentForm[]
  ) => {
    const usedUsers: OptionT[] = [];

    metadataAssignments.map((assignment) => {
      assignment.users.map((Option) => {
        if (Option.value === 'others' || Option.value === 'anyone') {
          const isUserUsed = usedUsers.findIndex(
            (usedUser) => usedUser.id === Option.id
          );

          if (isUserUsed === -1) {
            usedUsers.push(Option);
          }
        }
      });
    });

    setAvailableUserOptions((prevOptions) => {
      const updatedUserOptions = [...prevOptions];

      updatedUserOptions.map((prevValue) => {
        const isUsed = usedUsers.find((value) => prevValue.id === value.id);
        if (isUsed) {
          isUsed.disabled = true;
          return isUsed;
        } else {
          prevValue.disabled = false;
          return prevValue;
        }
      });

      return updatedUserOptions;
    });
  };

  const handleUsedMetadataValues = (
    metadataAssignments: IMetadataAssignmentForm[]
  ) => {
    const usedValues: OptionT[] = [];

    metadataAssignments.map((assignment) => {
      assignment.values.map((value) => {
        const isValueUsed = usedValues.findIndex(
          (usedValue) => usedValue.id === value.id
        );
        if (isValueUsed === -1) {
          usedValues.push(value);
        }
      });
    });

    setAvailableValueOptions((prevOptions) => {
      const updatedValueOptions = [...prevOptions];

      updatedValueOptions.map((prevValue) => {
        const isUsed = usedValues.find((value) => prevValue.id === value.id);
        if (isUsed) {
          isUsed.disabled = true;
          return isUsed;
        } else {
          prevValue.disabled = false;
          return prevValue;
        }
      });

      return updatedValueOptions;
    });
  };

  const clearData = () => {
    setDefaultBasisProperty(undefined);
    setBasisProperty('');
    setBasisPropertyOptions([]);
    setUpcomingBasisAttribute('');
    setMetadataAssignments([]);
    setAvailableValueOptions([]);
    setAvailableUserOptions([]);
    setValues({});
    setUserOptions([]);
  };

  const validateAssignments = () => {
    let flag = 1;
    let checkOtherMapPresent = 0;
    let checkExplicitMapPresent = 0;

    setMetadataAssignments((prevState) => {
      const temp = [...prevState];

      temp.forEach((assignment) => {
        assignment.userError = '';
        assignment.valueError = '';

        if (
          !assignment.users.findIndex((user) => user.value !== 'anyone') &&
          !assignment.users.findIndex((user) => user.value !== 'others')
        ) {
          checkExplicitMapPresent = 1;
        }

        //check mandatory other values
        if (
          assignment.values.findIndex((value) => value.value === 'other') !== -1
        ) {
          checkOtherMapPresent = checkOtherMapPresent + 1;
        }

        //empty field
        if (assignment.users.length == 0 || assignment.values.length == 0) {
          !assignment.values.length &&
            (assignment.valueError = 'Value cannot be empty');
          !assignment.users.length &&
            (assignment.userError = 'Users cannot be empty');
          flag = 0;
        }
      });

      if (checkOtherMapPresent && temp.length === 1) {
        temp[0].valueError = 'This cannot be the only rule';
        temp[0].userError = 'This cannot be the only rule';
        return temp;
      }

      if (!checkOtherMapPresent) {
        toast.error("The Rule for 'Remaining values' is mandatory");
        return temp;
      }

      if (!checkExplicitMapPresent) {
        toast.error(
          "Need at least one explicit user assignment before 'Remaining users' can be used."
        );

        metadataAssignments.forEach((curr) => {
          curr.userError = ' ';
        });

        return temp;
      }

      return temp;
    });

    return flag;
  };

  React.useEffect(() => {
    if (availableMetadata && getAvailableMetadataStatus === 'success') {
      const metadata = availableMetadata.data;

      const availableBasisProperties = Object.keys(metadata);

      //Initialize available basis properties
      const availableBasisPropertiesAsOptions = availableBasisProperties.map(
        (property, index) => ({
          id: index.toString(),
          value: property,
          label: property,
        })
      );

      setBasisPropertyOptions(availableBasisPropertiesAsOptions);

      //Initialize values for each Basis property
      const valueOptions: Record<string, OptionT[]> = {};

      availableBasisProperties.map((property) => {
        const propertyValues = metadata[property];
        const propertyValuesAsOptions = propertyValues.map((value, index) => ({
          id: index.toString(),
          label: value,
          value: value,
        }));

        valueOptions[property] = propertyValuesAsOptions;
      });

      setValues(valueOptions);
    }

    if (project) {
      const assignedUsers = project.assignedUsers;
      const assignedUserOptions = assignedUsers
        .filter((user) => user.role === 'qc_analyst')
        .map((user, index) => ({
          id: index.toString(),
          label: user.display_name,
          value: user._id,
        }));

      setUserOptions(assignedUserOptions);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getAvailableMetadataStatus, availableMetadata]);

  React.useEffect(() => {
    if (project.metadataAssignment.length && open === true) {
      const existingBasisProperty = project.metadataAssignment[0].property;
      const selectedBasisPropertyOption = basisPropertyOptions.find(
        (option) => option.value === existingBasisProperty
      );
      //console.log("Basis property", existingBasisProperty);
      setBasisProperty(existingBasisProperty);
      setDefaultBasisProperty(selectedBasisPropertyOption);
    }
  }, [basisPropertyOptions, open]);

  React.useEffect(() => {
    let allValuesOptions: OptionT[];
    const allUsersOptions: OptionT[] = [
      {
        id: generateRandomString(),
        label: 'All users',
        value: 'anyone',
      },
      {
        id: generateRandomString(),
        label: 'Remaining users',
        value: 'others',
      },
      ...userOptions,
    ];

    if (basisProperty.length && Object.keys(values).length && open === true) {
      allValuesOptions = [
        {
          id: generateRandomString(),
          label: 'Remaining values',
          value: 'other',
        },
        ...values[basisProperty],
      ];

      setAvailableValueOptions(allValuesOptions);
    }

    setAvailableUserOptions(allUsersOptions);

    //initialize Starting data for exisiting assignment
    if (
      basisProperty.length &&
      Object.keys(values).length &&
      userOptions.length &&
      project.metadataAssignment.length
    ) {
      const initialMetadataAssignment: IMetadataAssignmentForm[] = [];
      const prevMetadataAssignment = project.metadataAssignment;

      prevMetadataAssignment.map((metaAssignment) => {
        let users: OptionT[] = [];
        let values: OptionT[] = [];
        let allocationUsers = '';

        if (!metaAssignment.allocationUsers.length) {
          users = metaAssignment.users
            .map((userId) =>
              allUsersOptions.find((userOption) => userOption.value === userId)
            )
            .filter((userOption) => userOption !== undefined);
        } else if (metaAssignment.allocationUsers === 'others') {
          const user = allUsersOptions.find(
            (userOption) => userOption.value === 'others'
          );
          if (user) {
            users.push(user);
            allocationUsers = 'others';
          }
        } else if (metaAssignment.allocationUsers === 'anyone') {
          const user = allUsersOptions.find(
            (userOption) => userOption.value === 'anyone'
          );
          if (user) {
            users.push(user);
            allocationUsers = 'anyone';
          }
        }

        if (!metaAssignment.values.length) {
          const value = allValuesOptions.find(
            (valueOption) => valueOption.value === 'other'
          );
          if (value) {
            values.push(value);
          }
        } else {
          values = metaAssignment.values
            .map((value) =>
              allValuesOptions.find(
                (valueOption) => valueOption.value === value
              )
            )
            .filter((valueOption) => valueOption !== undefined);
        }

        const Obj: IMetadataAssignmentForm = {
          _id: metaAssignment._id,
          users,
          values,
          userError: '',
          valueError: '',
          key: generateRandomString(),
          property: basisProperty,
          allocationUsers,
        };

        initialMetadataAssignment.push(Obj);
      });

      handleUsedMetadataUsers(initialMetadataAssignment);
      handleUsedMetadataValues(initialMetadataAssignment);
      setMetadataAssignments(initialMetadataAssignment);
    }
  }, [basisProperty, userOptions, basisPropertyOptions, values]);

  return (
    <StyledModal
      open={open}
      onClose={() => {
        setMetadataAssignments([]);
        handleClose();
        clearData();
      }}
    >
      <Paper sx={{ minWidth: '812px' }}>
        <Box sx={{ padding: '24px' }}>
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
            {`User Allocation`}
          </Typography>
          {getAvailableMetadataStatus !== 'success' ? (
            <div>Loadding...</div>
          ) : (
            <Box>
              <Box>
                <Collapse in={alertOpen}>
                  <Alert
                    sx={{ margin: '1em 0', borderRadius: '1em' }}
                    severity="error"
                    action={
                      <>
                        <IconButton
                          color="success"
                          size="small"
                          onClick={() => {
                            setMetadataAssignments([]);
                            handleUsedMetadataValues([]);
                            handleUsedMetadataUsers([]);
                            setAlertOpen(false);
                            setBasisProperty(upcomingBasisAttribute);
                          }}
                        >
                          <CheckIcon color="success" />
                        </IconButton>
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() => {
                            setAlertOpen(false);
                          }}
                        >
                          <CloseIcon color="error" />
                        </IconButton>
                      </>
                    }
                  >
                    <Typography variant="body1">
                      Your previously set rules will be deleted
                    </Typography>
                  </Alert>
                </Collapse>

                <Box>
                  <InputLabel>Basis File Attribute</InputLabel>
                  <SelectFilter
                    options={basisPropertyOptions}
                    onChange={(_, value) => {
                      const finalValue =
                        basisProperty.length && metadataAssignments.length
                          ? () => {
                              setUpcomingBasisAttribute(
                                (value as unknown as OptionT).value
                              );
                              setAlertOpen(true);
                              return basisPropertyOptions.find(
                                (property) => property.value === basisProperty
                              );
                            }
                          : () => {
                              setBasisProperty(
                                (value as unknown as OptionT).value
                              );
                              return value;
                            };

                      const final = finalValue();

                      return final as OptionT;
                    }}
                    defaultValue={defaultBasisProperty}
                    fullWidth
                  />
                  {metadataAssignments?.map(
                    (metaAssignment, metaAssignmentIndex) => (
                      <Box
                        sx={{
                          display: 'flex',
                          margin: '1em 0',
                        }}
                        gap={2}
                        key={metaAssignment.key}
                      >
                        <Box>
                          <InputLabel>Value</InputLabel>
                          <SelectFilter
                            key={metaAssignment.key}
                            options={availableValueOptions}
                            multiple
                            searchField
                            error={
                              metaAssignment.valueError.length ? true : false
                            }
                            helperText={
                              metaAssignment.valueError.length > 0 &&
                              metaAssignment.valueError
                            }
                            onChange={(_, value) => {
                              const isOtherPresent = (
                                value as unknown as OptionT[]
                              ).find((opt) => opt.value === 'other');

                              const finalValue = isOtherPresent
                                ? [isOtherPresent]
                                : (value as unknown as OptionT[]);

                              setMetadataAssignments((prevAssignments) => {
                                const updatedAssignments = [...prevAssignments];

                                const currentAssignmentIndex =
                                  updatedAssignments.findIndex(
                                    (assignment) =>
                                      assignment.key === metaAssignment.key
                                  );
                                const currentAssignment =
                                  updatedAssignments[currentAssignmentIndex];

                                currentAssignment.values = finalValue;

                                updatedAssignments[currentAssignmentIndex] =
                                  currentAssignment;

                                handleUsedMetadataValues(updatedAssignments);

                                return updatedAssignments;
                              });

                              return finalValue;
                            }}
                            defaultValue={
                              metadataAssignments[metaAssignmentIndex].values
                            }
                          />
                        </Box>
                        <Box>
                          <InputLabel>Users</InputLabel>
                          <SelectFilter
                            key={metaAssignment.key}
                            options={availableUserOptions}
                            multiple
                            searchField
                            error={
                              metaAssignment.userError.length ? true : false
                            }
                            helperText={
                              metaAssignment.userError.length > 0 &&
                              metaAssignment.userError
                            }
                            onChange={(_, value) => {
                              const selectedValues = (
                                value as unknown as OptionT[]
                              ).map((val) => val.value);

                              if (
                                selectedValues.includes('anyone') ||
                                selectedValues.includes('others')
                              ) {
                                const filteredOptions = (
                                  value as unknown as OptionT[]
                                ).filter((opt) =>
                                  ['anyone', 'others'].includes(opt.value)
                                );
                                const final =
                                  filteredOptions.length == 2
                                    ? [filteredOptions[1]]
                                    : filteredOptions;

                                setMetadataAssignments((prevAssignments) => {
                                  const updatedAssignments = [
                                    ...prevAssignments,
                                  ];
                                  const currentAssignmentIndex =
                                    updatedAssignments.findIndex(
                                      (assignment) =>
                                        assignment.key === metaAssignment.key
                                    );
                                  const currentAssignment =
                                    updatedAssignments[currentAssignmentIndex];
                                  currentAssignment.users = final as OptionT[];
                                  updatedAssignments[currentAssignmentIndex] =
                                    currentAssignment;

                                  currentAssignment.allocationUsers =
                                    selectedValues.includes('anyone')
                                      ? 'anyone'
                                      : selectedValues.includes('others')
                                        ? 'others'
                                        : '';

                                  handleUsedMetadataUsers(updatedAssignments);

                                  return updatedAssignments;
                                });

                                return final;
                              }

                              setMetadataAssignments((prevAssignments) => {
                                const updatedAssignments = [...prevAssignments];
                                const currentAssignmentIndex =
                                  updatedAssignments.findIndex(
                                    (assignment) =>
                                      assignment.key === metaAssignment.key
                                  );
                                const currentAssignment =
                                  updatedAssignments[currentAssignmentIndex];
                                currentAssignment.users =
                                  value as unknown as OptionT[];
                                currentAssignment.allocationUsers = '';
                                updatedAssignments[currentAssignmentIndex] =
                                  currentAssignment;

                                handleUsedMetadataUsers(updatedAssignments);

                                return updatedAssignments;
                              });
                            }}
                            defaultValue={
                              metadataAssignments[metaAssignmentIndex].users
                            }
                          />
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'flex-end' }}>
                          <IconButton
                            onClick={() => {
                              setMetadataAssignments((prevMetaAssignments) => {
                                const updatedAssignments = [
                                  ...prevMetaAssignments,
                                ];
                                const assingmentIndex =
                                  updatedAssignments.findIndex(
                                    (assignment) =>
                                      assignment.key === metaAssignment.key
                                  );
                                updatedAssignments.splice(assingmentIndex, 1);

                                handleUsedMetadataValues(updatedAssignments);
                                handleUsedMetadataUsers(updatedAssignments);

                                return updatedAssignments;
                              });
                            }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </Box>
                    )
                  )}
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <IconButton
                    onClick={() => {
                      if (basisProperty && basisProperty.length) {
                        setMetadataAssignments((prevState) => {
                          const newState = [
                            ...prevState,
                            {
                              key: generateRandomString(),
                              property: basisProperty,
                              values: [],
                              users: [],
                              valueError: '',
                              userError: '',
                              allocationUsers: '',
                            },
                          ];

                          return newState;
                        });
                      } else {
                        toast.error('Please select a Basis file attribute');
                      }
                    }}
                  >
                    <AddCircleOutlined />
                  </IconButton>
                </Box>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  marginTop: '1rem',
                }}
              >
                <Button
                  onClick={() => {
                    clearData();
                    handleClose();
                  }}
                  sx={{ marginRight: '10px' }}
                  variant="secondary"
                >
                  Cancel
                </Button>
                <Button
                  disabled={metadataAssignments.length === 0}
                  onClick={handleMetadataAssignmentCreate}
                >
                  Apply
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      </Paper>
    </StyledModal>
  );
};

export default MetadataAllocationModal;
