import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { Divider, Typography } from '@mui/material';
import Switch from '@mui/material/Switch';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import FileMetaTagPanel from './components/FileMetaTagPanel';
import FieldsPanel from './components/FieldsPanel';
import FileHistoryPanel from './components/FileHistoryPanel';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Button } from '../../components/atom/button';
import { AppDispatch } from '../../store/store';
import { updateVerifyDocument } from '../../store/Slice/reviewDocumentDetailsSlice';
import { update } from '../../store/Slice/reviewPageSelectionSlice';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
      style={{ height: '68vh', overflowY: 'scroll' }}
    >
      {value === index && <div>{children}</div>}
    </div>
  );
}

const RightPanel = ({
  fileDetailsFromStore,
  selectedPage,
  projectId,
  fileFieldsError,
  currentDocumentHasError,
  isNextDocumentAvailable,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
}: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const [value, setValue] = useState(0);
  const [pageSpecific, setPageSpecific] = useState<boolean>(true);

  useEffect(() => {}, [selectedPage]);

  const handleTabChange = (event: React.SyntheticEvent) => {
    const target = event.target as HTMLElement;
    setValue(target.tabIndex);
  };

  const handleVerifyDocument = (verify: boolean) => {
    const updateFileDetails = {
      ...fileDetailsFromStore.fileDetails,
      document_verified: {
        ...fileDetailsFromStore.fileDetails.document_verified,
        [selectedPage.selecteddocumentId]: verify,
      },
    };
    dispatch(updateVerifyDocument({ updateFileDetails: updateFileDetails }));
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
    const nextDocumentFromCurrentDocument =
      fileDetailsFromStore.fileDetails.document_pages[
        findIndexOfCurrentDocumentId + 1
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

  return (
    <div style={{ zIndex: 1000 }}>
      <div>
        <Tabs
          value={value}
          onChange={(event: React.SyntheticEvent) => handleTabChange(event)}
        >
          <Tab label="FIELDS" value={0} tabIndex={0} />
          <Tab label="FILE METADATA" value={1} tabIndex={1} />
          <Tab label="FILE HISTORY" value={2} tabIndex={2} />
        </Tabs>
        <Divider />
        <CustomTabPanel value={value} index={0}>
          <>
            <div style={{ margin: '16px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginLeft: '0.5rem',
                  }}
                >
                  <Typography variant="caption">All fields</Typography>
                  <Switch
                    defaultChecked={pageSpecific}
                    size="medium"
                    onChange={() => {
                      setPageSpecific(!pageSpecific);
                    }}
                  />
                  <Typography variant="caption">Fields on this page</Typography>
                </div>
              </div>
              <div style={{ marginTop: '1rem' }}>
                {selectedPage.selectedDocumentTypeId == '' ||
                selectedPage.selectedDocumentTypeId === null ? (
                  ''
                ) : (
                  <FieldsPanel
                    pageSpecific={pageSpecific}
                    selectedPage={selectedPage}
                    documentDetails={fileDetailsFromStore.fileDetails}
                    fileFieldsError={fileFieldsError}
                    verifiedDocument={
                      fileDetailsFromStore.fileDetails.document_verified[
                        selectedPage.selecteddocumentId
                      ]
                    }
                  />
                )}
              </div>
            </div>
          </>
        </CustomTabPanel>
        <CustomTabPanel value={value} index={1}>
          <FileMetaTagPanel
            fileMetaTag={fileDetailsFromStore.fileDetails.file_meta.tags}
          />
        </CustomTabPanel>
        <CustomTabPanel value={value} index={2}>
          <FileHistoryPanel
            projectId={projectId ? projectId : ''}
            fileId={
              fileDetailsFromStore.fileDetails.file_meta
                ? fileDetailsFromStore.fileDetails.file_meta.file_id
                : ''
            }
          />
        </CustomTabPanel>
        <div
          style={{
            height: '69px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            borderTop: '3px solid #55555526',
          }}
        >
          {fileDetailsFromStore.fileDetails.file_meta.status !==
            'completed' && (
            <div style={{ marginRight: '16px' }}>
              {fileDetailsFromStore.fileDetails.document_verified[
                selectedPage.selecteddocumentId
              ] ? (
                <Button
                  variant="secondary"
                  sx={{ marginRight: '8px', flex: 1 }}
                  disabled={currentDocumentHasError}
                  onClick={() => handleVerifyDocument(false)}
                >
                  <VerifiedUserIcon
                    color="success"
                    sx={{ marginRight: '0.5rem' }}
                  />
                  Verified
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  sx={{ marginRight: '8px' }}
                  disabled={currentDocumentHasError}
                  onClick={() => handleVerifyDocument(true)}
                >
                  Mark as verified
                </Button>
              )}
              <Button
                disabled={!isNextDocumentAvailable}
                onClick={() => handleNextDocument()}
              >
                Next Document
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RightPanel;
