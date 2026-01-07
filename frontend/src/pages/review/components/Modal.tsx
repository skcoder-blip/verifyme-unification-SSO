import Modal from '@mui/material/Modal';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import { useEffect, useState } from 'react';
import { addCommentsOffile, getCommentsoffile } from '../api';
import { format } from 'date-fns';

import RichTextEditor from '../../../components/molecules/RichTextEditor';
import { themeConfig } from '../../../theme';
import { Button } from '../../../components/atom/button';

interface IProps {
  open: boolean;
  fileId: string;
  handleClose: () => void;
  disableAction: boolean;
}

interface IComments {
  name: string;
  role: string;
  comments: string;
  _id: string;
  comment_posted: string;
}

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  maxWidth: '50%',
  minWidth: '50%',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 2,
  maxHeight: '80%',
};

const ReviewModal = ({ open, handleClose, fileId, disableAction }: IProps) => {
  const [viewComments, setViewComments] = useState([]);
  const [userComment, setUserComment] = useState('');
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    if (open) {
      setUserComment('');
      getCommentsoffile(fileId)
        .then((data) => {
          setViewComments(data.data.reverse());
        })
        .catch((err) => {
          console.log(err);
        });
    }
  }, [open, refresh]);

  const handleAddComments = () => {
    setRefresh(true);
    addCommentsOffile({ fileId: fileId, comments: userComment })
      .then(() => {
        setRefresh(false);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={style}>
        <div>
          <Typography variant="h1" color="primary">
            Comments
          </Typography>
        </div>
        {disableAction ? (
          ''
        ) : (
          <div>
            <Typography
              sx={{
                marginTop: '16px',
                fontWeight: 'bold',
                marginBottom: '12px',
              }}
              color={themeConfig.TEXT_SECONDARY_COLOR}
            >
              Add Comment
            </Typography>

            <RichTextEditor
              placeholder=""
              onChange={(e) => {
                if (
                  e
                    .replace(/<br\s*\/?>/gi, '')
                    .replace(/&nbsp;/g, '')
                    .trim() === ''
                ) {
                  setUserComment('');
                } else {
                  setUserComment(e);
                }
              }}
              reset={refresh}
            />
          </div>
        )}

        <div style={{ marginTop: '1rem' }}>
          <Typography variant="button" color={themeConfig.TEXT_SECONDARY_COLOR}>
            Comments History
          </Typography>
        </div>
        <div
          style={{
            marginTop: '10px',
            minHeight: disableAction ? '35vh' : '20vh',
            maxHeight: disableAction ? '50vh' : '25vh',
            overflowY: 'scroll',
          }}
        >
          {viewComments.map((comment: IComments, index: number) => (
            <div key={index}>
              <div
                key={comment._id}
                style={{ display: 'flex', marginTop: '5px' }}
              >
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 'bold' }}
                  color={themeConfig.TEXT_SECONDARY_COLOR}
                >
                  {comment.name.charAt(0).toUpperCase() + comment.name.slice(1)}
                </Typography>
                <div style={{ display: 'flex' }}>
                  <Typography
                    variant="caption"
                    sx={{ marginLeft: '6px' }}
                    color={themeConfig.TEXT_LIGHT_GREY}
                  >
                    {format(comment.comment_posted, 'MMMM do, yyyy')}
                  </Typography>
                  <Divider
                    orientation="vertical"
                    sx={{ marginLeft: '5px', height: '12px', marginTop: '2px' }}
                  />
                  <Typography
                    variant="caption"
                    sx={{ marginLeft: '6px' }}
                    color={themeConfig.TEXT_LIGHT_GREY}
                  >
                    {format(comment.comment_posted, 'h:mm a')}
                  </Typography>
                </div>
              </div>
              <div dangerouslySetInnerHTML={{ __html: comment.comments }} />
              <Divider sx={{ marginTop: '5px' }} />
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: '24px',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          {disableAction ? (
            ''
          ) : (
            <>
              <Button
                variant="secondary"
                sx={{ marginRight: '8px' }}
                onClick={handleClose}
              >
                Close
              </Button>
              <Button
                onClick={handleAddComments}
                disabled={userComment === '' ? true : false}
              >
                Add
              </Button>
            </>
          )}
        </div>
      </Box>
    </Modal>
  );
};

export default ReviewModal;
