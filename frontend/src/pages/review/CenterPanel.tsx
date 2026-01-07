/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from 'react';
import DocumentViewerToolbar from '../../components/atom/Toolbar';
import FileTable from './components/FileTable';
import KonvaCanvas from './components/konvaCanvas';

// import Typography from '@mui/material/Typography';
// import { makeStyles, createStyles } from '@mui/styles';
import { useDispatch } from 'react-redux';
import { updateCollectionRow } from '../../store/Slice/reviewDocumentDetailsSlice';
import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import { themeConfig } from '../../theme';
// import { IconButton, Tooltip } from '@mui/material';
// import { updateCollectionOpen } from '../../store/Slice/reviewPageSelectionSlice';
// import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
// import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

const CenterPanel = ({
  fileDetailsFromStore,
  selectedPage,
  fileFieldsError,
  leftPanelCollapsed,
}: {
  fileDetailsFromStore: any;
  selectedPage: any;
  fileFieldsError: any;
  leftPanelCollapsed: boolean;
}) => {
  const [isDrawBoundingBox, setIsDrawBoundingBox] = useState(false);
  // const [modeOfCanvasEditor, setModeOfCanvasEditor] = useState('');
  const [zoom, setZoom] = useState<number>(40);
  const [imageUrl, setImageUrl] = useState('');
  const [rotationImage, setRotationImage] = useState(0);
  // const [pageIds, setPageIds] = useState<string[]>([]);
  const [pagesMapToDoctypeIds, setPagesMapToDoctypeIds] =
    useState<Map<string, string[]>>();
  const [canvasHeight, setCanvasHeight] = useState(70); // initial hight of canvas

  const dispatch = useDispatch();

  useEffect(() => {
    if (
      selectedPage.selecteddocumentId !== '' &&
      selectedPage.selectedDocumentTypeId !== '' &&
      fileDetailsFromStore.fileDetails !== null
    ) {
      const getSelectedDocumentIdPages =
        fileDetailsFromStore.fileDetails.document_pages.filter(
          (item: any) => item.doc_id === selectedPage.selecteddocumentId
        )[0];
      if (getSelectedDocumentIdPages.pages[selectedPage.selectedPageId]) {
        const getPage =
          getSelectedDocumentIdPages.pages[selectedPage.selectedPageId];
        setRotationImage(getPage ? getPage.rotation_deg : 0);
        setImageUrl(
          import.meta.env.VITE_IMAGE_URI + `/${getPage.main_image.url_path}`
        );
      }
    }
  }, [fileDetailsFromStore, fileFieldsError, JSON.stringify(selectedPage)]);

  useEffect(() => {
    if (fileDetailsFromStore) {
      const mp: Map<string, string[]> = new Map();
      Object.values(fileDetailsFromStore.fileDetails.document_pages).forEach(
        (val: any) => {
          const doctypeArray: string[] = [];
          doctypeArray.push(val.doctype_id);
          doctypeArray.push(val.doc_id);
          Object.keys(val.pages).forEach((pageId) => {
            mp.set(pageId, doctypeArray);
          });
        }
      );
      setPagesMapToDoctypeIds(mp);
    }
  }, [fileDetailsFromStore]);

  const handleDownload = () => {
    window.open(
      `${import.meta.env.VITE_IMAGE_URI}/${fileDetailsFromStore.fileDetails.file_meta.pdf}`,
      '_blank'
    );
  };

  const addNewRow = (item: any) => {
    if (selectedPage.collectionOpened[`${item}`]) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const columnData: any = [];
      const documentDetails = fileDetailsFromStore.fileDetails;
      const tableData = fileDetailsFromStore.fileDetails
        .documenttype_configuration[selectedPage.selectedDocumentTypeId][
        'fieldsConfiguration'
      ][
        `${fileDetailsFromStore.fileDetails.available_doc_types[selectedPage.selectedDocumentTypeId].doc_type}@collection@${item.split('@')[2]}`
      ]['pageSpecific']
        ? fileDetailsFromStore.fileDetails.document_field_values[
            selectedPage.selecteddocumentId
          ][item]
        : fileDetailsFromStore.fileDetails.document_field_values[
            selectedPage.selecteddocumentId
          ][`collection@${item.split('@')[2]}`];
      const tableFieldConfiguration =
        fileDetailsFromStore.fileDetails.documenttype_configuration[
          selectedPage.selectedDocumentTypeId
        ]['fieldsConfiguration'][
          `${fileDetailsFromStore.fileDetails.available_doc_types[selectedPage.selectedDocumentTypeId].doc_type}@collection@${item.split('@')[2]}`
        ];
      Object.values(
        tableFieldConfiguration.fields
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ).forEach((item: any) => {
        columnData.push({
          original_value: '',
          confidence: null,
          normalized_value: '',
          coordinates: [],
          qc_updated_bbox: [],
          model_bbox: [],
          needs_review: false,
          pageNumber: selectedPage.currentPage,
          key: item.key,
        });
      });
      const fieldChangedId = {
        documentId: tableData['docId'],
        type: 'collection',
        collectionId: tableData['key'],
        columnIndex: '',
        rowIndex: 0,
        pageSpecific: tableData['pageSpecific'],
        pageNumber: selectedPage.currentPage,
      };
      dispatch(
        updateCollectionRow({
          fieldChangedId,
          documentDetails,
          value: {
            pageNumber: selectedPage.currentPage,
            rowNumber: tableData.field.length + 1,
            row_coordinates: [],
            tableRow: columnData,
          },
          mode: 'add',
        })
      );
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        height: '100%',
      }}
    >
      <DocumentViewerToolbar
        currentPage={selectedPage.currentPage}
        hidePageNumberAndDocumentType={!leftPanelCollapsed}
        totalPages={fileDetailsFromStore.fileDetails.totalNumberOfPages}
        onDownload={() => handleDownload()}
        onNavigate={() => {}}
        onPrint={() => {}}
        onSearch={() => {}}
        onZoomChange={() => {}}
        mode={isDrawBoundingBox}
        setMode={setIsDrawBoundingBox}
        zoom={zoom}
        setZoom={setZoom}
        documentType={selectedPage.documentTypeName}
        doctypeIdsPages={pagesMapToDoctypeIds}
        docId={selectedPage.selecteddocumentId}
        documentTypeId={selectedPage.selectedDocumentTypeId}
        fileDetailsFromStore={fileDetailsFromStore}
      />
      <PanelGroup direction="vertical">
        <Panel
          maxSize={73}
          onResize={(number) => {
            const height = Math.floor(number);
            setCanvasHeight(height);
          }}
        >
          <div
            style={{
              margin: '5px',
              position: 'absolute',
              width: '100%',
              height: '100%',
            }}
          >
            {/* <div
          style={{
            boxShadow: '1px 2px #cccc',
            height: Object.values(selectedPage.collectionOpened).some(
              (val) => val === true
              )
              ? '30vh'
              : '65vh',
              // height: '40vh',
              }}
              > */}
            <KonvaCanvas
              isDrawingMode={isDrawBoundingBox}
              setIsDrawingMode={setIsDrawBoundingBox}
              fieldsCoordinates={
                Object.keys(selectedPage.fieldOnFocus).length
                  ? selectedPage.fieldOnFocus
                  : null
              }
              selectedPage={selectedPage}
              documentDetails={fileDetailsFromStore.fileDetails}
              zoom={zoom}
              isCollectionViewOpen={Object.values(
                selectedPage.collectionOpened
              ).some((val) => val === true)}
              imageUrl={imageUrl}
              rotation={rotationImage}
              canvasHeight={canvasHeight}
            />
            {/* </div> */}
          </div>
        </Panel>
        <PanelResizeHandle
          style={{
            width: '0',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            alignSelf: 'center',
            zIndex: 1000,
            marginBottom: '35px',
          }}
        >
          {Object.values(selectedPage.collectionOpened).some(
            (val) => val === true
          ) && (
            <div
              style={{
                width: '50px',
                background: themeConfig.PRIMARY_MAIN_COLOR,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '10px',
                color: 'white',
              }}
            >
              <MoreHorizIcon fontSize="small" />
            </div>
          )}
        </PanelResizeHandle>
        <Panel maxSize={100}>
          <div
            style={{
              position: 'absolute',
              width: '100%',
              marginTop: '-45px',
            }}
          >
            <div>
              {Object.values(selectedPage.collectionOpened).some(
                (val) => val === true
              ) &&
                Object.keys(selectedPage.collectionOpened)
                  .filter((item: string) => {
                    if (item.split('@')[0] === '') {
                      return item;
                    }
                    if (
                      parseInt(item.split('@')[0]) === selectedPage.currentPage
                    ) {
                      return item;
                    }
                  })
                  .map((item: string) => {
                    return (
                      <>
                        {/* <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: 'gray',
                            // margin: '1rem',
                          }}
                        >
                          <div
                            style={{ display: 'flex', alignItems: 'center' }}
                          >
                            <Typography variant="h6">
                              {selectedPage.selectedDocumentTypeId !== ''
                                ? fileDetailsFromStore.fileDetails
                                    .documenttype_configuration[
                                    selectedPage.selectedDocumentTypeId
                                  ]['fieldsConfiguration'][
                                    `${fileDetailsFromStore.fileDetails.available_doc_types[selectedPage.selectedDocumentTypeId].doc_type}@collection@${item.split('@')[2]}`
                                  ]['name']
                                : ''}
                            </Typography>
                          </div>
                        </div> */}

                        {/* <Tooltip title="Collapse Table" placement="right-start">
                          <IconButton
                            size="small"
                            sx={{
                              background: '#c3c3c3',
                              marginBottom: '-2px',
                              borderRadius: '2px',
                              color: 'black',
                              zIndex: 2000,
                              // padding: '0 0 8px 2px',
                            }}
                            onClick={() => {
                              const invertToggle =
                                !selectedPage.collectionOpened[`${item}`];
                              dispatch(
                                updateCollectionOpen({
                                  collectionOpened: {
                                    ...selectedPage.collectionOpened,
                                    [item]: invertToggle,
                                  },
                                })
                              );
                            }}
                          >
                            {selectedPage.collectionOpened[`${item}`] ? (
                              <KeyboardArrowUpIcon fontSize="small" />
                            ) : (
                              <KeyboardArrowDownIcon fontSize="small" />
                            )}
                          </IconButton>
                        </Tooltip> */}

                        <div>
                          {selectedPage.collectionOpened[`${item}`] && (
                            <FileTable
                              tableHeight={canvasHeight}
                              addNewRow={addNewRow}
                              item={item}
                              orientation={
                                selectedPage.selectedDocumentTypeId !== ''
                                  ? fileDetailsFromStore.fileDetails
                                      .documenttype_configuration[
                                      selectedPage.selectedDocumentTypeId
                                    ]['fieldsConfiguration'][
                                      `${fileDetailsFromStore.fileDetails.available_doc_types[selectedPage.selectedDocumentTypeId].doc_type}@collection@${item.split('@')[2]}`
                                    ]['orientation']
                                  : 'horizontal'
                              }
                              documentDetails={fileDetailsFromStore.fileDetails}
                              tableData={
                                fileDetailsFromStore.fileDetails
                                  .documenttype_configuration[
                                  selectedPage.selectedDocumentTypeId
                                ]['fieldsConfiguration'][
                                  `${fileDetailsFromStore.fileDetails.available_doc_types[selectedPage.selectedDocumentTypeId].doc_type}@collection@${item.split('@')[2]}`
                                ]['pageSpecific']
                                  ? fileDetailsFromStore.fileDetails
                                      .document_field_values[
                                      selectedPage.selecteddocumentId
                                    ][item]
                                  : fileDetailsFromStore.fileDetails
                                      .document_field_values[
                                      selectedPage.selecteddocumentId
                                    ][`collection@${item.split('@')[2]}`]
                              }
                              tableFieldConfiguration={
                                fileDetailsFromStore.fileDetails
                                  .documenttype_configuration[
                                  selectedPage.selectedDocumentTypeId
                                ]['fieldsConfiguration'][
                                  `${fileDetailsFromStore.fileDetails.available_doc_types[selectedPage.selectedDocumentTypeId].doc_type}@collection@${item.split('@')[2]}`
                                ]
                              }
                              selectedPage={selectedPage}
                              dependencyDropdownJson={
                                fileDetailsFromStore.fileDetails
                                  .documenttype_configuration[
                                  selectedPage?.selectedDocumentTypeId
                                ]['dependencyDropdown_json_value']
                                  ? fileDetailsFromStore.fileDetails
                                      .documenttype_configuration[
                                      selectedPage?.selectedDocumentTypeId
                                    ]['dependencyDropdown_json_value']
                                  : {}
                              }
                              fileFieldsError={fileFieldsError}
                              verifiedDocument={
                                fileDetailsFromStore.fileDetails
                                  .document_verified[
                                  selectedPage.selecteddocumentId
                                ]
                              }
                            />
                          )}
                        </div>
                      </>
                    );
                  })}
            </div>
          </div>
        </Panel>
      </PanelGroup>
    </div>
  );
};

export default CenterPanel;
