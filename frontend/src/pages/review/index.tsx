import Breadcrumb from '../../components/atom/breadcrumb/Breadcrumb';

import { makeStyles, createStyles } from '@mui/styles';
import { Button } from '../../components/atom/button';
import { Theme } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store/store';

import { useState, useEffect } from 'react';

import ReviewModal from './components/Modal';

import {
  update,
  updateInitialPageState,
  updateSelectDocumentId,
} from '../../store/Slice/reviewPageSelectionSlice';
import {
  fetchDocument,
  IPageDetails,
  IPagesDetails,
  updateToInitialState,
} from '../../store/Slice/reviewDocumentDetailsSlice';
import { useNavigate, useParams } from 'react-router-dom';
import { getFileActive, postFileInactivity, updateFile } from './api';
import { useQuery } from '@tanstack/react-query';
import InactivityModal from './components/InactivityModal';
import Loader from '../../components/atom/loader/Loader';
import { getFileAllocation } from '../project/api/getFileAllocation';
import toast from 'react-hot-toast';
import { AppDispatch } from '../../store/store';
import WorkspacePane from './WorkspacePanes';

const LEFTPANEWIDTH = '157px';
const RIGHTPANEWIDTH = '401px';
const CENTERPANEWIDTH = '800px';

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    header_area: {
      marginTop: '72px',
      margin: '16px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    header_actionButton_area: {
      display: 'flex',
    },
    actionButton: {
      marginRight: '8px',
    },
    workspace_root: {
      marginTop: '4px',
      height: '83vh',
      overflow: 'hidden',
      display: 'flex',
    },
    center_pane: {
      width: '63.8%',
      ...(theme.breakpoints && {
        [theme.breakpoints.up('md')]: {
          width: CENTERPANEWIDTH,
        },
      }),
      overflowY: 'hidden',
    },
    left_pane: {
      width: '11%',
      ...(theme.breakpoints && {
        [theme.breakpoints.up('xs')]: {
          width: LEFTPANEWIDTH,
        },
      }),
      // borderRight: '1px solid #cccc',
      height: '100%',
      margin: '1px',
      overflowY: 'scroll',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      borderRight: '1px solid #ccc',
    },
    right_pane: {
      borderLeft: '1px solid #ccc',
      width: '25%',
      hieght: '83vh',
      ...(theme.breakpoints && {
        [theme.breakpoints.up('md')]: {
          width: RIGHTPANEWIDTH,
        },
      }),
    },
  })
);

