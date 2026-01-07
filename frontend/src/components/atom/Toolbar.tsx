/* eslint-disable @typescript-eslint/no-explicit-any */
import { Download } from '@mui/icons-material';
import {
  AppBar,
  Box,
  Icon,
  IconButton,
  MenuItem,
  Select,
  Slider,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import React from 'react';
import BoundingBox from './icons/BoundingBox';
import Move from './icons/Move';
// import Pan from './icons/Pan';
import ZoomIn from './icons/ZoomIn';
import ZoomOut from './icons/ZoomOut';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import DisableBoundingBox from './icons/DisableBoundingBox';
import { useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store/store';
import { useDispatch } from 'react-redux';
import { update } from '../../store/Slice/reviewPageSelectionSlice';

interface DocumentViewerToolbarProps {
  currentPage: number;
  totalPages: number;
  documentType: string;
  onNavigate: (page: number) => void;
  onZoomChange: (zoom: number) => void;
  onDownload: () => void;
  onPrint: () => void;
  onSearch: (query: string) => void;
  mode?: boolean;
  setMode: (value: boolean) => void;
  zoom?: number;
  setZoom: (value: number) => void;
  hidePageNumberAndDocumentType: boolean;
  doctypeIdsPages: Map<string, string[]> | undefined;
  docId: string;
  documentTypeId: string;
  fileDetailsFromStore: any;
}

const StyledToolbar = styled(Toolbar)(({ theme }) => ({
  minHeight: '40px',
  backgroundColor: theme.palette.text.primary,
  color: 'white',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: theme.spacing(0, 2),
}));

const PageInfo = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  '& > *': {
    margin: theme.spacing(0, 0.5),
  },
  gap: '0.1rem',
}));

const ZoomControl = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  '& .MuiSlider-root': {
    width: 100,
    marginLeft: theme.spacing(1),
    marginRight: theme.spacing(1),
  },
}));

// const SearchBox = styled(Box)(({ theme }) => ({
//   display: 'flex',
//   alignItems: 'center',
//   borderRadius: theme.shape.borderRadius,
//   border: '1px solid #fff',
//   padding: '2px 8px',
//   marginLeft: theme.spacing(2),
// }));

// const StyledInputBase = styled(InputBase)(() => ({
//   color: 'inherit',
//   '& .MuiInputBase-input': {
//     padding: '4px 0',
//     width: '120px',
//   },
// }));

