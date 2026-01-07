import { createSlice, Slice } from '@reduxjs/toolkit';

export interface ISidebarSelection {
  currentPage: string;
}

const initialState: ISidebarSelection = {
  currentPage: 'Projects',
};

const sidebarSelectionSlice: Slice<ISidebarSelection> = createSlice({
  name: 'sidebarSelection',
  initialState,
  reducers: {
    update: (state, action) => {
      state.currentPage = action.payload;
    },
  },
});

export { sidebarSelectionSlice };
export const { update } = sidebarSelectionSlice.actions;
export default sidebarSelectionSlice.reducer;