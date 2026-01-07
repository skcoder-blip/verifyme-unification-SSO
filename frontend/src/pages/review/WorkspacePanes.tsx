import { useEffect, useState } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import ResizeIcon from '../../assets/icons/Resize';
import { ResizeReduceIcon } from '../../assets/icons/ResizeReduce';
import LeftPanel from './LeftPanel';
import { IReviewDocumentDetails } from '../../store/Slice/reviewDocumentDetailsSlice';
import CenterPanel from './CenterPanel';
import RightPanel from './RightPanel';
import { IReviewPageSelection } from '../../store/Slice/reviewPageSelectionSlice';

interface IWorkSpace {
  fileDetailsFromStore: IReviewDocumentDetails;
  selectedPage: IReviewPageSelection;
  fileFieldsError: Record<string, Record<string, unknown>>;
  projectId: string;
  currentDocumentHasError: boolean;
  isNextDocumentAvailable: boolean;
}

const WorkspacePane = ({
  fileDetailsFromStore,
  selectedPage,
  fileFieldsError,
  projectId,
  currentDocumentHasError,
  isNextDocumentAvailable,
}: IWorkSpace) => {
  const [leftWidth, setLeftWidth] = useState<number>(200);
  const [rightWidth, setRightWidth] = useState<number>(500);

  const handleLeftResize = () => {
    if (leftWidth === 200) {
      setLeftWidth(400);
      return;
    }
    setLeftWidth(200);
  };

  const handleRightResize = (value: number) => {
    setRightWidth(value);
  };

  useEffect(() => {
    const checkAnyCollectionOpened = Object.values(
      selectedPage.collectionOpened
    ).some((val) => val === true);
    if (checkAnyCollectionOpened) {
      handleRightResize(0);
    } else {
      handleRightResize(500);
    }
  }, [selectedPage.collectionOpened]);

  useEffect(() => {}, [fileDetailsFromStore]);

  return (
    <Box sx={{ display: 'flex', height: '100vh', width: '100%' }}>
      <Box
        sx={{
          width: leftWidth,
          minWidth: '4%',
          maxWidth: '400px',
          borderRight: '1px solid #ccc',
          position: 'relative',
          backgroundColor: '#fff',
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        <div>
          <LeftPanel
            fileDetailsFromStore={fileDetailsFromStore}
            selectedPage={selectedPage}
            leftPanelCollapsed={leftWidth === 200 ? false : true}
            setLeftPanelCollapsed={setLeftWidth}
          />
        </div>
        <Box
          sx={{
            position: 'absolute',
            right: -40,
            top: '15%',
            transform: 'translateY(-50%)',
            width: '100px',
            height: '30px',
            cursor: 'default',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '4px 0 0 4px',
            zIndex: 100,
          }}
        >
          {leftWidth === 0 || leftWidth === 200 ? (
            <IconButton onClick={() => handleLeftResize()}>
              <ResizeIcon />
            </IconButton>
          ) : (
            <IconButton onClick={() => handleLeftResize()}>
              <ResizeReduceIcon />
            </IconButton>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          backgroundColor: '#f9f9f9',
          minWidth: '40%',
        }}
      >
        <CenterPanel
          fileDetailsFromStore={fileDetailsFromStore}
          selectedPage={selectedPage}
          fileFieldsError={fileFieldsError}
          leftPanelCollapsed={leftWidth === 200 ? true : false}
        />
      </Box>

      <Box
        sx={{
          width: rightWidth,
          minWidth: '4%',
          maxWidth: '400px',
          borderLeft: '1px solid #ccc',
          position: 'relative',
          backgroundColor: '#fff',
          overflow: 'auto',
        }}
      >
        {rightWidth === 500 ? (
          <RightPanel
            fileDetailsFromStore={fileDetailsFromStore}
            selectedPage={selectedPage}
            fileFieldsError={fileFieldsError}
            projectId={projectId}
            currentDocumentHasError={currentDocumentHasError}
            isNextDocumentAvailable={isNextDocumentAvailable}
          />
        ) : (
          <Typography></Typography>
        )}
        <Box
          sx={{
            position: 'absolute',
            left: -40,
            top: '10%',
            transform: 'translateY(-50%)',
            width: '100px',
            height: '30px',
            cursor: 'move',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '0 4px 4px 0',
            zIndex: 10,
          }}
        >
          {rightWidth === 500 ? (
            <IconButton onClick={() => handleRightResize(0)}>
              <ResizeIcon />
            </IconButton>
          ) : (
            <IconButton onClick={() => handleRightResize(500)}>
              <ResizeReduceIcon />
            </IconButton>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default WorkspacePane;
