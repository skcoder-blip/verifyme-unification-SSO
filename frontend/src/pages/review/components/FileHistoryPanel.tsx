import Chip from './Chip';
import LeftDirectionArrow from '../../../assets/icons/LeftDirectionArrrow';
import Typography from '@mui/material/Typography';
import { themeConfig } from '../../../theme';
import Divider from '@mui/material/Divider';
import { useEffect, useState } from 'react';
import { getFileHistoryList } from '../api';
import Loader from '../../../components/atom/loader/Loader';
import { format } from 'date-fns';

interface IActivityTracker {
  activityStartTime: Date;
  activityEndTime: Date;
  User: {
    _id: string;
    display_name: string;
    email: string;
  };
  from_status: 'pending' | 'completed' | 'mark_for_review';
  to_status: 'pending' | 'completed' | 'mark_for_review';
  end_type: 'timeout' | 'skip' | 'regular' | 'back';
}

const FileHistoryPanel = ({
  projectId,
  fileId,
}: {
  projectId: string;
  fileId: string;
}) => {
  const [loading, setIsLoading] = useState(false);
  const [fileHistoryList, setFileHistory] = useState([]);

  useEffect(() => {
    setIsLoading(true);
    getFileHistoryList(projectId, fileId)
      .then((data) => setFileHistory(data.data))
      .catch((err) => console.log(err));
    setIsLoading(false);
  }, [fileId]);

  if (loading) {
    <Loader />;
  }

  return (
    <div style={{ margin: '16px' }}>
      {fileHistoryList.length ? (
        fileHistoryList.map((item: IActivityTracker, index: number) => {
          return (
            <div key={index}>
              <div style={{ display: 'flex' }}>
                <div>
                  <Chip mode={item.from_status} />
                </div>
                <LeftDirectionArrow style={{ margin: '2px 6px 0px 6px' }} />
                <div>
                  <Chip mode={item.to_status} />
                </div>
              </div>
              <div style={{ marginTop: '16px', marginBottom: '24px' }}>
                <Typography
                  variant="caption"
                  color={themeConfig.TEXT_SECONDARY_COLOR}
                >
                  {`Changed by ${item.User.display_name} on ${format(new Date(item.activityEndTime), 'MMM dd, yyyy p')}`}
                </Typography>
              </div>
              <Divider sx={{ marginBottom: '24px' }} />
            </div>
          );
        })
      ) : (
        <div>
          <Typography variant="h5">No File History Available</Typography>
        </div>
      )}
    </div>
  );
};

export default FileHistoryPanel;
