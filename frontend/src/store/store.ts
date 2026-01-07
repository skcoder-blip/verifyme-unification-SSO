import { configureStore } from '@reduxjs/toolkit';
import sidebarSelectionReducer from './Slice/sidebarSelectionSlice';
import userDetailReducer from './Slice/userDetailSlice';
import reviewSelectionReducer from './Slice/reviewPageSelectionSlice';
import reviewDocumentDetailsReducer from './Slice/reviewDocumentDetailsSlice';

export const store = configureStore({
  reducer: {
    sidebarSelection: sidebarSelectionReducer,
    userDetailsSelection: userDetailReducer,
    reviewSelection: reviewSelectionReducer,
    reviewDocumentSelection: reviewDocumentDetailsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;