const Review = () => {
  const classes = useStyles();
  const breadcrumbItems = [
    { label: 'Projects', path: '/projects' },
    { label: 'Quality Check', path: '' },
  ];
  const [openViewCommentsModal, setOpenViewCommentsModal] = useState(false);
  const selectedPage = useSelector((state: RootState) => state.reviewSelection);
  const fileDetailsFromStore = useSelector(
    (state: RootState) => state.reviewDocumentSelection
  );
  const dispatch = useDispatch<AppDispatch>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [isCollectionOpened, setIsCollectionOpened] = useState<any>('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  const [_, setCollectionDocumentField] = useState<Record<string, any>>({});
  const [showInactivityModalPopup, setShowInactivityModalPopup] =
    useState<boolean>(false);
  const { projectId, statusAction, fileId } = useParams();
  const [isFileValid, setIsFileValid] = useState<boolean>(false);
  const [isNextDocumentAvailable, setIsNextDocumentAvailable] =
    useState<boolean>(false);
  const [currentDocumentHasError, setCurrentDocumentHasError] =
    useState<boolean>(false);
  const navigate = useNavigate();
  const [initalLoad, setInitalLoad] = useState(false);

  const apiForFileActive = async () => {
    if (projectId && fileId) {
      const response = await getFileActive(projectId, fileId);
      return response;
    }
  };

  const apiForAutosave = async () => {
    if (projectId && fileId && fileDetailsFromStore.fileDetails) {
      // const response = await autosave({
      //   fileId: fileId,
      //   fileData: fileDetailsFromStore.fileDetails,
      // });
      // return response;
    }
  };

  const { error } = useQuery({
    queryKey: ['getFileActive'],
    queryFn: apiForFileActive,
    refetchInterval: 30000,
    refetchIntervalInBackground: true,
    enabled:
      statusAction !== 'completed' && !fileDetailsFromStore.loading
        ? true
        : false,
  });

  useEffect(() => {
    if (error) {
      setShowInactivityModalPopup(true);
    }//this is the error message for the file active api
  }, [error]);

  useEffect(() => {
    if (fileId) {
      setShowInactivityModalPopup(false);
      dispatch(updateToInitialState({}));
      dispatch(updateInitialPageState({}));
      setInitalLoad(true);
      dispatch(fetchDocument(fileId as string));
      setInitalLoad(false);
    }
  }, [fileId, statusAction]);

  useEffect(() => {
    console.log("Error Fields", fileDetailsFromStore.fileFieldsError);
    if (Object.keys(fileDetailsFromStore.fileFieldsError).length) {
      const documentsField: Record<string, boolean> = {};
     // console.log('fileDetailsFromStore.fileFieldsError', fileDetailsFromStore.fileFieldsError);
      const validatingFileFields = Object.keys(
        fileDetailsFromStore.fileFieldsError
      ) 
      
        .map((item) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const documentFields: Record<string, any> =
            fileDetailsFromStore.fileFieldsError[item];
          console.log('documentFields', documentFields);
          const validatedocumentFields = Object.values(documentFields).filter(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (field: any) => field.error
          );
          documentsField[item] = validatedocumentFields.length ? true : false; // if the length the document has the error fields
          return validatedocumentFields.length ? false : true;
        })
        .filter((item) => !item);
      setIsFileValid(() => {
        if (validatingFileFields.length) {
          return false;
        } else {
          return true;
        }
      });
      setCurrentDocumentHasError(
        documentsField[selectedPage.selecteddocumentId]
      );
    }
  }, [fileDetailsFromStore.fileFieldsError, selectedPage.selecteddocumentId]);

  useEffect(() => {
    if (statusAction !== 'completed') {
      const intervalId = setInterval(apiForAutosave, 30000);
      return () => clearInterval(intervalId);
    }
  }, [fileDetailsFromStore]);

  useEffect(() => {
    if (
      !initalLoad &&
      !fileDetailsFromStore.loading &&
      fileDetailsFromStore.fileDetails !== null
    ) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
     // console.log('fileDetailsFromStore.fileDetails', fileDetailsFromStore.fileDetails);
      const initialPageDocId: any =
        fileDetailsFromStore.fileDetails.document_pages.filter(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (item: any) =>
            item.doctype_id !== '' && Object.keys(item.pages).length
        )[0];
        //console.log('initialPageDocId', initialPageDocId);
      const documentFieldRetrival = Object.values(
        fileDetailsFromStore.fileDetails?.document_field_values[
          initialPageDocId.doc_id
        ]
      );
      const initialPageId = Object.keys(initialPageDocId.pages)[0];
      console.log('initialPageId', initialPageId);
      const listOfDocument = fileDetailsFromStore.fileDetails.document_pages;
      setIsNextDocumentAvailable(listOfDocument.length > 1 ? true : false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const collectionValueFiltering: any = {};
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      documentFieldRetrival.forEach((item: any) => {
        if (item.type === 'collection')
          collectionValueFiltering[item.key] = item;
      });
      setCollectionDocumentField(collectionValueFiltering);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const collectionItemsWithOpenBooleanValue: any = {};
      if (isCollectionOpened !== initialPageDocId.doc_id) {
        // eslint-disable-next-line prettier/prettier
        Object.keys(
          fileDetailsFromStore.fileDetails.documenttype_configuration[
            initialPageDocId.doctype_id
          ].fieldsConfiguration
        )
          .filter((field) => field.split('@')[1] === 'collection')
          .forEach((item) => {
            const numberOfPages = Object.keys(initialPageDocId.pages).length;
            const fieldKey = item.split('@')[2];
            if (
              fileDetailsFromStore?.fileDetails?.documenttype_configuration[
                initialPageDocId.doctype_id
              ].fieldsConfiguration[item]['pageSpecific']
            ) {
              for (let i = 1; i <= numberOfPages; i++) {
                collectionItemsWithOpenBooleanValue[
                  `${i}@collection@${fieldKey}`
                ] = false;
              }
            } else {
              collectionItemsWithOpenBooleanValue[`@collection@${fieldKey}`] =
                false;
            }
          });
      }
      setIsCollectionOpened(initialPageDocId.doc_id);
      dispatch(
        updateSelectDocumentId({
          documentId: initialPageDocId.doc_id,
          documentTypeId: initialPageDocId.doctype_id,
          docType:
            fileDetailsFromStore.fileDetails?.available_doc_types[
              initialPageDocId.doctype_id
            ].doc_type,
          pageId: initialPageId,
          currentPage: initialPageDocId.pages[initialPageId].display_order,
          collectionOpened:
            isCollectionOpened !== initialPageDocId.doc_id
              ? collectionItemsWithOpenBooleanValue
              : selectedPage.collectionOpened,
        })
      );
      localStorage.setItem('qcStartedTime', new Date().toISOString());
    }
  }, [initalLoad, fileDetailsFromStore.loading]);

  useEffect(() => {
    if (
      fileDetailsFromStore.fileDetails !== null &&
      selectedPage.selectedDocumentTypeId !== ''
    ) {
      const listOfAllPages: IPageDetails[] = [];
      fileDetailsFromStore.fileDetails.document_pages.forEach(
        (document: IPagesDetails) => {
          const pagesList: IPageDetails[] = Object.values(document.pages);
          listOfAllPages.push(...pagesList);
        }
      );
      const filterCurrentPage = listOfAllPages.filter(
        (page) => page.display_order === selectedPage.currentPage
      )[0];
      if (selectedPage.selecteddocumentId !== filterCurrentPage.docId) {
        const filter = fileDetailsFromStore.fileDetails.document_pages.filter(
          (document: IPagesDetails) =>
            document.doc_id === filterCurrentPage.docId
        )[0];
        const documentTypeId = filter.doctype_id;
        const docId = filter.doc_id;
        const documentTypeName =
          documentTypeId !== ''
            ? fileDetailsFromStore.fileDetails.available_doc_types[
                documentTypeId
              ].doc_type
            : '';
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const collectionItemsWithOpenBooleanValue: any = {};
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let updateFieldFocus: any = {};
        if (documentTypeId !== '') {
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
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const focusElement: any = selectedPage.fieldOnFocus;
        if (
          focusElement.focusFieldDocumentTypeId === '' ||
          focusElement.focusFieldDocumentTypeId !== documentTypeId ||
          focusElement.focusFieldDocumentId !== docId
        ) {
          updateFieldFocus = {};
        } else {
          if (focusElement.focusFieldPageSpecific) {
            const splitFocusGroupkey = focusElement.focusGroupKey.split('@');
            const updateFocusGroupkey = `${selectedPage.currentPage}@${splitFocusGroupkey[1]}@${splitFocusGroupkey[2]}`;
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
                  ]['field'][focusElement.focusElementKey];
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
            index: selectedPage.currentPage,
            docId,
            pageId: filterCurrentPage._id,
            documentTypeId,
            documentTypeName,
            collectionOpened: collectionItemsWithOpenBooleanValue,
            fieldFocus: updateFieldFocus,
          })
        );
      }
      console.log('filter', filterCurrentPage);
    }
  }, [fileDetailsFromStore]);

  useEffect(() => {
    if (fileDetailsFromStore.fileDetails !== null) {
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
      setIsNextDocumentAvailable(
        nextDocumentFromCurrentDocument ? true : false
      );
    }
  }, [fileDetailsFromStore, selectedPage]);

  const handleCloseViewCommentsModal = () => {
    setOpenViewCommentsModal(false);
  };

  const redirectToNextFile = (projectId: string | undefined) => {
    dispatch(updateToInitialState({}));
    if (projectId && statusAction) {
      getFileAllocation({ projectId: projectId, queuename: statusAction })
        .then((data) => {
          if (data.fileId !== null && data.fileId) {
            toast.success('Loading next available file');
            navigate(`/${projectId}/review/${statusAction}/${data.fileId}`, {
              replace: true,
            });
          } else {
            navigate('/projects', { replace: true });
            toast.error('No files Available');
          }
        })
        .catch(() => {
          toast.error('Error while Updating the file');
        });
    } else {
      toast.error('Project Invalid');
      navigate('/projects');
    }
  };

  const handleFileInactivityRegister = (
    actionType: 'back' | 'skip' | 'timeout',
    navigateToProjectSummary: boolean
  ) => {
    const qcStartedTime = localStorage.getItem('qcStartedTime');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const timeStampOfActivity: any = {
      qcStartedTime: qcStartedTime ? qcStartedTime : '',
      qcCompletedTime: new Date().toISOString(),
      status: fileDetailsFromStore?.fileDetails?.file_meta.status,
    };
    postFileInactivity({
      fileId: fileId ? fileId : '',
      projectId: projectId ? projectId : '',
      actionType: actionType,
      data: timeStampOfActivity,
    })
      .then(() => {
        if (navigateToProjectSummary) navigate('/projects');
      })
      .catch(() => {
        setShowInactivityModalPopup(true);
      });
  };

  const handleBackToProjectSummary = () => {
    if (fileId) {
      if (statusAction === 'completed') {
        navigate(-1);
        dispatch(updateToInitialState({}));
        dispatch(updateInitialPageState({}));
      } else {
        handleFileInactivityRegister('back', true);
        dispatch(updateToInitialState({}));
        dispatch(updateInitialPageState({}));
      }
    } else {
      navigate('/projects');
      dispatch(updateToInitialState({}));
      dispatch(updateInitialPageState({}));
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleInactivityPopUp = (e: any) => {
    if (e.target.value === 'next_file') {
      handleFileInactivityRegister('timeout', false);
      redirectToNextFile(projectId);
    } else {
      handleFileInactivityRegister('timeout', true);
    }
  };

  const handleFileSubmit = () => {
    const cloneofFileDetailsFromStore = fileDetailsFromStore.fileDetails;
    updateFile(fileId as unknown as string, {
      ...cloneofFileDetailsFromStore,
      file_meta: {
        ...cloneofFileDetailsFromStore?.file_meta,
        status: 'completed',
        qcStartedTime: localStorage.getItem('qcStartedTime'),
        qcCompletedTime: Date.now(),
      },
    })
      .then(() => {
        redirectToNextFile(projectId);
      })
      .catch((err) => {
        console.log(err);
        setShowInactivityModalPopup(true);
      });
  };

  const handleFileMarkForReview = () => {
    const cloneofFileDetailsFromStore = fileDetailsFromStore.fileDetails;
    updateFile(fileId as unknown as string, {
      ...cloneofFileDetailsFromStore,
      file_meta: {
        ...cloneofFileDetailsFromStore?.file_meta,
        status: 'mark_for_review',
        qcStartedTime: localStorage.getItem('qcStartedTime'),
        qcCompletedTime: Date.now(),
      },
    })
      .then(() => {
        redirectToNextFile(projectId);
      })
      .catch((err) => {
        console.log(err);
        setShowInactivityModalPopup(true);
      });
  };

  return (
    <div>
      <div className={classes.header_area}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '25%',
          }}
        >
          <div style={{ marginRight: '1rem' }}>
            <Button
              variant="secondary"
              onClick={() => handleBackToProjectSummary()}
            >
              <ArrowBackIcon sx={{ marginRight: '0.5rem' }} /> Back
            </Button>
          </div>
          <div>
            <Breadcrumb items={breadcrumbItems} />
          </div>
        </div>
        <div className={classes.header_actionButton_area}>
          {!fileDetailsFromStore.loading && (
            <>
              <div className={classes.actionButton}>
                <Button
                  variant="secondary"
                  onClick={() => setOpenViewCommentsModal(true)}
                >
                  {statusAction === 'completed'
                    ? 'View Comments'
                    : 'Add Comments'}
                </Button>
              </div>
              {statusAction === 'mark_for_review' ||
              statusAction === 'completed' ? (
                ''
              ) : (
                <div className={classes.actionButton}>
                  <Button variant="secondary" onClick={handleFileMarkForReview}>
                    Mark For Review
                  </Button>
                </div>
              )}
              {statusAction === 'completed' ? (
                ''
              ) : (
                <div className={classes.actionButton}>
                  <Button onClick={handleFileSubmit} disabled={!isFileValid}>
                    Submit
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <div className={classes.workspace_root}>
        {fileDetailsFromStore.loading ? (
          <div
            style={{
              width: '100%',
              height: '80%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Loader />
          </div>
        ) : (
          <WorkspacePane
            fileDetailsFromStore={fileDetailsFromStore}
            selectedPage={selectedPage}
            fileFieldsError={fileDetailsFromStore.fileFieldsError}
            projectId={projectId ? projectId : ''}
            currentDocumentHasError={currentDocumentHasError}
            isNextDocumentAvailable={isNextDocumentAvailable}
          />
        )}
      </div>
      <ReviewModal
        open={openViewCommentsModal}
        handleClose={handleCloseViewCommentsModal}
        fileId={fileId ? fileId : ''}
        disableAction={statusAction === 'completed' ? true : false}
      />
      <InactivityModal
        open={showInactivityModalPopup}
        onClick={(e) => handleInactivityPopUp(e)}
      />
    </div>
  );
};

export default Review;
