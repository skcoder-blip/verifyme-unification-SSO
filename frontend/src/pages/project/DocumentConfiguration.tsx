import {
  Box,
  IconButton,
  Paper,
  Typography,
  Table,
  TableContainer,
  TableRow,
  TableCell,
  TableBody,
  TableHead,
  styled,
  Stack,
  ToggleButtonGroup,
  ToggleButton,
  Grid,
} from '@mui/material';
import React, { useState } from 'react';
import Breadcrumb from '../../components/atom/breadcrumb/Breadcrumb';
import Input from '../../components/atom/input/Input';
import Description from '../../components/atom/description/Description';
import FileUpload from '../../components/atom/fileupload/FileUpload';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import PostAddIcon from '@mui/icons-material/PostAdd';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
// import FunctionsIcon from '@mui/icons-material/Functions';
import PsychologyIcon from '@mui/icons-material/Psychology';
import ReportGmailerrorredIcon from '@mui/icons-material/ReportGmailerrorred';
import DescriptionIcon from '@mui/icons-material/Description';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import InputLabel from '@mui/material/InputLabel';
import CancelIcon from '@mui/icons-material/Cancel';
import CloseIcon from '@mui/icons-material/Close';
import { themeConfig } from '../../theme';
import {
  CreateDocumentTypeSchema,
  CreateDocumentTypeSchemaT,
  DocumentTypeT,
} from './types';
import SelectFilter from '../../components/atom/selectFilter/SelectFilter';
import { Button } from '../../components/atom/button';
import {
  useFieldArray,
  useForm,
  useFormContext,
  FormProvider,
  SubmitHandler,
} from 'react-hook-form';
import toast from 'react-hot-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { createDocumentType } from './api/createDocumentType';
import { getProjectConfiguration } from './api/getProjectConfiguration';
import { updateProjectConfiguration } from './api/updateProjectConfiguration';
import { OptionT } from '../../types';
import { getDocumentType } from './api/getDocumentType';
import { updateDocumentType } from './api/updateDocumentType';
import AlertModal from './components/modals/AlertModal';
import { zodResolver } from '@hookform/resolvers/zod';
import InitializedNonDependencyDialog from './components/modals/NonDependencyModal';
import formatFile from './formatter/FileFormatter';
import ExcelValuesValidator from './validate/ExcelValuesValidator';
import * as XLSX from 'xlsx';
import ExcelDataModal from './components/modals/ExcelModal';
interface ExcelData {
  [key: string]: string | number;
}
const handleFileUpload = (file: File, setParsedData: (data: any) => void, setModalOpen: (open: boolean) => void) => {
  const reader = new FileReader();

  reader.onload = (event: ProgressEvent<FileReader>) => {
    if (!event.target?.result) return;

    const data = new Uint8Array(event.target.result as ArrayBuffer);
    const workbook = XLSX.read(data, { type: "array" });
    const sheetName = workbook.SheetNames[0];

    const jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]) as ExcelData[];
    const isValid = ExcelValuesValidator(jsonData);
    const formattedData = formatFile(jsonData);
    console.log("Parsed Excel Data:", formattedData);
    
    if(!isValid){
      toast.error('Please check the fields in the excel file');
      return;
    }else{
      setParsedData(formattedData);
      setModalOpen(true);
    }
  };

  reader.readAsArrayBuffer(file);
};


const FieldType: OptionT[] = [
  { id: '1', label: 'Single', value: 'single' },
  { id: '2', label: 'Multipart', value: 'multipart' },
  { id: '3', label: 'Collection', value: 'collection' },
];

const InputType: OptionT[] = [
  { id: '1', label: 'Short Text', value: 'short' },
  { id: '2', label: 'Long Text', value: 'long' },
  {
    id: '3',
    label: 'Dropdown',
    value: 'nonDependencydropdown',
  },
  {
    id: '4',
    label: 'Interdependent Dropdown',
    value: 'dependencydropdown',
  },
  {
    id: '5',
    label: 'Date',
    value: 'date',
    dropdownOptions: [
      "Date (MM-DD-YYYY)",
      "Date (DD-MM-YYYY)",
      "Date (MM/DD/YYYY)",
      "Date (DD/MM/YYYY)"
    ]
  }
];

const StyledTableRow = styled(TableRow)(() => ({
  '&.MuiTableRow-root:hover': {
    backgroundColor: themeConfig.WHITE_COLOR,
  },
}));

const StyledToggleButton = styled(ToggleButton)(() => ({
  padding: '0 0.5rem',
  width: '100%',
  '&.Mui-selected': {
    backgroundColor: themeConfig.PRIMARY_MAIN_COLOR,
    color: 'white',
  },
  display: 'flex',
}));

const StyledTableCell = styled(TableCell)(() => ({
  padding: '0.5rem',
}));