const DocumentViewerToolbar: React.FC<DocumentViewerToolbarProps> = ({
  totalPages,
  onZoomChange,
  onDownload,
  setMode,
  mode,
  zoom = 50,
  setZoom,
  currentPage,
  documentType,
  hidePageNumberAndDocumentType,
  doctypeIdsPages,
  fileDetailsFromStore,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const selectedPage = useSelector((state: RootState) => state.reviewSelection);
  const handleZoomChange = (_: Event, newValue: number | number[]) => {
    const newZoom = Array.isArray(newValue) ? newValue[0] : newValue;
    setZoom(newZoom);
    onZoomChange(newZoom);
  };

  const handlePageSelectionChange = (
    index: number,
    docId: string,
    pageId: string,
    documentTypeId: string
  ) => {
    const documentTypeName =
      documentTypeId !== '' && documentTypeId !== null
        ? fileDetailsFromStore.fileDetails.available_doc_types[documentTypeId]
            .doc_type
        : '';
    const collectionItemsWithOpenBooleanValue: any = {};
    let updateFieldFocus: any = {};
    if (documentTypeName !== '') {
      // eslint-disable-next-line prettier/prettier
      Object.keys(
        fileDetailsFromStore.fileDetails.documenttype_configuration[
          documentTypeId
        ].fieldsConfiguration
      )
        .filter((field) => field.split('@')[1] === 'collection')
        .forEach((item) => {
          collectionItemsWithOpenBooleanValue[item] = false;
        });
    }
    const focusElement = selectedPage.fieldOnFocus;
    if (
      focusElement.focusFieldDocumentTypeId === '' ||
      focusElement.focusFieldDocumentTypeId !== documentTypeId ||
      focusElement.focusFieldDocumentId !== docId
    ) {
      updateFieldFocus = {};
    } else {
      if (focusElement.focusFieldPageSpecific) {
        const splitFocusGroupkey =
          typeof focusElement.focusGroupKey === 'string'
            ? focusElement.focusGroupKey.split('@')
            : [];
        const updateFocusGroupkey = `${index}@${splitFocusGroupkey[1]}@${splitFocusGroupkey[2]}`;
        let fieldFocus = {};
        if (
          focusElement.focusElementType === 'single' ||
          focusElement.focusElementType === 'multipart'
        ) {
          if (focusElement.focusElementType === 'single') {
            fieldFocus =
              fileDetailsFromStore.fileDetails.document_field_values[docId][
                updateFocusGroupkey
              ]['field'];
          } else {
            fieldFocus =
              fileDetailsFromStore.fileDetails.document_field_values[docId][
                updateFocusGroupkey
              ]['field'][focusElement.focusElementKey as string];
          }
        }
        updateFieldFocus = {
          ...fieldFocus,
          focusGroupKey: updateFocusGroupkey,
          focusElementKey: focusElement.focusElementKey,
          focusElementRow: focusElement.focusElementRow,
          focusElementType: focusElement.focusElementType,
          focusFieldDocumentTypeId: focusElement.focusFieldDocumentTypeId,
          focusFieldDocumentId: focusElement.focusFieldDocumentId,
          focusFieldPageSpecific: focusElement.focusFieldPageSpecific,
        };
      } else {
        updateFieldFocus = {};
      }
    }
    dispatch(
      update({
        index,
        docId,
        pageId,
        documentTypeId,
        documentTypeName,
        collectionOpened: collectionItemsWithOpenBooleanValue,
        fieldFocus: updateFieldFocus,
      })
    );
  };

  const handlePreviousDocument = () => {
    let findIndexOfCurrentDocumentId = 0;
    fileDetailsFromStore.fileDetails.document_pages.forEach(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (item: any, index: number) => {
        if (item.doc_id === selectedPage.selecteddocumentId) {
          findIndexOfCurrentDocumentId = index;
        }
      }
    );
    const documentPages = fileDetailsFromStore.fileDetails.document_pages;
    const nextDocumentFromCurrentDocument =
      documentPages[
        findIndexOfCurrentDocumentId - 1 < 0
          ? documentPages.length - 1
          : findIndexOfCurrentDocumentId - 1
      ];
    const initialPageId = Object.keys(nextDocumentFromCurrentDocument.pages)[0];
    dispatch(
      update({
        index:
          nextDocumentFromCurrentDocument.pages[initialPageId].display_order,
        docId: nextDocumentFromCurrentDocument.doc_id,
        pageId: initialPageId,
        documentTypeId: nextDocumentFromCurrentDocument.doctype_id,
        documentTypeName:
          fileDetailsFromStore.fileDetails?.available_doc_types[
            nextDocumentFromCurrentDocument.doctype_id
          ].doc_type,
        collectionOpened: {},
        fieldFocus: {},
      })
    );
  };

  const handleNextDocument = () => {
    let findIndexOfCurrentDocumentId = 0;
    fileDetailsFromStore.fileDetails.document_pages.forEach(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (item: any, index: number) => {
        if (item.doc_id === selectedPage.selecteddocumentId) {
          findIndexOfCurrentDocumentId = index;
        }
      }
    );
    const documentPages = fileDetailsFromStore.fileDetails.document_pages;
    const nextDocumentFromCurrentDocument =
      documentPages[
        findIndexOfCurrentDocumentId + 1 > documentPages.length - 1
          ? 0
          : findIndexOfCurrentDocumentId + 1
      ];
    const initialPageId = Object.keys(nextDocumentFromCurrentDocument.pages)[0];
    dispatch(
      update({
        index:
          nextDocumentFromCurrentDocument.pages[initialPageId].display_order,
        docId: nextDocumentFromCurrentDocument.doc_id,
        pageId: initialPageId,
        documentTypeId: nextDocumentFromCurrentDocument.doctype_id,
        documentTypeName:
          fileDetailsFromStore.fileDetails?.available_doc_types[
            nextDocumentFromCurrentDocument.doctype_id
          ].doc_type,
        collectionOpened: {},
        fieldFocus: {},
      })
    );
  };

  const handlePreviousPage = () => {
    if (doctypeIdsPages) {
      const mapLength = Array.from(doctypeIdsPages.keys()).length;
      const nextPageOrder = currentPage - 1 < 1 ? mapLength : currentPage - 1;
      const pageIndex = currentPage - 1 < 1 ? mapLength - 1 : currentPage - 2;
      const pageId = Array.from(doctypeIdsPages.keys())[pageIndex];
      const doctypeId = doctypeIdsPages.get(pageId)?.[0];
      const docId = doctypeIdsPages.get(pageId)?.[1];

      if (docId && doctypeId) {
        handlePageSelectionChange(nextPageOrder, docId, pageId, doctypeId);
      }
    }
  };

  const handleNextPage = () => {
    if (doctypeIdsPages) {
      const mapLength = Array.from(doctypeIdsPages.keys()).length;
      const nextPageOrder = currentPage + 1 > mapLength ? 1 : currentPage + 1;
      const pageIndex = currentPage > mapLength - 1 ? 0 : currentPage;
      const pageId = Array.from(doctypeIdsPages.keys())[pageIndex];
      const doctypeId = doctypeIdsPages.get(pageId)?.[0];
      const docId = doctypeIdsPages.get(pageId)?.[1];

      if (docId && doctypeId) {
        handlePageSelectionChange(nextPageOrder, docId, pageId, doctypeId);
      }
    }
  };

  return (
    <AppBar position="static" elevation={0}>
      <StyledToolbar>
        {hidePageNumberAndDocumentType ? (
          <PageInfo>
            <div style={{ display: 'flex', gap: '0.2rem' }}>
              <Typography variant="body2">Doctype:</Typography>
              <Typography variant="body2">{documentType}</Typography>
            </div>
            <div style={{ display: 'flex', gap: '0.2rem' }}>
              <Typography variant="body2">Page:</Typography>
              <Typography variant="body2">
                {currentPage} of {totalPages}
              </Typography>
            </div>
          </PageInfo>
        ) : (
          ''
        )}

        <Box>
          <IconButton onClick={handlePreviousDocument}>
            <Tooltip title="Previous Document">
              <KeyboardDoubleArrowLeftIcon
                fontSize="small"
                sx={{ color: 'white' }}
              />
            </Tooltip>
          </IconButton>
          <IconButton onClick={handlePreviousPage}>
            <Tooltip title="Previous Page">
              <NavigateBeforeIcon fontSize="small" sx={{ color: 'white' }} />
            </Tooltip>
          </IconButton>
          <IconButton onClick={handleNextPage}>
            <Tooltip title="Next Page">
              <NavigateNextIcon fontSize="small" sx={{ color: 'white' }} />
            </Tooltip>
          </IconButton>
          <IconButton onClick={handleNextDocument}>
            <Tooltip title="Next Document">
              <KeyboardDoubleArrowRightIcon
                fontSize="small"
                sx={{ color: 'white' }}
              />
            </Tooltip>
          </IconButton>
        </Box>

        <ZoomControl>
          <IconButton
            size="small"
            color="inherit"
            onClick={() =>
              handleZoomChange({} as Event, Math.max(zoom - 10, 0))
            }
          >
            <Icon>
              <ZoomOut />
            </Icon>
          </IconButton>
          <Slider
            value={zoom}
            onChange={handleZoomChange}
            aria-labelledby="zoom-slider"
            min={0}
            max={200}
            sx={{ color: 'primary.light' }}
          />
          <IconButton
            size="small"
            color="inherit"
            onClick={() =>
              handleZoomChange({} as Event, Math.min(zoom + 10, 200))
            }
          >
            <Icon>
              <ZoomIn />
            </Icon>
          </IconButton>
          <Select
            value={zoom}
            onChange={(e) =>
              handleZoomChange({} as Event, e.target.value as number)
            }
            variant="standard"
            sx={{ color: 'white', '& .MuiSelect-icon': { color: 'white' } }}
          >
            {Array(20)
              .fill(1)
              .map((_, index) => (
                <MenuItem value={(index + 1) * 10} key={index}>
                  {(index + 1) * 10}%
                </MenuItem>
              ))}
          </Select>
          {/* <IconButton
            size="small"
            color="inherit"
            sx={{ backgroundColor: mode === 'pan' ? '#6666CC' : '' }}
            onClick={() => setMode('pan')}
          >
            <Icon>
              <Pan />
            </Icon>
          </IconButton> */}
          <IconButton
            size="small"
            color="inherit"
            sx={{ backgroundColor: !mode ? '#6666CC' : '' }}
            onClick={() => setMode(false)}
          >
            <Icon>
              <Move />
            </Icon>
          </IconButton>
          <IconButton
            size="small"
            color="inherit"
            sx={{
              backgroundColor: mode ? '#6666CC' : '',
              display: 'flex',
              justifyContent: 'center',
            }}
            onClick={() => setMode(true)}
            disabled={
              Object.keys(selectedPage.fieldOnFocus).length ? false : true
            }
          >
            <Icon>
              {Object.keys(selectedPage.fieldOnFocus).length ? (
                <BoundingBox
                  customColor={
                    Array.isArray(selectedPage.fieldOnFocus.qc_updated_bbox) &&
                    selectedPage.fieldOnFocus.qc_updated_bbox.length
                      ? '#ffff'
                      : '#FF0000'
                  }
                />
              ) : (
                <DisableBoundingBox />
              )}
            </Icon>
          </IconButton>
        </ZoomControl>

        {/* <SearchBox>
          <StyledInputBase
            placeholder="Search"
            inputProps={{ 'aria-label': 'search' }}
            onChange={(e) => onSearch(e.target.value)}
          />
          <IconButton size="small" sx={{ color: 'white', padding: 0 }}>
            <Search fontSize="small" />
          </IconButton>
        </SearchBox> */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton color="inherit" onClick={onDownload}>
            <Download />
          </IconButton>
        </Box>
      </StyledToolbar>
    </AppBar>
  );
};

export default DocumentViewerToolbar;
