import { createSlice, Slice } from '@reduxjs/toolkit';
import { UsersT } from '../../pages/users/types';

export interface IUserT {
  user: UsersT | null;
}

const initialState: IUserT = {
  user: null,
};

const userDetailSlice: Slice<IUserT> = createSlice({
  name: 'userDetails',
  initialState,
  reducers: {
    updateUser: (state, action) => {
      state.user = action.payload;
    },
  },
});

export { userDetailSlice };
export const { updateUser } = userDetailSlice.actions;
export default userDetailSlice.reducer;