export const DocumentConfiguration = () => {
  const navigate = useNavigate();

  const { projectId, documentId } = useParams();

  const [breadcrumbItems, setBreadcrumbItems] = React.useState<
    { label: string; path: string }[]
  >([{ label: 'Projects', path: '/projects' }]);
  const [screenType, setScreenType] = React.useState<
    'create' | 'updateDocumentType' | 'updateProjectConfiguration'
  >();

  const [input, setInput] = React.useState<DocumentTypeT>({
    docType: '',
    description: '',
    fieldsConfiguration: [],
  });

  const [initialFormValues, setInitialFormValues] = React.useState<string>(
    JSON.stringify(input)
  );

  const [selectedFieldConfig, setSelectFieldConfig] = React.useState<boolean[]>(
    []
  );

  const [saveAlert, setSaveAlert] = React.useState<boolean>(false);
  const [formModified, setFormModified] = React.useState<boolean>(false);
  const [excelModalOpen, setExcelModalOpen] = React.useState<boolean>(false);
  const [parsedExcelData, setParsedExcelData] = React.useState<any>(null);

  const handleExcelDataConfirm = (data: any) => {
    // Clear existing fields configuration
    const currentValues = getValues();
    const clearedValues = {
      ...currentValues,
      fieldsConfiguration: []
    };
    reset(clearedValues);
    
    // Populate single fields
    data.Single.forEach((field: any) => {
      const fieldType = mapFieldType(field.field_type);
      appendFieldsConfiguration({
        type: 'single',
        pageSpecific: false,
        orientation: 'horizontal',
        fields: [
          {
            key: field.field_key,
            name: field.field_name,
            type: fieldType,
            fieldFormat: '',
            mandatory: false,
            isAIBuildIn: false,
            hidden: false,
            formulaDerived: false,
            readOnly: false,
            customValidation: '',
            value: (fieldType === 'nonDependencydropdown' || fieldType === 'dependencydropdown') ? [] : undefined,
            isDeleted: false,
          },
        ],
        isDeleted: false,
      });
    });

    // Populate multipart fields
    data.Multipart.forEach((multipart: any) => {
      const multipartFields = multipart.fields.map((field: any) => {
        const fieldType = mapFieldType(field.field_type);
        return {
          key: field.field_key,
          name: field.field_name,
          type: fieldType,
          fieldFormat: '',
          mandatory: false,
          isAIBuildIn: false,
          hidden: false,
          formulaDerived: false,
          readOnly: false,
          customValidation: '',
          value: (fieldType === 'nonDependencydropdown' || fieldType === 'dependencydropdown') ? [] : undefined,
          isDeleted: false,
        };
      });

      appendFieldsConfiguration({
        type: 'multipart',
        key: multipart.multipart_key,
        name: multipart.multipart_name,
        pageSpecific: false,
        orientation: 'horizontal',
        fields: multipartFields,
        isDeleted: false,
      });
    });

    // Populate collection fields
    data.Collection.forEach((collection: any) => {
      const collectionFields = collection.fields.map((field: any) => {
        const fieldType = mapFieldType(field.field_type);
        return {
          key: field.field_key,
          name: field.field_name,
          type: fieldType,
          fieldFormat: '',
          mandatory: false,
          isAIBuildIn: false,
          hidden: false,
          formulaDerived: false,
          readOnly: false,
          customValidation: '',
          value: (fieldType === 'nonDependencydropdown' || fieldType === 'dependencydropdown') ? [] : undefined,
          isDeleted: false,
        };
      });

      appendFieldsConfiguration({
        type: 'collection',
        key: collection.collection_key,
        name: collection.collection_name,
        pageSpecific: false,
        orientation: 'horizontal',
        fields: collectionFields,
        isDeleted: false,
      });
    });

    toast.success('Excel data imported successfully!');
  };

  const mapFieldType = (fieldType: string): string => {
    const typeMapping: { [key: string]: string } = {
      'short_text': 'short',
      'long_text': 'long',
      'dropdown': 'nonDependencydropdown',
      'interdependent_dropdown': 'dependencydropdown',
      'date': 'date',
    };
    return typeMapping[fieldType] || 'short';
  };

  const handleSaveAlertModalClose = () => {
    setSaveAlert(false);
  };

  const handleSaveAlertModalOpen = () => {
    setSaveAlert(true);
  };

  const {
    data: projectConfigurationData,
    status: getProjectConfigurationStatus,
  } = useQuery({
    queryFn: async () => {
      try {
        const response = await getProjectConfiguration({
          projectId: projectId || '',
          documentId: documentId || '',
        });
        if (response) {
          setInput({
            docType: response.projectConfiguration.docType,
            description: response.projectConfiguration.description,
            fieldsConfiguration:
              response.projectConfiguration.fieldsConfiguration,
          });
        }
        return response;
      } catch (error) {
        toast.error('No document found');
      }
    },
    queryKey: [`projectConfiguration_${documentId}`],
    enabled: screenType === 'updateProjectConfiguration',
    staleTime: 0,
  });

  const { data: documentTypeData, status: getDocumentTypeStatus } = useQuery({
    queryFn: async () => {
      try {
        if (!documentId) {
          throw Error('invalid document Id');
        }
        const response = await getDocumentType({ documentTypeId: documentId });

        return response;
      } catch (error) {
        toast.error(`No Document found`);
      }
    },
    queryKey: [`documenttype_${documentId}`],
    enabled: screenType === 'updateDocumentType',
  });

  const CreateDocumentType = useMutation({
    mutationFn: createDocumentType,
    onSuccess: (response) => {
      toast.success(`Document type ${response.docType} created`);
      navigate('/documenttypes');
    },
    onError: () => {
      toast.error(`Document type Creation failed`);
    },
  });

  const UpdateProjectConfiguration = useMutation({
    mutationFn: () =>
      updateProjectConfiguration(
        { projectId: projectId || '', documentId: documentId || '' },
        getValues()
      ),
    onSuccess: () => {
      toast.success(`Project configuration updated successfully`);
      navigate(
        `/projects/update/${projectConfigurationData?.organizationId}/${projectId}`
      );
    },
    onError: () => {
      toast.error(`Error update project configuration`);
    },
  });

  const UpdateDocumentType = useMutation({
    mutationFn: () =>
      updateDocumentType({ documentTypeId: documentId || '' }, getValues()),
    onSuccess: () => {
      setInitialFormValues(JSON.stringify(input));
      toast.success(`Document type updated successfully`);
    },
    onError: (error) => {
      console.log('ERROR', error);
      toast.error(`Error updated document type support`);
    },
  });

  const toggleFieldSelection = (index: number) => {
    setSelectFieldConfig((prevState) => {
      const updatedState = [...prevState];
      updatedState[index] = !updatedState[index];
      return updatedState;
    });
  };

  const form = useForm({
    resolver: zodResolver(CreateDocumentTypeSchema),
    defaultValues: input,
  });

  const {
    register,
    control,
    handleSubmit,
    formState,
    getValues,
    setValue,
    reset,
  } = form;

  const {
    fields: fieldsConfigurations,
    append: appendFieldsConfiguration,
    remove: removedFieldsConfiguration,
  } = useFieldArray({
    control,
    name: 'fieldsConfiguration',
  });

  const onSubmit: SubmitHandler<CreateDocumentTypeSchemaT> = () => {
    const getValuesFromForm = getValues();
    const updateFieldConfiguration = getValuesFromForm.fieldsConfiguration.map(
      (item) => {
        // Preserve all fields with their complete properties including value array
        const updatedFields = item.fields.map((field) => {
          const fieldData: any = {
            ...field,
            // Preserve value array if it exists, or initialize empty array for dropdown types
            value: field.value !== undefined 
              ? field.value 
              : (field.type === 'nonDependencydropdown' || field.type === 'dependencydropdown' 
                  ? [] 
                  : undefined),
          };
          return fieldData;
        });

        if (item.type === 'single') {
          return {
            ...item,
            key: item.fields[0].key,
            name: item.fields[0].name,
            fields: updatedFields,
          };
        } else {
          return {
            ...item,
            fields: updatedFields,
          };
        }
      }
    );
    const updateFormValue = {
      ...getValuesFromForm,
      fieldsConfiguration: updateFieldConfiguration,
    };
    setInput(updateFormValue);
    if (screenType === 'create') {
      CreateDocumentType.mutate(updateFormValue);
    } else if (screenType === 'updateProjectConfiguration') {
      UpdateProjectConfiguration.mutate();
    } else if (screenType === 'updateDocumentType') {
      UpdateDocumentType.mutate();
    }
  };


  const checkIfFormModified = () => {
    const isModified = initialFormValues !== JSON.stringify(input);
    setFormModified(isModified);
  };

  const handleClickBack = () => {
    if (formModified) {
      handleSaveAlertModalOpen();
    } else {
      navigate(-1);
    }
  };

  React.useEffect(() => {
    checkIfFormModified();
  }, [input, initialFormValues]);

  React.useEffect(() => {
    if (projectId && documentId) {
      setScreenType('updateProjectConfiguration');
    } else if (!projectId && documentId) {
      setScreenType('updateDocumentType');
      setBreadcrumbItems([
        { label: 'Document Types', path: '/documenttypes' },
        { label: 'Document Type Configuration', path: '' },
      ]);
    } else {
      setScreenType('create');
      setBreadcrumbItems([
        { label: 'Document Type Configuration', path: '/projects/document' },
      ]);
    }
  }, [projectId, documentId]);

  React.useEffect(() => {
    if (
      screenType === 'updateProjectConfiguration' &&
      getProjectConfigurationStatus === 'success'
    ) {
      const projectConfiguration =
        projectConfigurationData?.projectConfiguration;
      if (!projectConfiguration) {
        return;
      }

      const initialData = {
        docType: projectConfiguration.docType,
        description: projectConfiguration.description,
        fieldsConfiguration: projectConfiguration.fieldsConfiguration,
      };

      setInitialFormValues(JSON.stringify(initialData));
      // setInput(initialData);

      setBreadcrumbItems([
        { label: 'Projects', path: '/projects' },
        { label: projectConfigurationData.name, path: '' },
        { label: projectConfiguration.docType, path: '' },
      ]);
    } else if (
      screenType === 'updateDocumentType' &&
      getDocumentTypeStatus === 'success'
    ) {
      const documentType = documentTypeData;

      if (!documentType) {
        return;
      }

      const initialData = documentType;

      setInitialFormValues(JSON.stringify(initialData));
      setInput(initialData);
    }
  }, [
    screenType,
    getProjectConfigurationStatus,
    projectConfigurationData,
    documentTypeData,
    getDocumentTypeStatus,
  ]);

  React.useEffect(() => {
    reset(input);
  }, [input]);

  return (
    <Box>
      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <React.Fragment>
            <Box
              key="headers"
              sx={{
                position: 'fixed',
                top: 50,
                left: 58,
                right: 0,
                zIndex: 1000,
                maxHeight: '5.5rem',
                backgroundColor: '#fff',
                borderBottom: '1px solid #ddd',
                padding: '1rem',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: -3,
                  paddingTop: '20px',
                }}
              >
                <Breadcrumb items={breadcrumbItems} />
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingRight: '1em',
                  marginTop: '0.2rem',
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
                  Document Type Configuration
                </Typography>
                <Box sx={{ display: 'flex' }}>
                  <Button
                    onClick={handleClickBack}
                    sx={{ marginRight: '8px' }}
                    variant="secondary"
                  >
                    Back
                  </Button>
                  <Button type="submit">
                    {screenType === 'create'
                      ? 'Create'
                      : (screenType === 'updateProjectConfiguration' ||
                          screenType === 'updateDocumentType') &&
                        'Save'}
                  </Button>
                </Box>
              </Box>
            </Box>
            <Box sx={{ height: '70px' }}></Box>
            <Box
              sx={{
                paddingRight: '1em',
                marginBottom: '.95rem',
              }}
            >
              <Box sx={{ margin: '2em 0' }}>
                <InputLabel>Document Type Name</InputLabel>
                <Input
                  size="small"
                  placeholder="Enter Document Name"
                  sx={{ width: '55em' }}
                  {...register(`docType`)}
                  error={formState.errors.docType ? true : false}
                  helperText={
                    formState.errors.docType
                      ? formState.errors.docType.message
                      : false
                  }
                />
              </Box>
              <Box sx={{ margin: '2em 0' }}>
                <InputLabel>Description</InputLabel>
                <Description
                  size="small"
                  placeholder="Enter Descripiton"
                  sx={{ width: '55em' }}
                  {...register('description')}
                  error={formState.errors.description ? true : false}
                  helperText={
                    formState.errors.description
                      ? formState.errors.description.message
                      : false
                  }
                />
              </Box>
              {screenType === 'create' && (
                <Box sx={{ margin: '2em 0' }}>
                  <InputLabel>Import Excel File</InputLabel>
                  <FileUpload
                    title="Drag and drop project files or"
                    onFilesSelected={async (files) => {
                      if(files && files.length>0){
                        handleFileUpload(files[0], setParsedExcelData, setExcelModalOpen);
                      }
                    }}
                    handleSelectClick={() => {
                      return true;
                    }}
                  />
                  <Typography
                    variant="body1"
                    color={themeConfig.TEXT_SECONDARY_COLOR}
                    sx={{ marginTop: '0.7em' }}
                  >
                    {' '}
                    <b>Note</b> Importing document will overwrite the exisiting
                    content
                  </Typography>
                </Box>
              )}
              {/* Select Field Type */}
              <Box
                component={Paper}
                sx={{
                  marginTop: '1rem',
                  position: 'sticky',
                  top: 500,
                  maxHeight: '4rem',
                }}
              >
                <Box
                  sx={{
                    padding: '.5rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Typography
                    variant="h5"
                    color={themeConfig.TEXT_PRIMARY_COLOR}
                  >
                    SELECT FIELD TYPE
                  </Typography>
                  <Box sx={{ display: 'flex' }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        color: themeConfig.PRIMARY_MAIN_COLOR,
                      }}
                    >
                      <IconButton
                        onClick={() =>
                          appendFieldsConfiguration({
                            type: 'single',
                            pageSpecific: false,
                            orientation: 'horizontal',
                            fields: [
                              {
                                key: '',
                                name: '',
                                type: 'short',
                                mandatory: false,
                                isAIBuildIn: false,
                                hidden: false,
                                formulaDerived: false,
                                readOnly: false,
                                customValidation: '',
                                isDeleted: false,
                              },
                            ],
                            isDeleted: false,
                          })
                        }
                      >
                        <AddCircleOutlinedIcon
                          sx={{ color: themeConfig.PRIMARY_MAIN_COLOR }}
                        />
                      </IconButton>
                      <Typography>Add New Field</Typography>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        color: themeConfig.PRIMARY_MAIN_COLOR,
                      }}
                    >
                      <IconButton
                        onClick={() => {
                          const selectedIndexes = selectedFieldConfig
                            .map((select, index) => (select ? index : null))
                            .filter((values) => values !== null);

                          selectedIndexes.map((index) => {
                            removedFieldsConfiguration(index);
                          });

                          setSelectFieldConfig([]);
                        }}
                      >
                        <CancelIcon
                          sx={{ color: themeConfig.PRIMARY_MAIN_COLOR }}
                        />
                      </IconButton>
                      <Typography>Remove</Typography>
                    </Box>
                  </Box>
                </Box>
                <TableContainer component={Paper} sx={{ maxHeight: 440 }}>
                  <Table
                    stickyHeader
                    sx={{
                      '& .MuiTableCell-head': { lineHeight: 1, padding: 1 },
                    }}
                  >
                    <TableHead>
                      <StyledTableRow>
                        <TableCell padding="checkbox">
                          <IconButton
                            size="small"
                            onClick={() =>
                              setSelectFieldConfig((prevState) =>
                                prevState.map(() => !prevState[0])
                              )
                            }
                          >
                            {selectedFieldConfig.every((value) => value) ? (
                              <CheckBoxIcon fontSize="small" />
                            ) : (
                              <CheckBoxOutlineBlankIcon fontSize="small" />
                            )}
                          </IconButton>
                        </TableCell>
                        <TableCell
                          sx={{ minWidth: '16rem', textAlign: 'center' }}
                        >
                          Field Type
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex' }}>
                            <Box
                              sx={{
                                width: '23em',
                                textAlign: 'center',
                                marginRight: '2em',
                              }}
                            >
                              Field Key
                            </Box>
                            <Box
                              sx={{
                                width: '23em',
                                textAlign: 'center',
                                marginRight: '2em',
                              }}
                            >
                              Display Name
                            </Box>
                            <Box
                              sx={{
                                width: '23em',
                                textAlign: 'center',
                                marginRight: '2em',
                              }}
                            >
                              Input Type
                            </Box>
                          </Box>
                        </TableCell>
                      </StyledTableRow>
                    </TableHead>

                    <TableBody>
                      {fieldsConfigurations.map((_, fieldConfigIndex) => {
                        return (
                          <StyledTableRow key={fieldConfigIndex}>
                            <StyledTableCell
                              padding="checkbox"
                              sx={{ verticalAlign: 'top' }}
                            >
                              <IconButton
                                size="small"
                                onClick={() =>
                                  toggleFieldSelection(fieldConfigIndex)
                                }
                              >
                                {selectedFieldConfig[fieldConfigIndex] ? (
                                  <CheckBoxIcon fontSize="small" />
                                ) : (
                                  <CheckBoxOutlineBlankIcon fontSize="small" />
                                )}
                              </IconButton>
                            </StyledTableCell>
                            <StyledTableCell
                              width="20em"
                              sx={{
                                verticalAlign: 'top',
                                borderRight:
                                  getValues(
                                    `fieldsConfiguration.${fieldConfigIndex}.type`
                                  ) !== 'single'
                                    ? `1px solid #c3c3c3`
                                    : 'none',
                              }}
                            >
                              <Box>
                                <SelectFilter
                                  sx={{
                                    width: '20em',
                                    display: 'block',
                                    marginBottom: '1em',
                                  }}
                                  options={FieldType}
                                  placeholder="Select field type"
                                  onChange={(_, value) => {
                                    const selectedFieldType = (value as OptionT)
                                      .value;
                                    console.log(
                                      'selectvalue',
                                      selectedFieldType
                                    );
                                    setValue(
                                      `fieldsConfiguration.${fieldConfigIndex}.type`,
                                      selectedFieldType,
                                      { shouldValidate: true }
                                    );
                                  }}
                                  fullWidth
                                  defaultValue={FieldType.find(
                                    (opt) =>
                                      opt.value ===
                                      getValues(
                                        `fieldsConfiguration.${fieldConfigIndex}.type`
                                      )
                                  )}
                                  error={Boolean(
                                    formState.errors.fieldsConfiguration?.[
                                      fieldConfigIndex
                                    ]?.type
                                  )}
                                  helperText={
                                    Boolean(
                                      formState.errors.fieldsConfiguration?.[
                                        fieldConfigIndex
                                      ]?.type
                                    ) && 'Required'
                                  }
                                />
                                {getValues(
                                  `fieldsConfiguration.${fieldConfigIndex}.type`
                                ).length > 0 &&
                                getValues(
                                  `fieldsConfiguration.${fieldConfigIndex}.type`
                                ) !== 'single' ? (
                                  <React.Fragment>
                                    <Box>
                                      <InputLabel
                                        sx={{
                                          mt: 1,
                                          color: themeConfig.DARK_MODE_THEME,
                                        }}
                                      >
                                        {getValues(
                                          `fieldsConfiguration.${fieldConfigIndex}.type`
                                        )[0].toUpperCase() +
                                          getValues(
                                            `fieldsConfiguration.${fieldConfigIndex}.type`
                                          ).slice(1)}{' '}
                                        Name
                                      </InputLabel>
                                      <Input
                                        sx={{
                                          width: '20em',
                                          display: 'block',
                                        }}
                                        size="small"
                                        placeholder={`Enter ${getValues(`fieldsConfiguration.${fieldConfigIndex}.type`)} name`}
                                        {...register(
                                          `fieldsConfiguration.${fieldConfigIndex}.name`
                                        )}
                                        error={Boolean(
                                          formState.errors
                                            .fieldsConfiguration?.[
                                            fieldConfigIndex
                                          ]?.name
                                        )}
                                        helperText={
                                          Boolean(
                                            formState.errors
                                              .fieldsConfiguration?.[
                                              fieldConfigIndex
                                            ]?.name
                                          ) &&
                                          formState.errors
                                            .fieldsConfiguration?.[
                                            fieldConfigIndex
                                          ]?.name?.message
                                        }
                                      />
                                    </Box>
                                    <Box>
                                      <InputLabel
                                        sx={{
                                          mt: 1,
                                          mb: -1.5,
                                          color: themeConfig.DARK_MODE_THEME,
                                        }}
                                      >
                                        {getValues(
                                          `fieldsConfiguration.${fieldConfigIndex}.type`
                                        )[0].toUpperCase() +
                                          getValues(
                                            `fieldsConfiguration.${fieldConfigIndex}.type`
                                          ).slice(1)}{' '}
                                        Key
                                      </InputLabel>
                                      <Input
                                        size="small"
                                        sx={{ margin: '1em 0' }}
                                        placeholder={`Enter key`}
                                        {...register(
                                          `fieldsConfiguration.${fieldConfigIndex}.key`
                                        )}
                                        error={Boolean(
                                          formState.errors
                                            .fieldsConfiguration?.[
                                            fieldConfigIndex
                                          ]?.key
                                        )}
                                        helperText={
                                          Boolean(
                                            formState.errors
                                              .fieldsConfiguration?.[
                                              fieldConfigIndex
                                            ]?.key
                                          ) &&
                                          formState.errors
                                            .fieldsConfiguration?.[
                                            fieldConfigIndex
                                          ]?.key?.message
                                        }
                                      />
                                    </Box>
                                    <StyledToggleButton
                                      onClick={() => {
                                        const value = !getValues(
                                          `fieldsConfiguration.${fieldConfigIndex}.pageSpecific`
                                        );
                                        setValue(
                                          `fieldsConfiguration.${fieldConfigIndex}.pageSpecific`,
                                          value,
                                          { shouldValidate: true }
                                        );
                                      }}
                                      selected={getValues(
                                        `fieldsConfiguration.${fieldConfigIndex}.pageSpecific`
                                      )}
                                      value={''}
                                    >
                                      <Grid
                                        container
                                        alignContent="center"
                                        alignItems="center"
                                      >
                                        <Grid item sm={10}>
                                          <Typography
                                            sx={{
                                              fontSize: 13,
                                              fontWeight: 800,
                                            }}
                                          >
                                            Page Specific
                                          </Typography>
                                        </Grid>
                                        <Grid item sm={2}>
                                          <DescriptionIcon
                                            sx={{
                                              fontSize: 15,
                                            }}
                                          />
                                        </Grid>
                                      </Grid>
                                    </StyledToggleButton>
                                  </React.Fragment>
                                ) : (
                                  <React.Fragment>
                                    <StyledToggleButton
                                      onClick={() => {
                                        const value = !getValues(
                                          `fieldsConfiguration.${fieldConfigIndex}.pageSpecific`
                                        );
                                        setValue(
                                          `fieldsConfiguration.${fieldConfigIndex}.pageSpecific`,
                                          value,
                                          { shouldValidate: true }
                                        );
                                      }}
                                      selected={getValues(
                                        `fieldsConfiguration.${fieldConfigIndex}.pageSpecific`
                                      )}
                                      value={''}
                                    >
                                      <Grid
                                        container
                                        alignContent="center"
                                        alignItems="center"
                                      >
                                        <Grid item sm={10}>
                                          <Typography
                                            sx={{
                                              fontSize: 13,
                                              fontWeight: 800,
                                            }}
                                          >
                                            Page Specific
                                          </Typography>
                                        </Grid>
                                        <Grid item sm={2}>
                                          <DescriptionIcon
                                            sx={{
                                              fontSize: 15,
                                            }}
                                          />
                                        </Grid>
                                      </Grid>
                                    </StyledToggleButton>
                                  </React.Fragment>
                                )}
                              </Box>
                            </StyledTableCell>
                            {/* Field Inputs */}
                            <StyledTableCell colSpan={4}>
                              <Children fieldConfigIndex={fieldConfigIndex} />
                            </StyledTableCell>
                          </StyledTableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </Box>
            <AlertModal
              handleClose={handleSaveAlertModalClose}
              handleFunction={() => navigate('/documenttypes')}
              open={saveAlert}
              content={{
                header: 'ALERT',
                body: 'Are you sure ? Existing progress will be lost.',
              }}
              approveButtonText="OK"
            />
            {excelModalOpen && parsedExcelData && (
              <ExcelDataModal 
                data={parsedExcelData}
                onClose={() => setExcelModalOpen(false)}
                onConfirm={handleExcelDataConfirm}
              />
            )}
          </React.Fragment>
        </form>
      </FormProvider>
    </Box>
  );
};

const Children = ({ fieldConfigIndex }: { fieldConfigIndex: number }) => {
  const { projectId, documentId } = useParams();
  
  const { register, setValue, getValues, formState } =
    useFormContext<CreateDocumentTypeSchemaT>();
  const {
    fields,
    append: appendField,
    remove: removeField,
  } = useFieldArray({
    name: `fieldsConfiguration.${fieldConfigIndex}.fields`,
  });

  const [, setShowAddOption] = useState({
    fieldConfigIndex: -1,
    fieldIndex: -1,
    show: false,
  });

  const [showModal, setShowModal] = React.useState<boolean>(false);
  const [currentFieldIndex, setCurrentFieldIndex] = React.useState<number>(-1);

  return (
    <React.Fragment>
      {fields.map((_, fieldIndex) => (
        <Box sx={{ marginBottom: '2em' }} key={fieldIndex}>
          <Box
            key={`field${fieldIndex}`}
            sx={{
              display: 'flex',
              marginBottom: '1em',
            }}
            gap={3}
          >
            <Input
              placeholder="Enter field key"
              size="small"
              {...register(
                `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.key`
              )}
              error={Boolean(
                formState.errors.fieldsConfiguration?.[fieldConfigIndex]
                  ?.fields?.[fieldIndex]?.key
              )}
              helperText={
                Boolean(
                  formState.errors.fieldsConfiguration?.[fieldConfigIndex]
                    ?.fields?.[fieldIndex]?.key
                ) &&
                formState.errors.fieldsConfiguration?.[fieldConfigIndex]
                  ?.fields?.[fieldIndex]?.key?.message
              }
              sx={{ width: '23em' }}
            />
            <Input
              placeholder="Enter display name"
              size="small"
              {...register(
                `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.name`
              )}
              error={Boolean(
                formState.errors.fieldsConfiguration?.[fieldConfigIndex]
                  ?.fields?.[fieldIndex]?.name
              )}
              helperText={
                Boolean(
                  formState.errors.fieldsConfiguration?.[fieldConfigIndex]
                    ?.fields?.[fieldIndex]?.name
                ) && 'Required'
              }
              sx={{ width: '23em' }}
            />
            <SelectFilter
              options={InputType}
              placeholder="Select input type"
              {...register(
                `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.type`
              )}
                displayOverride={(() => {
                  const currentType = getValues(
                    `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.type`
                  );
                  if (currentType === 'date') {
                    const fmt = getValues(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.fieldFormat`
                    ) as string | undefined;
                    console.log('displayOverride fmt:', fmt,fmt?.length);
                    return fmt && fmt.length ? fmt : undefined;
                  }
                  return undefined;
                })()}
              onChange={(_, value) => {
                const opted = value as OptionT & { selectedDropdownOption?: string };                
                if (
                  opted.value === 'nonDependencydropdown' ||
                  opted.value === 'dependencydropdown'
                ) {
                  setShowAddOption({
                    fieldConfigIndex: fieldConfigIndex,
                    fieldIndex: fieldIndex,
                    show: true,
                  });
                } else {
                  setShowAddOption({
                    fieldConfigIndex: -1,
                    fieldIndex: -1,
                    show: false,
                  });
                }
                if (opted.value === 'date' && opted.selectedDropdownOption) {
                  setValue(
                    `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.fieldFormat`,
                    opted.selectedDropdownOption
                  );
                }
                if(opted.value !== 'date') {
                  setValue(
                    `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.fieldFormat`,
                    ''
                  );
                } 
                setValue(
                  `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.type`,
                  opted.value
                );
                // Debug: log field state, full form values, and formState
                try {
                  // eslint-disable-next-line no-console
                  console.log('Current field state:', getValues(
                    `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}`
                  ));
                  // eslint-disable-next-line no-console
                  console.log('Entire form values:', getValues());
                  // eslint-disable-next-line no-console
                  console.log('FormState snapshot:', formState);
                } catch (e) {
                  // eslint-disable-next-line no-console
                  console.log('Debug log error:', e);
                }
              }}
              error={Boolean(
                formState.errors.fieldsConfiguration?.[fieldConfigIndex]
                  ?.fields?.[fieldIndex]?.type
              )}
              helperText={
                Boolean(
                  formState.errors.fieldsConfiguration?.[fieldConfigIndex]
                    ?.fields?.[fieldIndex]?.type
                ) && 'Required'
              }
              defaultValue={(() => {
                const currentType = getValues(
                  `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.type`
                ) as string | undefined;
                if (currentType === 'date') {
                  const fmt = getValues(
                    `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.fieldFormat`
                  ) as string | undefined;
                  if (fmt && fmt.length) {
                    return InputType.find(
                      (opt) => opt.value === 'date'
                    );
                  }
                }
                return InputType.find(
                  (opt) =>
                    opt.value ===
                    getValues(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.type`
                    )
                );
              })()}
              sx={{ width: '23em' }}
            />
            <Box>
              <IconButton
                disabled={
                  getValues(`fieldsConfiguration.${fieldConfigIndex}.fields`)
                    .length === 1
                }
                onClick={() => {
                  removeField(fieldIndex);
                }}
              >
                <CloseIcon
                  sx={{
                    color:
                      getValues(
                        `fieldsConfiguration.${fieldConfigIndex}.fields`
                      ).length !== 1
                        ? themeConfig.VALIDATION_ERROR_COLOR
                        : themeConfig.SECONDARY_MAIN_COLOR,
                  }}
                />
              </IconButton>
            </Box>
          </Box>
          <Box>
            <Stack>
              <ToggleButtonGroup size="small" sx={{ width: '73em' }}>
                <StyledToggleButton
                  onClick={() => {
                    const value = !getValues(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.isAIBuildIn`
                    );
                    setValue(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.isAIBuildIn`,
                      value,
                      { shouldValidate: true }
                    );
                  }}
                  selected={getValues(
                    `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.isAIBuildIn`
                  )}
                  value={''}
                >
                  <Grid container alignContent={'center'} alignItems={'center'}>
                    <Grid item sm={10}>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 800,
                        }}
                      >
                        AI-Field
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      sm={2}
                      sx={{ display: 'flex', alignItems: 'center' }}
                    >
                      <PsychologyIcon sx={{ fontSize: 15 }} />
                    </Grid>
                  </Grid>
                </StyledToggleButton>
                <StyledToggleButton
                  onClick={() => {
                    const value = !getValues(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.mandatory`
                    );
                    setValue(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.mandatory`,
                      value,
                      { shouldValidate: true }
                    );
                  }}
                  selected={getValues(
                    `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.mandatory`
                  )}
                  value={''}
                >
                  <Grid container alignContent={'center'} alignItems={'center'}>
                    <Grid item sm={10}>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 800,
                        }}
                      >
                        Mandatory
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      sm={2}
                      sx={{ display: 'flex', alignItems: 'center' }}
                    >
                      <ReportGmailerrorredIcon sx={{ fontSize: 15 }} />
                    </Grid>
                  </Grid>
                </StyledToggleButton>
                <StyledToggleButton
                  onClick={() => {
                    const value = !getValues(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.hidden`
                    );
                    setValue(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.hidden`,
                      value,
                      { shouldValidate: true }
                    );
                  }}
                  selected={getValues(
                    `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.hidden`
                  )}
                  value={''}
                >
                  <Grid container alignContent="center" alignItems="center">
                    <Grid item sm={10}>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 800,
                        }}
                      >
                        Hidden
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      sm={2}
                      sx={{ display: 'flex', alignItems: 'center' }}
                    >
                      {/* <FunctionsIcon sx={{fontSize: 15}} /> */}
                      <VisibilityOffIcon sx={{ fontSize: 15 }} />
                    </Grid>
                  </Grid>
                </StyledToggleButton>
                <StyledToggleButton
                  onClick={() => {
                    const value = !getValues(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.readOnly`
                    );
                    setValue(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.readOnly`,
                      value,
                      { shouldValidate: true }
                    );
                  }}
                  selected={getValues(
                    `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.readOnly`
                  )}
                  value={''}
                >
                  <Grid container alignContent="center" alignItems="center">
                    <Grid item sm={10}>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 800,
                        }}
                      >
                        Readonly
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      sm={2}
                      sx={{ display: 'flex', alignItems: 'center' }}
                    >
                      <MarkEmailReadIcon sx={{ fontSize: 15 }} />
                    </Grid>
                  </Grid>
                </StyledToggleButton>
                {/* <StyledToggleButton
                  onClick={() => {
                    const value = !getValues(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.formulaDerived`
                    );
                    setValue(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.formulaDerived`,
                      value,
                      { shouldValidate: true }
                    );
                  }}
                  selected={getValues(
                    `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.formulaDerived`
                  )}
                  value={''}
                >
                  <Grid container alignContent="center" alignItems="center">
                    <Grid item sm={10}>
                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 800,
                        }}
                      >
                        Formula derived
                      </Typography>
                    </Grid>
                    <Grid item sm={2}>
                      <FunctionsIcon sx={{ fontSize: 15 }} />
                    </Grid>
                  </Grid>
                </StyledToggleButton> */}
                {(getValues(
                  `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.type`
                ) === 'dependencydropdown' ||
                  getValues(
                    `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.type`
                  ) === 'nonDependencydropdown') && (
                  <StyledToggleButton
                    onClick={() => {
                      const value = !getValues(
                        `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.allowAddOption`
                      );
                      setValue(
                        `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.allowAddOption`,
                        value,
                        { shouldValidate: true }
                      );
                    }}
                    selected={getValues(
                      `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.allowAddOption`
                    )}
                    value={''}
                  >
                    <Grid container alignContent="center" alignItems="center">
                      <Grid item sm={10}>
                        <Typography
                          sx={{
                            fontSize: 13,
                            fontWeight: 800,
                          }}
                        >
                          Allow Add Values
                        </Typography>
                      </Grid>
                      <Grid item sm={2}>
                        <PostAddIcon sx={{ fontSize: 15 }} />
                      </Grid>
                    </Grid>
                  </StyledToggleButton>
                )}
              </ToggleButtonGroup>
            </Stack>
            <div style={{ marginTop: '1rem' }}>
              {getValues(
                `fieldsConfiguration.${fieldConfigIndex}.fields.${fieldIndex}.type`
              ) === 'nonDependencydropdown' && (
                <Button
                  onClick={() => {
                    setCurrentFieldIndex(fieldIndex);
                    setShowModal(true);
                  }}
                >
                  Initialize Dropdown Values
                </Button>
              )}
            </div>
          </Box>
        </Box>
      ))}
      {getValues(`fieldsConfiguration.${fieldConfigIndex}.type`) &&
        getValues(`fieldsConfiguration.${fieldConfigIndex}.type`) !==
          'single' && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              marginTop: '1em',
            }}
          >
            <IconButton
              onClick={() => {
                appendField({
                  key: '',
                  name: '',
                  type: 'short',
                    fieldFormat: '',
                  mandatory: false,
                  isAIBuildIn: false,
                  customValidation: '',
                  readOnly: false,  
                  hidden: false,
                  formulaDerived: false,
                });
              }}
            >
              <AddCircleOutlinedIcon sx={{ fontSize: 15 }} />
            </IconButton>
            <Typography>{`New ${getValues(`fieldsConfiguration.${fieldConfigIndex}.type`)} Field`}</Typography>
          </Box>
        )}
      {showModal && currentFieldIndex >= 0 && (
        <InitializedNonDependencyDialog
          open={showModal}
          onClose={() => {
            setShowModal(false);
            setCurrentFieldIndex(-1);
          }}
          title="Initialize Dropdown Values"
          
          projectId={projectId || ''}
          docType={getValues('docType') || ''}
          fieldKey={
            getValues(
              `fieldsConfiguration.${fieldConfigIndex}.fields.${currentFieldIndex}.key`
            ) || ''
          }
          fieldName={
            getValues(
              `fieldsConfiguration.${fieldConfigIndex}.fields.${currentFieldIndex}.name`
            ) || ''
          }
          projectDocumentTypeId={documentId || ''}
          onSuccess={(dropdownId, values) => {
            console.log('Dropdown initialized with ID:', dropdownId);
            // Update form state with the saved dropdown values
            if (values && currentFieldIndex >= 0) {
              setValue(
                `fieldsConfiguration.${fieldConfigIndex}.fields.${currentFieldIndex}.value`,
                values,
                { shouldValidate: false }
              );
            }
            toast.success('Dropdown values saved successfully!');
          }}
        />
      )}
    </React.Fragment>
  );
};

export default DocumentConfiguration;